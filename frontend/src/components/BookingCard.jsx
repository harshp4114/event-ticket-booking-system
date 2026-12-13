import { money, when } from '../format'
import { canCancel } from '../rules'
import { Button, Notice } from './ui'

const statusLook = {
  confirmed: { label: 'Confirmed', className: 'bg-sun text-ultra' },
  cancelled: { label: 'Cancelled', className: 'border-2 border-lilac/60 text-lilac' },
  event_cancelled: { label: 'Event cancelled', className: 'bg-flame text-ultra' },
}

export default function BookingCard({ booking, onCancel, busy = false, error = '' }) {
  const { event } = booking
  const status = statusLook[booking.status] ?? statusLook.confirmed
  const live = booking.status === 'confirmed'

  return (
    <li className="grid gap-4 border-b border-ultra-line py-6 md:grid-cols-[1fr_auto] md:items-center md:gap-8">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-3">
          <h3 className={`display break-words text-3xl sm:text-4xl ${live ? 'text-white' : 'text-lilac line-through decoration-2'}`}>{event.name}</h3>
          <span className={`billing-label rounded-full px-3 py-1 ${status.className}`}>{status.label}</span>
        </div>
        <p className="mt-2 text-lilac">
          <span className="font-bold text-white">
            {when(event.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })} · {when(event.date, { hour: 'numeric', minute: '2-digit' })}
          </span>{' '}
          · {event.venue}
        </p>
        <p className="mt-1 text-lilac">
          {booking.ticketCount} {booking.ticketCount === 1 ? 'ticket' : 'tickets'} · <span className="font-bold text-white">{money(booking.totalPrice)}</span> · booked{' '}
          {when(booking.bookedAt, { day: 'numeric', month: 'short' })}
        </p>
        {error && (
          <div className="mt-3 max-w-md">
            <Notice tone="onUltra">{error}</Notice>
          </div>
        )}
      </div>
      {canCancel(booking) && (
        <Button look="ghost" onClick={() => onCancel(booking)} disabled={busy} aria-label={`Cancel booking for ${event.name}`} className="justify-self-start md:justify-self-end">
          {busy ? 'Cancelling…' : 'Cancel'}
        </Button>
      )}
    </li>
  )
}
