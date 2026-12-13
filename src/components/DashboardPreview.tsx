import { useId, useState, type KeyboardEvent, type PointerEvent } from 'react'
import {
  boardOwner,
  feedCycle,
  rangeLabels,
  sampleSeries,
  sampleStartMrr,
  usd,
  type FeedEvent,
  type Metric,
  type Range,
} from '../content'
import { Avatar } from './Avatar'

const metrics: { id: Metric; label: string; plate: string }[] = [
  { id: 'mrr', label: 'MRR', plate: 'MRR today' },
  { id: 'netNew', label: 'Net new', plate: 'Net new MRR' },
  { id: 'churn', label: 'Churned', plate: 'Churned MRR' },
]
const ranges: Range[] = ['30d', '90d', '12m']

const W = 600
const H = 150

/** Today's latest movements, newest first (sample data). */
const rows = feedCycle.slice(0, 4).map((e, i) => ({ ...e, time: ['09:41', '09:27', '08:52', '08:15'][i] }))

const kindClass: Record<FeedEvent['kind'], string> = {
  New: 'badge badge--accent',
  Expansion: 'badge badge--positive',
  Contraction: 'badge badge--warning',
  Churn: 'badge badge--negative',
}

export function DashboardPreview() {
  const gradId = 'mrr-area-' + useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const [metric, setMetric] = useState<Metric>('mrr')
  const [range, setRange] = useState<Range>('30d')
  const [active, setActive] = useState<number | null>(null)

  const series = sampleSeries[metric][range]
  const n = series.length
  const start = sampleStartMrr[range]
  const label = rangeLabels[range]

  const total = metric === 'mrr' ? series[n - 1] : series.reduce((a, b) => a + b, 0)
  const growth = ((total - start) / start) * 100
  const note =
    metric === 'mrr'
      ? `${growth >= 0 ? '+' : '−'}${Math.abs(growth).toFixed(1)}% in ${label.short}`
      : metric === 'netNew'
        ? `${usd(total / n)} / ${label.unit} avg`
        : `${((total / start) * 100).toFixed(1)}% of starting MRR`
  const noteTone = metric === 'churn' ? 'badge--negative' : metric === 'mrr' ? 'badge--positive' : 'badge--accent'

  // Chart geometry. Bars get headroom so the tallest never touches the top edge.
  const isLine = metric === 'mrr'
  const lo = isLine ? Math.min(...series) * 0.985 : 0
  const hi = Math.max(...series) * (isLine ? 1.01 : 1.2)
  const y = (v: number) => H - ((v - lo) / (hi - lo)) * H
  const step = isLine ? W / (n - 1) : W / n
  const x = (i: number) => (isLine ? i * step : i * step + step / 2)
  const linePath = series.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ')
  const shown = active ?? n - 1
  const barWidth = step * (n > 20 ? 0.62 : 0.56)

  function pointAt(e: PointerEvent<HTMLDivElement>) {
    const box = e.currentTarget.getBoundingClientRect()
    const rel = ((e.clientX - box.left) / box.width) * W
    const i = isLine ? Math.round(rel / step) : Math.floor(rel / step)
    setActive(Math.min(n - 1, Math.max(0, i)))
  }

  function keyStep(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'Home' && e.key !== 'End') return
    e.preventDefault()
    const cur = active ?? n - 1
    const next = e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : cur + (e.key === 'ArrowLeft' ? -1 : 1)
    setActive(Math.min(n - 1, Math.max(0, next)))
  }

  return (
    <div className="board">
      <div className="board__head">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar name={boardOwner} />
          <p className="min-w-0 truncate text-sm">
            <span className="font-semibold text-ink">{boardOwner}</span>
            <span className="board__sub text-muted"> · Revenue board</span>
          </p>
        </div>
        <span className="sync-pill">
          <span className="sync-dot" aria-hidden="true" />
          Synced with Stripe
        </span>
      </div>

      <div className="board__body">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="seg" role="group" aria-label="Metric">
            {metrics.map((m) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={metric === m.id}
                onClick={() => {
                  setMetric(m.id)
                  setActive(null)
                }}
              >
                {m.label}
              </button>
            ))}
          </div>
          <div className="seg" role="group" aria-label="Range">
            {ranges.map((r) => (
              <button
                key={r}
                type="button"
                aria-pressed={range === r}
                aria-label={rangeLabels[r].short}
                onClick={() => {
                  setRange(r)
                  setActive(null)
                }}
              >
                <span className="num">{r}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="kpi mt-5">
          <div className="min-w-0">
            <p className="text-sm text-muted">{metrics.find((m) => m.id === metric)?.plate}</p>
            <p className="figure kpi__figure">{usd(total)}</p>
          </div>
          <span className={`badge ${noteTone} num`}>{note}</span>
        </div>

        <div
          className={`board__chart mt-4 ${active !== null ? 'is-hovering' : ''}`}
          tabIndex={0}
          role="group"
          aria-label={`${metrics.find((m) => m.id === metric)?.label} chart, sample data. Arrow keys read each ${label.unit}.`}
          onPointerMove={pointAt}
          onPointerLeave={() => setActive(null)}
          onKeyDown={keyStep}
          onBlur={() => setActive(null)}
        >
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="h-full w-full" aria-hidden="true">
            <defs>
              <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--color-accent)" stopOpacity="0.18" />
                <stop offset="100%" stopColor="var(--color-accent)" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[0.25, 0.5, 0.75].map((g) => (
              <line key={g} x1={0} x2={W} y1={H * g} y2={H * g} className="chart-grid" vectorEffect="non-scaling-stroke" />
            ))}
            {isLine ? (
              <>
                <path d={`${linePath} L${W} ${H} L0 ${H} Z`} fill={`url(#${gradId})`} />
                <path d={linePath} className="chart-line" vectorEffect="non-scaling-stroke" />
              </>
            ) : (
              series.map((v, i) => (
                <rect
                  key={i}
                  x={x(i) - barWidth / 2}
                  y={y(v)}
                  width={barWidth}
                  height={H - y(v)}
                  className={`chart-bar ${metric === 'churn' ? 'chart-bar--neg' : ''} ${i === active ? 'is-active' : ''}`}
                />
              ))
            )}
            {isLine && (
              <line x1={x(shown)} x2={x(shown)} y1={0} y2={H} className="chart-cursor" vectorEffect="non-scaling-stroke" />
            )}
          </svg>
          {isLine && (
            <span
              className="chart-point"
              style={{ left: `${(x(shown) / W) * 100}%`, top: `${(y(series[shown]) / H) * 100}%` }}
              aria-hidden="true"
            />
          )}
        </div>
        <div className="chart-axis mt-2">
          <span>{label.start}</span>
          <span aria-live="polite" className="chart-axis__readout">
            {label.unit[0].toUpperCase() + label.unit.slice(1)} <span className="num">{shown + 1}</span> of{' '}
            <span className="num">{n}</span>: <span className="num font-medium text-ink">{usd(series[shown])}</span>
          </span>
          <span>Today</span>
        </div>

        <div className="feed mt-5">
          <div className="feed__title">
            <span>Latest movements</span>
            <span className="text-subtle">Today</span>
          </div>
          <table className="feed__table">
            <caption className="visually-hidden">Latest MRR movements, sample data</caption>
            <thead className="visually-hidden">
              <tr>
                <th scope="col">Time</th>
                <th scope="col">Account</th>
                <th scope="col">Movement</th>
                <th scope="col">MRR</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.account}>
                  <td className="num feed__time">{r.time}</td>
                  <td className="feed__account">
                    <span className="flex min-w-0 items-center gap-2">
                      <Avatar name={r.account} size="sm" />
                      <span className="truncate font-medium">{r.account}</span>
                    </span>
                  </td>
                  <td className="feed__kind">
                    <span className={kindClass[r.kind]}>{r.kind}</span>
                  </td>
                  <td className={`num feed__amount ${r.amount < 0 ? 'is-neg' : 'is-pos'}`}>
                    {usd(r.amount, { sign: true })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
