import { Navigate, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Contact from './pages/Contact'
import Login from './pages/Login'
import ChangePassword from './pages/ChangePassword'
import VolunteerDashboard from './pages/VolunteerDashboard'
import AdminDashboard from './pages/AdminDashboard'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/volunteer/login" element={<Login role="volunteer" />} />
      <Route path="/admin/login" element={<Login role="admin" />} />
      <Route
        path="/volunteer/change-password"
        element={(
          <ProtectedRoute role="Volunteer">
            <ChangePassword />
          </ProtectedRoute>
        )}
      />
      <Route
        path="/volunteer/*"
        element={(
          <ProtectedRoute role="Volunteer">
            <VolunteerDashboard />
          </ProtectedRoute>
        )}
      />
      <Route
        path="/admin/*"
        element={(
          <ProtectedRoute role="Admin">
            <AdminDashboard />
          </ProtectedRoute>
        )}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
