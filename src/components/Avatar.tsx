const tints = ['tint-blue', 'tint-green', 'tint-amber', 'tint-slate', 'tint-teal', 'tint-orange'] as const

/** Initials on a soft tint, picked deterministically from the name. */
export function Avatar({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' }) {
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
  const hash = [...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)
  return (
    <span className={`avatar avatar--${size} ${tints[hash % tints.length]}`} aria-hidden="true">
      {initials}
    </span>
  )
}
