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

## The story (chapters)
Opening · I The Ancient World · II The Pharaoh · III The Guardian · IV Sacred Symbols (horizontal track) · V The Scroll (what LEAD CS is, on an unrolling papyrus) · VI The Chronicles (LEAD CS 12.0 memories gallery) · VII LEAD CS 13.0 identity · VIII Event Details · The Legacy Begins

## Memories gallery
Photos live in `public/memories/` as `name.webp` (1600 px) + `name-sm.webp` (800 px). Add or reorder them in `memories.items` in `src/config/content.ts`. Items with `type: 'marker'` become story markers between photos ("By the sea", ...). Photographs from LEAD CS 12.0 by TINU.

Motion adapts through `gsap.matchMedia`: the full set of pins and parallax runs on desktop, mobile gets lighter settings, and users who set `prefers-reduced-motion` see a static layout with no smooth scrolling.

## Loading-screen video — "The Guardian Awakens"
`public/video/lead-cs-loader.mp4` (H.264) and `.webm` (VP9): 8 s, 24 fps, 1920×1080, no text. The last frame matches the first, so the video loops seamlessly. `lead-cs-loader-poster.jpg` is a still you can use as the poster frame.

The animation is defined in `video/loader-scene.html`, which plays live if you open it in a browser. Its timeline is deterministic, so to change it, edit the scene and re-render:

```bash
node video/render.cjs                    # all 192 frames → mp4 + webm + poster
node video/render.cjs --frames 0,96,150  # preview selected frames only
```

Embed it on the site:
```html
<video autoplay muted loop playsinline poster="video/lead-cs-loader-poster.jpg">
  <source src="video/lead-cs-loader.webm" type="video/webm" />
  <source src="video/lead-cs-loader.mp4" type="video/mp4" />
</video>
```

## Opening loader
`src/components/Loader.tsx` plays the mummy video (`public/video/`, with a 720p version for phones) when the site opens. It closes once the guardian finishes his welcome and the page has loaded, then the opening scene begins. Visitors can tap **Skip intro**, and people who turn on "reduce motion" skip it automatically. To change how long it plays, edit `MIN_PLAY` in that file.
