/**
 * Posts a waitlist signup. In `npm run dev` and `npm run preview` the request
 * goes to the small handler in vite.config.ts. For production, set
 * VITE_WAITLIST_ENDPOINT to your own backend or form service; it receives
 * JSON `{ email, plan?, period? }` and should answer 2xx on success.
 *
 * DEMO FALLBACK: when no endpoint is configured and the page is served from a
 * static host (so `/api/waitlist` answers 404 or 405), the signup is accepted
 * locally so the portfolio demo still shows its confirmation state. Nothing is
 * stored anywhere except this browser tab. Set VITE_WAITLIST_ENDPOINT before
 * collecting real signups.
 */
const configured: string | undefined = import.meta.env.VITE_WAITLIST_ENDPOINT || undefined
const endpoint = configured ?? '/api/waitlist'

export type WaitlistResult = { existing: boolean }

function demoAccept(email: string): WaitlistResult {
  const key = 'pulseledger-waitlist-demo'
  const seen = new Set<string>(JSON.parse(sessionStorage.getItem(key) ?? '[]') as string[])
  const normalized = email.toLowerCase()
  const existing = seen.has(normalized)
  seen.add(normalized)
  sessionStorage.setItem(key, JSON.stringify([...seen]))
  return { existing }
}

export async function joinWaitlist(payload: { email: string; plan?: string; period?: string }): Promise<WaitlistResult> {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!configured && (res.status === 404 || res.status === 405)) return demoAccept(payload.email)
  if (res.status === 422) throw new Error('invalid')
  if (!res.ok) throw new Error('failed')
  const data: unknown = await res.json().catch(() => ({}))
  const existing = typeof data === 'object' && data !== null && 'existing' in data && data.existing === true
  return { existing }
}
