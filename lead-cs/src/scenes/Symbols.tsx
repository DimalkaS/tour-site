import { useRef } from 'react'
import { CONTENT } from '../config/content'
import type { AssetName } from '../config/assets'
import { gsap, useGSAP, MQ, type MQConditions } from '../lib/gsap'
import { Asset } from '../components/Asset'
import { SplitChars } from '../components/SplitChars'

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI']

/** Each sacred symbol enters with its own motion signature. */
const ENTRANCES: Record<string, { from: gsap.TweenVars; to: gsap.TweenVars }> = {
  eye: { from: { scale: 0.3, opacity: 0, filter: 'blur(14px)' }, to: { scale: 1, opacity: 1, filter: 'blur(0px)' } },
  ankh: { from: { rotation: -200, scale: 0.5, opacity: 0 }, to: { rotation: 0, scale: 1, opacity: 1 } },
  scarab: { from: { yPercent: 60, rotation: 28, opacity: 0 }, to: { yPercent: 0, rotation: 0, opacity: 1 } },
  wings: { from: { scaleX: 0, opacity: 0 }, to: { scaleX: 1, opacity: 1 } },
  lotus: { from: { clipPath: 'inset(100% 0% 0% 0%)', scale: 0.85 }, to: { clipPath: 'inset(0% 0% 0% 0%)', scale: 1 } },
  cobra: { from: { yPercent: 45, scaleY: 0.5, opacity: 0, transformOrigin: '50% 100%' }, to: { yPercent: 0, scaleY: 1, opacity: 1 } },
}

