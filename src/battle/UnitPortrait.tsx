import type { UnitDefinition } from '../core/simulation/types'

export function UnitPortrait({ category }: { category: UnitDefinition['category'] }) {
  return <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <path d="M4 54H60" fill="none" stroke="currentColor" strokeOpacity=".35" />
    {category === 'medium_tank' && <g fill="currentColor">
      <path d="M7 43h49l-4 7H12zM12 32h39l3 9H9zM22 25l5-6h13l5 8v4H20zM39 24h21v3H39z" />
      {[17, 25, 33, 41, 49].map((x) => <circle key={x} cx={x} cy="46" r="2" fill="#6e7c5e" />)}
    </g>}
    {category === 'infantry' && <g fill="currentColor">
      <path d="M20 17c0-6 4-10 10-10s10 4 10 10H20zm3 2h14c0 5-2 8-7 8s-7-3-7-8zM23 29h14l4 15-6 2-1 12h-8l-1-12-6-2z" />
      <path d="M14 30l7 3 2 10-4 2-4-9zm25 3 9-7 3 3-9 10zM43 22l16 5-1 3-16-5z" />
    </g>}
    {category === 'mortar' && <g fill="currentColor">
      <path d="M24 42 39 13l4 2-14 30zM17 49h28v4H17zM28 42h4l-7 9h-4zm4 0h4l7 9h-4z" />
      <circle cx="18" cy="27" r="5" /><path d="M14 34h8l4 12-5 2-4-6-4 6-4-2z" />
    </g>}
    {category === 'anti_tank' && <g fill="currentColor">
      <path d="M19 30h18l3 12H17zM29 27h30v3H29zM11 45h38v3H11z" />
      <circle cx="20" cy="46" r="7" /><circle cx="43" cy="46" r="7" />
      <circle cx="20" cy="46" r="3" fill="#6e7c5e" /><circle cx="43" cy="46" r="3" fill="#6e7c5e" />
    </g>}
  </svg>
}
