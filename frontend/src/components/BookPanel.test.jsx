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

const ticketInput = () => screen.getByRole('spinbutton', { name: /tickets/i })
const bookButton = () => screen.getByRole('button', { name: /book/i })

describe('BookPanel', () => {
  test('books the number of tickets typed in', async () => {
    const onBook = vi.fn()
    render(<BookPanel event={event()} onBook={onBook} />)

    await userEvent.clear(ticketInput())
    await userEvent.type(ticketInput(), '25')
    await userEvent.click(bookButton())

    expect(onBook).toHaveBeenCalledWith(25)
  })

  test('steps with - and + between 1 and the seats left', async () => {
    render(<BookPanel event={event({ seatsLeft: 2 })} onBook={() => {}} />)
    const fewer = screen.getByRole('button', { name: /one fewer/i })
    const more = screen.getByRole('button', { name: /one more/i })

    expect(ticketInput()).toHaveValue(1)
    expect(fewer).toBeDisabled()

    await userEvent.click(more)
    expect(ticketInput()).toHaveValue(2)
    expect(more).toBeDisabled()

    await userEvent.click(fewer)
    expect(ticketInput()).toHaveValue(1)
  })

  test.each([
    ['more than the seats left', '5'],
    ['zero', '0'],
  ])('blocks Book for %s, and pulls the number back into range on leaving the field', async (_label, typed) => {
    const onBook = vi.fn()
    render(<BookPanel event={event({ seatsLeft: 3 })} onBook={onBook} />)

    await userEvent.clear(ticketInput())
    await userEvent.type(ticketInput(), typed)
    expect(bookButton()).toBeDisabled()
    expect(ticketInput()).toHaveAttribute('aria-invalid', 'true')

    await userEvent.tab()
    expect(ticketInput()).toHaveValue(typed === '0' ? 1 : 3)
    expect(bookButton()).toBeEnabled()
  })

  test('disables Book when the event is sold out', () => {
    render(<BookPanel event={event({ seatsLeft: 0 })} onBook={() => {}} />)

    expect(screen.getByRole('button', { name: /sold out/i })).toBeDisabled()
    expect(screen.queryByRole('spinbutton')).not.toBeInTheDocument()
  })

  test('disables Book when the event has started', () => {
    render(<BookPanel event={event({ date: new Date(Date.now() - day).toISOString() })} onBook={() => {}} />)

    expect(screen.getByRole('button', { name: /started/i })).toBeDisabled()
    expect(screen.queryByRole('spinbutton')).not.toBeInTheDocument()
  })
})
