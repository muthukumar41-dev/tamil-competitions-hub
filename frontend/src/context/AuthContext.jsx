import { createContext, useContext, useMemo, useState, useCallback } from 'react'
import { login as loginApi, changePassword as changePasswordApi } from '../services/authService'

const AuthContext = createContext(null)

const TOKEN_KEY = 'tch_token'
const USER_KEY = 'tch_user'

function mapUser(result) {
  return {
    userId: result.userId,
    role: result.role,
    username: result.username,
    name: result.name,
    volunteerId: result.volunteerId ?? result.userId,
    volunteerCode: result.volunteerCode ?? null,
    districtId: result.districtId ?? null,
    districtName: result.districtName ?? null,
    districtNameEnglish: result.districtNameEnglish ?? result.districtName ?? null,
    districtNameTamil: result.districtNameTamil ?? null,
    mustChangePassword: Boolean(result.mustChangePassword),
  }
}

function readStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function persistSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY))
  const [user, setUser] = useState(() => readStoredUser())

  const login = useCallback(async (username, password) => {
    const result = await loginApi(username, password)
    const nextUser = mapUser(result)
    persistSession(result.token, nextUser)
    setToken(result.token)
    setUser(nextUser)
    return nextUser
  }, [])

  const applyAuthResult = useCallback((result) => {
    const nextUser = mapUser(result)
    persistSession(result.token, nextUser)
    setToken(result.token)
    setUser(nextUser)
    return nextUser
  }, [])

  const changePassword = useCallback(async (newPassword, confirmPassword) => {
    const result = await changePasswordApi(newPassword, confirmPassword)
    return applyAuthResult(result)
  }, [applyAuthResult])

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setToken(null)
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token && user),
      login,
      logout,
      changePassword,
    }),
    [token, user, login, logout, changePassword],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
