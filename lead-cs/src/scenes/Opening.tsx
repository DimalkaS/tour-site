import { useRef } from 'react'
import { CONTENT } from '../config/content'
import { gsap, useGSAP, MQ, type MQConditions } from '../lib/gsap'
import { scrollToTarget } from '../lib/smoothScroll'
import { introDone } from '../lib/intro'
import { Asset } from '../components/Asset'
import { Logo } from '../components/Logo'
import { HieroglyphWall } from '../components/Glyphs'
import { ParticleField } from '../components/ParticleField'

export function Opening() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()

      mm.add(MQ, (ctx) => {
        const { reduce, mobile } = ctx.conditions as unknown as MQConditions
        if (reduce) {
          gsap.set(q('.op-veil'), { autoAlpha: 0 })
          gsap.set(q('.op-logo'), { '--sheen': '-30%' })
          return
        }

        // ── Intro: darkness → light → sand → pyramids → logo assembles → gold sweep
        // waits for the mummy loader to lift before the dawn begins
        const tl = gsap.timeline({ delay: 0.1, paused: true })
        introDone.then(() => tl.play())
        tl.fromTo(q('.op-veil'), { autoAlpha: 1 }, { autoAlpha: 0, duration: 2, ease: 'power1.inOut' })
          .fromTo(q('.op-cam-intro'), { scale: 1.14 }, { scale: 1, duration: 4.6, ease: 'power2.out' }, 0)
          .fromTo(q('.op-glow'), { opacity: 0, scale: 0.35 }, { opacity: 1, scale: 1, duration: 3 }, 0.3)
          .fromTo(q('.op-sun'), { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 3.2 }, 0.5)
          .fromTo(q('.op-sand'), { opacity: 0 }, { opacity: 1, duration: 2 }, 0.8)
          .fromTo(q('.op-wall'), { opacity: 0 }, { opacity: 1, duration: 2.4 }, 1)
          .fromTo(
            q('.op-pyramids'),
            { clipPath: 'inset(100% 0% 0% 0%)', yPercent: 10 },
            { clipPath: 'inset(0% 0% 0% 0%)', yPercent: 0, duration: 2.4, ease: 'power2.inOut' },
            1.1,
          )
          .fromTo(
            q('.op-kicker'),
            { opacity: 0, y: 14, letterSpacing: '0.9em' },
            { opacity: 1, y: 0, letterSpacing: '0.45em', duration: 1.6 },
            2,
          )
          .fromTo(
            q('.op-logo .logo-piece'),
            { opacity: 0, yPercent: 70, rotateX: -80, filter: 'blur(10px)' },
            { opacity: 1, yPercent: 0, rotateX: 0, filter: 'blur(0px)', duration: 1.3, stagger: 0.085 },
            2.2,
          )
          .fromTo(q('.op-logo'), { '--sheen': '100%' }, { '--sheen': '-30%', duration: 2, ease: 'power2.inOut' }, 3.4)
          .fromTo(q('.op-rule'), { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: 'power2.inOut' }, 3.4)
          .fromTo(q('.op-tagline'), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1.2 }, 3.7)
          .fromTo(q('.op-enter'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1.2 }, 4)

        // ── Scroll: camera pushes into the scene as it hands over to Scene 02
        gsap
          .timeline({
            scrollTrigger: {
              trigger: root.current,
              start: 'top top',
              end: mobile ? 'bottom top' : '+=90%',
              scrub: 1,
              pin: !mobile,
            },
          })
          .to(q('.op-cam-scroll'), { scale: mobile ? 1.15 : 1.32, ease: 'none' }, 0)
          .to(q('.op-sun-wrap'), { yPercent: -30, ease: 'none' }, 0)
          .to(q('.op-content'), { yPercent: -25, opacity: 0, ease: 'none' }, 0)
          .to(q('.op-enter-wrap'), { opacity: 0, ease: 'none', duration: 0.3 }, 0)
          .to(q('.op-fade'), { opacity: 0.45, ease: 'none', duration: 0.5 }, 0.5)
      })
    },
    { scope: root },
  )

  return (
    <section
      ref={root}
      id="opening"
      data-bg="#642A24"
      aria-labelledby="opening-title"
      className="scene relative h-[100svh] overflow-hidden"
      style={{ background: 'linear-gradient(180deg,#260C09 0%,#4A201A 30%,#642A24 58%,#A77E61 84%)' }}
    >
      <div className="op-cam-intro absolute inset-0">
        <div className="op-cam-scroll absolute inset-0 origin-[50%_72%]">
          <div
            className="op-glow absolute left-1/2 top-[66%] h-[150vmax] w-[150vmax] -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(243,231,190,.55) 0%, rgba(233,181,45,.4) 14%, rgba(233,181,45,.12) 32%, rgba(233,181,45,0) 52%)',
            }}
          />
          <HieroglyphWall className="op-wall absolute inset-0 text-chiffon/[0.08]" count={84} />
          <div className="op-sun-wrap absolute left-1/2 top-[66%] w-[min(78vw,600px)] -translate-x-1/2 -translate-y-1/2">
            <Asset name="sun" eager className="op-sun w-full" />
          </div>
          <div className="op-pyramids absolute bottom-[-2%] left-1/2 w-[190vw] -translate-x-1/2 md:w-[min(118vw,130svh)]">
            <Asset name="pyramids" eager alt="" className="w-full" />
          </div>
          <div className="absolute inset-x-0 bottom-0 h-[22%] bg-gradient-to-t from-[#A77E61] via-[#A77E61]/60 to-transparent" />
        </div>
      </div>

      <ParticleField className="op-sand" mode="sand" density={0.8} />

      <div className="op-content absolute [text-shadow:0_4px_30px_rgba(38,12,9,.45)] inset-x-0 top-[17svh] flex flex-col items-center px-4 text-center md:top-[14svh]">
        <p className="op-kicker kicker mb-5 text-chiffon/90">{CONTENT.opening.kicker}</p>
        <Logo as="h1" id="opening-title" className="op-logo text-[clamp(2.6rem,12.5vw,10.5rem)] [perspective:600px]" />
        <span className="op-rule mt-5 block h-px w-[min(60vw,420px)] origin-center bg-gradient-to-r from-transparent via-goldenrod to-transparent" aria-hidden="true" />
        <p className="op-tagline mt-5 font-body text-lg italic text-chiffon/85 md:text-2xl">{CONTENT.opening.tagline}</p>
      </div>

      <div className="op-enter-wrap absolute inset-x-0 bottom-[5svh] flex justify-center">
        <div className="op-enter flex flex-col items-center gap-4">
          <button type="button" onClick={() => scrollToTarget('#ancient')} className="btn-ghost">
            {CONTENT.opening.enter}
          </button>
          <span className="scroll-cue" aria-hidden="true">
            <span />
          </span>
        </div>
      </div>

      <div className="op-fade pointer-events-none absolute inset-0 bg-rookwood opacity-0" />
      <div className="op-veil pointer-events-none absolute inset-0 bg-[#0d0302]" />
    </section>
  )
}
