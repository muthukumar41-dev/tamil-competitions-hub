export function formatDate(d) {
  if (!d) return ''
  const dt = new Date(d)
  if (Number.isNaN(dt.getTime())) return d
  return dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })
}

/** Formats TimeOnly / TimeSpan / "HH:mm:ss" / "HH:mm" to readable "10:00 AM" */
export function formatTime(t) {
  if (!t && t !== 0) return ''
  if (typeof t === 'string' && /am|pm/i.test(t)) return t

  let hours
  let minutes

  if (typeof t === 'string') {
    const parts = t.split(':')
    hours = parseInt(parts[0], 10)
    minutes = parseInt(parts[1] ?? '0', 10)
  } else if (typeof t === 'object' && t !== null) {
    hours = t.hours ?? t.Hours ?? 0
    minutes = t.minutes ?? t.Minutes ?? 0
  } else {
    return String(t)
  }

  if (Number.isNaN(hours) || Number.isNaN(minutes)) return String(t)

  const period = hours >= 12 ? 'PM' : 'AM'
  const h12 = hours % 12 || 12
  return `${h12}:${String(minutes).padStart(2, '0')} ${period}`
}

/** Convert display/API time to HTML time input value (HH:mm) */
export function toTimeInputValue(t) {
  if (!t) return ''
  if (typeof t === 'string') {
    if (/am|pm/i.test(t)) {
      const match = t.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i)
      if (!match) return ''
      let h = parseInt(match[1], 10)
      const m = match[2]
      const period = match[3].toUpperCase()
      if (period === 'PM' && h !== 12) h += 12
      if (period === 'AM' && h === 12) h = 0
      return `${String(h).padStart(2, '0')}:${m}`
    }
    const parts = t.split(':')
    return `${parts[0].padStart(2, '0')}:${(parts[1] ?? '00').padStart(2, '0')}`
  }
  return ''
}

/** Convert date string to YYYY-MM-DD for date inputs */
export function toDateInputValue(d) {
  if (!d) return ''
  if (/^\d{4}-\d{2}-\d{2}/.test(d)) return d.slice(0, 10)
  const dt = new Date(d)
  if (Number.isNaN(dt.getTime())) return ''
  return dt.toISOString().slice(0, 10)
}

const ALLOWED_BROCHURE_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'application/pdf',
])

const ALLOWED_BROCHURE_EXT = /\.(png|jpe?g|pdf)$/i
const MAX_BROCHURE_BYTES = 10 * 1024 * 1024

/** Client-side brochure validation. Returns error message or null. */
export function validateBrochureFile(file, { required = false } = {}) {
  if (!file) {
    return required ? 'Brochure file is required.' : null
  }
  const typeOk = ALLOWED_BROCHURE_TYPES.has(file.type) || ALLOWED_BROCHURE_EXT.test(file.name)
  if (!typeOk) {
    return 'Invalid file type. Please upload PNG, JPG, or PDF.'
  }
  if (file.size > MAX_BROCHURE_BYTES) {
    return 'File is too large. Maximum size is 10MB.'
  }
  return null
}
