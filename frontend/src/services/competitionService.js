import api, { API_BASE } from './api'

function unwrap(response) {
  const data = response.data
  if (data && typeof data === 'object' && 'data' in data && ('success' in data || Array.isArray(data.data) || data.data !== undefined)) {
    return data.data
  }
  return data
}

/**
 * Public competitions (active only).
 * filter: '' | 'all' | 'state' | districtId number/string
 */
export async function getCompetitions(filter) {
  const params = {}
  if (filter === 'state' || filter === 'State') {
    params.scope = 'State'
  } else if (filter && filter !== 'all' && filter !== '') {
    params.districtId = filter
  }
  const res = await api.get('/competitions', { params })
  return unwrap(res) ?? []
}

export async function getAdminCompetitions() {
  const res = await api.get('/competitions/admin/all')
  return unwrap(res) ?? []
}

export async function getMyCompetitions() {
  const res = await api.get('/competitions/mine')
  return unwrap(res) ?? []
}

export async function createCompetition(formData) {
  const res = await api.post('/competitions', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return unwrap(res)
}

export async function updateCompetition(id, formData) {
  const res = await api.put(`/competitions/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return unwrap(res)
}

export async function deleteCompetition(id) {
  const res = await api.delete(`/competitions/${id}`)
  return unwrap(res)
}

export async function getDashboardStats() {
  try {
    const res = await api.get('/dashboard/stats')
    return unwrap(res)
  } catch (err) {
    if (err?.response?.status === 404) return null
    throw err
  }
}

export function brochureViewUrl(id) {
  return `${API_BASE}/competitions/${id}/brochure`
}

export function brochureDownloadUrl(id) {
  return `${API_BASE}/competitions/${id}/brochure/download`
}
