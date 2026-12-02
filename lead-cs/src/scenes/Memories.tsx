import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { CONTENT } from '../config/content'
import { gsap, useGSAP, MQ, type MQConditions } from '../lib/gsap'
import { lockScroll } from '../lib/smoothScroll'
import { Frieze, GlyphIcon } from '../components/Glyphs'
import { SplitChars } from '../components/SplitChars'

const BASE = import.meta.env.BASE_URL
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV']

type Photo = { file: string; caption: string; alt: string; portrait?: boolean }
type Item = Photo | { type: 'marker'; text: string }
const isMarker = (i: Item): i is { type: 'marker'; text: string } => 'type' in i

const src = (file: string, small = false) => `${BASE}memories/${file}${small ? '-sm' : ''}.webp`

/** Chapter VI — memories of LEAD CS 12.0 on a temple wall that scrolls sideways. */
export function Memories() {
  const root = useRef<HTMLElement>(null)
  const { memories } = CONTENT
  const items = memories.items as readonly Item[]
  const photos = items.filter((i): i is Photo => !isMarker(i))
  const [open, setOpen] = useState<number | null>(null)
  const reduce = useReducedMotion()
  const lastFocus = useRef<HTMLElement | null>(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()
      mm.add(MQ, (ctx) => {
        const { reduce: rm, desktop } = ctx.conditions as unknown as MQConditions
        if (rm) {
          q('.memory').forEach((m: Element) => m.classList.add('is-lit'))
          return
        }

        const titleAnim = {
          from: { opacity: 0, yPercent: 100, rotateX: -90 },
          to: { opacity: 1, yPercent: 0, rotateX: 0, stagger: 0.03, duration: 0.9 },
        }

        if (desktop) {
          const track = q('.mm-track')[0] as HTMLElement
          const distance = () => track.scrollWidth - window.innerWidth
          const move = gsap.to(track, {
            x: () => -distance(),
            ease: 'none',
            scrollTrigger: {
              trigger: root.current,
              start: 'top top',
              end: () => `+=${distance()}`,
              scrub: 1,
              pin: true,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          })
          gsap.fromTo(q('.mm-title .char'), titleAnim.from, {
            ...titleAnim.to,
            scrollTrigger: { trigger: root.current, start: 'top 60%', toggleActions: 'play none none reverse' },
          })
          gsap.fromTo(q('.mm-thread'), { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: track, containerAnimation: move, start: 'left left', end: 'right right', scrub: true } })

          q('.memory').forEach((m: Element, i: number) => {
            const ca = { trigger: m, containerAnimation: move }
            gsap.fromTo(m, { y: i % 2 ? -90 : 90, rotate: i % 2 ? 3 : -3, opacity: 0 }, { y: 0, rotate: 0, opacity: 1, ease: 'power2.out', scrollTrigger: { ...ca, start: 'left 100%', end: 'left 55%', scrub: true } })
            gsap.fromTo(m.querySelector('img'), { xPercent: -7 }, { xPercent: 7, ease: 'none', scrollTrigger: { ...ca, start: 'left right', end: 'right left', scrub: true } })
            gsap.to({}, { scrollTrigger: { ...ca, start: 'left 70%', end: 'right 30%', toggleClass: { targets: m, className: 'is-lit' } } })
          })
          q('.mm-marker').forEach((m: Element) => {
            gsap.fromTo(m.children, { opacity: 0, y: 40 }, { opacity: 1, y: 0, stagger: 0.1, ease: 'power2.out', scrollTrigger: { trigger: m, containerAnimation: move, start: 'left 85%', end: 'left 50%', scrub: true } })
          })
        } else {
          gsap.fromTo(q('.mm-title .char'), titleAnim.from, {
            ...titleAnim.to,
            scrollTrigger: { trigger: root.current, start: 'top 75%', toggleActions: 'play none none reverse' },
          })
          q('.memory, .mm-marker').forEach((m: Element) => {
            gsap.fromTo(m, { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 1, scrollTrigger: { trigger: m, start: 'top 85%', toggleActions: 'play none none reverse' } })
          })
          q('.memory').forEach((m: Element) => {
            gsap.to({}, { scrollTrigger: { trigger: m, start: 'top 65%', end: 'bottom 35%', toggleClass: { targets: m, className: 'is-lit' } } })
          })
        }
      })
    },
    { scope: root },
  )

  /* ── lightbox ── */
  const show = (i: number, el: HTMLElement) => {
    lastFocus.current = el
    setOpen(i)
  }
  const close = useCallback(() => setOpen(null), [])
  const step = useCallback((d: number) => setOpen((o) => (o === null ? o : (o + d + photos.length) % photos.length)), [photos.length])

  useEffect(() => {
    if (open === null) {
      lockScroll(false)
      lastFocus.current?.focus({ preventScroll: true })
      return
    }
    lockScroll(true)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, close, step])

  let photoIndex = -1

  return (
    <section ref={root} id="memories" data-bg="#D6A875" aria-labelledby="memories-title" style={{ background: 'linear-gradient(180deg,#E3C995 0%,#D6A875 55%,#C99A6A 100%)' }} className="scene theme-light relative overflow-hidden md:h-[100svh]">
      <Frieze className="absolute inset-x-0 top-[4svh] opacity-60" />
      <Frieze reverse className="absolute inset-x-0 bottom-[4svh] hidden opacity-60 md:block" />

      <div className="mm-track relative flex flex-col items-center gap-14 px-5 pb-24 md:h-full md:w-max md:flex-row md:gap-[6vw] md:px-0 md:pb-0">
        <span className="mm-thread absolute left-0 top-1/2 hidden h-px w-full origin-left bg-gradient-to-r from-gold/0 via-gold/50 to-gold/0 md:block" aria-hidden="true" />

        <header className="relative z-10 max-w-xl shrink-0 pt-28 md:w-[46vw] md:max-w-none md:pl-[9vw] md:pr-[2vw] md:pt-0">
          <p className="kicker">{memories.kicker}</p>
          <h2 id="memories-title" className="mm-title heading mt-4 text-[clamp(2.4rem,6.2vw,5.8rem)] leading-[0.98] [perspective:600px]">
            <SplitChars text={memories.title} />
          </h2>
          <p className="mt-6 max-w-md font-body text-lg text-mahogany/80 md:text-xl">{memories.body}</p>
          <p className="mt-8 flex items-center gap-3 font-head text-[11px] uppercase tracking-[0.3em] text-rookwood">
            <GlyphIcon name="eye" className="h-4 w-4" /> {memories.credit}
          </p>
        </header>

        {items.map((item, i) => {
          if (isMarker(item)) {
            return (
              <div key={i} className="mm-marker relative z-10 flex shrink-0 flex-col items-center gap-4 text-center md:w-[16vw]">
                <span className="grid h-14 w-14 place-items-center rounded-full border border-goldenrod/70 bg-burgundy text-goldenrod shadow-[0_0_0_6px_rgba(38,12,9,.8),0_0_30px_rgba(233,181,45,.25)]" aria-hidden="true">
                  <GlyphIcon name={['ra', 'water', 'cobra', 'ankh'][i % 4]} className="h-7 w-7" />
                </span>
                <p className="font-display text-xl leading-tight text-mahogany md:text-2xl">{item.text}</p>
              </div>
            )
          }
          photoIndex += 1
          const n = photoIndex
          return (
            <figure key={item.file} className={`memory relative z-10 shrink-0 ${item.portrait ? 'w-[72vw] max-w-sm md:w-[min(40svh,30vw)] md:max-w-none' : 'w-full max-w-xl md:w-[min(76svh,56vw)] md:max-w-none'} ${n % 2 ? 'md:-translate-y-[5svh]' : 'md:translate-y-[5svh]'}`}>
              <button type="button" className="memory-frame block w-full" onClick={(e) => show(n, e.currentTarget)} aria-label={`Open photo: ${item.caption}`}>
                <span className="memory-window block overflow-hidden">
                  <img
                    src={src(item.file, true)}
                    srcSet={`${src(item.file, true)} 800w, ${src(item.file)} 1600w`}
                    sizes="(min-width: 768px) 46vw, 92vw"
                    alt={item.alt}
                    loading="lazy"
                    decoding="async"
                    className={`block w-full scale-[1.16] object-cover ${item.portrait ? 'aspect-[2/3]' : 'aspect-[3/2]'}`}
                  />
                </span>
              </button>
              <figcaption className="mt-4 flex items-baseline gap-3">
                <span className="font-display text-sm text-rookwood">{ROMAN[n]}</span>
                <span className="font-body text-lg italic text-mahogany/85">{item.caption}</span>
              </figcaption>
            </figure>
          )
        })}
        <div className="hidden shrink-0 md:block md:w-[8vw]" aria-hidden="true" />
      </div>

      {createPortal(
      <AnimatePresence>
        {open !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={photos[open].caption}
            className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-[#0d0302]/95 p-4 md:p-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.35 }}
            onClick={close}
          >
            <motion.img
              key={photos[open].file}
              src={src(photos[open].file)}
              alt={photos[open].alt}
              className="max-h-[80svh] max-w-full border border-gold/60 object-contain shadow-[0_30px_80px_rgba(0,0,0,.7)]"
              initial={reduce ? false : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              onClick={(e) => e.stopPropagation()}
            />
            <div className="mt-5 flex w-full max-w-3xl items-center justify-between gap-4 text-chiffon" onClick={(e) => e.stopPropagation()}>
              <button type="button" onClick={() => step(-1)} className="btn-ghost !px-4 !py-2" aria-label="Previous photo">←</button>
              <p className="text-center font-body text-lg italic">
                <span className="mr-2 font-display not-italic text-gold">{ROMAN[open]}</span>
                {photos[open].caption}
              </p>
              <button type="button" onClick={() => step(1)} className="btn-ghost !px-4 !py-2" aria-label="Next photo">→</button>
            </div>
            <button type="button" autoFocus onClick={close} className="absolute right-4 top-4 font-head text-xs uppercase tracking-[0.35em] text-chiffon/80 hover:text-goldenrod md:right-8 md:top-6">
              Close ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>,
      document.body,
      )}
    </section>
  )
}
