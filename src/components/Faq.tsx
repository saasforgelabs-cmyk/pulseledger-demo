import { Plus } from 'lucide-react'
import { useId, useState } from 'react'
import { faqs } from '../content'

export function Faq() {
  const id = useId()
  const [open, setOpen] = useState<number | null>(0)

  return (
    <section id="faq" className="section" aria-labelledby="faq-title">
      <div className="container faq">
        <div className="faq__head">
          <p className="kicker">FAQ</p>
          <h2 id="faq-title">Before your first live row.</h2>
          <p className="mt-4 text-muted">How the numbers are counted, and what happens to your billing data.</p>
        </div>
        <div className="faq__list">
          {faqs.map((item, i) => {
            const isOpen = open === i
            const btn = `${id}-q${i}`
            const panel = `${id}-a${i}`
            return (
              <div key={item.q} className={`faq__item ${isOpen ? 'is-open' : ''}`}>
                <h3>
                  <button
                    id={btn}
                    type="button"
                    className="faq__q"
                    aria-expanded={isOpen}
                    aria-controls={panel}
                    onClick={() => setOpen(isOpen ? null : i)}
                  >
                    <span>{item.q}</span>
                    <span className="faq__icon" aria-hidden="true">
                      <Plus size={16} />
                    </span>
                  </button>
                </h3>
                {/* Closed panels use visibility:hidden (via CSS), which also removes them from the a11y tree. */}
                <div id={panel} role="region" aria-labelledby={btn} className="faq__panel">
                  <div className="faq__inner">
                    <p className="faq__a">{item.a}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
