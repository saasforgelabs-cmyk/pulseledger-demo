import { BrandMark } from './BrandMark'

const links = [
  { href: '#product', label: 'Product' },
  { href: '#pricing', label: 'Pricing' },
  { href: '#faq', label: 'Questions' },
  { href: '#waitlist', label: 'Waitlist' },
]

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div>
          <a href="#top" className="wordmark" aria-label="PulseLedger, back to top">
            <BrandMark />
            <span>PulseLedger</span>
          </a>
          <p className="mt-6 text-sm text-muted">
            PulseLedger keeps a live ledger of MRR, expansion and churn for B2B SaaS founders. Interactive product
            preview — sample accounts and metrics shown.
          </p>
        </div>
        <nav aria-label="Footer">
          <ul className="footer__links">
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href}>{l.label}</a>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-muted">© 2026 PulseLedger</p>
        </nav>
      </div>
    </footer>
  )
}
