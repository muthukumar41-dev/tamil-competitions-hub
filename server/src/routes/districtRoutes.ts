import { Router } from 'express'
import { ok } from '../utils/apiResponse.js'
import { prisma } from '../utils/prisma.js'

const router = Router()

router.get('/', async (_req, res, next) => {
  try {
    const districts = await prisma.district.findMany({ orderBy: { nameEnglish: 'asc' } })
    return res.json(
      ok(
        districts.map((d) => ({
          districtId: d.id,
          nameEnglish: d.nameEnglish,
          nameTamil: d.nameTamil,
          districtName: d.nameEnglish,
        })),
      ),
    )
  } catch (err) {
    return next(err)
  }
})

export default router
