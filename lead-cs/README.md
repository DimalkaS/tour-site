# LEAD CS 13.0 — Cinematic Egyptian Website

A scroll-driven, eight-scene journey through ancient Egypt, built with React, Vite, TypeScript, Tailwind CSS v4, GSAP and ScrollTrigger, Lenis and Framer Motion.

```bash
npm install
npm run dev       # local dev server
npm run build     # type-check + production build → dist/
npm run assets    # regenerate every SVG illustration in public/assets/
```

## Editing content
All copy and event details are in **`src/config/content.ts`**. If you leave a detail as `''`, the site shows *To be announced*. Paste the registration form link into `details.registration.url`, and both CTAs will point to it.

## Assets (`public/assets/`)
Every illustration is a hand-built, transparent **vector SVG** that uses only the event palette. `scripts/generate-assets.ts` generates them:

pharaoh · anubis · horus_falcon · scarab · eye_of_horus · ankh · winged_sun · pyramids · sphinx · egyptian_lotus · cobra · papyrus · egyptian_obelisk · temple_columns, plus sun, bird, hieroglyph_border and favicon.

To use your own artwork, drop a file into `public/assets/` and change its file name in `src/config/assets.ts`. If a file is missing, the site shows a soft gold fallback instead of a broken image. `docs/asset-sheet.png` previews every asset.

## Scenes
01 Opening · 02 The Ancient World · 03 The Pharaoh · 04 The Guardian · 05 Sacred Symbols (horizontal track on desktop) · 06 Identity · 07 Event Details · 08 The Legacy Begins

Motion adapts through `gsap.matchMedia`: the full set of pins and parallax runs on desktop, mobile gets lighter settings, and users who set `prefers-reduced-motion` see a static layout with no smooth scrolling.
