import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../auth'
import BookPanel from '../components/BookPanel'
import { Button, Notice } from '../components/ui'
import { money, when } from '../format'
import { seatState } from '../rules'

const emptyFilters = { name: '', venue: '', from: '', to: '' }

class EventQuery {
  /** Picks the list endpoint, or search when any filter is set. */
  constructor(filters) {
    this.filters = Object.fromEntries(Object.entries(filters).filter(([, value]) => value.trim() !== ''))
  }

  get active() {
    return Object.keys(this.filters).length > 0
  }

  run(api) {
    return this.active ? api.get('/events/search', this.filters) : api.get('/events')
  }
}

// billing tier by position: the soonest headlines, the rest step down
// each tier at least 1.3x the next: headliner 6rem, second billing 4rem, the rest 1.75rem
const secondBilling = 2
const tier = (index) =>
  index <= secondBilling
    ? { row: 'py-8 md:py-10', name: 'text-[2.75rem] sm:text-5xl lg:text-[4rem]', day: 'text-4xl' }
    : { row: 'py-4 md:py-5', name: 'text-2xl sm:text-[1.75rem]', day: 'text-2xl' }

function SeatLine({ event }) {
  const state = seatState(event)
  const hot = state === 'Filling fast'
  // sold out and started are said once, by the disabled book button
  if (state === 'Sold out') return <p className="billing-label text-lilac/80">All {event.totalSeats} seats booked</p>
  if (state === 'Started') return null
  return (
    <p className={`billing-label ${hot ? 'text-sun' : 'text-lilac'}`}>
      {event.seatsLeft} of {event.totalSeats} left · {state}
    </p>
  )
}

function Outcome({ outcome }) {
  if (!outcome) return null
  if (outcome.error) return <Notice tone="onUltra">{outcome.error}</Notice>
  return (
    <p role="status" className="text-sm font-semibold text-sun">
      Booked {outcome.ticketCount} {outcome.ticketCount === 1 ? 'ticket' : 'tickets'} · {money(outcome.totalPrice)}.{' '}
      <Link to="/bookings" className="text-white underline decoration-sun decoration-2">
        See my bookings
      </Link>
    </p>
  )
}

function Headliner({ event, booking }) {
  return (
    <article className="border-b border-ultra-line py-10 sm:py-14">
      <h2 className="display text-[3.75rem] break-words text-flame sm:text-[5.5rem] lg:text-[6rem]">{event.name}</h2>
      <p className="mt-4 text-lg font-bold sm:text-xl">
        {when(event.date, { weekday: 'short', day: 'numeric', month: 'short' })} · {when(event.date, { hour: 'numeric', minute: '2-digit' })}
        <span className="text-lilac"> · {event.venue}</span>
      </p>
      <div className="mt-5 flex flex-wrap items-end gap-x-8 gap-y-4">
        <div>
          <p className="display text-5xl text-sun">{money(event.price)}</p>
          <div className="mt-1">
            <SeatLine event={event} />
          </div>
        </div>
        <BookPanel event={event} onBook={(count) => booking.book(event, count)} busy={booking.busyId === event.id} />
      </div>
      <div className="mt-3 max-w-md">
        <Outcome outcome={booking.outcomes[event.id]} />
      </div>
    </article>
  )
}

function BillRow({ event, index, booking }) {
  const look = tier(index)
  return (
    <li className={`grid grid-cols-[4.5rem_1fr] gap-x-4 gap-y-4 border-b border-ultra-line md:grid-cols-[6rem_1fr_auto] md:items-center md:gap-x-6 ${look.row}`}>
      <p className="billing-label text-lilac">
        <span className={`display block text-white ${look.day}`}>{when(event.date, { day: '2-digit' })}</span>
        <span className="block">{when(event.date, { month: 'short' })}</span>
        <span className="block text-lilac/80">{when(event.date, { weekday: 'short' })}</span>
      </p>
      <div className="min-w-0">
        <h3 className={`display break-words ${look.name}`}>{event.name}</h3>
        <p className="mt-1 text-lilac">
          {event.venue} · {when(event.date, { hour: 'numeric', minute: '2-digit' })} · <span className="font-bold text-white">{money(event.price)}</span>
        </p>
        <div className="mt-1">
          <SeatLine event={event} />
        </div>
        <div className="mt-2">
          <Outcome outcome={booking.outcomes[event.id]} />
        </div>
      </div>
      <BookPanel event={event} onBook={(count) => booking.book(event, count)} busy={booking.busyId === event.id} className="col-span-2 md:col-span-1" />
    </li>
  )
}

