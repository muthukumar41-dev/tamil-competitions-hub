import api from './api'

function unwrap(response) {
  const data = response.data
  if (data && typeof data === 'object' && 'data' in data && ('success' in data || data.data !== undefined)) {
    return data.data
  }
  return data
}

export async function getVolunteers() {
  const res = await api.get('/volunteers')
  return unwrap(res) ?? []
}

export async function getVolunteer(id) {
  const res = await api.get(`/volunteers/${id}`)
  return unwrap(res)
}

export async function createVolunteer(payload) {
  const res = await api.post('/volunteers', payload)
  return unwrap(res)
}

export async function updateVolunteer(id, payload) {
  const res = await api.put(`/volunteers/${id}`, payload)
  return unwrap(res)
}

export async function resetVolunteerPassword(id) {
  const res = await api.post(`/volunteers/${id}/reset-password`)
  return unwrap(res)
}

export async function activateVolunteer(id) {
  const res = await api.put(`/volunteers/${id}/activate`)
  return unwrap(res)
}

export async function deactivateVolunteer(id) {
  const res = await api.put(`/volunteers/${id}/deactivate`)
  return unwrap(res)
}

export async function deleteVolunteer(id) {
  const res = await api.delete(`/volunteers/${id}`)
  return unwrap(res)
}
