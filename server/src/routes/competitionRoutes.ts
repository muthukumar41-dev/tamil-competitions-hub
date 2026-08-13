import type { Request } from 'express'
import { Router } from 'express'
import multer from 'multer'
import { ok, fail, AppError } from '../utils/apiResponse.js'
import { authenticate, requireRoles } from '../middleware/auth.js'
import { normalizeScope, Roles } from '../utils/constants.js'
import * as competitionService from '../services/competitionService.js'

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
})

function pickBrochure(req: Request): Express.Multer.File | undefined {
  const files = req.files
  if (Array.isArray(files)) {
    return files.find((f) => /^brochure$/i.test(f.fieldname))
  }
  if (files && typeof files === 'object') {
    const map = files as Record<string, Express.Multer.File[]>
    return map.brochure?.[0] || map.Brochure?.[0]
  }
  return req.file
}

function pickField(body: Record<string, unknown>, ...keys: string[]): string {
  for (const key of keys) {
    if (body[key] != null && String(body[key]).length > 0) return String(body[key])
  }
  // case-insensitive fallback
  const entries = Object.entries(body)
  for (const key of keys) {
    const found = entries.find(([k]) => k.toLowerCase() === key.toLowerCase())
    if (found) return String(found[1] ?? '')
  }
  return ''
}

const router = Router()

function apiBase(req: { protocol: string; get: (h: string) => string | undefined }) {
  const host = req.get('host') || 'localhost'
  // Prefer x-forwarded proto on Vercel
  const proto = (req.get('x-forwarded-proto') || req.protocol || 'http').split(',')[0].trim()
  return `${proto}://${host}`
}

router.get('/', async (req, res, next) => {
  try {
    const scope = normalizeScope(typeof req.query.scope === 'string' ? req.query.scope : null)
    const districtId = req.query.districtId ? Number(req.query.districtId) : null
    const list = await competitionService.getPublic(scope, districtId)
    const base = apiBase(req)
    return res.json(ok(list.map((c) => competitionService.mapCompetition(c, base))))
  } catch (err) {
    return next(err)
  }
})

router.get('/district/:districtId', async (req, res, next) => {
  try {
    const list = await competitionService.getPublic('District', Number(req.params.districtId))
    const base = apiBase(req)
    return res.json(ok(list.map((c) => competitionService.mapCompetition(c, base))))
  } catch (err) {
    return next(err)
  }
})

router.get('/admin/all', authenticate(true), requireRoles(Roles.Admin), async (req, res, next) => {
  try {
    const scope = normalizeScope(typeof req.query.scope === 'string' ? req.query.scope : null)
    const districtId = req.query.districtId ? Number(req.query.districtId) : null
    const list = await competitionService.getAdminAll(scope, districtId)
    const base = apiBase(req)
    return res.json(ok(list.map((c) => competitionService.mapCompetition(c, base))))
  } catch (err) {
    return next(err)
  }
})

router.get(
  '/mine',
  authenticate(true),
  requireRoles(Roles.Volunteer, Roles.Admin),
  async (req, res, next) => {
    try {
      const list = await competitionService.getMine(req.user!.userId)
      const base = apiBase(req)
      return res.json(ok(list.map((c) => competitionService.mapCompetition(c, base))))
    } catch (err) {
      return next(err)
    }
  },
)

router.get(
  '/stats/dashboard',
  authenticate(true),
  requireRoles(Roles.Admin),
  async (_req, res, next) => {
    try {
      return res.json(ok(await competitionService.getDashboardStats()))
    } catch (err) {
      return next(err)
    }
  },
)

router.get('/:id', async (req, res, next) => {
  try {
    const item = await competitionService.getById(Number(req.params.id))
    if (!item) return res.status(404).json(fail('Competition not found.'))
    return res.json(ok(competitionService.mapCompetition(item, apiBase(req))))
  } catch (err) {
    return next(err)
  }
})

router.post(
  '/',
  authenticate(true),
  requireRoles(Roles.Volunteer, Roles.Admin),
  upload.any(),
  async (req, res, next) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>
      const created = await competitionService.createCompetition({
        competitionName: pickField(body, 'CompetitionName', 'competitionName'),
        competitionScope: pickField(body, 'CompetitionScope', 'competitionScope') || 'District',
        date: pickField(body, 'Date', 'date'),
        time: pickField(body, 'Time', 'time'),
        venue: pickField(body, 'Venue', 'venue'),
        brochure: pickBrochure(req),
        userId: req.user!.userId,
        role: req.user!.role,
        jwtDistrictId: req.user!.districtId,
      })
      return res
        .status(201)
        .json(ok(competitionService.mapCompetition(created, apiBase(req)), 'Competition created.'))
    } catch (err) {
      if (err instanceof AppError && err.status === 403) {
        return res.status(403).json(fail(err.message))
      }
      return next(err)
    }
  },
)

router.put(
  '/:id',
  authenticate(true),
  requireRoles(Roles.Volunteer, Roles.Admin),
  upload.any(),
  async (req, res, next) => {
    try {
      const body = (req.body ?? {}) as Record<string, unknown>
      const updated = await competitionService.updateCompetition({
        id: Number(req.params.id),
        competitionName: pickField(body, 'CompetitionName', 'competitionName'),
        date: pickField(body, 'Date', 'date'),
        time: pickField(body, 'Time', 'time'),
        venue: pickField(body, 'Venue', 'venue'),
        brochure: pickBrochure(req),
        userId: req.user!.userId,
      })
      return res.json(
        ok(competitionService.mapCompetition(updated, apiBase(req)), 'Competition updated.'),
      )
    } catch (err) {
      if (err instanceof AppError) {
        if (err.status === 404) return res.status(404).json(fail(err.message))
        if (err.status === 403) return res.status(403).json(fail(err.message))
      }
      return next(err)
    }
  },
)

router.delete(
  '/:id',
  authenticate(true),
  requireRoles(Roles.Volunteer, Roles.Admin),
  async (req, res, next) => {
    try {
      await competitionService.deleteCompetition(Number(req.params.id), req.user!.userId)
      return res.json(ok({}, 'Competition deleted.'))
    } catch (err) {
      if (err instanceof AppError) {
        if (err.status === 404) return res.status(404).json(fail(err.message))
        if (err.status === 403) return res.status(403).json(fail(err.message))
      }
      return next(err)
    }
  },
)

router.get('/:id/brochure', async (req, res, next) => {
  try {
    const file = await competitionService.getBrochure(Number(req.params.id))
    if (!file) return res.status(404).json(fail('Brochure not found.'))
    res.setHeader('Content-Type', file.contentType)
    return res.send(file.buffer)
  } catch (err) {
    return next(err)
  }
})

router.get('/:id/brochure/download', async (req, res, next) => {
  try {
    const file = await competitionService.getBrochure(Number(req.params.id))
    if (!file) return res.status(404).json(fail('Brochure not found.'))
    res.setHeader('Content-Type', file.contentType)
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${encodeURIComponent(file.fileName)}"`,
    )
    return res.send(file.buffer)
  } catch (err) {
    return next(err)
  }
})

export default router
