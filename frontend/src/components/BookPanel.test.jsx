import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test, vi } from 'vitest'
import BookPanel from './BookPanel'

const day = 24 * 60 * 60 * 1000
const event = (overrides) => ({
  id: 1,
  name: 'Indie Night',
  date: new Date(Date.now() + 30 * day).toISOString(),
  price: 499,
  totalSeats: 200,
  seatsLeft: 142,
  ...overrides,
})

describe('BookPanel', () => {
  test('books the chosen number of tickets for an event on sale', async () => {
    const onBook = vi.fn()
    render(<BookPanel event={event()} onBook={onBook} />)

    await userEvent.selectOptions(screen.getByLabelText(/tickets/i), '3')
    await userEvent.click(screen.getByRole('button', { name: /book/i }))

    expect(onBook).toHaveBeenCalledWith(3)
  })

  test('offers at most the seats left, and never more than 10', () => {
    const { rerender } = render(<BookPanel event={event({ seatsLeft: 3 })} onBook={() => {}} />)
    expect(screen.getAllByRole('option').map((o) => o.value)).toEqual(['1', '2', '3'])

    rerender(<BookPanel event={event({ seatsLeft: 142 })} onBook={() => {}} />)
    expect(screen.getAllByRole('option')).toHaveLength(10)
  })

  test('disables Book when the event is sold out', () => {
    render(<BookPanel event={event({ seatsLeft: 0 })} onBook={() => {}} />)

    expect(screen.getByRole('button', { name: /sold out/i })).toBeDisabled()
    expect(screen.queryByLabelText(/tickets/i)).not.toBeInTheDocument()
  })

  test('disables Book when the event has started', () => {
    render(<BookPanel event={event({ date: new Date(Date.now() - day).toISOString() })} onBook={() => {}} />)

    expect(screen.getByRole('button', { name: /started/i })).toBeDisabled()
    expect(screen.queryByLabelText(/tickets/i)).not.toBeInTheDocument()
  })
})
