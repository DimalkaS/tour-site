import { useRef } from 'react'
import { CONTENT } from '../config/content'
import { gsap, useGSAP, MQ, type MQConditions } from '../lib/gsap'
import { Asset } from '../components/Asset'
import { Frieze, GlyphIcon } from '../components/Glyphs'
import { Logo } from '../components/Logo'

export function Identity() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()

      mm.add(MQ, (ctx) => {
        const { reduce, mobile } = ctx.conditions as unknown as MQConditions
        if (reduce) {
          gsap.set(q('.id-logo'), { '--sheen': '-30%' })
          return
        }

        // desktop: hold the scene while the sweep plays, but begin assembling before it pins
        if (!mobile) gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top top', end: '+=110%', pin: true, anticipatePin: 1 } })

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: mobile
            ? { trigger: root.current, start: 'top 80%', end: 'center 45%', scrub: 0.8 }
            : { trigger: root.current, start: 'top 70%', end: () => `+=${window.innerHeight * 1.8}`, scrub: 1, invalidateOnRefresh: true },
        })

        // the wordmark assembles from scattered fragments
        tl.fromTo(
          q('.id-logo .logo-piece'),
          {
            opacity: 0,
            x: (i: number) => (i % 2 ? 1 : -1) * (80 + i * 24),
            y: (i: number) => (i % 3 === 0 ? -1 : 1) * (60 + (i % 4) * 40),
            rotation: (i: number) => (i % 2 ? 24 : -30),
            scale: 0.4,
          },
          { opacity: 1, x: 0, y: 0, rotation: 0, scale: 1, duration: 0.42, stagger: 0.022, ease: 'power2.out' },
          0,
        )
          .fromTo(q('.id-glow'), { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1.1, duration: 0.6 }, 0.05)
          .fromTo(q('.id-wing'), { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: 1, duration: 0.35, ease: 'power2.out' }, 0.2)
          .fromTo(q('.id-hline'), { scaleX: 0 }, { scaleX: 1, duration: 0.4, stagger: 0.04 }, 0.1)
          .fromTo(q('.id-vline'), { scaleY: 0 }, { scaleY: 1, duration: 0.4, stagger: 0.04 }, 0.15)
          .fromTo(q('.id-corner'), { opacity: 0, rotation: -90, scale: 0 }, { opacity: 1, rotation: 0, scale: 1, duration: 0.2, stagger: 0.03 }, 0.4)
          .fromTo(q('.id-frieze'), { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.1)
          .fromTo(q('.id-logo'), { '--sheen': '100%' }, { '--sheen': '-30%', duration: 0.45 }, 0.48)
          .fromTo(q('.id-sub'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.2, stagger: 0.05 }, 0.5)
          .to(q('.id-center'), { scale: 1.05, duration: 0.3 }, 0.7)
      })
    },
    { scope: root },
  )

  const frame = 'pointer-events-none absolute bg-gradient-to-r from-gold/0 via-gold/70 to-gold/0'

  return (
    <section
      ref={root}
      id="identity"
      data-bg="#642A24"
      aria-labelledby="identity-title"
      className="scene relative flex h-[100svh] items-center justify-center overflow-hidden"
      style={{ background: 'radial-gradient(ellipse at 50% 45%, #8a4a2e 0%, #642A24 40%, #4A201A 100%)' }}
    >
      <div
        className="id-glow pointer-events-none absolute left-1/2 top-1/2 h-[120vmin] w-[120vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(233,181,45,.38) 0%, rgba(233,181,45,.14) 32%, rgba(233,181,45,0) 62%)' }}
      />

      <Frieze className="id-frieze absolute inset-x-0 top-[7svh] opacity-80" />
      <Frieze reverse className="id-frieze absolute inset-x-0 bottom-[7svh] opacity-80" />

      {/* decorative frame */}
      <div className="pointer-events-none absolute inset-x-[5vw] inset-y-[16svh]" aria-hidden="true">
        <span className={`id-hline ${frame} left-0 top-0 h-px w-full`} />
        <span className={`id-hline ${frame} bottom-0 left-0 h-px w-full`} />
        <span className="id-vline absolute left-0 top-0 h-full w-px origin-top bg-gradient-to-b from-gold/0 via-gold/60 to-gold/0" />
        <span className="id-vline absolute right-0 top-0 h-full w-px origin-bottom bg-gradient-to-b from-gold/0 via-gold/60 to-gold/0" />
        {['left-0 top-0', 'right-0 top-0', 'left-0 bottom-0', 'right-0 bottom-0'].map((pos) => (
          <span key={pos} className={`id-corner absolute ${pos} -m-2 block h-4 w-4 rotate-45 border border-goldenrod bg-mahogany`} />
        ))}
      </div>

      <div className="id-center relative flex flex-col items-center px-4 text-center">
        <div className="id-wing w-[min(76vw,540px)]">
          <Asset name="winged_sun" className="w-full" />
        </div>
        <p className="id-sub kicker mt-6 text-chiffon/90">{CONTENT.identity.kicker}</p>
        <Logo as="h2" id="identity-title" className="id-logo mt-4 text-[clamp(2.8rem,12.5vw,11rem)] drop-shadow-[0_10px_40px_rgba(233,181,45,0.25)]" />
        <div className="id-sub mt-6 flex items-center gap-4 text-goldenrod" aria-hidden="true">
          <span className="h-px w-16 bg-gradient-to-r from-transparent to-gold md:w-28" />
          <GlyphIcon name="ankh" className="h-5 w-5" />
          <span className="h-px w-16 bg-gradient-to-l from-transparent to-gold md:w-28" />
        </div>
        <p className="id-sub mt-5 font-body text-xl italic text-chiffon/85 md:text-2xl">{CONTENT.identity.line}</p>
      </div>
    </section>
  )
}