function FilterBar({ filters, onChange, onClear, active }) {
  const [more, setMore] = useState(false)
  const extraCount = ['venue', 'from', 'to'].filter((key) => filters[key]).length
  const field = (key, label, props = {}) => (
    <label className="block">
      <span className="billing-label mb-1 block text-lilac">{label}</span>
      <input
        value={filters[key]}
        onChange={(e) => onChange({ ...filters, [key]: e.target.value })}
        className="h-11 w-full rounded-sm border-2 border-ultra-line bg-ultra-deep px-3 text-white placeholder:text-lilac/70 hover:border-lilac/60 focus:border-sun"
        {...props}
      />
    </label>
  )
  return (
    // searches as filters change, so enter has nothing to submit
    <form role="search" onSubmit={(e) => e.preventDefault()} className="grid gap-3 py-6 lg:grid-cols-[2fr_1.5fr_1fr_1fr_auto] lg:items-end">
      {field('name', 'Search events', { placeholder: 'Artist or event' })}
      {/* phones keep these folded so gigs stay on the first screen */}
      <div id="more-filters" className={`${more ? 'grid' : 'hidden'} gap-3 sm:grid-cols-3 lg:contents`}>
        {field('venue', 'Venue', { placeholder: 'Any venue' })}
        {field('from', 'From', { type: 'date' })}
        {field('to', 'To', { type: 'date' })}
      </div>
      <div className="flex flex-wrap gap-2 empty:hidden">
        <Button type="button" look="ghost" aria-expanded={more} aria-controls="more-filters" onClick={() => setMore(!more)} className="lg:hidden">
          {more ? 'Fewer filters' : `Venue & dates${extraCount ? ` (${extraCount})` : ''}`}
        </Button>
        {active && (
          <Button type="button" look="ghost" onClick={onClear}>
            Clear
          </Button>
        )}
      </div>
    </form>
  )
}

function useBooking(api, refresh) {
  const [busyId, setBusyId] = useState(null)
  const [outcomes, setOutcomes] = useState({})

  const book = async (event, ticketCount) => {
    setBusyId(event.id)
    try {
      const booking = await api.post(`/events/${event.id}/book`, { ticketCount })
      setOutcomes((o) => ({ ...o, [event.id]: booking }))
    } catch (err) {
      setOutcomes((o) => ({ ...o, [event.id]: { error: err.message } }))
    } finally {
      setBusyId(null)
      // seats changed either way; show the real count
      refresh()
    }
  }
  return { book, busyId, outcomes }
}

// value once it has stopped changing for a moment, so typing doesn't fire a search per key
function useSettled(value, ms = 300) {
  const [settled, setSettled] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), ms)
    return () => clearTimeout(timer)
  }, [value, ms])
  return settled
}

export default function EventsPage() {
  const { api } = useAuth()
  const [filters, setFilters] = useState(emptyFilters)
  const settled = useSettled(filters)
  const query = useMemo(() => new EventQuery(settled), [settled])
  const [events, setEvents] = useState(null)
  const [error, setError] = useState('')
  const latest = useRef(0)

  const load = useCallback(async () => {
    // only the newest request may update the list; a slow older one is dropped
    const request = ++latest.current
    try {
      const found = await query.run(api)
      if (request !== latest.current) return
      setEvents(found)
      setError('')
    } catch (err) {
      if (request === latest.current) setError(err.message)
    }
  }, [api, query])

  useEffect(() => {
    load()
  }, [load])

  const booking = useBooking(api, load)
  const [headliner, ...rest] = events ?? []

  return (
    <>
      <FilterBar
        filters={filters}
        onChange={setFilters}
        onClear={() => setFilters(emptyFilters)}
        active={Object.values(filters).some((value) => value.trim() !== '')}
      />
      <h1 className="sr-only">{query.active ? 'Search results' : 'Upcoming gigs'}</h1>
      <Notice tone="onUltra">{error}</Notice>
      {events === null && !error && <p className="py-16 text-lilac">Loading the bill…</p>}
      {events?.length === 0 && (
        <div className="py-16">
          <p className="display text-5xl text-flame">{query.active ? 'No gigs match' : 'No gigs on the bill yet'}</p>
          <p className="mt-3 text-lilac">{query.active ? 'Try another name, venue or a wider date range.' : 'New events show up here as soon as they are added.'}</p>
        </div>
      )}
      {headliner && <Headliner event={headliner} booking={booking} />}
      {rest.length > 0 && (
        <ol aria-label="More gigs">
          {rest.map((event, i) => (
            <BillRow key={event.id} event={event} index={i + 1} booking={booking} />
          ))}
        </ol>
      )}
    </>
  )
}
