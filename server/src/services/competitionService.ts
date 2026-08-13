import { prisma } from '../utils/prisma.js'
import { CompetitionScopes, Roles, isValidScope } from '../utils/constants.js'
import { AppError } from '../utils/apiResponse.js'
import {
  dateToYmd,
  formatTimeDisplay,
  isUpcoming,
  parseDateOnly,
  parseTimeToStored,
} from '../utils/dateTime.js'
import { deleteBrochure, readBrochure, saveBrochure } from './blobService.js'

type CompetitionRow = {
  id: number
  competitionName: string
  competitionScope: string
  districtId: number | null
  date: Date
  time: string
  venue: string
  brochurePath: string
  brochureOriginalName: string
  brochureContentType: string
  createdByUserId: number
  createdAt: Date
  updatedAt: Date
  district?: { nameEnglish: string; nameTamil: string } | null
  createdBy?: { name: string; volunteerCode: string | null } | null
}

function brochureTypeOf(c: CompetitionRow): string | null {
  if (c.brochureContentType) {
    return c.brochureContentType.startsWith('image/') ? 'image' : 'pdf'
  }
  if (c.brochurePath) {
    const lower = c.brochurePath.toLowerCase()
    if (lower.endsWith('.jpg') || lower.endsWith('.jpeg') || lower.endsWith('.png')) return 'image'
    return 'pdf'
  }
  return null
}

export function mapCompetition(c: CompetitionRow, apiBase: string) {
  const scope = c.competitionScope || CompetitionScopes.District
  const isState = scope === CompetitionScopes.State
  return {
    competitionId: c.id,
    competitionName: c.competitionName,
    competitionScope: scope,
    districtId: c.districtId,
    districtName: isState ? '' : (c.district?.nameEnglish ?? ''),
    districtNameEnglish: isState ? '' : (c.district?.nameEnglish ?? ''),
    districtNameTamil: isState ? '' : (c.district?.nameTamil ?? ''),
    date: dateToYmd(c.date),
    time: formatTimeDisplay(c.time),
    venue: c.venue,
    brochureUrl: `${apiBase}/api/competitions/${c.id}/brochure`,
    brochureDownloadUrl: `${apiBase}/api/competitions/${c.id}/brochure/download`,
    brochureOriginalName: c.brochureOriginalName,
    brochureType: brochureTypeOf(c),
    brochureContentType: c.brochureContentType,
    createdByVolunteerId: c.createdByUserId,
    createdByVolunteerName: c.createdBy?.name ?? '',
    createdByVolunteerCode: c.createdBy?.volunteerCode ?? null,
    createdAt: c.createdAt,
    updatedAt: c.updatedAt,
  }
}

const include = {
  district: true,
  createdBy: true,
} as const

function validateRequest(name: string, date: string, time: string, venue: string) {
  if (!name?.trim()) throw new AppError('Competition name is required.', 400)
  if (!date?.trim()) throw new AppError('Date is required.', 400)
  if (!time?.trim()) throw new AppError('Time is required.', 400)
  if (!venue?.trim()) throw new AppError('Venue is required.', 400)
}

export async function getPublic(scope?: string | null, districtId?: number | null) {
  const all = await prisma.competition.findMany({
    include,
    orderBy: [{ date: 'asc' }, { time: 'asc' }],
  })
  let list = all.filter((c) => isUpcoming(c.date, c.time))
  if (scope === CompetitionScopes.State) {
    list = list.filter((c) => c.competitionScope === CompetitionScopes.State)
  } else if (districtId) {
    list = list.filter(
      (c) => c.competitionScope === CompetitionScopes.District && c.districtId === districtId,
    )
  }
  return list
}

export async function getAdminAll(scope?: string | null, districtId?: number | null) {
  const all = await prisma.competition.findMany({
    include,
    orderBy: [{ date: 'desc' }, { time: 'desc' }],
  })
  if (scope === CompetitionScopes.State) {
    return all.filter((c) => c.competitionScope === CompetitionScopes.State)
  }
  if (districtId) {
    return all.filter(
      (c) => c.competitionScope === CompetitionScopes.District && c.districtId === districtId,
    )
  }
  return all
}

export async function getById(id: number) {
  return prisma.competition.findUnique({ where: { id }, include })
}

export async function getMine(userId: number) {
  return prisma.competition.findMany({
    where: { createdByUserId: userId },
    include,
    orderBy: { createdAt: 'desc' },
  })
}

