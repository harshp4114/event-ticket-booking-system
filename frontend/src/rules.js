// most tickets one booking may take; the backend only caps by seats left
export const maxTicketsPerBooking = 10

// why an event can't be booked, or null when it can
export function bookingBlock(event, now = Date.now()) {
  if (new Date(event.date).getTime() <= now) return 'Started'
  if (event.seatsLeft <= 0) return 'Sold out'
  return null
}

// only the booker's confirmed booking, before its event starts
export function canCancel(booking, now = Date.now()) {
  return booking.status === 'confirmed' && new Date(booking.event.date).getTime() > now
}

// seat state shown on the bill
export function seatState(event, now = Date.now()) {
  const block = bookingBlock(event, now)
  if (block) return block
  return event.seatsLeft <= Math.max(10, event.totalSeats * 0.15) ? 'Filling fast' : 'On sale'
}
