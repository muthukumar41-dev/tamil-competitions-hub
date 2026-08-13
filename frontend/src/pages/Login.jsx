import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import LanguageSwitcher from '../components/LanguageSwitcher'
import { useAuth } from '../context/AuthContext'
import { useTranslation } from '../context/LanguageContext'

export default function Login({ role }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const { t } = useTranslation()
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const user = await login(username.trim(), password)
      const userRole = (user.role || '').toLowerCase()
      const expected = role === 'admin' ? 'admin' : 'volunteer'
      if (userRole !== expected) {
        setError(role === 'admin' ? t('wrongLoginRoleAdmin') : t('wrongLoginRoleVolunteer'))
        setLoading(false)
        return
      }
      if (userRole === 'volunteer' && user.mustChangePassword) {
        navigate('/volunteer/change-password', { replace: true })
      } else {
        navigate(role === 'admin' ? '/admin' : '/volunteer', { replace: true })
      }
    } catch (err) {
      const msg = err?.response?.data?.message
      setError(msg || t('invalidCredentials'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="flex justify-end mb-4">
          <LanguageSwitcher />
        </div>
        <div className="text-center mb-8">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center text-white font-black text-base mx-auto mb-4"
            style={{ background: '#C62828' }}
          >
            {t('brandTamil')}
          </div>
          <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: 'DM Sans, Noto Sans Tamil, sans-serif' }}>
            {role === 'admin' ? t('adminLogin') : t('volunteerLogin')}
          </h1>
          <p className="text-gray-500 text-sm mt-1">{t('platformName')}</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t('username')}</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full h-12 px-4 rounded-xl border border-gray-200 text-sm outline-none focus:ring-2 focus:border-transparent transition-all"
                style={{ '--tw-ring-color': '#C62828' }}
                placeholder={t('enterUsername')}
                autoComplete="username"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t('password')}</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-12 px-4 rounded-xl border border-gray-200 text-sm outline-none focus:ring-2 focus:border-transparent transition-all"
                placeholder="••••••••"
                autoComplete="current-password"
                required
              />
            </div>
            {error && (
              <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-xl font-bold text-white text-sm transition-all hover:opacity-90 active:scale-95 disabled:opacity-60"
              style={{ background: '#C62828' }}
            >
              {loading ? t('signingIn') : t('signIn')}
            </button>
          </form>
          <p className="text-center text-xs text-gray-400 mt-5 bg-gray-50 rounded-lg py-2.5 px-3">
            {t('contactAdminForCredentials')}
          </p>
        </div>

        <Link to="/" className="mt-6 block w-full text-center text-sm text-gray-500 hover:text-gray-900 transition-colors">
          {t('backToHome')}
        </Link>

        {role === 'volunteer' && (
          <p className="text-center text-sm text-gray-500 mt-3">
            {t('adminQuestion')}{' '}
            <Link to="/admin/login" className="font-semibold" style={{ color: '#C62828' }}>
              {t('switchToAdminLogin')}
            </Link>
          </p>
        )}
      </div>
    </div>
  )
}
