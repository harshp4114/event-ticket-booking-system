import { useId } from 'react'

const buttonLooks = {
  sun: 'bg-sun text-ultra hover:bg-sun-deep disabled:bg-ultra-line disabled:text-lilac',
  ghost: 'border-2 border-current bg-transparent hover:bg-white/10 disabled:opacity-50',
  ink: 'bg-ultra text-white hover:bg-ultra-deep disabled:bg-rule disabled:text-muted',
  danger: 'border-2 border-alarm text-alarm bg-transparent hover:bg-alarm hover:text-white disabled:opacity-50',
}

export function Button({ look = 'sun', className = '', ...props }) {
  return (
    <button
      className={`inline-flex h-11 items-center justify-center gap-2 rounded-full px-6 text-sm font-extrabold uppercase tracking-wider transition-colors duration-150 disabled:cursor-not-allowed ${buttonLooks[look]} ${className}`}
      {...props}
    />
  )
}

export function Field({ label, hint, className = '', ...input }) {
  const id = useId()
  return (
    <div className={className}>
      <label htmlFor={id} className="billing-label mb-1.5 block text-muted">
        {label}
      </label>
      <input
        id={id}
        className="h-11 w-full rounded-sm border-2 border-ink/80 bg-white px-3 text-base text-ink placeholder:text-muted/80 focus:border-ultra"
        {...input}
      />
      {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
    </div>
  )
}

export function Notice({ tone = 'error', children }) {
  if (!children) return null
  const looks = {
    error: 'border-alarm bg-alarm/10 text-alarm',
    ok: 'border-ultra bg-ultra/10 text-ultra',
    onUltra: 'border-flame bg-flame/15 text-white',
  }
  return (
    <p role={tone === 'error' || tone === 'onUltra' ? 'alert' : 'status'} className={`rounded-sm border-2 px-3 py-2 text-sm font-semibold ${looks[tone]}`}>
      {children}
    </p>
  )
}
