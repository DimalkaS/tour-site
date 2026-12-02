import { useRef } from 'react'
import { CONTENT } from '../config/content'
import { gsap, useGSAP, MQ, type MQConditions } from '../lib/gsap'
import { Asset } from '../components/Asset'
import { GlyphColumn } from '../components/Glyphs'
import { ParticleField } from '../components/ParticleField'
import { SplitChars } from '../components/SplitChars'

const BIRDS = [
  { top: '18%', w: 'clamp(34px,4vw,60px)', delay: 0 },
  { top: '24%', w: 'clamp(26px,3vw,46px)', delay: 0.06 },
  { top: '14%', w: 'clamp(22px,2.4vw,38px)', delay: 0.12 },
  { top: '30%', w: 'clamp(20px,2vw,32px)', delay: 0.2 },
  { top: '21%', w: 'clamp(18px,1.8vw,28px)', delay: 0.28 },
]

export function AncientWorld() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()

      mm.add(MQ, (ctx) => {
        const { reduce, mobile } = ctx.conditions as unknown as MQConditions
        if (reduce) return

        // headline: character reveal when the scene arrives
        gsap.fromTo(
          q('.aw-title .char'),
          { opacity: 0, yPercent: 110, rotateX: -90 },
          {
            opacity: 1,
            yPercent: 0,
            rotateX: 0,
            duration: 1,
            stagger: 0.035,
            scrollTrigger: { trigger: root.current, start: 'top 55%', toggleActions: 'play none none reverse' },
          },
        )
        gsap.fromTo(
          q('.aw-fadein'),
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 1.2,
            stagger: 0.15,
            scrollTrigger: { trigger: root.current, start: 'top 50%', toggleActions: 'play none none reverse' },
          },
        )

        // camera journey (pinned on desktop)
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: mobile ? '+=140%' : '+=230%',
            scrub: 1,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        })

        tl.to(q('.aw-pyramid'), { scale: mobile ? 1.5 : 1.85, yPercent: 8, duration: 1 }, 0)
          .to(q('.aw-sun'), { x: () => window.innerWidth * 0.32, y: () => -window.innerHeight * 0.3, scale: 1.2, duration: 1 }, 0)
          .to(q('.aw-skyglow'), { opacity: 1, duration: 0.8 }, 0)
          .to(q('.aw-dunes-mid'), { yPercent: -12, scale: 1.12, duration: 1 }, 0)
          .to(q('.aw-dunes-front'), { yPercent: -38, scale: 1.45, duration: 1 }, 0)
          .to(q('.aw-text'), { yPercent: -60, opacity: 0, duration: 0.35 }, 0.42)
          .fromTo(
            q('.aw-col'),
            { clipPath: 'inset(0% 0% 100% 0%)' },
            { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.35, stagger: 0.08 },
            0.05,
          )
          .to(q('.aw-col'), { opacity: 0, duration: 0.15 }, 0.75)

        q('.aw-bird').forEach((bird: Element, i: number) => {
          tl.fromTo(
            bird,
            { x: () => -window.innerWidth * 0.15, y: 0 },
            {
              x: () => window.innerWidth * 1.2,
              y: () => (i % 2 ? -1 : 1) * window.innerHeight * 0.06,
              duration: 0.7,
              ease: 'sine.inOut',
            },
            BIRDS[i].delay,
          )
        })

        // cinematic hand-off: a burgundy veil rises into Scene 03
        tl.fromTo(q('.aw-veil'), { scaleY: 0 }, { scaleY: 1, duration: 0.2, ease: 'power2.in' }, 0.8)
      })
    },
    { scope: root },
  )

  return (
    <section
      ref={root}
      id="ancient"
      data-bg="#D6A875"
      aria-labelledby="ancient-title"
      className="scene relative h-[100svh] overflow-hidden"
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg,#642A24 0%,#A77E61 30%,#D6A875 52%,#E9B52D 76%,#F3E7BE 100%)',
        }}
      />
      <div
        className="aw-skyglow absolute inset-0 opacity-0"
        style={{ background: 'radial-gradient(ellipse at 70% 30%, rgba(233,181,45,.35), rgba(233,181,45,0) 55%)' }}
      />
      <div className="aw-sun absolute left-[6%] top-[34%] w-[min(46vmin,420px)] md:left-[12%]">
        <Asset name="sun" className="w-full" />
      </div>

      <div className="absolute inset-0" aria-hidden="true">
        {BIRDS.map((b, i) => (
          <div key={i} className="aw-bird absolute left-0" style={{ top: b.top, width: b.w }}>
            <Asset name="bird" className="bird-flap w-full" />
          </div>
        ))}
      </div>

      <div className="aw-pyramid absolute bottom-[10%] left-1/2 w-[200vw] -translate-x-1/2 origin-[50%_92%] md:w-[min(96vw,104svh)]">
        <Asset name="pyramids" alt="The pyramids of Giza rising from the desert" className="w-full" />
      </div>

      <svg className="aw-dunes-mid absolute bottom-0 left-[-10%] h-[34%] w-[120%] origin-bottom" viewBox="0 0 1440 320" preserveAspectRatio="none" aria-hidden="true">
        <path fill="#A77E61" d="M0 170C240 110 430 150 650 172C880 196 1080 120 1440 150V320H0Z" />
        <path fill="#D6A875" opacity=".35" d="M0 170C240 110 430 150 650 172C880 196 1080 120 1440 150V160C1080 132 880 206 650 184C430 162 240 124 0 182Z" />
      </svg>

      <ParticleField className="aw-sand" mode="sand" density={0.7} />

      <svg className="aw-dunes-front absolute bottom-0 left-[-10%] h-[26%] w-[120%] origin-bottom" viewBox="0 0 1440 260" preserveAspectRatio="none" aria-hidden="true">
        <path fill="#642A24" d="M0 120C300 70 520 140 780 118C1020 98 1220 150 1440 104V260H0Z" />
        <path fill="#4A201A" d="M0 180C260 150 560 200 860 176C1100 158 1260 196 1440 170V260H0Z" />
      </svg>

      <GlyphColumn className="aw-col absolute left-[3vw] top-[12%] hidden text-goldenrod/80 sm:flex" offset={0} />
      <GlyphColumn className="aw-col absolute right-[3vw] top-[12%] hidden text-goldenrod/80 sm:flex" offset={5} />

      <div className="aw-text absolute inset-x-0 top-[11svh] px-6 text-center [text-shadow:0_2px_18px_rgba(38,12,9,.85)]">
        <p className="aw-fadein kicker text-chiffon">{CONTENT.ancient.kicker}</p>
        <h2 id="ancient-title" className="aw-title heading mt-4 text-[clamp(2.2rem,7vw,6rem)] [perspective:600px]">
          <SplitChars text={CONTENT.ancient.title} />
        </h2>
        <p className="aw-fadein mx-auto mt-5 max-w-xl font-body text-lg text-chiffon md:text-xl">{CONTENT.ancient.body}</p>
      </div>

      <div className="aw-veil absolute inset-0 origin-bottom" style={{ transform: 'scaleY(0)', background: 'linear-gradient(to top,#F3E7BE 0%,#F3E7BE 35%,rgba(243,231,190,.6) 70%,rgba(243,231,190,0) 100%)' }} />
    </section>
  )
}
