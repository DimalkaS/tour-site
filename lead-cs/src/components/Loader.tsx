import { useEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger, prefersReducedMotion } from '../lib/gsap'
import { lockScroll } from '../lib/smoothScroll'
import { finishIntro } from '../lib/intro'
import { Logo } from './Logo'

const BASE = import.meta.env.BASE_URL
const MIN_PLAY = 7.6 // seconds — let the guardian finish his welcome before the gates open
const MAX_WAIT = 14000 // never trap a visitor behind the loader

/**
 * Opening loader: the mummy guardian awakens (the 8 s loop video), then the
 * curtain lifts into Scene 01. Skippable, and instant for reduced-motion users.
 */
export function Loader() {
  const [visible, setVisible] = useState(true)
  const root = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const bar = useRef<HTMLSpanElement>(null)
  const skipRef = useRef<() => void>(() => {})
  const small = typeof window !== 'undefined' && window.matchMedia('(max-width: 900px)').matches
  const name = small ? 'lead-cs-loader-720' : 'lead-cs-loader'

  useEffect(() => {
    const reduce = prefersReducedMotion()
    const v = video.current
    let pageReady = document.readyState === 'complete'
    let videoDone = reduce
    let closed = false
    lockScroll(true)

    const close = () => {
      if (closed) return
      closed = true
      gsap.ticker.remove(tick)
      gsap.to(root.current, {
        autoAlpha: 0,
        scale: 1.08,
        duration: reduce ? 0.2 : 1.2,
        ease: 'power2.inOut',
        onComplete: () => {
          setVisible(false)
          lockScroll(false)
          ScrollTrigger.refresh()
          finishIntro()
        },
      })
    }
    const check = () => pageReady && videoDone && close()
    skipRef.current = () => {
      pageReady = videoDone = true
      close()
    }

    const onLoad = () => {
      pageReady = true
      check()
    }
    const onTime = () => {
      if (v && v.currentTime >= MIN_PLAY && !videoDone) {
        videoDone = true
        check()
      }
    }
    const tick = () => {
      if (!bar.current || !v) return
      const p = videoDone ? 1 : Math.min(1, v.currentTime / MIN_PLAY)
      bar.current.style.transform = `scaleX(${p * (pageReady ? 1 : 0.92)})`
    }

    window.addEventListener('load', onLoad)
    if (v && !reduce) {
      v.addEventListener('timeupdate', onTime)
      v.play().catch(() => {
        videoDone = true // autoplay blocked → don't hold the page hostage
        check()
      })
      gsap.ticker.add(tick)
    }
    const safety = window.setTimeout(skipRef.current, MAX_WAIT)
    check()

    return () => {
      window.removeEventListener('load', onLoad)
      v?.removeEventListener('timeupdate', onTime)
      gsap.ticker.remove(tick)
      window.clearTimeout(safety)
      if (!closed) lockScroll(false)
    }
  }, [])

  if (!visible) return null

  return (
    <div ref={root} className="fixed inset-0 z-[80] overflow-hidden bg-[#0d0302]" role="status" aria-live="polite" aria-label="Loading LEAD CS 13.0">
      <video
        ref={video}
        className="absolute inset-0 h-full w-full object-cover"
        muted
        playsInline
        loop
        preload="auto"
        aria-hidden="true"
      >
        <source src={`${BASE}video/${name}.webm`} type="video/webm" />
        <source src={`${BASE}video/${name}.mp4`} type="video/mp4" />
      </video>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#0d0302] to-transparent" />

      <div className="absolute inset-x-0 bottom-[6svh] flex flex-col items-center gap-4 px-6 text-center">
        <Logo className="loader-logo text-[clamp(1.6rem,4.5vw,2.6rem)] [--sheen:-30%]" />
        <span className="relative block h-px w-[min(60vw,320px)] overflow-hidden bg-gold/25" aria-hidden="true">
          <span ref={bar} className="absolute inset-0 origin-left bg-gradient-to-r from-gold via-goldenrod to-chiffon" style={{ transform: 'scaleX(0)' }} />
        </span>
        <p className="font-head text-[10px] uppercase tracking-[0.45em] text-chiffon/60">The guardian awakens</p>
      </div>

      <button
        type="button"
        onClick={() => skipRef.current()}
        className="nav-pill absolute right-5 top-5 font-head text-[11px] font-semibold uppercase tracking-[0.35em] text-chiffon hover:text-goldenrod md:right-10 md:top-6"
      >
        Skip intro
      </button>
    </div>
  )
}