export async function createCompetition(input: {
  competitionName: string
  competitionScope: string
  date: string
  time: string
  venue: string
  brochure?: Express.Multer.File | null
  userId: number
  role: string
  jwtDistrictId: number | null
}) {
  validateRequest(input.competitionName, input.date, input.time, input.venue)
  const scope = (input.competitionScope || CompetitionScopes.District).trim()
  if (!isValidScope(scope)) {
    throw new AppError('Competition scope must be District or State.', 400)
  }

  const user = await prisma.user.findUnique({ where: { id: input.userId } })
  if (!user) throw new AppError('User not found.', 400)
  if (user.status !== 'Active') {
    throw new AppError('Inactive users cannot create competitions.', 403)
  }

  let districtId: number | null = null
  if (scope === CompetitionScopes.State) {
    if (input.role !== Roles.Volunteer && input.role !== Roles.Admin) {
      throw new AppError('Not allowed to create state-level competitions.', 403)
    }
  } else {
    if (input.role !== Roles.Volunteer) {
      throw new AppError('Only volunteers can create district competitions.', 403)
    }
    if (!input.jwtDistrictId || input.jwtDistrictId <= 0) {
      throw new AppError('District claim missing.', 403)
    }
    if (user.districtId !== input.jwtDistrictId) {
      throw new AppError('District mismatch.', 403)
    }
    const district = await prisma.district.findUnique({ where: { id: input.jwtDistrictId } })
    if (!district) throw new AppError('District not found.', 400)
    districtId = district.id
  }

  if (!input.brochure) {
    throw new AppError('Please upload a valid PDF or image file.', 400)
  }
  const saved = await saveBrochure(input.brochure)
  const date = parseDateOnly(input.date)
  const time = parseTimeToStored(input.time)

  const created = await prisma.competition.create({
    data: {
      competitionName: input.competitionName.trim(),
      competitionScope: scope,
      districtId,
      date,
      time,
      venue: input.venue.trim(),
      brochurePath: saved.pathOrUrl,
      brochureOriginalName: saved.originalName,
      brochureContentType: saved.contentType,
      createdByUserId: input.userId,
    },
    include,
  })
  return created
}

export async function updateCompetition(input: {
  id: number
  competitionName: string
  date: string
  time: string
  venue: string
  brochure?: Express.Multer.File | null
  userId: number
}) {
  validateRequest(input.competitionName, input.date, input.time, input.venue)
  const entity = await prisma.competition.findUnique({ where: { id: input.id } })
  if (!entity) throw new AppError('Competition not found.', 404)
  if (entity.createdByUserId !== input.userId) {
    throw new AppError('You can only update your own competitions.', 403)
  }

  let brochurePath = entity.brochurePath
  let brochureOriginalName = entity.brochureOriginalName
  let brochureContentType = entity.brochureContentType
  const oldPath = entity.brochurePath

  if (input.brochure && input.brochure.size > 0) {
    const saved = await saveBrochure(input.brochure)
    brochurePath = saved.pathOrUrl
    brochureOriginalName = saved.originalName
    brochureContentType = saved.contentType
    await deleteBrochure(oldPath)
  }

  return prisma.competition.update({
    where: { id: input.id },
    data: {
      competitionName: input.competitionName.trim(),
      date: parseDateOnly(input.date),
      time: parseTimeToStored(input.time),
      venue: input.venue.trim(),
      brochurePath,
      brochureOriginalName,
      brochureContentType,
    },
    include,
  })
}

export async function deleteCompetition(id: number, userId: number) {
  const entity = await prisma.competition.findUnique({ where: { id } })
  if (!entity) throw new AppError('Competition not found.', 404)
  if (entity.createdByUserId !== userId) {
    throw new AppError('You can only delete your own competitions.', 403)
  }
  await deleteBrochure(entity.brochurePath)
  await prisma.competition.delete({ where: { id } })
}

export async function getBrochure(id: number) {
  const entity = await prisma.competition.findUnique({ where: { id } })
  if (!entity?.brochurePath) return null
  const file = await readBrochure(entity.brochurePath)
  if (!file) return null
  return {
    buffer: file.buffer,
    contentType: file.contentType || entity.brochureContentType || 'application/octet-stream',
    fileName: entity.brochureOriginalName || 'brochure',
  }
}

export async function getDashboardStats() {
  const [totalCompetitions, totalVolunteers, totalDistricts, all] = await Promise.all([
    prisma.competition.count(),
    prisma.user.count({ where: { role: Roles.Volunteer, status: 'Active' } }),
    prisma.district.count(),
    prisma.competition.findMany({ select: { date: true, time: true } }),
  ])
  return {
    totalCompetitions,
    totalVolunteers,
    totalDistricts,
    upcomingCompetitions: all.filter((c) => isUpcoming(c.date, c.time)).length,
  }
}
