import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, test } from 'vitest'
import { AuthProvider } from '../auth'
import Layout from './Layout'

// unsigned stand-in token: the header only reads its role
const fakeToken = (claims) => `x.${btoa(JSON.stringify(claims))}.x`

function renderAs(role) {
  localStorage.setItem('etb.session', JSON.stringify({ token: fakeToken({ sub: '1', role }), name: 'Someone', email: 'someone@example.com' }))
  render(
    <MemoryRouter>
      <AuthProvider>
        <Layout />
      </AuthProvider>
    </MemoryRouter>,
  )
}

describe('Layout', () => {
  afterEach(() => localStorage.clear())

  test('admins get Events and Admin tabs, not My bookings', () => {
    renderAs('admin')

    expect(screen.getByRole('link', { name: /events/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /admin/i })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /my bookings/i })).not.toBeInTheDocument()
  })

  test('fans get Events and My bookings tabs, not Admin', () => {
    renderAs('user')

    expect(screen.getByRole('link', { name: /my bookings/i })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /admin/i })).not.toBeInTheDocument()
  })
})
