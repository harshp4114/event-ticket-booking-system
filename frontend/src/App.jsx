import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router'
import { AuthProvider, useAuth } from './auth'
import Layout from './components/Layout'
import { LoginPage, RegisterPage } from './pages/AuthPages'
import EventsPage from './pages/EventsPage'
import MyBookingsPage from './pages/MyBookingsPage'
import AdminEventsPage from './pages/AdminEventsPage'
import EventFormPage from './pages/EventFormPage'

// every app page needs a login; remember where they were headed
function RequireLogin({ children }) {
  const { user } = useAuth()
  const location = useLocation()
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return children
}

// admin pages; the backend checks the role too, this just hides them
function RequireAdmin({ children }) {
  const { isAdmin } = useAuth()
  return isAdmin ? children : <Navigate to="/" replace />
}

// fan pages; admins can't book, so they go to their panel instead
function RequireFan({ children }) {
  const { isAdmin } = useAuth()
  return isAdmin ? <Navigate to="/admin" replace /> : children
}

function GuestOnly({ children }) {
  const { user } = useAuth()
  return user ? <Navigate to="/" replace /> : children
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<GuestOnly><LoginPage /></GuestOnly>} />
          <Route path="/register" element={<GuestOnly><RegisterPage /></GuestOnly>} />
          <Route element={<RequireLogin><Layout /></RequireLogin>}>
            <Route index element={<EventsPage />} />
            <Route path="bookings" element={<RequireFan><MyBookingsPage /></RequireFan>} />
            <Route path="admin" element={<RequireAdmin><AdminEventsPage /></RequireAdmin>} />
            <Route path="admin/events/new" element={<RequireAdmin><EventFormPage /></RequireAdmin>} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
