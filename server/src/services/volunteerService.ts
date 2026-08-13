import { prisma } from '../utils/prisma.js'
import { Roles } from '../utils/constants.js'
import { AppError } from '../utils/apiResponse.js'
import {
  allocateVolunteerSequence,
  formatVolunteerId,
  generateTemporaryPassword,
  hashPassword,
  usernameFromVolunteerId,
} from './authService.js'

function mapVolunteer(u: {
  id: number
  name: string
  username: string
  volunteerCode: string | null
  districtId: number | null
  status: string
  mustChangePassword: boolean
  createdAt: Date
  district?: { nameEnglish: string; nameTamil: string } | null
  _count?: { competitions: number }
}) {
  return {
    userId: u.id,
    name: u.name,
    username: u.username,
    volunteerCode: u.volunteerCode,
    districtId: u.districtId,
    districtName: u.district?.nameEnglish ?? null,
    districtNameEnglish: u.district?.nameEnglish ?? null,
    districtNameTamil: u.district?.nameTamil ?? null,
    status: u.status,
    mustChangePassword: u.mustChangePassword,
    createdAt: u.createdAt,
    competitionCount: u._count?.competitions ?? 0,
  }
}

export async function listVolunteers() {
  const list = await prisma.user.findMany({
    where: { role: Roles.Volunteer },
    include: {
      district: true,
      _count: { select: { competitions: true } },
    },
    orderBy: { createdAt: 'desc' },
  })
  return list.map(mapVolunteer)
}

export async function getVolunteer(id: number) {
  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      district: true,
      _count: { select: { competitions: true } },
    },
  })
  if (!user || user.role !== Roles.Volunteer) return null
  return mapVolunteer(user)
}

export async function createVolunteer(name: string, districtId: number) {
  if (!name?.trim()) throw new AppError('Volunteer name is required.', 400)

  const district = await prisma.district.findUnique({ where: { id: districtId } })
  if (!district) throw new AppError('Invalid district.', 400)

  let volunteerId: string
  let username: string
  try {
    const sequence = await allocateVolunteerSequence()
    volunteerId = formatVolunteerId(sequence)
    username = usernameFromVolunteerId(volunteerId)
  } catch {
    throw new AppError('Username generation failed. Please try again.', 400)
  }

  const existingUser = await prisma.user.findFirst({
    where: { OR: [{ username }, { volunteerCode: volunteerId }] },
  })
  if (existingUser) throw new AppError('Username generation failed. Please try again.', 400)

  const temporaryPassword = generateTemporaryPassword()
  const passwordHash = await hashPassword(temporaryPassword)

  const created = await prisma.user.create({
    data: {
      name: name.trim(),
      username,
      passwordHash,
      role: Roles.Volunteer,
      volunteerCode: volunteerId,
      districtId: district.id,
      status: 'Active',
      mustChangePassword: true,
    },
    include: { district: true },
  })

  return {
    userId: created.id,
    volunteerId,
    username,
    temporaryPassword,
    mustChangePassword: true,
    name: created.name,
    districtName: created.district?.nameEnglish ?? district.nameEnglish,
    districtNameEnglish: created.district?.nameEnglish ?? district.nameEnglish,
    districtNameTamil: created.district?.nameTamil ?? district.nameTamil,
    status: created.status,
  }
}

export async function updateVolunteer(
  id: number,
  data: { name: string; districtId: number; status: string },
) {
  const user = await prisma.user.findUnique({ where: { id } })
  if (!user || user.role !== Roles.Volunteer) {
    throw new AppError('Volunteer not found.', 404)
  }
  if (!data.name?.trim()) throw new AppError('Volunteer name is required.', 400)
  if (data.status !== 'Active' && data.status !== 'Inactive') {
    throw new AppError('Status must be Active or Inactive.', 400)
  }
  const district = await prisma.district.findUnique({ where: { id: data.districtId } })
  if (!district) throw new AppError('Invalid district.', 400)

  const updated = await prisma.user.update({
    where: { id },
    data: {
      name: data.name.trim(),
      districtId: district.id,
      status: data.status,
    },
    include: {
      district: true,
      _count: { select: { competitions: true } },
    },
  })
  return mapVolunteer(updated)
}

export async function resetPassword(id: number) {
  const user = await prisma.user.findUnique({ where: { id } })
  if (!user || user.role !== Roles.Volunteer) {
    throw new AppError('Volunteer not found.', 404)
  }
  const temporaryPassword = generateTemporaryPassword()
  await prisma.user.update({
    where: { id },
    data: {
      passwordHash: await hashPassword(temporaryPassword),
      mustChangePassword: true,
    },
  })
  return {
    volunteerId: user.volunteerCode ?? '',
    username: user.username,
    temporaryPassword,
    mustChangePassword: true,
  }
}

export async function setActive(id: number, isActive: boolean) {
  const user = await prisma.user.findUnique({ where: { id } })
  if (!user || user.role !== Roles.Volunteer) {
    throw new AppError('Volunteer not found.', 404)
  }
  const updated = await prisma.user.update({
    where: { id },
    data: { status: isActive ? 'Active' : 'Inactive' },
    include: {
      district: true,
      _count: { select: { competitions: true } },
    },
  })
  return mapVolunteer(updated)
}

export async function deactivateVolunteer(id: number) {
  return setActive(id, false)
}
