import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { defineConfig, type Plugin } from 'vite'

/**
 * A small waitlist endpoint for `npm run dev` and `npm run preview`, so the
 * hero form makes a real request and shows a real result. In production, set
 * VITE_WAITLIST_ENDPOINT to your own backend or form service instead.
 */
function waitlistApi(): Plugin {
  const emails = new Set<string>()

  const handler = (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    if (req.url !== '/api/waitlist') return next()
    if (req.method !== 'POST') {
      res.statusCode = 405
      return res.end()
    }
    let body = ''
    req.on('data', (chunk) => (body += chunk))
    req.on('end', () => {
      let email = ''
      try {
        email = String(JSON.parse(body).email ?? '').trim().toLowerCase()
      } catch {
        /* fall through to the validation error */
      }
      res.setHeader('Content-Type', 'application/json')
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        res.statusCode = 422
        return res.end(JSON.stringify({ error: 'invalid_email' }))
      }
      const existing = emails.has(email)
      emails.add(email)
      // Simulate network latency so the loading state is visible in dev.
      setTimeout(() => {
        res.statusCode = existing ? 200 : 201
        res.end(JSON.stringify({ ok: true, existing, position: emails.size }))
      }, 700)
    })
  }

  return {
    name: 'pulseledger-waitlist-api',
    configureServer: (server) => void server.middlewares.use(handler),
    configurePreviewServer: (server) => void server.middlewares.use(handler),
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), waitlistApi()],
})
