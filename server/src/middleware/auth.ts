import type { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { fail } from '../utils/apiResponse.js'

export type AuthUser = {
  userId: number
  role: string
  username: string
  name: string
  districtId: number | null
  volunteerCode: string | null
  mustChangePassword: boolean
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser
    }
  }
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET
  if (!secret) throw new Error('JWT_SECRET is not configured')
  return secret
}

export function signToken(user: AuthUser): string {
  const hours = Number(process.env.JWT_EXPIRES_HOURS || 8)
  return jwt.sign(
    {
      UserId: user.userId,
      Role: user.role,
      role: user.role,
      Name: user.name,
      Username: user.username,
      DistrictId: user.districtId ?? undefined,
      VolunteerId: user.role === 'Volunteer' ? user.userId : undefined,
      VolunteerCode: user.volunteerCode ?? undefined,
      MustChangePassword: user.mustChangePassword ? 'true' : 'false',
    },
    getJwtSecret(),
    {
      expiresIn: `${hours}h`,
      issuer: process.env.JWT_ISSUER || 'TamilCompetitionsHub',
      audience: process.env.JWT_AUDIENCE || 'TamilCompetitionsHub.Client',
      subject: String(user.userId),
    },
  )
}

export function authenticate(required = true) {
  return (req: Request, res: Response, next: NextFunction) => {
    const header = req.headers.authorization
    if (!header?.startsWith('Bearer ')) {
      if (!required) return next()
      return res.status(401).json(fail('Unauthorized.'))
    }
    try {
      const payload = jwt.verify(header.slice(7), getJwtSecret(), {
        issuer: process.env.JWT_ISSUER || 'TamilCompetitionsHub',
        audience: process.env.JWT_AUDIENCE || 'TamilCompetitionsHub.Client',
      }) as jwt.JwtPayload

      const userId = Number(payload.UserId ?? payload.sub)
      if (!userId) {
        return res.status(401).json(fail('Unauthorized.'))
      }

      req.user = {
        userId,
        role: String(payload.Role || payload.role || ''),
        username: String(payload.Username || ''),
        name: String(payload.Name || ''),
        districtId: payload.DistrictId != null ? Number(payload.DistrictId) : null,
        volunteerCode: payload.VolunteerCode ? String(payload.VolunteerCode) : null,
        mustChangePassword: String(payload.MustChangePassword) === 'true',
      }
      return next()
    } catch {
      return res.status(401).json(fail('Unauthorized.'))
    }
  }
}

export function requireRoles(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) return res.status(401).json(fail('Unauthorized.'))
    if (!roles.includes(req.user.role)) {
      return res.status(403).json(fail('Forbidden.'))
    }
    return next()
  }
}
