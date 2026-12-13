import { NavLink, Outlet } from 'react-router'
import { useAuth } from '../auth'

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
            <NavLink to="/bookings" className={tabClass}>
              My bookings
            </NavLink>
            {isAdmin && (
              <NavLink to="/admin" className={tabClass}>
                Admin
              </NavLink>
            )}
          </nav>
          <div className="ml-auto flex items-center gap-4 text-sm">
            <span className="hidden max-w-56 truncate text-lilac md:inline">{user.email}</span>
            <button onClick={logout} className="billing-label text-white underline decoration-sun decoration-2 hover:text-sun">
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 sm:px-8">
        <Outlet />
      </main>
    </div>
  )
}
