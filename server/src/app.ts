import express from 'express'
import cors from 'cors'
import authRoutes from './routes/authRoutes.js'
import volunteerRoutes from './routes/volunteerRoutes.js'
import competitionRoutes from './routes/competitionRoutes.js'
import districtRoutes from './routes/districtRoutes.js'
import dashboardRoutes from './routes/dashboardRoutes.js'
import { errorHandler } from './middleware/errorHandler.js'
import { fail } from './utils/apiResponse.js'

export function createApp() {
  const app = express()

  const allowed = (
    process.env.ALLOWED_ORIGINS ||
    'http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://localhost:5175,http://127.0.0.1:5174,http://127.0.0.1:5175,http://localhost:4173'
  )
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) return callback(null, true)
        if (allowed.includes('*') || allowed.includes(origin)) return callback(null, true)
        // Same-project Vercel deployments
        if (
          (process.env.VERCEL === '1' || allowed.includes('VERCEL')) &&
          origin.endsWith('.vercel.app')
        ) {
          return callback(null, true)
        }
        // Allow any local Vite port in development
        if (
          process.env.NODE_ENV !== 'production' &&
          /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)
        ) {
          return callback(null, true)
        }
        return callback(null, false)
      },
      credentials: true,
    }),
  )

  app.use(express.json({ limit: '1mb' }))
  app.use(express.urlencoded({ extended: true }))

  app.get('/api/health', (_req, res) => {
    res.json(ok({ status: 'ok' }))
  })

  app.use('/api/auth', authRoutes)
  app.use('/api/volunteers', volunteerRoutes)
  app.use('/api/competitions', competitionRoutes)
  app.use('/api/districts', districtRoutes)
  app.use('/api/dashboard', dashboardRoutes)

  app.use('/api', (_req, res) => {
    res.status(404).json(fail('Not found.'))
  })

  app.use(errorHandler)
  return app
}

function ok(data: unknown) {
  return { success: true, data }
}

export default createApp
