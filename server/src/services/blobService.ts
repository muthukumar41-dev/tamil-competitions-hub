import { put, del } from '@vercel/blob'
import { randomUUID } from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import { AppError } from '../utils/apiResponse.js'

const ALLOWED = new Set(['.pdf', '.jpg', '.jpeg', '.png'])
const CONTENT_TYPES: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
}

const MAX_BYTES = 10 * 1024 * 1024

export type SavedBrochure = {
  pathOrUrl: string
  originalName: string
  contentType: string
}

function extensionOf(filename: string): string {
  return path.extname(filename || '').toLowerCase()
}

export function validateBrochureFile(file?: Express.Multer.File | null): void {
  if (!file || !file.buffer || file.size <= 0) {
    throw new AppError('Please upload a valid PDF or image file.', 400)
  }
  if (file.size > MAX_BYTES) {
    throw new AppError('File exceeds maximum size of 10 MB.', 400)
  }
  const ext = extensionOf(file.originalname)
  if (!ALLOWED.has(ext)) {
    throw new AppError('Only PDF, JPG, JPEG, and PNG files are allowed.', 400)
  }
}

export async function saveBrochure(file: Express.Multer.File): Promise<SavedBrochure> {
  validateBrochureFile(file)
  const ext = extensionOf(file.originalname)
  const contentType = CONTENT_TYPES[ext] || file.mimetype || 'application/octet-stream'
  const originalName = path.basename(file.originalname)
  const key = `brochures/${randomUUID()}${ext}`

  const token = process.env.BLOB_READ_WRITE_TOKEN
  if (token) {
    const blob = await put(key, file.buffer, {
      access: 'public',
      contentType,
      token,
      addRandomSuffix: false,
    })
    return { pathOrUrl: blob.url, originalName, contentType }
  }

  if (process.env.VERCEL === '1' || process.env.NODE_ENV === 'production') {
    throw new AppError(
      'File storage is not configured. Set BLOB_READ_WRITE_TOKEN for production uploads.',
      500,
    )
  }

  // Local/dev fallback when Blob token is not configured
  const dir = path.join(process.cwd(), 'uploads', 'brochures')
  await fs.mkdir(dir, { recursive: true })
  const filename = `${randomUUID()}${ext}`
  const full = path.join(dir, filename)
  await fs.writeFile(full, file.buffer)
  return { pathOrUrl: `local:${filename}`, originalName, contentType }
}

export async function deleteBrochure(pathOrUrl?: string | null): Promise<void> {
  if (!pathOrUrl) return
  try {
    if (pathOrUrl.startsWith('local:')) {
      const filename = pathOrUrl.slice('local:'.length)
      await fs.unlink(path.join(process.cwd(), 'uploads', 'brochures', filename)).catch(() => undefined)
      return
    }
    if (pathOrUrl.startsWith('http') && process.env.BLOB_READ_WRITE_TOKEN) {
      await del(pathOrUrl, { token: process.env.BLOB_READ_WRITE_TOKEN })
    }
  } catch {
    // best-effort delete
  }
}

export async function readBrochure(
  pathOrUrl: string,
): Promise<{ buffer: Buffer; contentType?: string } | null> {
  if (pathOrUrl.startsWith('local:')) {
    const filename = pathOrUrl.slice('local:'.length)
    const full = path.join(process.cwd(), 'uploads', 'brochures', filename)
    try {
      const buffer = await fs.readFile(full)
      return { buffer }
    } catch {
      return null
    }
  }

  if (pathOrUrl.startsWith('http')) {
    const res = await fetch(pathOrUrl)
    if (!res.ok) return null
    const arrayBuffer = await res.arrayBuffer()
    return {
      buffer: Buffer.from(arrayBuffer),
      contentType: res.headers.get('content-type') || undefined,
    }
  }

  return null
}
