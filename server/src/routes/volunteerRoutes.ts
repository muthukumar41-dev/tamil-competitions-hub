import { Router } from 'express'
import { ok, fail, AppError } from '../utils/apiResponse.js'
import { authenticate, requireRoles } from '../middleware/auth.js'
import { Roles } from '../utils/constants.js'
import * as volunteerService from '../services/volunteerService.js'

const router = Router()

router.use(authenticate(true), requireRoles(Roles.Admin))

router.get('/', async (_req, res, next) => {
  try {
    return res.json(ok(await volunteerService.listVolunteers()))
  } catch (err) {
    return next(err)
  }
})

router.get('/:id', async (req, res, next) => {
  try {
    const data = await volunteerService.getVolunteer(Number(req.params.id))
    if (!data) return res.status(404).json(fail('Volunteer not found.'))
    return res.json(ok(data))
  } catch (err) {
    return next(err)
  }
})

router.post('/', async (req, res, next) => {
  try {
    const { name, districtId } = req.body ?? {}
    const created = await volunteerService.createVolunteer(String(name ?? ''), Number(districtId))
    return res.status(201).json(ok(created, 'Volunteer created.'))
  } catch (err) {
    return next(err)
  }
})

router.put('/:id', async (req, res, next) => {
  try {
    const { name, districtId, status } = req.body ?? {}
    const updated = await volunteerService.updateVolunteer(Number(req.params.id), {
      name: String(name ?? ''),
      districtId: Number(districtId),
      status: String(status ?? ''),
    })
    return res.json(ok(updated, 'Volunteer updated.'))
  } catch (err) {
    if (err instanceof AppError && err.status === 404) {
      return res.status(404).json(fail(err.message))
    }
    return next(err)
  }
})

router.post('/:id/reset-password', async (req, res, next) => {
  try {
    const result = await volunteerService.resetPassword(Number(req.params.id))
    return res.json(ok(result, 'Password reset.'))
  } catch (err) {
    if (err instanceof AppError && err.status === 404) {
      return res.status(404).json(fail(err.message))
    }
    return next(err)
  }
})

router.put('/:id/activate', async (req, res, next) => {
  try {
    return res.json(ok(await volunteerService.setActive(Number(req.params.id), true)))
  } catch (err) {
    if (err instanceof AppError && err.status === 404) {
      return res.status(404).json(fail(err.message))
    }
    return next(err)
  }
})

router.put('/:id/deactivate', async (req, res, next) => {
  try {
    return res.json(ok(await volunteerService.setActive(Number(req.params.id), false)))
  } catch (err) {
    if (err instanceof AppError && err.status === 404) {
      return res.status(404).json(fail(err.message))
    }
    return next(err)
  }
})

router.delete('/:id', async (req, res, next) => {
  try {
    await volunteerService.deactivateVolunteer(Number(req.params.id))
    return res.json(ok({}, 'Volunteer deactivated.'))
  } catch (err) {
    if (err instanceof AppError && err.status === 404) {
      return res.status(404).json(fail(err.message))
    }
    return next(err)
  }
})

export default router
