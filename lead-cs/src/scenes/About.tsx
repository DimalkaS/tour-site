import { useRef } from 'react'
import { CONTENT } from '../config/content'
import { gsap, useGSAP, MQ, type MQConditions } from '../lib/gsap'
import { GlyphIcon } from '../components/Glyphs'
import { GLYPHS } from '../lib/glyphs'

/** Chapter V — a papyrus scroll unrolls to tell visitors what LEAD CS is. */
export function About() {
  const root = useRef<HTMLElement>(null)
  const { about } = CONTENT

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()
      mm.add(MQ, (ctx) => {
        const { reduce, mobile } = ctx.conditions as unknown as MQConditions
        if (reduce) return
        const sheet = q('.ab-sheet')[0] as HTMLElement

        // desktop: hold the chapter while the scroll finishes unrolling (it starts unrolling on approach)
        if (!mobile) gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top top', end: '+=90%', pin: true, anticipatePin: 1 } })

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: mobile
            ? { trigger: root.current, start: 'top 75%', end: 'center 45%', scrub: 0.8, invalidateOnRefresh: true }
            : { trigger: root.current, start: 'top 65%', end: () => `+=${window.innerHeight * 1.45}`, scrub: 1, invalidateOnRefresh: true },
        })

        tl.fromTo(q('.ab-scroll'), { scale: 0.82, rotate: -4, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: 0.18, ease: 'power2.out' }, 0)
          .fromTo(sheet, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.45, ease: 'power1.inOut' }, 0.12)
          .fromTo(q('.ab-roll-bottom'), { y: () => -sheet.offsetHeight }, { y: 0, duration: 0.45, ease: 'power1.inOut' }, 0.12)
          .fromTo(q('.ab-line'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.12, stagger: 0.05 }, 0.38)
          .fromTo(q('.ab-fact'), { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.12, stagger: 0.05, ease: 'back.out(2)' }, 0.6)
          .fromTo(q('.ab-glow'), { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0.3)
      })
    },
    { scope: root },
  )

  const column = (offset: number) => (
    <div className="hidden flex-col items-center gap-3 border-x border-rookwood/30 px-1.5 py-2 text-rookwood/60 sm:flex" aria-hidden="true">
      {Array.from({ length: 9 }, (_, i) => (
        <GlyphIcon key={i} name={GLYPHS[(i * 5 + offset) % GLYPHS.length].name} className="h-5 w-5" />
      ))}
    </div>
  )

  return (
    <section ref={root} id="about" data-bg="#4A201A" aria-labelledby="about-title" style={{ background: 'radial-gradient(ellipse at 50% 45%,#642A24 0%,#4A201A 60%,#260C09 100%)' }} className="scene relative flex min-h-[100svh] items-center justify-center overflow-hidden px-4 py-24">
      <div
        className="ab-glow pointer-events-none absolute left-1/2 top-1/2 h-[120vmin] w-[120vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(233,181,45,.3), rgba(233,181,45,0) 60%)' }}
      />

      <div className="ab-scroll relative w-[min(94vw,780px)]">
        <div className="ab-roll ab-roll-top" aria-hidden="true" />
        <div className="ab-sheet papyrus relative mx-[3%]">
          <div className="flex items-stretch gap-4 px-5 py-10 sm:px-8 md:gap-8 md:px-10 md:py-14">
            {column(0)}
            <div className="flex-1 text-center">
              <p className="ab-line kicker text-rookwood">{about.kicker}</p>
              <h2 id="about-title" className="ab-line mt-4 font-display text-[clamp(1.9rem,5vw,3.4rem)] font-semibold uppercase leading-tight text-mahogany">
                {about.title}
              </h2>
              <div className="ab-line mx-auto my-6 flex items-center justify-center gap-3 text-gold" aria-hidden="true">
                <span className="h-px w-14 bg-gold/70" />
                <GlyphIcon name="eye" className="h-5 w-5" />
                <span className="h-px w-14 bg-gold/70" />
              </div>
              {about.body.map((p, i) => (
                <p key={i} className={`ab-line mx-auto max-w-xl font-body text-[1.2rem] leading-relaxed text-burgundy md:text-[1.4rem] ${i ? 'mt-4 italic' : ''}`}>
                  {p}
                </p>
              ))}
              <ul className="mt-9 grid grid-cols-3 gap-2 md:gap-6">
                {about.facts.map((f) => (
                  <li key={f.label} className="ab-fact flex flex-col items-center">
                    <span className="grid h-12 w-12 place-items-center rounded-full border border-gold bg-mahogany text-goldenrod shadow-[0_0_0_4px_rgba(184,135,56,.18)]">
                      <GlyphIcon name={f.glyph} className="h-6 w-6" />
                    </span>
                    <span className="mt-3 font-display text-lg font-semibold text-mahogany md:text-2xl">{f.value}</span>
                    <span className="mt-1 font-head text-[10px] font-semibold uppercase tracking-[0.25em] text-rookwood/80 md:text-[11px]">{f.label}</span>
                  </li>
                ))}
              </ul>
            </div>
            {column(7)}
          </div>
        </div>
        <div className="ab-roll ab-roll-bottom" aria-hidden="true" />
      </div>
    </section>
  )
}
