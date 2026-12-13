import { Check } from 'lucide-react'
import { useState } from 'react'
import { plans, usd, type Period, type Plan } from '../content'

const bestSaving = Math.max(...plans.map((p) => Math.round((1 - p.annual / (p.monthly * 12)) * 100)))

type Props = {
  selectedId?: Plan['id']
  onReserve: (plan: Plan, period: Period) => void
}

export function Pricing({ selectedId, onReserve }: Props) {
  const [period, setPeriod] = useState<Period>('monthly')

  return (
    <section id="pricing" className="section" aria-labelledby="pricing-title">
      <div className="container">
        <div className="section-head section-head--center">
          <p className="kicker">Pricing</p>
          <h2 id="pricing-title">Priced by the MRR you track.</h2>
          <p className="lead">Start small, upgrade when the board does. Waitlist members keep launch prices for a year.</p>
          <div className="seg seg--lg mt-8" role="group" aria-label="Billing period">
            <button type="button" aria-pressed={period === 'monthly'} onClick={() => setPeriod('monthly')}>
              Monthly
            </button>
            <button type="button" aria-pressed={period === 'annual'} onClick={() => setPeriod('annual')}>
              Annual <span className="seg__save num">−{bestSaving}%</span>
            </button>
          </div>
        </div>

        <ul className="plans mt-12">
          {plans.map((plan) => {
            const perMonth = period === 'monthly' ? plan.monthly : plan.annual / 12
            const saving = plan.monthly * 12 - plan.annual
            const selected = selectedId === plan.id
            return (
              <li key={plan.id} className={`plan ${plan.recommended ? 'plan--featured' : ''}`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3>{plan.name}</h3>
                  {plan.recommended && <span className="badge badge--accent">Most popular</span>}
                </div>
                <p className="mt-1 text-sm text-muted">{plan.fit}</p>

                <p className="mt-6 flex items-baseline gap-1.5">
                  <span key={period} className="plan__price num" aria-live="polite">
                    {usd(perMonth)}
                  </span>
                  <span className="text-sm text-muted">/ month</span>
                </p>
                <p className="mt-1 min-h-[1lh] text-sm text-muted">
                  {period === 'monthly' ? (
                    'Billed monthly.'
                  ) : (
                    <>
                      <span className="num">{usd(plan.annual)}</span> billed yearly ·{' '}
                      <span className="num text-positive">save {usd(saving)}</span>
                    </>
                  )}
                </p>

                <button
                  type="button"
                  className={`btn ${plan.recommended ? 'btn--primary' : 'btn--secondary'} mt-6 w-full justify-center`}
                  onClick={() => onReserve(plan, period)}
                  aria-describedby={selected ? `${plan.id}-held` : undefined}
                >
                  {selected && <Check size={16} strokeWidth={2.5} aria-hidden="true" />}
                  Hold {plan.name}
                </button>
                {selected && (
                  <span id={`${plan.id}-held`} className="visually-hidden">
                    Currently held in the waitlist form
                  </span>
                )}

                <ul className="plan__features mt-6">
                  {plan.features.map((f) => (
                    <li key={f}>
                      <span className="plan__check" aria-hidden="true">
                        <Check size={12} strokeWidth={3} />
                      </span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </li>
            )
          })}
        </ul>
        <p className="mt-6 text-center text-sm text-muted">Prices in US dollars. No card needed to join the waitlist.</p>
      </div>
    </section>
  )
}
