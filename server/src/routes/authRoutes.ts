import { Router } from 'express'
import { ok, fail } from '../utils/apiResponse.js'
import { authenticate } from '../middleware/auth.js'
import * as authService from '../services/authService.js'
import { AppError } from '../utils/apiResponse.js'

const router = Router()

router.post('/login', async (req, res, next) => {
  try {
    const { username, password } = req.body ?? {}
    const result = await authService.login(String(username ?? ''), String(password ?? ''))
    if (!result) return res.status(401).json(fail('Invalid username or password.'))
    return res.json(ok(result))
  } catch (err) {
    if (err instanceof AppError && err.status === 401) {
      return res.status(401).json(fail(err.message))
    }
    return next(err)
  }
})

router.post('/change-password', authenticate(true), async (req, res, next) => {
  try {
    const { newPassword, confirmPassword } = req.body ?? {}
    const result = await authService.changePasswordAndRelogin(
      req.user!.userId,
      String(newPassword ?? ''),
      String(confirmPassword ?? ''),
    )
    return res.json(ok(result, 'Password changed successfully.'))
  } catch (err) {
    return next(err)
  }
})

export default router
