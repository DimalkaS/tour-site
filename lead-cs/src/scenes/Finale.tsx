import { useRef } from 'react'
import { CONTENT, EVENT_NAME } from '../config/content'
import { gsap, useGSAP, MQ, type MQConditions } from '../lib/gsap'
import { scrollToTarget } from '../lib/smoothScroll'
import { Asset } from '../components/Asset'
import { Logo } from '../components/Logo'
import { ParticleField } from '../components/ParticleField'
import { SplitChars } from '../components/SplitChars'

export function Finale() {
  const root = useRef<HTMLElement>(null)
  const regUrl = CONTENT.details.registration.url as string

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()
      mm.add(MQ, (ctx) => {
        const { reduce, mobile } = ctx.conditions as unknown as MQConditions
        if (reduce) {
          gsap.set(q('.fn-logo'), { '--sheen': '-30%' })
          return
        }

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: mobile
            ? { trigger: root.current, start: 'top 75%', end: 'bottom bottom', scrub: 0.8 }
            : { trigger: root.current, start: 'top top', end: '+=150%', scrub: 1, pin: true, anticipatePin: 1 },
        })

        // the sun sets behind the horizon while the legacy rises
        tl.fromTo(q('.fn-sun'), { yPercent: -25 }, { yPercent: 105, duration: 1 }, 0)
          .fromTo(q('.fn-dusk'), { opacity: 0 }, { opacity: 0.45, duration: 1 }, 0)
          .fromTo(q('.fn-pyramids'), { scale: 1.18, yPercent: 6 }, { scale: 1, yPercent: 0, duration: 1 }, 0)
          .fromTo(
            q('.fn-logo .logo-piece'),
            { opacity: 0, yPercent: 60, filter: 'blur(8px)' },
            { opacity: 1, yPercent: 0, filter: 'blur(0px)', duration: 0.25, stagger: 0.02, ease: 'power2.out' },
            0.1,
          )
          .fromTo(q('.fn-logo'), { '--sheen': '100%' }, { '--sheen': '-30%', duration: 0.35 }, 0.4)
          .fromTo(
            q('.fn-title .char'),
            { opacity: 0, yPercent: 90, rotateX: -90 },
            { opacity: 1, yPercent: 0, rotateX: 0, duration: 0.22, stagger: 0.012, ease: 'power2.out' },
            0.32,
          )
          .fromTo(q('.fn-cta'), { opacity: 0, scale: 0.85, y: 20 }, { opacity: 1, scale: 1, y: 0, duration: 0.18, ease: 'back.out(2)' }, 0.58)
      })
    },
    { scope: root },
  )

  const cta = regUrl ? (
    <a href={regUrl} target="_blank" rel="noopener noreferrer" className="btn-gold btn-glow">
      {CONTENT.finale.cta}
    </a>
  ) : (
    <button type="button" onClick={() => scrollToTarget('#details')} className="btn-gold btn-glow">
      {CONTENT.finale.cta}
    </button>
  )

  return (
    <section ref={root} id="finale" data-bg="#4A201A" aria-labelledby="finale-title" className="scene relative h-[100svh] overflow-hidden">
      <div
        className="absolute inset-0"
        style={{ background: 'linear-gradient(180deg,#260C09 0%,#4A201A 20%,#642A24 40%,#A77E61 56%,#E9B52D 68%,#F3E7BE 71.5%,#D6A875 72%)' }}
      />
      <div className="absolute inset-x-0 top-0 h-[72%] overflow-hidden">
        <div className="fn-sun absolute left-1/2 top-[34%] w-[min(70vmin,560px)] -translate-x-1/2">
          <Asset name="sun" className="w-full" />
        </div>
      </div>
      <div className="fn-dusk pointer-events-none absolute inset-0 bg-gradient-to-b from-mahogany via-rookwood/40 to-transparent opacity-0" />

      <div
        className="fn-pyramids absolute left-1/2 w-[210vw] -translate-x-1/2 origin-bottom md:w-[min(150vw,160svh)]"
        style={{ bottom: 'calc(28% - min(210vw, 160svh) * 0.045)' }}
      >
        <Asset name="pyramids" className="w-full [filter:brightness(.32)_sepia(.7)_saturate(1.5)]" />
      </div>
      <div className="absolute inset-x-0 bottom-0 top-[71.5%] bg-gradient-to-b from-rookwood to-mahogany" />
      <div className="absolute inset-x-0 top-[71.5%] h-px bg-gradient-to-r from-transparent via-goldenrod/80 to-transparent" />

      <ParticleField mode="dust" density={0.55} />

      <div className="absolute inset-x-0 top-[11svh] flex flex-col [text-shadow:0_4px_30px_rgba(38,12,9,.5)] items-center px-5 text-center md:top-[9svh]">
        <Logo className="fn-logo text-[clamp(2.4rem,9vw,6.5rem)]" />
        <h2 id="finale-title" className="fn-title heading mt-5 text-[clamp(1.7rem,4.8vw,3.8rem)] [perspective:600px]">
          <SplitChars text={CONTENT.finale.title} />
        </h2>
        <div className="fn-cta mt-9">{cta}</div>
      </div>

      <footer className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-2 px-5 pb-6 text-center font-head text-[11px] uppercase tracking-[0.3em] text-chiffon/55 md:flex-row md:justify-between md:px-10">
        <span>
          © {new Date().getFullYear()} {EVENT_NAME}
        </span>
        <span className="normal-case tracking-normal font-body text-sm italic">{CONTENT.finale.footer}</span>
        <button type="button" onClick={() => scrollToTarget(0)} className="uppercase hover:text-goldenrod">
          Back to top ↑
        </button>
      </footer>
    </section>
  )
}
