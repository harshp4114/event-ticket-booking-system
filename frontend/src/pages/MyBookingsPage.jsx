import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../auth'
import BookingCard from '../components/BookingCard'
import { Notice } from '../components/ui'
import { canCancel } from '../rules'

function Section({ title, bookings, cancel }) {
  if (bookings.length === 0) return null
  return (
    <section className="mt-10">
      <h2 className="billing-label border-b border-ultra-line pb-3 text-lilac">
        {title} · {bookings.length}
      </h2>
      <ul>
        {bookings.map((b) => (
          <BookingCard key={b.id} booking={b} onCancel={cancel.run} busy={cancel.busyId === b.id} error={cancel.errors[b.id]} />
        ))}
      </ul>
    </section>
  )
}

function useCancel(api, refresh) {
  const [busyId, setBusyId] = useState(null)
  const [errors, setErrors] = useState({})

  const run = async (booking) => {
    const tickets = booking.ticketCount === 1 ? '1 ticket' : `${booking.ticketCount} tickets`
    // native confirm: protects a one-tap mistake without a custom modal
    if (!window.confirm(`Cancel ${tickets} for ${booking.event.name}? The seats go back on sale.`)) return
    setBusyId(booking.id)
    try {
      await api.delete(`/bookings/${booking.id}`)
      setErrors((e) => ({ ...e, [booking.id]: '' }))
    } catch (err) {
      setErrors((e) => ({ ...e, [booking.id]: err.message }))
    } finally {
      setBusyId(null)
      refresh()
    }
  }
  return { run, busyId, errors }
}

export default function MyBookingsPage() {
  const { api } = useAuth()
  const [bookings, setBookings] = useState(null)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    try {
      setBookings(await api.get('/bookings/me'))
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }, [api])

  useEffect(() => {
    load()
  }, [load])

  const cancel = useCancel(api, load)
  const upcoming = (bookings ?? []).filter((b) => canCancel(b))
  const rest = (bookings ?? []).filter((b) => !canCancel(b))

  return (
    <>
      <h1 className="display pt-10 text-6xl text-flame sm:text-7xl">My bookings</h1>
      <div className="mt-4">
        <Notice tone="onUltra">{error}</Notice>
      </div>
      {bookings === null && !error && <p className="py-12 text-lilac">Loading your bookings…</p>}
      {bookings?.length === 0 && (
        <div className="py-12">
          <p className="display text-4xl">No bookings yet</p>
          <p className="mt-3 text-lilac">
            Pick a gig from the{' '}
            <Link to="/" className="font-bold text-white underline decoration-sun decoration-2">
              events bill
            </Link>{' '}
            and your tickets show up here.
          </p>
        </div>
      )}
      <Section title="Upcoming" bookings={upcoming} cancel={cancel} />
      <Section title="Past and cancelled" bookings={rest} cancel={cancel} />
    </>
  )
}