export function Symbols() {
  const root = useRef<HTMLElement>(null)
  const { symbols } = CONTENT

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()

      mm.add(MQ, (ctx) => {
        const { reduce, desktop } = ctx.conditions as unknown as MQConditions
        if (reduce) return

        // gentle idle floating
        q('.sy-float').forEach((el: Element, i: number) => {
          gsap.to(el, { y: -14, duration: 2.6 + i * 0.35, ease: 'sine.inOut', repeat: -1, yoyo: true })
        })

        const titleIn = { opacity: 1, yPercent: 0, rotateX: 0, stagger: 0.03, duration: 0.9 }
        const titleFrom = { opacity: 0, yPercent: 100, rotateX: -90 }

        if (desktop) {
          // ── horizontal journey inside vertical scroll
          const track = q('.sy-track')[0] as HTMLElement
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

          gsap.fromTo(q('.sy-title .char'), titleFrom, {
            ...titleIn,
            scrollTrigger: { trigger: root.current, start: 'top 60%', toggleActions: 'play none none reverse' },
          })
          gsap.fromTo(q('.sy-line'), { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: track, containerAnimation: move, start: 'left left', end: 'right right', scrub: true } })

          q('.sy-item').forEach((item: Element) => {
            const key = (item as HTMLElement).dataset.key!
            const art = item.querySelector('.sy-art')
            const st = { trigger: item, containerAnimation: move, start: 'left 92%', end: 'center 58%', scrub: true }
            gsap.fromTo(art, ENTRANCES[key].from, { ...ENTRANCES[key].to, ease: 'power2.out', scrollTrigger: st })
            gsap.fromTo(item.querySelector('.medallion'), { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, ease: 'power2.out', scrollTrigger: { ...st, end: 'left 50%' } })
            gsap.fromTo(item.querySelectorAll('.sy-copy > *'), { opacity: 0, y: 40 }, { opacity: 1, y: 0, stagger: 0.1, ease: 'power2.out', scrollTrigger: { ...st, start: 'left 75%' } })
          })
        } else {
          // ── mobile: vertical, each symbol plays its entrance once in view
          gsap.fromTo(q('.sy-title .char'), titleFrom, {
            ...titleIn,
            scrollTrigger: { trigger: q('.sy-intro')[0], start: 'top 75%', toggleActions: 'play none none reverse' },
          })
          q('.sy-item').forEach((item: Element) => {
            const key = (item as HTMLElement).dataset.key!
            gsap.fromTo(item.querySelector('.medallion'), { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.1, scrollTrigger: { trigger: item, start: 'top 80%', toggleActions: 'play none none reverse' } })
            gsap.fromTo(item.querySelector('.sy-art'), ENTRANCES[key].from, {
              ...ENTRANCES[key].to,
              duration: 1.3,
              scrollTrigger: { trigger: item, start: 'top 78%', toggleActions: 'play none none reverse' },
            })
            gsap.fromTo(item.querySelectorAll('.sy-copy > *'), { opacity: 0, y: 30 }, {
              opacity: 1,
              y: 0,
              stagger: 0.1,
              duration: 0.9,
              scrollTrigger: { trigger: item, start: 'top 65%', toggleActions: 'play none none reverse' },
            })
          })
        }
      })
    },
    { scope: root },
  )

  return (
    <section
      ref={root}
      id="symbols"
      data-bg="#F3E7BE"
      aria-labelledby="symbols-title"
      className="scene theme-light relative overflow-hidden md:h-[100svh]"
      style={{ background: 'linear-gradient(180deg,#F3E7BE 0%,#EBDDB2 60%,#E3C995 100%)' }}
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(ellipse at 50% 55%, rgba(233,181,45,.18), rgba(233,181,45,0) 60%)' }}
      />
      <div className="sy-track relative flex flex-col md:h-full md:w-max md:flex-row md:items-center">
        <span className="sy-line absolute left-0 top-[62%] hidden h-px w-full origin-left bg-gradient-to-r from-gold/0 via-gold/50 to-gold/0 md:block" aria-hidden="true" />

        <div className="sy-intro flex shrink-0 flex-col justify-center px-6 pb-6 pt-28 md:w-[52vw] md:py-0 md:pl-[9vw] md:pr-[4vw]">
          <p className="kicker">{symbols.kicker}</p>
          <h2 id="symbols-title" className="sy-title heading mt-4 text-[clamp(2.6rem,7vw,6.5rem)] leading-[0.95] [perspective:600px]">
            <SplitChars text={symbols.title} />
          </h2>
          <p className="mt-6 max-w-md font-body text-lg text-mahogany/80 md:text-xl">{symbols.body}</p>
          <p className="mt-10 hidden items-center gap-3 font-head text-xs uppercase tracking-[0.35em] text-gold md:flex" aria-hidden="true">
            Scroll <span className="block h-px w-16 bg-gold" /> →
          </p>
        </div>

        {symbols.items.map((s, i) => (
          <article
            key={s.key}
            data-key={s.key}
            className="sy-item relative flex shrink-0 flex-col items-center justify-center px-6 py-14 text-center md:h-full md:w-[42vw] md:py-0"
          >
            <span className="pointer-events-none absolute left-1/2 top-[8%] -translate-x-1/2 font-display text-[clamp(5rem,14vw,12rem)] leading-none text-rookwood/[0.07] md:top-[10%]" aria-hidden="true">
              {ROMAN[i]}
            </span>
            <div className="sy-float relative">
              <span className="medallion" aria-hidden="true" />
              <div className={`sy-art relative ${s.key === 'wings' ? 'h-[22svh] w-[86vw] md:h-[26svh] md:w-[40vw]' : 'h-[36svh] w-[70vw] md:h-[46svh] md:w-[30vw]'}`}>
                <Asset name={s.asset as AssetName} alt={s.name} className="h-full w-full drop-shadow-[0_20px_40px_rgba(38,12,9,0.6)]" />
              </div>
            </div>
            <div className="sy-copy mt-8 md:mt-12">
              <p className="font-head text-xs uppercase tracking-[0.4em] text-rookwood">{ROMAN[i]}</p>
              <h3 className="mt-2 font-display text-2xl text-mahogany md:text-3xl">{s.name}</h3>
              <p className="mx-auto mt-2 max-w-xs font-body text-lg italic text-mahogany/75">{s.meaning}</p>
            </div>
          </article>
        ))}
        <div className="hidden shrink-0 md:block md:w-[12vw]" aria-hidden="true" />
      </div>
    </section>
  )
}
