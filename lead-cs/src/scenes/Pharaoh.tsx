import { useRef } from 'react'
import { CONTENT } from '../config/content'
import { gsap, useGSAP, MQ, type MQConditions } from '../lib/gsap'
import { Asset } from '../components/Asset'
import { GlyphIcon, HieroglyphWall } from '../components/Glyphs'
import { SplitChars } from '../components/SplitChars'
import { GLYPHS } from '../lib/glyphs'

// deterministic layout for the floating glyph particles: [left%, top%, size(px), depth]
const PARTICLES: [number, number, number, number][] = [
  [12, 22, 26, 0.9], [22, 64, 18, 0.5], [30, 14, 14, 0.3], [78, 18, 22, 0.8], [86, 58, 28, 1],
  [70, 72, 16, 0.4], [16, 44, 14, 0.35], [92, 34, 16, 0.45], [64, 10, 12, 0.25], [8, 78, 20, 0.7],
  [38, 82, 14, 0.3], [58, 86, 18, 0.6], [44, 30, 12, 0.2], [82, 84, 22, 0.85],
]

export function Pharaoh() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()

      mm.add(MQ, (ctx) => {
        const { reduce, mobile } = ctx.conditions as unknown as MQConditions
        if (reduce) return

        // idle float on the hieroglyph particles (independent of scroll)
        q('.ph-float').forEach((el: Element, i: number) => {
          gsap.to(el, {
            y: i % 2 ? -16 : 14,
            rotation: i % 3 ? 8 : -10,
            duration: 3 + (i % 5) * 0.7,
            ease: 'sine.inOut',
            repeat: -1,
            yoyo: true,
          })
        })

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: mobile ? '+=120%' : '+=190%',
            scrub: 1,
            pin: true,
            anticipatePin: 1,
          },
        })

        // the pharaoh emerges from the dark
        tl.fromTo(
          q('.ph-figure'),
          mobile ? { scale: 0.8, opacity: 0.25 } : { scale: 0.74, opacity: 0.35, filter: 'brightness(0.2)' },
          mobile
            ? { scale: 1, opacity: 1, duration: 0.45, ease: 'power2.out' }
            : { scale: 1, opacity: 1, filter: 'brightness(1)', duration: 0.34, ease: 'power2.out' },
          0,
        )
          .fromTo(q('.ph-light'), { opacity: 0, scale: 0.35 }, { opacity: 1, scale: 1.15, duration: 0.55 }, 0.08)
          .fromTo(q('.ph-facelight'), { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.32)
          .to(q('.ph-wall'), { yPercent: -10, duration: 1 }, 0)
          .fromTo(q('.ph-obelisk'), { yPercent: 24, opacity: 0 }, { yPercent: -6, opacity: 0.9, duration: 1 }, 0)
          .fromTo(
            q('.ph-title .char'),
            { opacity: 0, yPercent: 80, rotateX: -90 },
            { opacity: 1, yPercent: 0, rotateX: 0, duration: 0.25, stagger: 0.008, ease: 'power2.out' },
            0.34,
          )
          .fromTo(q('.ph-fadein'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.18, stagger: 0.06 }, 0.42)
          .to(q('.ph-figure'), { scale: 1.08, duration: 0.4 }, 0.6)

        // multi-layer parallax: deeper glyphs travel further
        q('.ph-glyph').forEach((el: Element) => {
          const depth = Number((el as HTMLElement).dataset.depth)
          tl.fromTo(el, { y: depth * 160 }, { y: -depth * 260, duration: 1 }, 0)
        })
      })
    },
    { scope: root },
  )

  return (
    <section
      ref={root}
      id="pharaoh"
      data-bg="#260C09"
      aria-labelledby="pharaoh-title"
      className="scene relative h-[100svh] overflow-hidden"
    >
      <HieroglyphWall className="ph-wall absolute inset-x-0 top-[-5%] h-[120%] text-gold/[0.06]" count={108} />

      <div
        className="ph-light absolute left-1/2 top-[42%] h-[110vmin] w-[110vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(233,181,45,.42) 0%, rgba(184,135,56,.18) 30%, rgba(38,12,9,0) 62%)' }}
      />

      <div className="ph-obelisk absolute bottom-[-2%] left-[5%] hidden h-[84svh] aspect-[160/820] md:block">
        <Asset name="egyptian_obelisk" className="h-full w-full" />
      </div>
      <div className="ph-obelisk absolute bottom-[-2%] right-[5%] hidden h-[84svh] aspect-[160/820] md:block">
        <Asset name="egyptian_obelisk" className="h-full w-full" />
      </div>

      <div className="ph-figure absolute bottom-0 left-1/2 h-[min(84svh,128vw)] aspect-[600/760] -translate-x-1/2 origin-bottom">
        <Asset name="pharaoh" alt="A pharaoh in the royal nemes headdress and broad golden collar" className="h-full w-full" />
        <div
          className="ph-facelight pointer-events-none absolute left-[28%] top-[16%] h-[42%] w-[44%] rounded-full mix-blend-screen"
          style={{ background: 'radial-gradient(circle, rgba(243,231,190,.38), rgba(233,181,45,.12) 45%, rgba(233,181,45,0) 70%)' }}
        />
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[48%] bg-gradient-to-t from-burgundy via-burgundy/80 to-transparent" />

      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {PARTICLES.map(([l, t, s, d], i) => (
          <span key={i} className="ph-glyph absolute text-goldenrod" data-depth={d} style={{ left: `${l}%`, top: `${t}%`, width: s, opacity: 0.25 + d * 0.55 }}>
            <span className="ph-float block">
              <GlyphIcon name={GLYPHS[(i * 3) % GLYPHS.length].name} className="block w-full" />
            </span>
          </span>
        ))}
      </div>

      <div className="absolute inset-x-0 bottom-[7svh] px-6 text-center">
        <p className="ph-fadein kicker text-ochre">{CONTENT.pharaoh.kicker}</p>
        <h2 id="pharaoh-title" className="ph-title heading mt-3 text-[clamp(2rem,6.4vw,5.6rem)] [perspective:600px]">
          <SplitChars text={CONTENT.pharaoh.title} />
        </h2>
        <p className="ph-fadein mx-auto mt-3 max-w-lg font-body text-lg italic text-chiffon/80 md:text-xl">{CONTENT.pharaoh.body}</p>
      </div>
    </section>
  )
}
