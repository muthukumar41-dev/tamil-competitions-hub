import { prisma } from '../utils/prisma.js'
import { Roles } from '../utils/constants.js'
import { AppError } from '../utils/apiResponse.js'
import {
  generateTemporaryPassword,
  hashPassword,
  verifyPassword,
  validatePasswordRules,
  formatVolunteerId,
  usernameFromVolunteerId,
} from '../utils/password.js'
import { signToken, type AuthUser } from '../middleware/auth.js'

function toAuthUser(user: {
  id: number
  role: string
  username: string
  name: string
  districtId: number | null
  volunteerCode: string | null
  mustChangePassword: boolean
}): AuthUser {
  return {
    userId: user.id,
    role: user.role,
    username: user.username,
    name: user.name,
    districtId: user.districtId,
    volunteerCode: user.volunteerCode,
    mustChangePassword: user.mustChangePassword,
  }
}

function loginPayload(user: {
  id: number
  role: string
  username: string
  name: string
  districtId: number | null
  volunteerCode: string | null
  mustChangePassword: boolean
  district?: { nameEnglish: string; nameTamil: string } | null
}) {
  const auth = toAuthUser(user)
  return {
    token: signToken(auth),
    role: user.role,
    name: user.name,
    username: user.username,
    userId: user.id,
    volunteerId: user.role === Roles.Volunteer ? user.id : null,
    volunteerCode: user.volunteerCode,
    districtId: user.districtId,
    districtName: user.district?.nameEnglish ?? null,
    districtNameEnglish: user.district?.nameEnglish ?? null,
    districtNameTamil: user.district?.nameTamil ?? null,
    mustChangePassword: user.mustChangePassword,
  }
}

export async function login(username: string, password: string) {
  if (!username?.trim() || !password) return null

  const user = await prisma.user.findUnique({
    where: { username: username.trim().toLowerCase() },
    include: { district: true },
  })
  if (!user) return null

  const valid = await verifyPassword(password, user.passwordHash)
  if (!valid) return null

  if (user.status !== 'Active') {
    throw new AppError('Your account is inactive. Please contact the administrator.', 401)
  }

  return loginPayload(user)
}

export async function changePasswordAndRelogin(
  userId: number,
  newPassword: string,
  confirmPassword: string,
) {
  if (!newPassword?.trim() || !confirmPassword?.trim()) {
    throw new AppError('New passwords do not match.', 400)
  }
  if (newPassword !== confirmPassword) {
    throw new AppError('New passwords do not match.', 400)
  }
  const ruleError = validatePasswordRules(newPassword)
  if (ruleError) throw new AppError(ruleError, 400)

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { district: true },
  })
  if (!user) throw new AppError('Unable to change password.', 400)

  if (await verifyPassword(newPassword, user.passwordHash)) {
    throw new AppError('New password must be different from the temporary password.', 400)
  }

  const passwordHash = await hashPassword(newPassword)
  const updated = await prisma.user.update({
    where: { id: userId },
    data: { passwordHash, mustChangePassword: false },
    include: { district: true },
  })

  return loginPayload(updated)
}

export async function allocateVolunteerSequence(): Promise<number> {
  const updated = await prisma.idSequence.upsert({
    where: { name: 'Volunteer' },
    create: { name: 'Volunteer', value: 1 },
    update: { value: { increment: 1 } },
  })
  return updated.value
}

export { generateTemporaryPassword, hashPassword, formatVolunteerId, usernameFromVolunteerId, toAuthUser }
