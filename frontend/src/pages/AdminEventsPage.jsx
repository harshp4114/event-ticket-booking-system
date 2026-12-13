import { useCallback, useEffect, useId, useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../auth'
import { Button, Notice } from '../components/ui'
import { money, when } from '../format'

function AddSeats({ event, onAdd, busy }) {
  const id = useId()
  const [seats, setSeats] = useState('')
  const submit = (e) => {
    e.preventDefault()
    onAdd(event, Number(seats)).then((ok) => ok && setSeats(''))
  }
  return (
    <form onSubmit={submit} className="flex items-center gap-2">
      <label htmlFor={id} className="sr-only">
        Seats to add to {event.name}
      </label>
      <input
        id={id}
        type="number"
        min="1"
        step="1"
        required
        placeholder="+ seats"
        value={seats}
        onChange={(e) => setSeats(e.target.value)}
        className="h-10 w-24 rounded-sm border-2 border-ink/70 bg-white px-2 text-ink placeholder:text-muted/80"
      />
      <Button look="ink" type="submit" disabled={busy} className="h-10 px-4">
        Add
      </Button>
    </form>
  )
}

function useAdminActions(api, refresh) {
  const [busyId, setBusyId] = useState(null)
  const [message, setMessage] = useState({ tone: 'ok', text: '' })

  const act = async (event, work, done) => {
    setBusyId(event.id)
    try {
      await work()
      setMessage({ tone: 'ok', text: done })
      return true
    } catch (err) {
      setMessage({ tone: 'error', text: `${event.name}: ${err.message}` })
      return false
    } finally {
      setBusyId(null)
      refresh()
    }
  }

  const addSeats = (event, seats) =>
    act(event, () => api.put(`/events/${event.id}/add-seats`, { seats }), `Added ${seats} seats to ${event.name}.`)

  const remove = (event) => {
    if (!window.confirm(`Delete ${event.name}? Its bookings will show as event cancelled.`)) return
    return act(event, () => api.delete(`/events/${event.id}`), `${event.name} deleted; its bookings now show as event cancelled.`)
  }

  return { addSeats, remove, busyId, message }
}

export default function AdminEventsPage() {
  const { api } = useAuth()
  const [events, setEvents] = useState(null)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    try {
      setEvents(await api.get('/events'))
      setError('')
    } catch (err) {
      setError(err.message)
    }
  }, [api])

  useEffect(() => {
    load()
  }, [load])

  const actions = useAdminActions(api, load)

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4 pt-10">
        <h1 className="display text-6xl text-flame sm:text-7xl">Manage events</h1>
        <Link
          to="/admin/events/new"
          className="inline-flex h-11 items-center rounded-full bg-sun px-6 text-sm font-extrabold tracking-wider text-ultra uppercase no-underline hover:bg-sun-deep"
        >
          Add event
        </Link>
      </div>

      <section className="paper mt-8 rounded-sm px-4 py-2 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.5)] sm:px-6">
        <div className="space-y-3 py-3 empty:hidden">
          <Notice>{error}</Notice>
          <Notice tone={actions.message.tone}>{actions.message.text}</Notice>
        </div>
        {events === null && !error && <p className="py-10 text-muted">Loading events…</p>}
        {events?.length === 0 && <p className="py-10 text-muted">No upcoming events. Add the first one.</p>}
        {events?.length > 0 && (
          <>
            <div aria-hidden="true" className="billing-label hidden grid-cols-[7rem_1fr_6rem_8rem_auto] gap-4 border-b-2 border-ink py-3 text-muted lg:grid">
              <span>Date</span>
              <span>Event</span>
              <span className="text-right">Price</span>
              <span className="text-right">Seats left</span>
              <span className="w-[24rem] text-right">Actions</span>
            </div>
            <ul>
              {events.map((event) => (
                <li key={event.id} className="grid gap-3 border-b border-rule py-4 last:border-0 lg:grid-cols-[7rem_1fr_6rem_8rem_auto] lg:items-center lg:gap-4">
                  <p className="font-bold">
                    {when(event.date, { day: 'numeric', month: 'short', year: 'numeric' })}
                    <span className="block text-sm font-normal text-muted">{when(event.date, { hour: 'numeric', minute: '2-digit' })}</span>
                  </p>
                  <div className="min-w-0">
                    <p className="display text-2xl text-ultra">{event.name}</p>
                    <p className="text-sm text-muted">{event.venue}</p>
                  </div>
                  <p className="font-bold lg:text-right">
                    <span className="text-muted lg:hidden">Price </span>
                    {money(event.price)}
                  </p>
                  <p className="lg:text-right">
                    <span className="font-bold text-muted lg:hidden">Seats left </span>
                    <span className="font-bold">{event.seatsLeft}</span>
                    <span className="text-muted"> of {event.totalSeats}</span>
                  </p>
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center lg:w-[24rem] lg:justify-end">
                    <AddSeats event={event} onAdd={actions.addSeats} busy={actions.busyId === event.id} />
                    <div className="flex gap-2">
                      <Link
                        to={`/admin/events/${event.id}/edit`}
                        aria-label={`Edit ${event.name}`}
                        className="inline-flex h-10 items-center rounded-full border-2 border-ultra px-4 text-sm font-extrabold tracking-wider text-ultra uppercase no-underline hover:bg-ultra hover:text-white"
                      >
                        Edit
                      </Link>
                      <Button look="danger" onClick={() => actions.remove(event)} disabled={actions.busyId === event.id} aria-label={`Delete ${event.name}`} className="h-10 px-4">
                        Delete
                      </Button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </>
  )
}
