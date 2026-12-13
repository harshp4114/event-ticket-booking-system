import { useId, useState } from 'react'
import { bookingBlock } from '../rules'
import { Button } from './ui'

class TicketCount {
  /** What the user typed, checked against 1 to the seats left. */
  constructor(text, most) {
    this.text = text
    this.most = most
  }

  get value() {
    return Number(this.text)
  }

  get valid() {
    return /^\d+$/.test(this.text) && this.value >= 1 && this.value <= this.most
  }

  // nearest allowed number; blank or junk falls back to 1
  clamped() {
    const n = Number.parseInt(this.text, 10)
    return Number.isNaN(n) ? 1 : Math.min(Math.max(n, 1), this.most)
  }
}

const Minus = () => (
  <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
    <path d="M3 8h10" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" />
  </svg>
)

const Plus = () => (
  <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
    <path d="M3 8h10M8 3v10" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" />
  </svg>
)

export default function BookPanel({ event, onBook, busy = false, className = '' }) {
  const id = useId()
  const hintId = useId()
  const [text, setText] = useState('1')
  const block = bookingBlock(event)

  if (block) {
    return (
      <div className={className}>
        <Button disabled>{block}</Button>
      </div>
    )
  }

  const most = event.seatsLeft
  // checked against current seats, so a refresh that drops seats blocks a too-big count
  const count = new TicketCount(text, most)
  const step = (by) => setText(String(Math.min(Math.max(count.clamped() + by, 1), most)))

  return (
    <div className={className}>
      <div className="flex items-end gap-2">
        <div>
          <label htmlFor={id} className="billing-label mb-1 block text-lilac">
            Tickets
          </label>
          <div className="ticket-counter">
            <button type="button" aria-label="One fewer" onClick={() => step(-1)} disabled={count.clamped() <= 1}>
              <Minus />
            </button>
            <input
              id={id}
              type="number"
              inputMode="numeric"
              min="1"
              max={most}
              step="1"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onBlur={() => setText(String(count.clamped()))}
              aria-invalid={!count.valid}
              aria-describedby={count.valid ? undefined : hintId}
            />
            <button type="button" aria-label="One more" onClick={() => step(1)} disabled={count.clamped() >= most}>
              <Plus />
            </button>
          </div>
        </div>
        <Button onClick={() => onBook(count.value)} disabled={busy || !count.valid} aria-label={`Book ${event.name}`} className="flex-1 sm:flex-none">
          {busy ? 'Booking…' : 'Book'}
        </Button>
      </div>
      {!count.valid && (
        <p id={hintId} className="mt-1.5 text-sm font-semibold text-sun">
          Enter 1 to {most}
        </p>
      )}
    </div>
  )
}
