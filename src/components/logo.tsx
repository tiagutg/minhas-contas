import { useId } from 'react'

export function Logo({ className }: { className?: string }) {
  const id = useId()
  const bg = `${id}-bg`
  const coin = `${id}-coin`

  return (
    <svg viewBox="0 0 1024 1024" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id={bg} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#60a5fa" />
          <stop offset=".5" stopColor="#2563eb" />
          <stop offset="1" stopColor="#1e3a8a" />
        </linearGradient>
        <linearGradient id={coin} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fde68a" />
          <stop offset="1" stopColor="#f59e0b" />
        </linearGradient>
      </defs>
      <rect width="1024" height="1024" rx="228" fill={`url(#${bg})`} />
      <circle cx="180" cy="150" r="360" fill="#fff" opacity=".08" />
      <rect
        x="250"
        y="250"
        width="440"
        height="300"
        rx="48"
        fill="#fff"
        opacity=".35"
        transform="rotate(-8 470 400)"
      />
      <circle cx="724" cy="300" r="122" fill={`url(#${coin})`} />
      <circle
        cx="724"
        cy="300"
        r="78"
        fill="none"
        stroke="#fff"
        strokeOpacity=".55"
        strokeWidth="16"
      />
      <rect x="196" y="414" width="632" height="420" rx="72" fill="#1e3a8a" opacity=".35" />
      <rect x="196" y="392" width="632" height="420" rx="72" fill="#fff" />
      <rect x="566" y="508" width="262" height="184" rx="52" fill="#dbeafe" />
      <circle cx="654" cy="600" r="34" fill="#2563eb" />
      <rect x="270" y="660" width="210" height="32" rx="16" fill="#14b8a6" />
      <rect x="270" y="722" width="140" height="32" rx="16" fill="#cbd5e1" />
    </svg>
  )
}
