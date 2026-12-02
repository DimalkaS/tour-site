import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, useGSAP)
ScrollTrigger.config({ ignoreMobileResize: true })
gsap.defaults({ ease: 'power3.out' })

export { gsap, ScrollTrigger, useGSAP }

/** Breakpoints used by every scene through gsap.matchMedia(). */
export const MQ = {
  desktop: '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
  mobile: '(max-width: 767.98px) and (prefers-reduced-motion: no-preference)',
  reduce: '(prefers-reduced-motion: reduce)',
}

export interface MQConditions {
  desktop: boolean
  mobile: boolean
  reduce: boolean
}

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia(MQ.reduce).matches

/** Pin + scrub settings for a cinematic scene. Mobile scenes scrub without pinning. */
export const sceneTrigger = (
  trigger: Element,
  mobile: boolean,
  desktopLength = '+=150%',
): ScrollTrigger.Vars =>
  mobile
    ? { trigger, start: 'top 85%', end: 'bottom 60%', scrub: 0.8 }
    : { trigger, start: 'top top', end: desktopLength, scrub: 1, pin: true, anticipatePin: 1 }

/** Prepares SVG paths for a stroke-drawing animation and returns them. */
export const prepDraw = (paths: Element[]) => {
  paths.forEach((p) => {
    const len = (p as SVGGeometryElement).getTotalLength?.() ?? 1000
    gsap.set(p, { strokeDasharray: len, strokeDashoffset: len })
  })
  return paths
}
