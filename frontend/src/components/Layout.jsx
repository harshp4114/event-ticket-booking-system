import { NavLink, Outlet } from 'react-router'
import { useAuth } from '../auth'
import { titleCase } from '../format'
import { Button } from './ui'

const tabClass = ({ isActive }) =>
  `billing-label whitespace-nowrap border-b-3 pb-1 transition-colors ${
    isActive ? 'border-sun text-white' : 'border-transparent text-lilac hover:text-white'
  }`

export default function Layout() {
  const { user, isAdmin, logout } = useAuth()

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-ultra-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-3 px-4 py-4 sm:px-8">
          <NavLink to="/" className="display text-2xl text-sun no-underline">
            Event Ticket Booking
          </NavLink>
          <nav aria-label="Main" className="order-3 flex w-full gap-6 overflow-x-auto sm:order-none sm:w-auto">
            <NavLink to="/" end className={tabClass}>
              Events
            </NavLink>
            {/* admins can't book, so they have no bookings page */}
            {!isAdmin && (
              <NavLink to="/bookings" className={tabClass}>
                My bookings
              </NavLink>
            )}
            {isAdmin && (
              <NavLink to="/admin" className={tabClass}>
                Admin
              </NavLink>
            )}
          </nav>
          <div className="ml-auto flex items-center gap-4 text-sm">
            {/* sessions saved before names were sent fall back to the email */}
            <span className="hidden max-w-64 truncate text-lilac md:inline">
              Welcome, <span className="font-bold text-white">{user.name ? titleCase(user.name) : user.email}</span>
            </span>
            <Button look="ghost" onClick={logout} className="h-9 px-4 text-xs text-white">
              Log out
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 sm:px-8">
        <Outlet />
      </main>
    </div>
  )
}
