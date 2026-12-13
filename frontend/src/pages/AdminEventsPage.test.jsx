import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { AuthProvider } from '../auth'
import AdminEventsPage from './AdminEventsPage'

// unsigned stand-in token: the page only reads its role; the real backend checks signatures
const fakeToken = (claims) => `x.${btoa(JSON.stringify(claims))}.x`

const events = [
  { id: 1, name: 'Indie Night', venue: 'Blue Frog, Mumbai', date: '2099-01-20T13:30:00.000Z', price: 499, totalSeats: 200, seatsLeft: 198 },
  { id: 2, name: 'Comedy Open Mic', venue: 'The Habitat, Mumbai', date: '2099-03-14T15:00:00.000Z', price: 349, totalSeats: 120, seatsLeft: 120 },
]

describe('AdminEventsPage', () => {
  beforeEach(() => {
    localStorage.setItem('etb.session', JSON.stringify({ token: fakeToken({ sub: '1', role: 'admin' }), name: 'Admin', email: 'admin@example.com' }))
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, status: 200, json: async () => events })))
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    localStorage.clear()
  })

  test('offers add seats and delete, but no way to edit event details', async () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <AdminEventsPage />
        </AuthProvider>
      </MemoryRouter>,
    )

    expect(await screen.findByLabelText(/seats to add to indie night/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/seats to add to comedy open mic/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /delete indie night/i })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /edit/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /edit/i })).not.toBeInTheDocument()
  })
})
