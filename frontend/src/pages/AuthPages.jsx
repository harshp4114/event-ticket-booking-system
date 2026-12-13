import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../auth'
import { Button, Field, Notice } from '../components/ui'

function AuthScreen({ title, children, footer }) {
  return (
    <div className="mx-auto grid min-h-dvh max-w-6xl content-start gap-8 px-4 py-8 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:content-center lg:items-center lg:gap-16 lg:py-10">
      <div>
        <p className="display text-2xl text-sun">Event Ticket Booking</p>
        <div aria-hidden="true" className="mt-5 lg:mt-6">
          <p className="display text-6xl text-flame sm:text-7xl lg:text-[5.5rem]">Live gigs</p>
          <p className="display mt-2 text-3xl text-white sm:text-4xl lg:text-5xl">Comedy · Club nights</p>
          <p className="display mt-2 text-xl text-lilac sm:text-2xl lg:text-3xl">Mumbai · Pune · Delhi · Bengaluru</p>
        </div>
        <p className="mt-4 max-w-md text-base text-lilac sm:text-lg lg:mt-8">Find the next gig, pick your tickets, and keep every booking in one place.</p>
      </div>
      <section className="paper rounded-sm p-6 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.5)] sm:p-10">
        <h1 className="display text-5xl text-ultra">{title}</h1>
        <div className="mt-6">{children}</div>
        <p className="mt-6 text-sm text-muted">{footer}</p>
      </section>
    </div>
  )
}

function useAfterAuth() {
  const navigate = useNavigate()
  const location = useLocation()
  // back to the page that sent them to log in, else events
  return () => navigate(location.state?.from ?? '/', { replace: true })
}

function useSubmit(action) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      await action(new FormData(event.currentTarget))
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }
  return { error, busy, submit }
}

export function LoginPage() {
  const { login } = useAuth()
  const done = useAfterAuth()
  const { error, busy, submit } = useSubmit(async (form) => {
    await login(form.get('email'), form.get('password'))
    done()
  })

  return (
    <AuthScreen
      title="Log in"
      footer={
        <>
          New here?{' '}
          <Link to="/register" className="font-bold text-ultra underline decoration-flame decoration-2">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-5" noValidate>
        <Notice>{error}</Notice>
        <Field label="Email" name="email" type="email" autoComplete="email" required />
        <Field label="Password" name="password" type="password" autoComplete="current-password" required />
        <Button look="ink" type="submit" disabled={busy} className="w-full">
          {busy ? 'Logging in…' : 'Log in'}
        </Button>
      </form>
    </AuthScreen>
  )
}

export function RegisterPage() {
  const { register } = useAuth()
  const done = useAfterAuth()
  const { error, busy, submit } = useSubmit(async (form) => {
    await register(form.get('name'), form.get('email'), form.get('password'))
    done()
  })

  return (
    <AuthScreen
      title="Create account"
      footer={
        <>
          Already booked with us?{' '}
          <Link to="/login" className="font-bold text-ultra underline decoration-flame decoration-2">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-5" noValidate>
        <Notice>{error}</Notice>
        <Field label="Name" name="name" autoComplete="name" required />
        <Field label="Email" name="email" type="email" autoComplete="email" required />
        <Field label="Password" name="password" type="password" autoComplete="new-password" required />
        <Button look="ink" type="submit" disabled={busy} className="w-full">
          {busy ? 'Creating account…' : 'Create account'}
        </Button>
      </form>
    </AuthScreen>
  )
}
