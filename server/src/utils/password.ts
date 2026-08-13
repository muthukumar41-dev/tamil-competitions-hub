import { randomInt } from 'node:crypto'
import bcrypt from 'bcryptjs'

const UPPER = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
const LOWER = 'abcdefghijkmnopqrstuvwxyz'
const DIGITS = '23456789'
const SPECIAL = '!@#$%&*?'
const ALL = UPPER + LOWER + DIGITS + SPECIAL

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12)
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  if (!password || !hash) return false
  try {
    return await bcrypt.compare(password, hash)
  } catch {
    return false
  }
}

export function generateTemporaryPassword(length = 12): string {
  const len = Math.max(12, length)
  const chars: string[] = [
    UPPER[randomInt(UPPER.length)],
    LOWER[randomInt(LOWER.length)],
    DIGITS[randomInt(DIGITS.length)],
    SPECIAL[randomInt(SPECIAL.length)],
  ]
  for (let i = 4; i < len; i++) chars.push(ALL[randomInt(ALL.length)])
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomInt(i + 1)
    ;[chars[i], chars[j]] = [chars[j], chars[i]]
  }
  return chars.join('')
}

export function validatePasswordRules(password?: string | null): string | null {
  if (!password || password.length < 12) {
    return 'Password does not meet the required security rules.'
  }
  const hasUpper = /[A-Z]/.test(password)
  const hasLower = /[a-z]/.test(password)
  const hasDigit = /\d/.test(password)
  const hasSpecial = /[^A-Za-z0-9]/.test(password)
  if (!hasUpper || !hasLower || !hasDigit || !hasSpecial) {
    return 'Password does not meet the required security rules.'
  }
  return null
}

export function formatVolunteerId(sequence: number): string {
  return `VOL${String(sequence).padStart(3, '0')}`
}

export function usernameFromVolunteerId(volunteerId: string): string {
  return volunteerId.trim().toLowerCase()
}
