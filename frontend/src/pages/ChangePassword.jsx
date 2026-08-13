import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import LanguageSwitcher from '../components/LanguageSwitcher'
import { useAuth } from '../context/AuthContext'
import { useTranslation } from '../context/LanguageContext'

export default function ChangePassword() {
  const { changePassword, logout } = useAuth()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (newPassword !== confirmPassword) {
      setError(t('passwordsDoNotMatch'))
      return
    }
    setLoading(true)
    try {
      await changePassword(newPassword, confirmPassword)
      navigate('/volunteer', { replace: true })
    } catch (err) {
      setError(err?.response?.data?.message || t('passwordRulesFailed'))
    } finally {
      setLoading(false)
    }
  }

  function handleLogout() {
    logout()
    navigate('/volunteer/login', { replace: true })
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
            {t('changePassword')}
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            {t('mustChangePasswordHint')}
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t('newPassword')}</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full h-12 px-4 rounded-xl border border-gray-200 text-sm outline-none focus:ring-2 focus:border-transparent transition-all"
                placeholder={t('atLeast12Chars')}
                autoComplete="new-password"
                required
                minLength={12}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t('confirmNewPassword')}</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full h-12 px-4 rounded-xl border border-gray-200 text-sm outline-none focus:ring-2 focus:border-transparent transition-all"
                placeholder={t('reenterNewPassword')}
                autoComplete="new-password"
                required
                minLength={12}
              />
            </div>
            <p className="text-xs text-gray-400">
              {t('passwordHint')}
            </p>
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
              {loading ? t('updating') : t('changePassword')}
            </button>
          </form>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-4 w-full text-center text-sm text-gray-500 hover:text-gray-900"
          >
            {t('signOut')}
          </button>
        </div>
      </div>
    </div>
  )
}
