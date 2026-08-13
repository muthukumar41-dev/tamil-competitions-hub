import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

const DISTRICTS: Array<[string, string]> = [
  ['Ariyalur', 'அரியலூர்'],
  ['Chengalpattu', 'செங்கல்பட்டு'],
  ['Chennai', 'சென்னை'],
  ['Coimbatore', 'கோயம்புத்தூர்'],
  ['Cuddalore', 'கடலூர்'],
  ['Dharmapuri', 'தர்மபுரி'],
  ['Dindigul', 'திண்டுக்கல்'],
  ['Erode', 'ஈரோடு'],
  ['Kallakurichi', 'கள்ளக்குறிச்சி'],
  ['Kancheepuram', 'காஞ்சிபுரம்'],
  ['Kanyakumari', 'கன்னியாகுமரி'],
  ['Karur', 'கரூர்'],
  ['Krishnagiri', 'கிருஷ்ணகிரி'],
  ['Madurai', 'மதுரை'],
  ['Mayiladuthurai', 'மயிலாடுதுறை'],
  ['Nagapattinam', 'நாகப்பட்டினம்'],
  ['Namakkal', 'நாமக்கல்'],
  ['Nilgiris', 'நீலகிரி'],
  ['Perambalur', 'பெரம்பலூர்'],
  ['Pudukkottai', 'புதுக்கோட்டை'],
  ['Ramanathapuram', 'ராமநாதபுரம்'],
  ['Ranipet', 'ராணிப்பேட்டை'],
  ['Salem', 'சேலம்'],
  ['Sivaganga', 'சிவகங்கை'],
  ['Tenkasi', 'தென்காசி'],
  ['Thanjavur', 'தஞ்சாவூர்'],
  ['Theni', 'தேனி'],
  ['Thoothukudi', 'தூத்துக்குடி'],
  ['Tiruchirappalli', 'திருச்சிராப்பள்ளி'],
  ['Tirunelveli', 'திருநெல்வேலி'],
  ['Tirupathur', 'திருப்பத்தூர்'],
  ['Tiruppur', 'திருப்பூர்'],
  ['Tiruvallur', 'திருவள்ளூர்'],
  ['Tiruvannamalai', 'திருவண்ணாமலை'],
  ['Tiruvarur', 'திருவாரூர்'],
  ['Vellore', 'வேலூர்'],
  ['Villupuram', 'விழுப்புரம்'],
  ['Virudhunagar', 'விருதுநகர்'],
]

async function main() {
  for (const [nameEnglish, nameTamil] of DISTRICTS) {
    const existing = await prisma.district.findFirst({ where: { nameEnglish } })
    if (!existing) {
      await prisma.district.create({ data: { nameEnglish, nameTamil } })
    } else if (!existing.nameTamil) {
      await prisma.district.update({
        where: { id: existing.id },
        data: { nameTamil },
      })
    }
  }

  await prisma.idSequence.upsert({
    where: { name: 'Volunteer' },
    create: { name: 'Volunteer', value: 0 },
    update: {},
  })

  const adminUsername = (process.env.ADMIN_USERNAME || 'admin').trim().toLowerCase()
  const adminPassword = process.env.ADMIN_PASSWORD
  if (!adminPassword) {
    console.warn('ADMIN_PASSWORD not set — skipping admin seed.')
  } else {
    const existingAdmin = await prisma.user.findUnique({ where: { username: adminUsername } })
    if (!existingAdmin) {
      await prisma.user.create({
        data: {
          username: adminUsername,
          name: process.env.ADMIN_NAME || 'System Administrator',
          passwordHash: await bcrypt.hash(adminPassword, 12),
          role: 'Admin',
          status: 'Active',
          mustChangePassword: false,
        },
      })
      console.log(`Admin user '${adminUsername}' created.`)
    } else {
      console.log(`Admin user '${adminUsername}' already exists.`)
    }
  }

  console.log(`Seeded ${DISTRICTS.length} districts.`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
