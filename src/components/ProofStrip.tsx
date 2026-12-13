import type { ReactNode } from 'react'
import { betaTeams } from '../content'

/**
 * Fictional beta-team wordmarks: each pairs a small geometric mark with its own
 * type treatment, drawn in currentColor so the row reads as one quiet logo wall.
 */
const marks: Record<string, { mark: ReactNode; className: string; render?: (name: string) => ReactNode }> = {
  Copperline: {
    className: 'logo--copperline',
    mark: (
      <>
        <circle cx="10" cy="10" r="7.25" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M2.75 10h14.5" stroke="currentColor" strokeWidth="2" />
      </>
    ),
  },
  Tallyhook: {
    className: 'logo--tallyhook',
    mark: (
      <>
        <rect x="3" y="3" width="2.4" height="14" rx="1.2" fill="currentColor" />
        <rect x="7.2" y="3" width="2.4" height="14" rx="1.2" fill="currentColor" />
        <rect x="11.4" y="3" width="2.4" height="14" rx="1.2" fill="currentColor" />
        <path d="M2 14.5 17.5 5.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      </>
    ),
  },
  Wrenfield: {
    className: 'logo--wrenfield',
    mark: (
      <>
        <path d="M2 16 8 5l6 11Z" fill="currentColor" />
        <path d="M9.5 16 14 8l4.5 8Z" fill="currentColor" opacity="0.55" />
      </>
    ),
  },
  Quillstack: {
    className: 'logo--quillstack',
    mark: (
      <>
        <rect x="3" y="2.5" width="12" height="4" rx="1.5" fill="currentColor" opacity="0.45" />
        <rect x="4.5" y="8" width="12" height="4" rx="1.5" fill="currentColor" opacity="0.7" />
        <rect x="3" y="13.5" width="12" height="4" rx="1.5" fill="currentColor" />
      </>
    ),
    render: (name) => name.toLowerCase(),
  },
  'Ostrava Labs': {
    className: 'logo--ostrava',
    mark: (
      <>
        <path d="M10 2.2 16.8 6.1v7.8L10 17.8 3.2 13.9V6.1Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <circle cx="10" cy="10" r="2.2" fill="currentColor" />
      </>
    ),
  },
  'Bellwether HR': {
    className: 'logo--bellwether',
    mark: (
      <>
        <path d="M3 15a7 7 0 0 1 14 0Z" fill="currentColor" />
        <rect x="2" y="16" width="16" height="2" rx="1" fill="currentColor" />
      </>
    ),
    render: () => (
      <>
        Bellwether <span className="logo__light">HR</span>
      </>
    ),
  },
}

export function ProofStrip() {
  return (
    <section className="proof" aria-label="Teams in the private beta">
      <figure className="container">
        <figcaption className="proof__caption">Founders at these teams are testing PulseLedger in the private beta</figcaption>
        <ul className="proof__row">
          {betaTeams.map((name) => {
            const logo = marks[name]
            return (
              <li key={name} className={`logo ${logo?.className ?? ''}`}>
                {logo && (
                  <svg viewBox="0 0 20 20" width="20" height="20" className="logo__mark" aria-hidden="true">
                    {logo.mark}
                  </svg>
                )}
                <span>{logo?.render ? logo.render(name) : name}</span>
              </li>
            )
          })}
        </ul>
      </figure>
    </section>
  )
}
