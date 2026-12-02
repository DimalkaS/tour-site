import { GLYPHS, glyph } from '../lib/glyphs'
import { assetUrl } from '../config/assets'

export function GlyphIcon({ name, className = '' }: { name: string; className?: string }) {
  const g = glyph(name)
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <path d={g.d} fill="currentColor" fillRule={g.evenodd ? 'evenodd' : undefined} />
    </svg>
  )
}

/** Faint carved wall of hieroglyphs — a decorative background layer. */
export function HieroglyphWall({ count = 96, className = '' }: { count?: number; className?: string }) {
  return (
    <div className={`grid grid-cols-8 md:grid-cols-12 gap-[3vmin] p-[3vmin] ${className}`} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <GlyphIcon key={i} name={GLYPHS[(i * 7 + (i >> 3)) % GLYPHS.length].name} className="w-full aspect-square" />
      ))}
    </div>
  )
}

/** Vertical inscription column with cartouche rails. */
export function GlyphColumn({ className = '', offset = 0 }: { className?: string; offset?: number }) {
  const names = GLYPHS.map((g) => g.name)
  return (
    <div className={`flex flex-col items-center gap-[1.4vh] border-x border-gold/40 px-2 py-4 ${className}`} aria-hidden="true">
      {Array.from({ length: 12 }, (_, i) => (
        <GlyphIcon key={i} name={names[(i * 5 + offset) % names.length]} className="w-[clamp(18px,2.2vw,30px)] h-auto aspect-square" />
      ))}
    </div>
  )
}

/** Endless scrolling hieroglyph frieze (CSS-only animation, GPU friendly). */
export function Frieze({ className = '', reverse = false }: { className?: string; reverse?: boolean }) {
  return (
    <div
      className={`frieze ${reverse ? 'frieze-reverse' : ''} ${className}`}
      style={{ backgroundImage: `url(${assetUrl('hieroglyph_border')})` }}
      aria-hidden="true"
    />
  )
}
