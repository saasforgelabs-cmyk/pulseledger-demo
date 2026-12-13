import { ShieldCheck } from 'lucide-react'
import type { RefObject } from 'react'
import type { Period, Plan } from '../content'
import { DashboardPreview } from './DashboardPreview'
import { WaitlistForm, type Reservation } from './WaitlistForm'

type Props = {
  inputRef: RefObject<HTMLInputElement | null>
  blockRef: RefObject<HTMLDivElement | null>
  reservation: Reservation | null
  onChangeReservation: (plan: Plan, period: Period) => void
  onClearReservation: () => void
}

export function Hero({ inputRef, blockRef, reservation, onChangeReservation, onClearReservation }: Props) {
  return (
    <section id="top" className="hero" aria-labelledby="hero-title">
      <div className="hero__backdrop" aria-hidden="true" />
      <div className="container hero__grid">
        <div className="hero__copy">
          <p className="eyebrow">
            <span className="eyebrow__dot" aria-hidden="true" />
            Private beta · Early access opening in waves
          </p>
          <h1 id="hero-title" className="hero__title mt-5">
            Track subscription revenue, in real time.
          </h1>
          <p className="lead mt-5">
            Live revenue, expansion and churn for B2B SaaS founders, reconciled against every invoice in your billing
            system.
          </p>
          <div id="waitlist" ref={blockRef} className="hero__form mt-8">
            <WaitlistForm
              inputRef={inputRef}
              reservation={reservation}
              onChangeReservation={onChangeReservation}
              onClearReservation={onClearReservation}
            />
          </div>
          <p className="hero__trust">
            <ShieldCheck size={15} aria-hidden="true" className="shrink-0" />
            <span>
              Works with Stripe, Chargebee &amp; Paddle · <span className="whitespace-nowrap">Read-only sync</span>
            </span>
          </p>
        </div>

        <figure className="hero__visual" aria-label="The PulseLedger revenue board, with sample data">
          <DashboardPreview />
        </figure>
      </div>
    </section>
  )
}
