import { useId, useState, type CSSProperties } from 'react'
import { atRisk, sampleEndMrr, usd } from '../content'
import { Avatar } from './Avatar'

/* ---------- 1. MRR movements, as a waterfall ---------- */

const movements = [
  { label: 'Start', value: 45000, kind: 'total' },
  { label: 'New', value: 3600, kind: 'up' },
  { label: 'Expand', value: 1900, kind: 'up' },
  { label: 'Contract', value: -700, kind: 'down' },
  { label: 'Churn', value: -1600, kind: 'down' },
  { label: 'End', value: 48200, kind: 'total' },
] as const

function Waterfall() {
  const [hot, setHot] = useState<number | null>(null)
  const floor = 40000
  const ceil = 52000 // headroom above the $50,500 peak after expansion
  const H = 180
  const y = (v: number) => H - ((v - floor) / (ceil - floor)) * H
  // Running MRR after each step: totals reset it, movements add to it.
  const levels = movements.reduce<number[]>((acc, m, i) => {
    acc.push(m.kind === 'total' ? m.value : (acc[i - 1] ?? 0) + m.value)
    return acc
  }, [])
  const bars = movements.map((m, i) => {
    const from = m.kind === 'total' ? floor : levels[i - 1]
    const to = levels[i]
    return { ...m, top: y(Math.max(from, to)), bottom: y(Math.min(from, to)), level: y(to) }
  })

  return (
    <figure className={`waterfall screen mt-auto ${hot !== null ? 'has-hot' : ''}`} onPointerLeave={() => setHot(null)}>
      <svg
        viewBox={`0 0 600 ${H + 2}`}
        className="h-auto w-full overflow-visible"
        role="img"
        aria-label="Waterfall chart of sample MRR movements over 30 days, axis starting at $40k"
      >
        {[0.25, 0.5, 0.75].map((g) => (
          <line key={g} x1="0" x2="600" y1={H * g} y2={H * g} className="chart-grid" />
        ))}
        {bars.slice(0, -1).map((b, i) => (
          <line key={`c${i}`} x1={i * 100 + 82} x2={i * 100 + 118} y1={b.level} y2={b.level} className="wf-connector" />
        ))}
        {bars.map((b, i) => (
          <rect
            key={b.label}
            x={i * 100 + 18}
            y={b.top}
            width={64}
            height={Math.max(3, b.bottom - b.top)}
            rx={5}
            className={`wf-bar wf-bar--${b.kind} ${hot === i ? 'is-hot' : ''}`}
            onPointerEnter={() => setHot(i)}
          />
        ))}
        <line x1="0" x2="600" y1={H + 1} y2={H + 1} className="chart-baseline" />
      </svg>
      <dl className="waterfall-labels mt-3">
        {movements.map((m, i) => (
          <div
            key={m.label}
            className={`wf-label ${hot === i ? 'is-hot' : ''}`}
            onPointerEnter={() => setHot(i)}
          >
            <dt>{m.label}</dt>
            <dd className={`num wf-value--${m.kind}`}>
              {m.kind === 'total' ? usd(m.value) : usd(m.value, { sign: true })}
            </dd>
          </div>
        ))}
      </dl>
    </figure>
  )
}

/* ---------- 2. Churn early warning ---------- */

const levelClass = { High: 'badge badge--negative', Medium: 'badge badge--warning' } as const

