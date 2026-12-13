/** The PulseLedger mark: a rounded cobalt tile with one pulse line running through it. */
export function BrandMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" className={`shrink-0 ${className}`} aria-hidden="true">
      <rect width="24" height="24" rx="6" className="fill-accent" />
      <path
        d="M4.5 14.5h3l2-5 3 8 2-4.5h5"
        fill="none"
        stroke="#fff"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
