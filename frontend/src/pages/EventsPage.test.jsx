import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { AuthProvider } from '../auth'
import EventsPage from './EventsPage'

// unsigned stand-in token: the page only reads its role; the real backend checks signatures
const fakeToken = (claims) => `x.${btoa(JSON.stringify(claims))}.x`

const events = [
  { id: 1, name: 'Indie Night', venue: 'Blue Frog, Mumbai', date: '2099-01-20T13:30:00.000Z', price: 499, totalSeats: 200, seatsLeft: 198 },
  { id: 2, name: 'Comedy Open Mic', venue: 'The Habitat, Mumbai', date: '2099-03-14T15:00:00.000Z', price: 349, totalSeats: 120, seatsLeft: 120 },
]

function renderAs(role) {
  localStorage.setItem('etb.session', JSON.stringify({ token: fakeToken({ sub: '1', role }), name: 'Someone', email: 'someone@example.com' }))
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, status: 200, json: async () => events })))
  render(
    <MemoryRouter>
      <AuthProvider>
        <EventsPage />
      </AuthProvider>
    </MemoryRouter>,
  )
}

describe('EventsPage', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    localStorage.clear()
  })

  test('shows admins every event but no way to book', async () => {
    renderAs('admin')

    expect(await screen.findByRole('heading', { name: /indie night/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /comedy open mic/i })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /book/i })).not.toBeInTheDocument()
    expect(screen.queryByLabelText(/tickets/i)).not.toBeInTheDocument()
  })

  test('still lets fans book', async () => {
    renderAs('user')

    expect(await screen.findByRole('button', { name: /book indie night/i })).toBeEnabled()
  })
})
