import { testimonials } from '../content'
import { Avatar } from './Avatar'

export function Testimonials() {
  return (
    <section className="band band--paper-2" aria-labelledby="quotes-title">
      <div className="container">
        <div className="section-head">
          <p className="kicker">From the beta</p>
          <h2 id="quotes-title">What the board caught first.</h2>
        </div>
        <ul className="quotes mt-12">
          {testimonials.map((t) => (
            <li key={t.name}>
              <figure className="quote">
                <blockquote>
                  <p>“{t.quote}”</p>
                </blockquote>
                <figcaption>
                  <Avatar name={t.name} />
                  <span className="min-w-0">
                    <span className="block font-medium text-ink">{t.name}</span>
                    <span className="block text-sm text-muted">
                      {t.role}, {t.company}
                    </span>
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
