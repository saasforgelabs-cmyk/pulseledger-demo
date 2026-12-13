/**
 * Page copy and sample data, kept in one file so it is easy to replace.
 *
 * SAMPLE CONTENT: PulseLedger is a portfolio concept. The company names in the
 * proof strip and the three founder quotes are fictional, written on request
 * to show the layout. Swap them for real customers and real quotes (with
 * permission) before this page goes in front of buyers.
 */

export type Period = 'monthly' | 'annual'

export type Plan = {
  id: 'starter' | 'growth' | 'scale'
  name: string
  fit: string
  monthly: number
  /** Billed once a year; chosen so it divides evenly into months. */
  annual: number
  features: string[]
  recommended?: boolean
}

export const plans: Plan[] = [
  {
    id: 'starter',
    name: 'Starter',
    fit: 'Under $25k MRR.',
    monthly: 29,
    annual: 288,
    features: ['$25k MRR tracked', 'One billing source', 'Two seats', 'Monday digest'],
  },
  {
    id: 'growth',
    name: 'Growth',
    fit: '$25k to $250k MRR.',
    monthly: 79,
    annual: 780,
    features: ['$250k MRR tracked', 'Three billing sources', 'Ten seats', 'Churn alerts, cohorts'],
    recommended: true,
  },
  {
    id: 'scale',
    name: 'Scale',
    fit: 'Over $250k MRR.',
    monthly: 199,
    annual: 1980,
    features: ['Unlimited MRR', 'Unlimited sources', 'SSO, audit log', 'Forecasts, API'],
  },
]

/** Fictional companies (see the note at the top of this file). */
export const betaTeams = ['Copperline', 'Tallyhook', 'Wrenfield', 'Quillstack', 'Ostrava Labs', 'Bellwether HR']

/** Fictional quotes (see the note at the top of this file). */
export const testimonials = [
  {
    quote: 'I used to rebuild our MRR sheet every Monday. Now the number is on the board before I finish my coffee.',
    name: 'Hannah Lindqvist',
    role: 'Co-founder',
    company: 'Copperline',
  },
  {
    quote: 'The churn warning caught a failed card on a Sunday. We fixed it before the account lapsed.',
    name: 'Tomas Herrera',
    role: 'CEO',
    company: 'Tallyhook',
  },
  {
    quote: 'Our board deck pulls straight from the cohort view. Investors stopped asking how we calculate NRR.',
    name: 'Claire Bennett',
    role: 'Founder',
    company: 'Wrenfield',
  },
]

export const faqs = [
  {
    q: 'Which billing systems does it read?',
    a: 'Stripe, Chargebee, Paddle and Recurly at launch, plus a CSV import for anything else.',
  },
  {
    q: 'How live is live?',
    a: 'Webhooks move the board within seconds of a charge, upgrade or cancellation. A nightly pass reconciles every invoice.',
  },
  {
    q: 'How do you count MRR and churn?',
    a: 'Standard SaaS definitions, written down and editable. Discounts, trials and annual plans are normalised to a month.',
  },
  {
    q: 'What happens to my billing data?',
    a: 'Read-only keys, encrypted at rest, never sold or shared. Disconnect and delete everything in one step.',
  },
  {
    q: 'When does early access open?',
    a: 'We onboard in small waves, in waitlist order. Early members keep their launch price for the first year.',
  },
]

/* ---------- Sample data for the built product screens ---------- */

export type Metric = 'mrr' | 'netNew' | 'churn'
export type Range = '30d' | '90d' | '12m'

export const rangeLabels: Record<Range, { short: string; start: string; unit: string }> = {
  '30d': { short: '30 days', start: '30 days ago', unit: 'day' },
  '90d': { short: '90 days', start: '13 weeks ago', unit: 'week' },
  '12m': { short: '12 months', start: 'Jan 2026', unit: 'month' },
}

/** Deterministic wobble so the sample charts look organic but never change between renders. */
const wobble = (i: number, seed: number) => Math.sin(i * 1.73 + seed) * 0.6 + Math.sin(i * 0.61 + seed * 2) * 0.4

function line(start: number, end: number, n: number, amp: number, seed: number) {
  return Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1)
    const edge = i === 0 || i === n - 1 ? 0 : 1
    return Math.round((start + (end - start) * t + amp * wobble(i, seed) * edge) / 10) * 10
  })
}

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)

/**
 * Buckets that wobble gently around their mean and sum exactly to `total`
 * (a multiple of 10). The rounding remainder is spread across the buckets
 * with the largest fractional parts, so no single bucket, such as the last
 * one, absorbs it and spikes.
 */
function buckets(total: number, n: number, amp: number, seed: number) {
  const raw = Array.from({ length: n }, (_, i) => Math.max(1, total / n + amp * wobble(i, seed)))
  const scale = total / 10 / sum(raw)
  const exact = raw.map((v) => v * scale)
  const out = exact.map(Math.floor)
  const order = exact.map((v, i) => ({ i, frac: v - Math.floor(v) })).sort((a, b) => b.frac - a.frac)
  const remainder = total / 10 - sum(out)
  for (let k = 0; k < remainder; k++) out[order[k].i] += 1
  return out.map((v) => v * 10)
}

export const sampleStartMrr: Record<Range, number> = { '30d': 45000, '90d': 42500, '12m': 31400 }
export const sampleEndMrr = 48200

export const sampleSeries: Record<Metric, Record<Range, number[]>> = {
  mrr: {
    '30d': line(45000, 48200, 30, 260, 1),
    '90d': line(42500, 48200, 13, 420, 2),
    '12m': line(31400, 48200, 12, 640, 3),
  },
  netNew: {
    '30d': buckets(3200, 30, 26, 4),
    '90d': buckets(5700, 13, 90, 5),
    '12m': buckets(16800, 12, 240, 6),
  },
  churn: {
    '30d': buckets(1600, 30, 13, 7),
    '90d': buckets(3900, 13, 55, 8),
    '12m': buckets(9800, 12, 140, 9),
  },
}

export type FeedEvent = { account: string; kind: 'New' | 'Expansion' | 'Contraction' | 'Churn'; amount: number }

/** The company whose board the hero shows (fictional, see the note at the top). */
export const boardOwner = 'Copperline'

/** Fictional customer accounts for the live feed. */
export const feedCycle: FeedEvent[] = [
  { account: 'Tallyhook', kind: 'New', amount: 490 },
  { account: 'Quillstack', kind: 'Expansion', amount: 240 },
  { account: 'Bellwether HR', kind: 'Churn', amount: -380 },
  { account: 'Wrenfield', kind: 'Expansion', amount: 150 },
  { account: 'Marlow Legal', kind: 'Contraction', amount: -120 },
  { account: 'Halcyon Studio', kind: 'Expansion', amount: 600 },
  { account: 'Northgate Fleet', kind: 'New', amount: 320 },
  { account: 'Pinecrest Supply', kind: 'Churn', amount: -210 },
]

/** Fictional accounts for the churn early-warning card. */
export const atRisk = [
  { account: 'Wrenfield', signal: 'Card declined twice', mrr: 1200, level: 'High' },
  { account: 'Quillstack', signal: 'Seats cut from 40 to 24', mrr: 640, level: 'Medium' },
  { account: 'Bellwether HR', signal: 'No login in 21 days', mrr: 380, level: 'Medium' },
] as const

export const usd = (n: number, opts: { sign?: boolean } = {}) => {
  const s = '$' + Math.abs(Math.round(n)).toLocaleString('en-US')
  if (n < 0) return '−' + s
  return opts.sign ? '+' + s : s
}
