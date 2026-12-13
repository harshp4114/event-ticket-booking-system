import { useId, useState } from 'react'
import { bookingBlock, maxTicketsPerBooking } from '../rules'
import { Button } from './ui'

export default function BookPanel({ event, onBook, busy = false, className = '' }) {
  const id = useId()
  const [count, setCount] = useState(1)
  const block = bookingBlock(event)

  if (block) {
    return (
      <div className={className}>
        <Button disabled className="w-full sm:w-auto">
          {block}
        </Button>
      </div>
    )
  }

  const most = Math.min(event.seatsLeft, maxTicketsPerBooking)
  // keep the pick valid if seats drop below it after a refresh
  const chosen = Math.min(count, most)

  return (
    <div className={`flex items-end gap-2 ${className}`}>
      <div>
        <label htmlFor={id} className="billing-label mb-1 block text-lilac">
          Tickets
        </label>
        <select
          id={id}
          value={chosen}
          onChange={(e) => setCount(Number(e.target.value))}
          className="h-11 rounded-full border-2 border-lilac/60 bg-ultra-deep pr-8 pl-4 font-bold text-white hover:border-lilac"
        >
          {Array.from({ length: most }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </div>
      <Button onClick={() => onBook(chosen)} disabled={busy} aria-label={`Book ${event.name}`} className="flex-1 sm:flex-none">
        {busy ? 'Booking…' : 'Book'}
      </Button>
    </div>
  )
}
