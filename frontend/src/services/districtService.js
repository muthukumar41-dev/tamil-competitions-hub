import api from './api'

function unwrap(response) {
  const data = response.data
  if (data && typeof data === 'object' && 'data' in data && ('success' in data || data.data !== undefined)) {
    return data.data
  }
  return data
}

export async function getDistricts() {
  const res = await api.get('/districts')
  return unwrap(res) ?? []
}
