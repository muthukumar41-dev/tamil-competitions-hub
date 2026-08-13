import { Router } from 'express'
import { ok } from '../utils/apiResponse.js'
import * as competitionService from '../services/competitionService.js'

const router = Router()

router.get('/stats', async (_req, res, next) => {
  try {
    return res.json(ok(await competitionService.getDashboardStats()))
  } catch (err) {
    return next(err)
  }
})

export default router
