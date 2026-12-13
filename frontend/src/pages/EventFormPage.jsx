import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useAuth } from '../auth'
import { Button, Field, Notice } from '../components/ui'

// datetime-local wants local "YYYY-MM-DDTHH:mm", not an iso string
const toLocalInput = (iso) => {
  const d = new Date(iso)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

class EventDraft {
  /** Form values to and from the api's event shape. */
  static blank() {
    return { name: '', venue: '', date: '', price: '', totalSeats: '' }
  }

  static fromEvent(event) {
    return { name: event.name, venue: event.venue, date: toLocalInput(event.date), price: String(event.price), totalSeats: String(event.totalSeats) }
  }

  // blanks go as missing so the backend names them; seats only on create, later only via add seats
  static toBody(values, creating) {
    const number = (text) => (text === '' ? undefined : Number(text))
    const body = {
      name: values.name.trim(),
      venue: values.venue.trim(),
      date: values.date ? new Date(values.date).toISOString() : undefined,
      price: number(values.price),
    }
    if (creating) body.totalSeats = number(values.totalSeats)
    return body
  }
}

export default function EventFormPage() {
  const { id } = useParams()
  const creating = id === undefined
  const { api } = useAuth()
  const navigate = useNavigate()
  const [values, setValues] = useState(EventDraft.blank)
  const [loaded, setLoaded] = useState(creating)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (creating) return
    api
      .get(`/events/${id}`)
      .then((event) => {
        setValues(EventDraft.fromEvent(event))
        setLoaded(true)
      })
      .catch((err) => setError(err.message))
  }, [api, id, creating])

  const set = (key) => (e) => setValues({ ...values, [key]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const body = EventDraft.toBody(values, creating)
      await (creating ? api.post('/events', body) : api.patch(`/events/${id}`, body))
      navigate('/admin')
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <div className="pt-10">
      <Link to="/admin" className="billing-label text-lilac no-underline hover:text-white">
        Back to events
      </Link>
      <h1 className="display mt-4 text-6xl text-flame sm:text-7xl">{creating ? 'Add event' : 'Edit event'}</h1>

      <section className="paper mt-8 max-w-2xl rounded-sm p-6 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.5)] sm:p-10">
        {!loaded && !error && <p className="text-muted">Loading event…</p>}
        {(loaded || error) && (
          <form onSubmit={submit} className="grid gap-5 sm:grid-cols-2" noValidate>
            <div className="sm:col-span-2">
              <Notice>{error}</Notice>
            </div>
            <Field className="sm:col-span-2" label="Event name" value={values.name} onChange={set('name')} required />
            <Field className="sm:col-span-2" label="Venue" value={values.venue} onChange={set('venue')} placeholder="Blue Frog, Mumbai" required />
            <Field className="sm:col-span-2" label="Date and time" type="datetime-local" value={values.date} onChange={set('date')} required />
            <Field label="Ticket price (₹)" type="number" min="0" step="1" inputMode="numeric" value={values.price} onChange={set('price')} hint="Whole rupees; 0 for a free event." required />
            {creating ? (
              <Field label="Total seats" type="number" min="1" step="1" inputMode="numeric" value={values.totalSeats} onChange={set('totalSeats')} required />
            ) : (
              <div>
                <p className="billing-label mb-1.5 text-muted">Total seats</p>
                <p className="flex h-11 items-center font-bold">{values.totalSeats}</p>
                <p className="mt-1 text-sm text-muted">Add more from the events list.</p>
              </div>
            )}
            <div className="flex flex-wrap gap-3 sm:col-span-2">
              <Button look="ink" type="submit" disabled={busy || !loaded}>
                {busy ? 'Saving…' : creating ? 'Add event' : 'Save changes'}
              </Button>
              <Link to="/admin" className="inline-flex h-11 items-center px-2 font-bold text-muted underline">
                Cancel
              </Link>
            </div>
          </form>
        )}
      </section>
    </div>
  )
}
