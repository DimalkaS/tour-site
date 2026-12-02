import { useRef } from 'react'
import { CONTENT } from '../config/content'
import { gsap, useGSAP, MQ, prepDraw, type MQConditions } from '../lib/gsap'
import { Asset } from '../components/Asset'
import { ParticleField } from '../components/ParticleField'
import { SplitChars } from '../components/SplitChars'

export function Guardian() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()

      mm.add(MQ, (ctx) => {
        const { reduce, mobile } = ctx.conditions as unknown as MQConditions
        if (reduce) return

        const lines = prepDraw(q('.gd-gate path'))

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: mobile ? '+=110%' : '+=160%',
            scrub: 1,
            pin: true,
            anticipatePin: 1,
          },
        })

        tl.fromTo(q('.gd-temple'), { yPercent: 14, scale: 1.12 }, { yPercent: 0, scale: 1, duration: 1 }, 0)
          .to(lines, { strokeDashoffset: 0, duration: 0.45, stagger: 0.015 }, 0)
          .fromTo(
            q('.gd-anubis'),
            { clipPath: 'inset(0% 0% 0% 100%)', xPercent: 14 },
            { clipPath: 'inset(0% 0% 0% 0%)', xPercent: 0, duration: 0.42, ease: 'power2.out' },
            0.08,
          )
          .fromTo(q('.gd-eye'), { opacity: 0, scale: 0.2 }, { opacity: 1, scale: 1, duration: 0.12 }, 0.48)
          .fromTo(q('.gd-fadein'), { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.18, stagger: 0.06 }, 0.2)
          .fromTo(
            q('.gd-title .char'),
            { opacity: 0, yPercent: 90, rotateX: -90 },
            { opacity: 1, yPercent: 0, rotateX: 0, duration: 0.22, stagger: 0.012, ease: 'power2.out' },
            0.28,
          )
          .fromTo(q('.gd-shine'), { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.5)
          .to(q('.gd-anubis'), { scale: 1.06, duration: 0.4, transformOrigin: '50% 25%' }, 0.6)
      })
    },
    { scope: root },
  )

  return (
    <section
      ref={root}
      id="guardian"
      data-bg="#E3C995"
      aria-labelledby="guardian-title"
      className="scene theme-light relative h-[100svh] overflow-hidden"
      style={{ background: 'linear-gradient(180deg,#F3E7BE 0%,#E3C995 55%,#D6A875 100%)' }}
    >
      <div className="gd-temple absolute bottom-0 left-1/2 w-[190vw] -translate-x-1/2 opacity-60 md:w-[min(112vw,170svh)]">
        <Asset name="temple_columns" className="w-full" />
      </div>
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 30% 50%, rgba(243,231,190,.92) 0%, rgba(243,231,190,.55) 40%, rgba(243,231,190,0) 75%)' }} />
      <div
        className="gd-shine absolute right-[-10%] top-[10%] h-[90vmin] w-[90vmin] rounded-full opacity-0"
        style={{ background: 'radial-gradient(circle, rgba(233,181,45,.28), rgba(233,181,45,0) 65%)' }}
      />

      {/* temple pylon — SVG line drawing */}
      <svg
        className="gd-gate absolute bottom-0 right-[-18%] h-[92svh] w-auto text-rookwood/45 md:right-[3%]"
        viewBox="0 0 600 700"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        aria-hidden="true"
      >
        <path d="M40 700L84 120H252L268 700" />
        <path d="M332 700L348 120H516L560 700" />
        <path d="M72 150H256M344 150H528" />
        <path d="M64 180H256M344 180H536" />
        <path d="M120 220V640M200 220V640M400 220V640M480 220V640" />
        <path d="M250 700V262H350V700" />
        <path d="M228 238H372V262H228Z" />
        <path d="M270 700V290H330V700" />
        <path d="M300 208a12 12 0 1 0 0.1 0" />
        <path d="M288 220C262 208 244 210 228 218M312 220C338 208 356 210 372 218" />
      </svg>

      <ParticleField mode="sand" density={0.4} />

      <div className="gd-anubis absolute bottom-0 right-[-24%] h-[72svh] opacity-90 md:opacity-100 aspect-[1/2] md:right-[9%] md:h-[90svh]">
        <Asset name="anubis" alt="Anubis, jackal-headed guardian, holding a was-sceptre and an ankh" className="h-full w-full" />
        <span className="gd-eye" style={{ left: '52.8%', top: '20.9%' }} aria-hidden="true" />
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[45%] bg-gradient-to-t from-chiffon via-chiffon/80 to-transparent md:hidden" />

      <div className="absolute bottom-[9svh] left-0 max-w-2xl px-6 md:bottom-auto md:left-[7vw] md:top-1/2 md:-translate-y-1/2">
        <p className="gd-fadein kicker">{CONTENT.guardian.kicker}</p>
        <h2 id="guardian-title" className="gd-title heading mt-4 text-[clamp(2.6rem,8vw,7rem)] leading-[0.95] [perspective:600px]">
          <SplitChars text={CONTENT.guardian.title} />
        </h2>
        <span className="gd-fadein mt-6 block h-px w-32 bg-gradient-to-r from-goldenrod to-transparent" aria-hidden="true" />
        <p className="gd-fadein mt-6 max-w-md font-body text-lg text-mahogany/85 md:text-xl">{CONTENT.guardian.body}</p>
      </div>
    </section>
  )
}
