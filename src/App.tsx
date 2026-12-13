import { useRef, useState } from 'react'
import { CloseBand } from './components/CloseBand'
import { Faq } from './components/Faq'
import { Features } from './components/Features'
import { Footer } from './components/Footer'
import { Hero } from './components/Hero'
import { Nav } from './components/Nav'
import { Pricing } from './components/Pricing'
import { ProofStrip } from './components/ProofStrip'
import { Testimonials } from './components/Testimonials'
import type { Reservation } from './components/WaitlistForm'
import type { Period, Plan } from './content'

export default function App() {
  const heroInput = useRef<HTMLInputElement>(null)
  const waitlistBlock = useRef<HTMLDivElement>(null)
  const [reservation, setReservation] = useState<Reservation | null>(null)

  /**
   * Bring the hero waitlist into view and put the cursor in its field. Scrolls
   * the block rather than the input so it still works once the form has been
   * replaced by its confirmation.
   */
  const focusWaitlist = () => {
    const block = waitlistBlock.current
    if (!block) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    block.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' })
    heroInput.current?.focus({ preventScroll: true })
  }

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Nav onJoin={focusWaitlist} />
      <main id="main">
        <Hero
          inputRef={heroInput}
          blockRef={waitlistBlock}
          reservation={reservation}
          onChangeReservation={(plan, period) => setReservation((r) => ({ plan, period, nonce: r?.nonce ?? 0 }))}
          onClearReservation={() => setReservation(null)}
        />
        <ProofStrip />
        <Features />
        <Pricing
          selectedId={reservation?.plan.id}
          onReserve={(plan: Plan, period: Period) => {
            // A fresh nonce replays the badge's entrance so each click is acknowledged.
            setReservation((r) => ({ plan, period, nonce: (r?.nonce ?? 0) + 1 }))
            focusWaitlist()
          }}
        />
        <Testimonials />
        <Faq />
        <CloseBand />
      </main>
      <Footer />
    </>
  )
}
