import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../auth'
import { Button, Field, Notice } from '../components/ui'

class EventDraft {
  /** Form values to the api's new-event shape. */
  static blank() {
    return { name: '', venue: '', date: '', price: '', totalSeats: '' }
  }

  // blanks go as missing so the backend names them
  static toBody(values) {
    const number = (text) => (text === '' ? undefined : Number(text))
    return {
      name: values.name.trim(),
      venue: values.venue.trim(),
      date: values.date ? new Date(values.date).toISOString() : undefined,
      price: number(values.price),
      totalSeats: number(values.totalSeats),
    }
  }
}

// add only: event details can't be edited later, only seats added from the events list
export default function EventFormPage() {
  const { api } = useAuth()
  const navigate = useNavigate()
  const [values, setValues] = useState(EventDraft.blank)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const set = (key) => (e) => setValues({ ...values, [key]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await api.post('/events', EventDraft.toBody(values))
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
      <h1 className="display mt-4 text-6xl text-flame sm:text-7xl">Add event</h1>

      <section className="paper mt-8 max-w-2xl rounded-sm p-6 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.5)] sm:p-10">
        <form onSubmit={submit} className="grid gap-5 sm:grid-cols-2" noValidate>
          <div className="sm:col-span-2">
            <Notice>{error}</Notice>
          </div>
          <Field className="sm:col-span-2" label="Event name" value={values.name} onChange={set('name')} required />
          <Field className="sm:col-span-2" label="Venue" value={values.venue} onChange={set('venue')} placeholder="Blue Frog, Mumbai" required />
          <Field className="sm:col-span-2" label="Date and time" type="datetime-local" value={values.date} onChange={set('date')} required />
          <Field label="Ticket price (₹)" type="number" min="0" step="1" inputMode="numeric" value={values.price} onChange={set('price')} hint="Whole rupees; 0 for a free event." required />
          <Field label="Total seats" type="number" min="1" step="1" inputMode="numeric" value={values.totalSeats} onChange={set('totalSeats')} required />
          <p className="text-sm text-muted sm:col-span-2">Details can't be changed after adding; you can only add more seats later.</p>
          <div className="flex flex-wrap gap-3 sm:col-span-2">
            <Button look="ink" type="submit" disabled={busy}>
              {busy ? 'Saving…' : 'Add event'}
            </Button>
            <Link to="/admin" className="inline-flex h-11 items-center px-2 font-bold text-muted underline">
              Cancel
            </Link>
          </div>
        </form>
      </section>
    </div>
  )
}
