import { useRef } from 'react'
import { CONTENT } from '../config/content'
import { gsap, useGSAP, MQ, type MQConditions } from '../lib/gsap'
import { Asset } from '../components/Asset'
import { GlyphIcon, HieroglyphWall } from '../components/Glyphs'
import { SplitChars } from '../components/SplitChars'
import { GLYPHS } from '../lib/glyphs'

// floating glyph particles: [left%, top%, size(px), depth]
const PARTICLES: [number, number, number, number][] = [
  [52, 18, 24, 0.9], [92, 22, 20, 0.7], [60, 70, 16, 0.4], [88, 62, 26, 1], [70, 12, 14, 0.3],
  [96, 82, 18, 0.6], [48, 48, 14, 0.25], [78, 88, 20, 0.8], [6, 86, 16, 0.35], [40, 10, 12, 0.2],
]

/** Chapter II — editorial split: story on the left, the pharaoh in golden light on the right. */
export function Pharaoh() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()

      mm.add(MQ, (ctx) => {
        const { reduce, mobile } = ctx.conditions as unknown as MQConditions
        if (reduce) return

        q('.ph-float').forEach((el: Element, i: number) => {
          gsap.to(el, { y: i % 2 ? -16 : 14, rotation: i % 3 ? 8 : -10, duration: 3 + (i % 5) * 0.7, ease: 'sine.inOut', repeat: -1, yoyo: true })
        })

        // begin revealing on approach, then hold (pin) while the light builds
        if (!mobile) gsap.timeline({ scrollTrigger: { trigger: root.current, start: 'top top', end: '+=110%', pin: true, anticipatePin: 1 } })

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: mobile
            ? { trigger: root.current, start: 'top 80%', end: 'bottom 70%', scrub: 0.8 }
            : { trigger: root.current, start: 'top 70%', end: () => `+=${window.innerHeight * 1.8}`, scrub: 1, invalidateOnRefresh: true },
        })

        tl.fromTo(q('.ph-figure'), { clipPath: 'inset(100% 0% 0% 0%)', yPercent: 8 }, { clipPath: 'inset(0% 0% 0% 0%)', yPercent: 0, duration: 0.4, ease: 'power2.out' }, 0)
          .fromTo(q('.ph-light'), { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1.1, duration: 0.55 }, 0.05)
          .fromTo(q('.ph-facelight'), { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.3)
          .fromTo(q('.ph-arch'), { scaleY: 0 }, { scaleY: 1, duration: 0.4, ease: 'power2.out' }, 0)
          .to(q('.ph-wall'), { yPercent: -8, duration: 1 }, 0)
          .fromTo(q('.ph-title .char'), { opacity: 0, yPercent: 80, rotateX: -90 }, { opacity: 1, yPercent: 0, rotateX: 0, duration: 0.25, stagger: 0.008, ease: 'power2.out' }, 0.12)
          .fromTo(q('.ph-fadein'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.15, stagger: 0.05 }, 0.2)
          .to(q('.ph-figure'), { scale: 1.05, duration: 0.4 }, 0.6)

        q('.ph-glyph').forEach((el: Element) => {
          const depth = Number((el as HTMLElement).dataset.depth)
          tl.fromTo(el, { y: depth * 140 }, { y: -depth * 220, duration: 1 }, 0)
        })
      })
    },
    { scope: root },
  )

  return (
    <section
      ref={root}
      id="pharaoh"
      data-bg="#4A201A"
      aria-labelledby="pharaoh-title"
      className="scene relative min-h-[100svh] overflow-hidden md:h-[100svh]"
      style={{ background: 'linear-gradient(180deg,#4A201A 0%,#642A24 60%,#4A201A 100%)' }}
    >
      <HieroglyphWall className="ph-wall absolute inset-x-0 top-[-5%] h-[120%] text-gold/[0.07]" count={108} />
      <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse at 72% 45%, rgba(233,181,45,.22), rgba(233,181,45,0) 55%)' }} />

      <div className="relative mx-auto grid h-full max-w-7xl items-center gap-6 px-6 pb-0 pt-28 md:grid-cols-[1fr_1.05fr] md:gap-10 md:px-10 md:pt-0">
        {/* story */}
        <div className="relative z-10 order-2 pb-16 md:order-1 md:pb-0">
          <p className="ph-fadein kicker text-ochre">{CONTENT.pharaoh.kicker}</p>
          <h2 id="pharaoh-title" className="ph-title heading mt-5 text-[clamp(2.4rem,5.6vw,5.4rem)] leading-[0.98] [perspective:600px]">
            <SplitChars text={CONTENT.pharaoh.title} />
          </h2>
          <span className="ph-fadein mt-7 block h-px w-28 bg-gradient-to-r from-gold to-transparent" aria-hidden="true" />
          <p className="ph-fadein mt-6 max-w-md font-body text-xl leading-relaxed text-chiffon/85 md:text-2xl">{CONTENT.pharaoh.body}</p>
          <ul className="ph-fadein mt-8 flex gap-3 text-goldenrod/80" aria-hidden="true">
            {['ankh', 'djed', 'falcon', 'ra', 'feather'].map((g) => (
              <li key={g} className="grid h-11 w-11 place-items-center rounded-full border border-gold/50 bg-burgundy/40">
                <GlyphIcon name={g} className="h-5 w-5" />
              </li>
            ))}
          </ul>
        </div>

        {/* the pharaoh, framed by a temple arch */}
        <div className="relative order-1 flex h-[58svh] items-end justify-center md:order-2 md:h-full">
          <div className="ph-arch absolute bottom-0 left-1/2 h-[92%] w-[min(88%,460px)] -translate-x-1/2 origin-bottom rounded-t-full border border-gold/50 bg-gradient-to-b from-[#8a4a2e] to-burgundy shadow-[inset_0_0_0_10px_rgba(38,12,9,.45),inset_0_0_0_11px_rgba(233,181,45,.35),0_40px_80px_-30px_rgba(0,0,0,.7)]" aria-hidden="true" />
          <div
            className="ph-light absolute bottom-[18%] left-1/2 h-[80%] w-[80%] -translate-x-1/2 rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(233,181,45,.55) 0%, rgba(233,181,45,.15) 40%, rgba(233,181,45,0) 68%)' }}
          />
          <div className="ph-figure relative h-[96%] aspect-[600/760] max-w-full origin-bottom">
            <Asset name="pharaoh" alt="A pharaoh in the royal nemes headdress and broad golden collar" className="h-full w-full" />
            <div
              className="ph-facelight pointer-events-none absolute left-[28%] top-[16%] h-[42%] w-[44%] rounded-full mix-blend-screen"
              style={{ background: 'radial-gradient(circle, rgba(243,231,190,.38), rgba(233,181,45,.12) 45%, rgba(233,181,45,0) 70%)' }}
            />
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {PARTICLES.map(([l, t, s, d], i) => (
          <span key={i} className="ph-glyph absolute text-gold" data-depth={d} style={{ left: `${l}%`, top: `${t}%`, width: s, opacity: 0.35 + d * 0.5 }}>
            <span className="ph-float block">
              <GlyphIcon name={GLYPHS[(i * 3) % GLYPHS.length].name} className="block w-full" />
            </span>
          </span>
        ))}
      </div>
    </section>
  )
}
