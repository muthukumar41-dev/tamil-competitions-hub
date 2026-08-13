import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children, role }) {
  const { isAuthenticated, user } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    const loginPath = role === 'Admin' ? '/admin/login' : '/volunteer/login'
    return <Navigate to={loginPath} replace state={{ from: location }} />
  }

  const userRole = (user?.role || '').toLowerCase()
  const required = (role || '').toLowerCase()
  if (required && userRole !== required) {
    const loginPath = required === 'admin' ? '/admin/login' : '/volunteer/login'
    return <Navigate to={loginPath} replace />
  }

  const onChangePasswordPage = location.pathname === '/volunteer/change-password'
  if (userRole === 'volunteer' && user?.mustChangePassword && !onChangePasswordPage) {
    return <Navigate to="/volunteer/change-password" replace />
  }

  if (userRole === 'volunteer' && !user?.mustChangePassword && onChangePasswordPage) {
    return <Navigate to="/volunteer" replace />
  }

  return children
}
