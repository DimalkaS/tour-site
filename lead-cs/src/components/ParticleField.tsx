import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../lib/gsap'

type Mode = 'sand' | 'dust'

interface ParticleFieldProps {
  mode?: Mode
  /** Particles per 10 000 px² (desktop). Mobile automatically uses ~45 %. */
  density?: number
  className?: string
}

interface P {
  x: number
  y: number
  r: number
  vx: number
  vy: number
  a: number
  t: number
}

const COLORS: Record<Mode, string[]> = {
  sand: ['214,168,117', '243,231,190', '167,126,97'],
  dust: ['233,181,45', '243,231,190', '184,135,56'],
}

/**
 * Lightweight canvas particle layer (no Three.js needed for this).
 * Pauses when off-screen, caps DPR, renders one still frame for
 * reduced-motion users.
 */
export function ParticleField({ mode = 'sand', density = 0.9, className = '' }: ParticleFieldProps) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduce = prefersReducedMotion()
    const mobile = window.matchMedia('(max-width: 767.98px)').matches
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    const palette = COLORS[mode]

    // pre-rendered glow sprite per colour (far cheaper than shadowBlur)
    const sprites = palette.map((rgb) => {
      const s = document.createElement('canvas')
      s.width = s.height = 32
      const c = s.getContext('2d')!
      const g = c.createRadialGradient(16, 16, 0, 16, 16, 16)
      g.addColorStop(0, `rgba(${rgb},1)`)
      g.addColorStop(mode === 'dust' ? 0.25 : 0.45, `rgba(${rgb},.75)`)
      g.addColorStop(1, `rgba(${rgb},0)`)
      c.fillStyle = g
      c.fillRect(0, 0, 32, 32)
      return s
    })

    let w = 0
    let h = 0
    let parts: (P & { s: number })[] = []

    const spawn = (anywhere: boolean): P & { s: number } => {
      const sand = mode === 'sand'
      return {
        x: anywhere ? Math.random() * w : sand ? -10 : Math.random() * w,
        y: anywhere ? Math.random() * h : sand ? Math.random() * h : h + 10,
        r: sand ? 0.6 + Math.random() * 1.8 : 1 + Math.random() * 2.6,
        vx: sand ? 0.35 + Math.random() * 1.3 : (Math.random() - 0.5) * 0.25,
        vy: sand ? (Math.random() - 0.4) * 0.25 : -(0.12 + Math.random() * 0.45),
        a: 0.15 + Math.random() * 0.55,
        t: Math.random() * Math.PI * 2,
        s: Math.floor(Math.random() * sprites.length),
      }
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      w = rect.width
      h = rect.height
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.min(Math.round(((w * h) / 10000) * density * (mobile ? 0.45 : 1)), 260)
      parts = Array.from({ length: count }, () => spawn(true))
    }

    const draw = (move: boolean) => {
      ctx.clearRect(0, 0, w, h)
      for (const p of parts) {
        if (move) {
          p.t += 0.02
          p.x += p.vx + Math.sin(p.t) * 0.15
          p.y += p.vy + Math.cos(p.t * 0.7) * 0.08
          if (p.x > w + 12 || p.x < -14 || p.y < -14 || p.y > h + 14) Object.assign(p, spawn(false))
        }
        const flicker = mode === 'dust' ? 0.6 + Math.sin(p.t * 2) * 0.4 : 1
        ctx.globalAlpha = p.a * flicker
        const size = p.r * (mode === 'dust' ? 5 : 3)
        ctx.drawImage(sprites[p.s], p.x - size / 2, p.y - size / 2, size, size)
      }
      ctx.globalAlpha = 1
    }

    let raf = 0
    let visible = false
    const loop = () => {
      draw(true)
      raf = requestAnimationFrame(loop)
    }

    resize()
    draw(false)

    const ro = new ResizeObserver(() => {
      resize()
      draw(false)
    })
    ro.observe(canvas)

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      cancelAnimationFrame(raf)
      if (visible && !reduce) raf = requestAnimationFrame(loop)
    })
    io.observe(canvas)

    const onVis = () => {
      cancelAnimationFrame(raf)
      if (!document.hidden && visible && !reduce) raf = requestAnimationFrame(loop)
    }
    document.addEventListener('visibilitychange', onVis)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [mode, density])

  return <canvas ref={ref} className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} aria-hidden="true" />
}
