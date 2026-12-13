import { WaitlistForm } from './WaitlistForm'

export function CloseBand() {
  return (
    <section className="band band--flush"aria-labelledby="close-title">
      <div className="container">
        <div className="close">
          <div className="close__glow" aria-hidden="true" />
          <div className="close__copy">
            <p className="kicker">Early access</p>
            <h2 id="close-title">Your next charge, on the board.</h2>
            <p className="mt-4 text-muted">Join the waitlist and keep the launch price for your first year.</p>
          </div>
          <div className="close__form">
            <WaitlistForm />
          </div>
        </div>
      </div>
    </section>
  )
}
