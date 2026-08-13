export function indiaNow(): Date {
  return new Date(
    new Date().toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }),
  )
}

export function formatTimeDisplay(time: string): string {
  const raw = time.trim()
  const ampm = raw.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i)
  if (ampm) {
    const h = Number(ampm[1])
    const m = ampm[2]
    const period = ampm[3].toUpperCase()
    return `${h}:${m} ${period}`
  }
  const hhmm = raw.match(/^(\d{1,2}):(\d{2})$/)
  if (hhmm) {
    let h = Number(hhmm[1])
    const m = hhmm[2]
    const period = h >= 12 ? 'PM' : 'AM'
    if (h === 0) h = 12
    else if (h > 12) h -= 12
    return `${h}:${m} ${period}`
  }
  return raw
}

export function parseDateOnly(date: string): Date {
  const trimmed = date.trim()
  const m = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!m) throw new Error('Invalid date. Use yyyy-MM-dd.')
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])))
  if (Number.isNaN(d.getTime())) throw new Error('Invalid date. Use yyyy-MM-dd.')
  return d
}

export function parseTimeToStored(time: string): string {
  const t = time.trim()
  const formats = [
    /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i,
    /^(\d{1,2}):(\d{2})(AM|PM)$/i,
    /^(\d{1,2}):(\d{2})$/,
  ]
  for (const re of formats) {
    const m = t.match(re)
    if (!m) continue
    if (m[3]) {
      let h = Number(m[1])
      const min = m[2]
      const period = m[3].toUpperCase()
      if (h < 1 || h > 12) throw new Error('Invalid time. Use formats like 10:00 AM.')
      return `${h}:${min} ${period}`
    }
    const h = Number(m[1])
    const min = m[2]
    if (h < 0 || h > 23) throw new Error('Invalid time. Use formats like 10:00 AM.')
    const period = h >= 12 ? 'PM' : 'AM'
    let display = h % 12
    if (display === 0) display = 12
    return `${display}:${min} ${period}`
  }
  throw new Error('Invalid time. Use formats like 10:00 AM.')
}

/** Compare competition date+time against India "now". Returns true if still upcoming. */
export function isUpcoming(date: Date, timeStored: string, now = indiaNow()): boolean {
  const y = date.getUTCFullYear()
  const mo = date.getUTCMonth()
  const d = date.getUTCDate()

  const m = timeStored.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i)
  let hours = 0
  let minutes = 0
  if (m) {
    hours = Number(m[1])
    minutes = Number(m[2])
    const period = m[3].toUpperCase()
    if (period === 'PM' && hours < 12) hours += 12
    if (period === 'AM' && hours === 12) hours = 0
  }

  const comp = new Date(y, mo, d, hours, minutes, 0, 0)
  // Compare using local calendar components of India-now
  const nowLocal = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    now.getHours(),
    now.getMinutes(),
    now.getSeconds(),
  )
  return comp.getTime() > nowLocal.getTime()
}

export function dateToYmd(date: Date): string {
  const y = date.getUTCFullYear()
  const m = String(date.getUTCMonth() + 1).padStart(2, '0')
  const d = String(date.getUTCDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}
