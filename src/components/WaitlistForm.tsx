import { AlertCircle, ArrowRight, Check, X } from 'lucide-react'
import { useEffect, useId, useState, type FormEvent, type RefObject } from 'react'
import { joinWaitlist } from '../lib/waitlist'
import { plans, usd, type Period, type Plan } from '../content'

type Status = 'idle' | 'loading' | 'success' | 'error'

export type Reservation = { plan: Plan; period: Period; nonce: number }

type Props = {
  reservation?: Reservation | null
  onChangeReservation?: (plan: Plan, period: Period) => void
  onClearReservation?: () => void
  inputRef?: RefObject<HTMLInputElement | null>
}

/** Stricter than the browser's own check: needs a dot and a 2+ letter ending after the @. */
const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/

function validate(raw: string): string | null {
  const email = raw.trim()
  if (!email) return 'Enter your work email to join the waitlist.'
  if (!EMAIL.test(email)) return 'That address looks incomplete. Write it as name@company.com.'
  return null
}

export function WaitlistForm({ reservation, onChangeReservation, onClearReservation, inputRef }: Props) {
  const id = useId()
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<Status>('idle')
  const [message, setMessage] = useState('')
  const [existing, setExisting] = useState(false)
  const [showSpinner, setShowSpinner] = useState(false)

  // The spinner waits 150ms so a fast response never flashes it.
  useEffect(() => {
    if (status !== 'loading') return
    const t = window.setTimeout(() => setShowSpinner(true), 150)
    return () => window.clearTimeout(t)
  }, [status])
  const spinnerVisible = status === 'loading' && showSpinner

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (status === 'loading') return
    const input = e.currentTarget.elements.namedItem('email') as HTMLInputElement
    const problem = validate(email)
    if (problem) {
      setStatus('error')
      setMessage(problem)
      input.focus()
      return
    }
    setShowSpinner(false)
    setStatus('loading')
    setMessage('')
    const started = Date.now()
    try {
      const result = await joinWaitlist({
        email: email.trim(),
        plan: reservation?.plan.id,
        period: reservation?.period,
      })
      // Keep the busy state up for at least 600ms so it reads as a step, not a flicker.
      await new Promise((r) => setTimeout(r, Math.max(0, 600 - (Date.now() - started))))
      setExisting(result.existing)
      setStatus('success')
    } catch (err) {
      setStatus('error')
      setMessage(
        err instanceof Error && err.message === 'invalid'
          ? 'That address looks incomplete. Write it as name@company.com.'
          : 'That did not go through. Check your connection and try again.',
      )
      input.focus()
    }
  }

  if (status === 'success') {
    return (
      <div className="success" role="status" aria-live="polite">
        <span className="success__icon" aria-hidden="true">
          <Check size={18} strokeWidth={2.5} />
        </span>
        <div className="min-w-0">
          <p className="font-semibold text-ink">{existing ? 'You are already on the list.' : 'You are on the list.'}</p>
          <p className="mt-1 text-sm text-ink-2">
            We will write to <strong className="font-medium break-all text-ink">{email.trim()}</strong> when your seat
            opens
            {reservation ? `, with ${reservation.plan.name} held at its launch price.` : '.'}
          </p>
          <button
            type="button"
            className="link-button mt-3 text-sm"
            onClick={() => {
              setEmail('')
              setStatus('idle')
            }}
          >
            Use a different email
          </button>
        </div>
      </div>
    )
  }

  const busy = status === 'loading'
  const isError = status === 'error'
  const helpId = `${id}-help`

  return (
    <form className="waitlist" onSubmit={submit} noValidate aria-busy={busy}>
      {reservation && onChangeReservation && (
        <PlanBadge
          key={reservation.nonce}
          reservation={reservation}
          onChange={onChangeReservation}
          onClear={() => onClearReservation?.()}
        />
      )}
      <label htmlFor={`${id}-email`} className="text-sm font-medium text-ink">
        Work email
      </label>
      <div className="waitlist__row mt-2">
        <input
          ref={inputRef}
          id={`${id}-email`}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@company.com"
          required
          value={email}
          onChange={(e) => {
            setEmail(e.target.value)
            if (isError) setStatus('idle')
          }}
          aria-invalid={isError || undefined}
          aria-describedby={helpId}
          readOnly={busy}
          className="field"
        />
        <button type="submit" className="btn btn--primary" disabled={busy}>
          {spinnerVisible && <span className="spinner keep-motion" aria-hidden="true" />}
          {busy ? 'Joining…' : 'Join the waitlist'}
          {!busy && <ArrowRight size={16} aria-hidden="true" className="btn__arrow" />}
        </button>
      </div>
      <p id={helpId} className={`waitlist__help ${isError ? 'is-error' : ''}`} aria-live="polite">
        {isError ? (
          <>
            <AlertCircle size={15} aria-hidden="true" className="shrink-0" />
            <span>{message}</span>
          </>
        ) : (
          'No card needed. Seats open in waitlist order.'
        )}
      </p>
    </form>
  )
}

function PlanBadge({
  reservation,
  onChange,
  onClear,
}: {
  reservation: Reservation
  onChange: (plan: Plan, period: Period) => void
  onClear: () => void
}) {
  const { plan, period } = reservation
  const perMonth = period === 'monthly' ? plan.monthly : plan.annual / 12
  const other: Period = period === 'monthly' ? 'annual' : 'monthly'

  return (
    <div className="plan-badge" role="group" aria-label="Selected plan">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-ink-2">
          <span className="plan-badge__dot" aria-hidden="true" />
          Holding <strong className="font-semibold text-ink">{plan.name}</strong> at{' '}
          <span className="num font-medium text-ink">{usd(perMonth)}</span>/mo,{' '}
          {period === 'annual' ? 'billed yearly' : 'billed monthly'}.
        </p>
        <button type="button" className="icon-btn" onClick={onClear} aria-label="Clear selected plan">
          <X size={14} aria-hidden="true" />
        </button>
      </div>
      <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-2">
        <div className="seg seg--xs" role="group" aria-label="Switch plan">
          {plans.map((p) => (
            <button key={p.id} type="button" aria-pressed={p.id === plan.id} onClick={() => onChange(p, period)}>
              {p.name}
            </button>
          ))}
        </div>
        <button type="button" className="link-button text-sm" onClick={() => onChange(plan, other)}>
          Switch to {other}
        </button>
      </div>
    </div>
  )
}
