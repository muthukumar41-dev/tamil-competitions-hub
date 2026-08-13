import api from './api'

export async function login(username, password) {
  const { data } = await api.post('/auth/login', { username, password })
  if (data?.data) return data.data
  return data
}

export async function changePassword(newPassword, confirmPassword) {
  const { data } = await api.post('/auth/change-password', {
    newPassword,
    confirmPassword,
  })
  if (data?.data) return data.data
  return data
}
