import type { Request, Response, NextFunction } from 'express'
import { AppError, fail } from '../utils/apiResponse.js'

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    return res.status(err.status).json(fail(err.message))
  }

  if (err && typeof err === 'object' && 'code' in err && (err as { code?: string }).code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json(fail('File exceeds maximum size of 10 MB.'))
  }

  const message = err instanceof Error ? err.message : 'Internal server error.'
  const knownClient =
    message.includes('required') ||
    message.includes('Invalid') ||
    message.includes('must') ||
    message.includes('not found') ||
    message.includes('Only') ||
    message.includes('does not meet') ||
    message.includes('mismatch') ||
    message.includes('inactive') ||
    message.includes('Unable') ||
    message.includes('Failed') ||
    message.includes('Please upload')

  if (knownClient) {
    return res.status(400).json(fail(message))
  }

  console.error('[api]', err)
  return res.status(500).json(fail('Internal server error.'))
}