function RiskList() {
  return (
    <div className="screen mt-auto">
      <table className="risk">
        <caption className="visually-hidden">Accounts at risk, sample data</caption>
        <thead>
          <tr>
            <th scope="col">Account</th>
            <th scope="col" className="risk__level">
              Risk
            </th>
            <th scope="col" className="text-right">
              MRR
            </th>
          </tr>
        </thead>
        <tbody>
          {atRisk.map((r) => (
            <tr key={r.account} className={r.level === 'High' ? 'is-urgent' : undefined}>
              <td>
                <span className="flex min-w-0 items-center gap-3">
                  <Avatar name={r.account} />
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-ink">{r.account}</span>
                    <span className="block text-sm text-muted">{r.signal}</span>
                  </span>
                </span>
              </td>
              <td className="risk__level">
                <span className={levelClass[r.level]}>{r.level}</span>
              </td>
              <td className="num text-right font-medium text-ink">{usd(r.mrr)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/* ---------- 3. Retention by cohort ---------- */

const cohorts = [
  { name: 'Jul', nrr: [100, 103, 106, 108, 111, 113] },
  { name: 'Aug', nrr: [100, 102, 104, 107, 109] },
  { name: 'Sep', nrr: [100, 101, 105, 106] },
  { name: 'Oct', nrr: [100, 104, 107] },
  { name: 'Nov', nrr: [100, 102] },
]

function CohortGrid() {
  return (
    <div className="screen mt-auto">
      <div className="cohorts-wrap" tabIndex={0} role="region" aria-label="Cohort retention table">
        <table className="cohorts">
          <caption className="visually-hidden">Net revenue retention by signup cohort, sample data, in percent</caption>
          <thead>
            <tr>
              <th scope="col">Cohort</th>
              {[1, 2, 3, 4, 5, 6].map((m) => (
                <th key={m} scope="col" className="num">
                  M{m}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {cohorts.map((c) => (
              <tr key={c.name}>
                <th scope="row">{c.name}</th>
                {[0, 1, 2, 3, 4, 5].map((i) => {
                  const v = c.nrr[i]
                  if (v === undefined) return <td key={i} className="cohort-cell is-empty" />
                  const strength = Math.min(100, 10 + (v - 100) * 7)
                  return (
                    <td
                      key={i}
                      className={`num cohort-cell ${strength >= 85 ? 'is-strong' : ''}`}
                      style={{ '--heat': `${strength}%` } as CSSProperties}
                      title={`${c.name} cohort, month ${i + 1}: ${v}% NRR`}
                    >
                      {v}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="heat-legend mt-3" aria-hidden="true">
        <span className="num">100%</span>
        <span className="heat-legend__bar" />
        <span className="num">113%</span>
      </div>
    </div>
  )
}

/* ---------- 4. Forecast the next milestone ---------- */

const targets = [60000, 75000, 100000]
const PACE_MIN = 500
const PACE_MAX = 6000

function Forecast() {
  const id = useId()
  const [target, setTarget] = useState(60000)
  const [netNew, setNetNew] = useState(3200)
  const months = Math.ceil((target - sampleEndMrr) / netNew)
  const when = new Date(2026, 11 + months, 1).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
  const fill = ((netNew - PACE_MIN) / (PACE_MAX - PACE_MIN)) * 100
  const progress = (sampleEndMrr / target) * 100

  return (
    <div className="forecast mt-auto">
      <div className="screen flex flex-col justify-between gap-6">
        <div>
          <p className="text-sm font-medium text-ink">Milestone</p>
          <div className="seg mt-2" role="group" aria-label="MRR milestone">
            {targets.map((t) => (
              <button key={t} type="button" aria-pressed={target === t} onClick={() => setTarget(t)}>
                <span className="num">${t / 1000}k</span>
              </button>
            ))}
          </div>
        </div>
        <div>
          <label htmlFor={`${id}-pace`} className="flex justify-between gap-4 text-sm font-medium text-ink">
            <span>Net new MRR a month</span>
            <span className="num text-accent">{usd(netNew)}</span>
          </label>
          <input
            id={`${id}-pace`}
            type="range"
            min={PACE_MIN}
            max={PACE_MAX}
            step={100}
            value={netNew}
            onChange={(e) => setNetNew(Number(e.target.value))}
            className="range mt-3"
            style={{ '--fill': `${fill}%` } as CSSProperties}
          />
          <div className="mt-1 flex justify-between text-xs text-muted">
            <span className="num">{usd(PACE_MIN)}</span>
            <span className="num">{usd(PACE_MAX)}</span>
          </div>
        </div>
      </div>
      <output htmlFor={`${id}-pace`} className="forecast__result" aria-live="polite">
        <span className="text-sm text-muted">
          <span className="num">${target / 1000}k</span> MRR in
        </span>
        <span className="figure forecast__figure">{when}</span>
        <span className="text-sm text-ink-2">
          <span className="num">{months}</span> {months === 1 ? 'month' : 'months'} from{' '}
          <span className="num">{usd(sampleEndMrr)}</span>
        </span>
        <span className="progress mt-4" aria-hidden="true">
          <span className="progress__fill" style={{ width: `${progress}%` }} />
        </span>
        <span className="flex justify-between text-xs text-muted">
          <span>Today</span>
          <span className="num">{Math.round(progress)}% there</span>
        </span>
      </output>
    </div>
  )
}

export function Features() {
  return (
    <section id="product" className="section" aria-labelledby="product-title">
      <div className="container">
        <div className="section-head">
          <p className="kicker">Product</p>
          <h2 id="product-title">Every movement, on one board.</h2>
          <p className="lead">Each change traced to the invoice behind it, so the number you report is the number you can defend.</p>
        </div>

        <div className="bento mt-12">
          <article className="tile lg:col-span-7">
            <h3>Know why MRR moved</h3>
            <p className="mt-1.5 text-muted">Reconciled against every charge and refund.</p>
            <Waterfall />
          </article>

          <article className="tile lg:col-span-5">
            <h3>Catch churn before it cancels</h3>
            <p className="mt-1.5 text-muted">Failed cards, shrinking seats, quiet accounts.</p>
            <RiskList />
          </article>

          <article className="tile lg:col-span-5">
            <h3>Read retention by cohort</h3>
            <p className="mt-1.5 text-muted">Net revenue retention for each signup month.</p>
            <CohortGrid />
          </article>

          <article className="tile lg:col-span-7">
            <h3>Date your next milestone</h3>
            <p className="mt-1.5 text-muted">Set a pace and see the month you cross it.</p>
            <Forecast />
          </article>
        </div>
      </div>
    </section>
  )
}
