import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { CONTENT, EVENT_NAME } from '../config/content'
import { ScrollTrigger } from '../lib/gsap'
import { scrollToTarget } from '../lib/smoothScroll'
import { GlyphIcon } from './Glyphs'

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * Fixed chrome: wordmark, scene counter, progress line, full-screen menu.
 * Scroll-driven values are written straight to the DOM (no React re-renders).
 */
export function Nav() {
  const [open, setOpen] = useState(false)
  const reduce = useReducedMotion()
  const progress = useRef<HTMLDivElement>(null)
  const counter = useRef<HTMLSpanElement>(null)
  const label = useRef<HTMLSpanElement>(null)
  const menuBtn = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const triggers: ScrollTrigger[] = []
    triggers.push(
      ScrollTrigger.create({
        start: 0,
        end: 'max',
        refreshPriority: -1,
        onUpdate: (self) => {
          if (progress.current) progress.current.style.transform = `scaleX(${self.progress})`
        },
      }),
    )
    CONTENT.nav.forEach((s, i) => {
      triggers.push(
        ScrollTrigger.create({
          trigger: `#${s.id}`,
          start: 'top 55%',
          end: 'bottom 55%',
          refreshPriority: -1,
          onToggle: (self) => {
            if (!self.isActive) return
            if (counter.current) counter.current.textContent = pad(i + 1)
            if (label.current) label.current.textContent = s.label
          },
        }),
      )
    })
    return () => triggers.forEach((t) => t.kill())
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const go = (id: string) => {
    setOpen(false)
    menuBtn.current?.focus()
    requestAnimationFrame(() => scrollToTarget(`#${id}`))
  }

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-50 h-[2px] bg-chiffon/5" aria-hidden="true">
        <div ref={progress} className="h-full origin-left bg-gradient-to-r from-gold via-goldenrod to-chiffon" style={{ transform: 'scaleX(0)' }} />
      </div>

      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between px-5 py-4 md:px-10 md:py-6">
        <button
          type="button"
          onClick={() => scrollToTarget(0)}
          className="nav-pill pointer-events-auto font-display text-sm font-semibold tracking-[0.25em] text-chiffon transition-colors hover:text-goldenrod"
          aria-label={`${EVENT_NAME} — back to top`}
        >
          {EVENT_NAME}
        </button>

        <button
          ref={menuBtn}
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="site-menu"
          className="nav-pill pointer-events-auto group flex items-center gap-3 font-head text-xs font-semibold uppercase tracking-[0.35em] text-chiffon hover:text-goldenrod"
        >
          <span>{open ? 'Close' : 'Menu'}</span>
          <span className="relative block h-3 w-7" aria-hidden="true">
            <span className={`absolute left-0 top-0 h-px w-full bg-current transition-transform duration-500 ${open ? 'translate-y-1.5 rotate-45' : ''}`} />
            <span className={`absolute bottom-0 left-0 h-px w-full bg-current transition-transform duration-500 ${open ? '-translate-y-1.5 -rotate-45' : ''}`} />
          </span>
        </button>
      </header>

      <div className="pointer-events-none nav-pill fixed bottom-5 left-5 z-40 hidden items-center gap-3 font-head text-[11px] uppercase tracking-[0.3em] text-chiffon/80 md:left-10 md:flex" aria-hidden="true">
        <span ref={counter} className="font-display text-base text-goldenrod">01</span>
        <span className="h-px w-10 bg-gold/60" />
        <span ref={label}>{CONTENT.nav[0].label}</span>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="site-menu"
            aria-label="Scenes"
            className="fixed inset-0 z-30 flex items-center justify-center bg-burgundy/95 backdrop-blur-sm"
            initial={reduce ? { opacity: 0 } : { clipPath: 'inset(0 0 100% 0)' }}
            animate={reduce ? { opacity: 1 } : { clipPath: 'inset(0 0 0% 0)' }}
            exit={reduce ? { opacity: 0 } : { clipPath: 'inset(100% 0 0% 0)' }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          >
            <ol className="flex flex-col gap-2 px-6 md:gap-3">
              {CONTENT.nav.map((s, i) => (
                <motion.li
                  key={s.id}
                  initial={{ opacity: 0, y: reduce ? 0 : 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 + i * 0.05, duration: 0.6 }}
                >
                  <button
                    type="button"
                    onClick={() => go(s.id)}
                    className="group flex items-baseline gap-4 text-left font-display text-[clamp(1.5rem,5vw,3.25rem)] leading-tight text-chiffon/85 transition-colors hover:text-goldenrod focus-visible:text-goldenrod"
                  >
                    <span className="font-head text-xs tracking-[0.3em] text-gold">{pad(i + 1)}</span>
                    {s.label}
                    <GlyphIcon name="ankh" className="h-5 w-5 -translate-x-2 self-center text-goldenrod opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
                  </button>
                </motion.li>
              ))}
            </ol>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  )
}
