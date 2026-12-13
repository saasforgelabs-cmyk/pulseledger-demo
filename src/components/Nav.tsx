import { Menu, X } from 'lucide-react'
import { useState, type MouseEvent } from 'react'
import { BrandMark } from './BrandMark'

const links = [
  { href: '#product', label: 'Product' },
  { href: '#pricing', label: 'Pricing' },
  { href: '#faq', label: 'Questions' },
]

export function Nav({ onJoin }: { onJoin: () => void }) {
  const [open, setOpen] = useState(false)

  const join = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    setOpen(false)
    onJoin()
  }

  return (
    <header className="nav">
      <div className="container flex h-16 items-center justify-between gap-6">
        <a href="#top" className="wordmark" aria-label="PulseLedger, back to top">
          <BrandMark />
          <span>PulseLedger</span>
        </a>

        <nav aria-label="Primary" className="flex items-center gap-3 lg:gap-8">
          <ul className="flex items-center gap-8 max-lg:hidden">
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="nav-link">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <a href="#waitlist" onClick={join} className="btn btn--primary btn--sm max-sm:hidden">
            Join the waitlist
          </a>
          <button
            type="button"
            className="nav-toggle lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          </button>
        </nav>
      </div>

      <div id="mobile-menu" className="mobile-menu lg:hidden" hidden={!open}>
        <ul className="container flex flex-col">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="mobile-menu__link" onClick={() => setOpen(false)}>
                {l.label}
              </a>
            </li>
          ))}
          <li className="py-4">
            <a href="#waitlist" onClick={join} className="btn btn--primary w-full justify-center">
              Join the waitlist
            </a>
          </li>
        </ul>
      </div>
    </header>
  )
}
