import { useEffect, useRef } from 'react'
import { gsap, ScrollTrigger } from './lib/gsap'
import { initSmoothScroll } from './lib/smoothScroll'
import { Nav } from './components/Nav'
import { Loader } from './components/Loader'
import { Opening } from './scenes/Opening'
import { AncientWorld } from './scenes/AncientWorld'
import { Pharaoh } from './scenes/Pharaoh'
import { Guardian } from './scenes/Guardian'
import { Symbols } from './scenes/Symbols'
import { About } from './scenes/About'
import { Memories } from './scenes/Memories'
import { Identity } from './scenes/Identity'
import { Details } from './scenes/Details'
import { Finale } from './scenes/Finale'

export default function App() {
  const bg = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const stopScroll = initSmoothScroll()

    // background colour glides between scenes
    const triggers = gsap.utils.toArray<HTMLElement>('.scene').map((section) =>
      ScrollTrigger.create({
        trigger: section,
        start: 'top 55%',
        end: 'bottom 55%',
        refreshPriority: -1,
        onToggle: (self) => {
          if (self.isActive) gsap.to(bg.current, { backgroundColor: section.dataset.bg, duration: 1.2, overwrite: 'auto' })
        },
      }),
    )

    // re-measure once fonts & images settle
    const refresh = () => ScrollTrigger.refresh()
    document.fonts?.ready.then(refresh)
    window.addEventListener('load', refresh)

    return () => {
      stopScroll()
      triggers.forEach((t) => t.kill())
      window.removeEventListener('load', refresh)
    }
  }, [])

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <div ref={bg} className="fixed inset-0 -z-10 bg-burgundy" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
      <main id="main">
        <Opening />
        <AncientWorld />
        <Pharaoh />
        <Guardian />
        <Symbols />
        <About />
        <Memories />
        <Identity />
        <Details />
        <Finale />
      </main>
      <Nav />
      <Loader />
    </>
  )
}
