import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test, vi } from 'vitest'
import BookingCard from './BookingCard'

const day = 24 * 60 * 60 * 1000
const booking = (overrides, eventOverrides) => ({
  id: 7,
  ticketCount: 2,
  totalPrice: 998,
  status: 'confirmed',
  bookedAt: new Date().toISOString(),
  event: {
    id: 1,
    name: 'Indie Night',
    venue: 'Blue Frog, Mumbai',
    date: new Date(Date.now() + 30 * day).toISOString(),
    price: 499,
    ...eventOverrides,
  },
  ...overrides,
})

describe('BookingCard', () => {
  test('lets the user cancel a confirmed booking for an event still ahead', async () => {
    const onCancel = vi.fn()
    const confirmed = booking()
    render(<BookingCard booking={confirmed} onCancel={onCancel} />)

    await userEvent.click(screen.getByRole('button', { name: /cancel/i }))

    expect(onCancel).toHaveBeenCalledWith(confirmed)
  })

  test.each([
    ['already cancelled', booking({ status: 'cancelled' })],
    ['event cancelled by an admin', booking({ status: 'event_cancelled' })],
    ['event has started', booking({}, { date: new Date(Date.now() - day).toISOString() })],
  ])('shows no Cancel when the booking is %s', (_label, b) => {
    render(<BookingCard booking={b} onCancel={() => {}} />)

    expect(screen.queryByRole('button', { name: /cancel/i })).not.toBeInTheDocument()
  })
})
