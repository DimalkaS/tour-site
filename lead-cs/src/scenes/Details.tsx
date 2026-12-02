import { useRef } from 'react'
import { CONTENT } from '../config/content'
import { gsap, useGSAP, MQ, type MQConditions } from '../lib/gsap'
import { GlyphIcon } from '../components/Glyphs'
import { SplitChars } from '../components/SplitChars'

export function Details() {
  const root = useRef<HTMLElement>(null)
  const { details } = CONTENT
  const reg = details.registration

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()
      mm.add(MQ, (ctx) => {
        const { reduce } = ctx.conditions as unknown as MQConditions
        if (reduce) return
        const st = (start: string) => ({ trigger: root.current, start, toggleActions: 'play none none reverse' })

        gsap.fromTo(q('.dt-title .char'), { opacity: 0, yPercent: 100, rotateX: -90 }, { opacity: 1, yPercent: 0, rotateX: 0, duration: 0.9, stagger: 0.03, scrollTrigger: st('top 70%') })
        gsap.fromTo(q('.dt-fadein'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1, stagger: 0.12, scrollTrigger: st('top 70%') })
        gsap.fromTo(
          q('.dt-tablet'),
          { opacity: 0, y: 80, rotateX: 28, transformPerspective: 900, transformOrigin: '50% 100%' },
          { opacity: 1, y: 0, rotateX: 0, duration: 1.2, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: q('.dt-grid')[0], start: 'top 80%', toggleActions: 'play none none reverse' } },
        )
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} id="details" data-bg="#F3E7BE" aria-labelledby="details-title" style={{ background: 'linear-gradient(180deg,#E3C995 0%,#F3E7BE 40%,#EBDDB2 100%)' }} className="scene theme-light relative px-5 py-28 md:py-40">
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(233,181,45,.2), rgba(233,181,45,0) 55%)' }}
      />
      <header className="relative mx-auto mb-14 max-w-3xl text-center md:mb-20">
        <p className="dt-fadein kicker">{details.kicker}</p>
        <h2 id="details-title" className="dt-title heading mt-4 text-[clamp(2.4rem,6.5vw,5.5rem)] [perspective:600px]">
          <SplitChars text={details.title} />
        </h2>
        <p className="dt-fadein mt-4 font-body text-lg italic text-mahogany/75 md:text-xl">{details.body}</p>
      </header>

      <div className="dt-grid relative mx-auto grid max-w-6xl gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
        {details.items.map((d) => {
          const value = d.value as string
          return (
            <article key={d.key} className="dt-tablet tablet flex flex-col items-center text-center">
              <span className="tablet-cartouche">
                <GlyphIcon name={d.glyph} className="h-6 w-6" />
              </span>
              <h3 className="mt-5 font-head text-xs font-semibold uppercase tracking-[0.4em] text-rookwood">{d.label}</h3>
              <p className={`mt-3 font-display text-xl md:text-2xl ${value ? 'text-mahogany' : 'italic text-mahogany/55'}`} data-placeholder={!value || undefined}>
                {value || details.placeholder}
              </p>
            </article>
          )
        })}

        <article id="register" className="dt-tablet tablet tablet-wide flex flex-col items-center justify-between gap-6 text-center sm:col-span-2 md:flex-row md:text-left lg:col-span-4">
          <div className="flex items-center gap-5">
            <span className="tablet-cartouche shrink-0">
              <GlyphIcon name="ankh" className="h-6 w-6" />
            </span>
            <div>
              <h3 className="font-head text-xs font-semibold uppercase tracking-[0.4em] text-rookwood">{reg.label}</h3>
              <p className="mt-2 font-display text-xl text-mahogany md:text-2xl">{reg.url ? 'The gates are open' : reg.pending}</p>
            </div>
          </div>
          {reg.url ? (
            <a href={reg.url} target="_blank" rel="noopener noreferrer" className="btn-gold">
              {reg.cta}
            </a>
          ) : (
            <span className="btn-gold is-disabled" aria-disabled="true">
              {reg.cta}
            </span>
          )}
        </article>
      </div>
    </section>
  )
}
