import { useId, type CSSProperties, type ElementType } from 'react'
import { EVENT_NAME } from '../config/content'

interface LogoProps {
  as?: ElementType
  id?: string
  className?: string
}

const PIECES = ['L', 'E', 'A', 'D', ' ', 'C', 'S', ' ', '1', '3', '.', '0'] as const

/**
 * LEAD CS 13.0 wordmark. The “A” in LEAD is a golden pyramid with a cut
 * crossbar so the word still reads LEAD. Each glyph is its own .logo-piece
 * so scenes can assemble it piece by piece; --sheen drives the gold sweep.
 */
export function Logo({ as: Tag = 'div', id, className = '' }: LogoProps) {
  return (
    <Tag id={id} className={`logo ${className}`}>
      <span className="sr-only">{EVENT_NAME}</span>
      <span className="logo-row" aria-hidden="true">
        {PIECES.map((p, i) => {
          const style = { '--i': i } as CSSProperties
          if (p === ' ') return <span key={i} className="logo-gap" />
          if (p === 'A')
            return (
              <span key={i} className="logo-piece logo-pyramid" style={style}>
                <PyramidA />
              </span>
            )
          return (
            <span key={i} className={`logo-piece logo-char${p === '.' ? ' logo-dot' : ''}`} style={style}>
              {p}
            </span>
          )
        })}
      </span>
    </Tag>
  )
}

function PyramidA() {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const a = `pyrA${uid}`
  const b = `pyrS${uid}`
  return (
    <svg viewBox="0 0 100 86" focusable="false">
      <defs>
        <linearGradient id={a} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#F3E7BE" />
          <stop offset=".52" stopColor="#E9B52D" />
          <stop offset=".52" stopColor="#B88738" />
          <stop offset="1" stopColor="#A77E61" />
        </linearGradient>
        <linearGradient id={b} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F3E7BE" stopOpacity=".55" />
          <stop offset=".6" stopColor="#F3E7BE" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path fillRule="evenodd" fill={`url(#${a})`} d="M50 0L100 86H0ZM28 55H72V64H28Z" />
      <path fillRule="evenodd" fill={`url(#${b})`} d="M50 0L100 86H0ZM28 55H72V64H28Z" />
      <path d="M50 0L59 15.5H41Z" fill="#F3E7BE" />
    </svg>
  )
}
