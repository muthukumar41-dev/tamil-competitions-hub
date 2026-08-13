import axios from 'axios'

/**
 * Prefer VITE_API_BASE_URL (may already include /api).
 * Fallback: VITE_API_URL as origin, then append /api.
 * Production on Vercel: same-origin /api when unset.
 */
function resolveApiBase() {
  const baseUrl = import.meta.env.VITE_API_BASE_URL
  if (baseUrl && String(baseUrl).trim()) {
    return String(baseUrl).replace(/\/$/, '')
  }
  const root = import.meta.env.VITE_API_URL
  if (root && String(root).trim()) {
    return `${String(root).replace(/\/$/, '')}/api`
  }
  // Same-origin API (Vercel monorepo) or local default
  if (typeof window !== 'undefined' && window.location?.origin) {
    const host = window.location.hostname
    if (host === 'localhost' || host === '127.0.0.1') {
      return 'http://localhost:5000/api'
    }
    return `${window.location.origin}/api`
  }
  return 'http://localhost:5000/api'
}

const API_BASE = resolveApiBase()
const API_ROOT = API_BASE.replace(/\/api\/?$/, '') || API_BASE
const api = axios.create({
  baseURL: API_BASE,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('tch_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export default api
export { API_BASE, API_ROOT }
