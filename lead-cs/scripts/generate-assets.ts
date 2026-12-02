/**
 * LEAD CS 13.0 — Egyptian vector asset generator.
 *
 * Writes every illustration used by the site as a transparent SVG into
 * public/assets/. Run with:  npm run assets
 *
 * All artwork is built only from the event palette, so any file can be
 * swapped for a PNG/SVG of the same name without touching the components.
 */
import { writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { GLYPHS, glyph } from '../src/lib/glyphs.ts'

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'assets')
mkdirSync(OUT, { recursive: true })

const C = {
  mahogany: '#4A201A',
  burgundy: '#260C09',
  rookwood: '#642A24',
  gold: '#B88738',
  goldenrod: '#E9B52D',
  chiffon: '#F3E7BE',
  ochre: '#D6A875',
  almond: '#A77E61',
}

const n = (v: number) => Math.round(v * 100) / 100

const svg = (w: number, h: number, defs: string, body: string, title: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${title}">
<title>${title}</title>
<defs>
${GRADIENTS}
${defs}
</defs>
${body}
</svg>
`

/* Shared gradients — every file carries the same named set. */
const GRADIENTS = `
<linearGradient id="gold" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="${C.chiffon}"/><stop offset=".28" stop-color="${C.goldenrod}"/>
  <stop offset=".7" stop-color="${C.gold}"/><stop offset="1" stop-color="${C.almond}"/>
</linearGradient>
<linearGradient id="goldH" x1="0" y1="0" x2="1" y2="0">
  <stop offset="0" stop-color="${C.almond}"/><stop offset=".35" stop-color="${C.goldenrod}"/>
  <stop offset=".55" stop-color="${C.chiffon}"/><stop offset=".75" stop-color="${C.goldenrod}"/>
  <stop offset="1" stop-color="${C.gold}"/>
</linearGradient>
<linearGradient id="goldDeep" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="${C.goldenrod}"/><stop offset="1" stop-color="${C.gold}"/>
</linearGradient>
<linearGradient id="stone" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="${C.chiffon}"/><stop offset=".45" stop-color="${C.ochre}"/>
  <stop offset="1" stop-color="${C.almond}"/>
</linearGradient>
<linearGradient id="stoneShade" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="${C.almond}"/><stop offset="1" stop-color="${C.rookwood}"/>
</linearGradient>
<linearGradient id="skin" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="${C.ochre}"/><stop offset="1" stop-color="${C.almond}"/>
</linearGradient>
<linearGradient id="night" x1="0" y1="0" x2="0" y2="1">
  <stop offset="0" stop-color="${C.mahogany}"/><stop offset="1" stop-color="${C.burgundy}"/>
</linearGradient>
<radialGradient id="sunDisk" cx=".42" cy=".38" r=".7">
  <stop offset="0" stop-color="${C.chiffon}"/><stop offset=".45" stop-color="${C.goldenrod}"/>
  <stop offset="1" stop-color="${C.gold}"/>
</radialGradient>
<pattern id="nemes" width="40" height="22" patternUnits="userSpaceOnUse">
  <rect width="40" height="22" fill="${C.mahogany}"/>
  <rect width="40" height="11" fill="url(#goldDeep)"/>
  <rect y="10" width="40" height="1.4" fill="${C.chiffon}" opacity=".5"/>
</pattern>
<pattern id="nemesV" width="18" height="40" patternUnits="userSpaceOnUse">
  <rect width="18" height="40" fill="${C.mahogany}"/>
  <rect width="9" height="40" fill="url(#goldDeep)"/>
</pattern>`

/** Mirrors a group across the vertical axis at x = cx. */
const mirror = (id: string, cx: number) => `<use href="#${id}" transform="translate(${cx * 2} 0) scale(-1 1)"/>`

/** A hieroglyph placed at x,y with size s. */
const g = (name: string, x: number, y: number, s: number, fill: string, op = 1) => {
  const gl = glyph(name)
  return `<path transform="translate(${n(x)} ${n(y)}) scale(${n(s / 24)})" d="${gl.d}" fill="${fill}"${gl.evenodd ? ' fill-rule="evenodd"' : ''}${op < 1 ? ` opacity="${op}"` : ''}/>`
}

/** Deterministic pseudo-random so regenerated files stay identical. */
let seed = 13
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
const pick = <T,>(arr: T[]) => arr[Math.floor(rnd() * arr.length)]

const write = (name: string, content: string) => {
  writeFileSync(join(OUT, name), content.replace(/\n\s*\n/g, '\n'))
  console.log('  ✓', name)
}

/* ───────────────────────── 01. ANKH ───────────────────────── */
write('ankh.svg', svg(200, 340, '', `
<g stroke="${C.mahogany}" stroke-width="2.5" stroke-linejoin="round">
  <path fill="url(#gold)" fill-rule="evenodd" d="M100 10C135 10 152 45 152 82C152 118 132 142 116 150L84 150C68 142 48 118 48 82C48 45 65 10 100 10ZM100 38C86 38 76 56 76 82C76 108 88 126 100 132C112 126 124 108 124 82C124 56 114 38 100 38Z"/>
  <path fill="url(#goldH)" d="M16 140L84 147L116 147L184 140L184 180L116 173L84 173L16 180Z"/>
  <path fill="url(#gold)" d="M84 173L116 173L129 328L71 328Z"/>
</g>
<g fill="none" stroke="${C.chiffon}" stroke-width="2" opacity=".55">
  <path d="M100 20C128 20 142 50 142 82C142 110 128 132 112 140"/>
  <path d="M24 150L84 156"/><path d="M90 180L80 318"/>
</g>
<g fill="none" stroke="${C.mahogany}" stroke-width="1.6" opacity=".7">
  <path d="M100 184V316"/><path d="M88 200H112M86 230H114M84 260H116M82 290H118"/>
  <path d="M34 152V170M166 152V170"/>
</g>`, 'Ankh'))

/* ───────────────────────── 02. EYE OF HORUS ───────────────────────── */
write('eye_of_horus.svg', svg(400, 270, '', `
<g stroke="${C.mahogany}" stroke-width="3" stroke-linejoin="round">
  <path fill="url(#gold)" d="M56 58C140 18 272 12 356 40L350 66C272 42 150 48 62 84Z"/>
  <path fill="${C.chiffon}" d="M66 124C116 72 244 62 334 112C282 154 148 164 66 124Z"/>
  <path fill="url(#goldH)" d="M296 102L386 100L388 120L300 124Z"/>
</g>
<circle cx="200" cy="112" r="34" fill="${C.burgundy}" stroke="url(#gold)" stroke-width="8"/>
<circle cx="190" cy="102" r="8" fill="${C.chiffon}" opacity=".85"/>
<path d="M66 124C116 72 244 62 334 112" fill="none" stroke="url(#goldDeep)" stroke-width="10" stroke-linecap="round"/>
<path d="M68 126C150 162 282 154 334 112" fill="none" stroke="url(#goldDeep)" stroke-width="6" stroke-linecap="round"/>
<g fill="none" stroke-linecap="round" stroke-linejoin="round">
  <path d="M170 150C168 182 164 208 150 238" stroke="${C.mahogany}" stroke-width="22"/>
  <path d="M170 150C168 182 164 208 150 238" stroke="url(#gold)" stroke-width="15"/>
  <path d="M222 152C242 190 292 198 302 224C310 246 282 258 268 240C258 226 278 214 286 228" stroke="${C.mahogany}" stroke-width="20"/>
  <path d="M222 152C242 190 292 198 302 224C310 246 282 258 268 240C258 226 278 214 286 228" stroke="url(#gold)" stroke-width="13"/>
</g>
<path d="M80 52C160 24 268 20 340 42" fill="none" stroke="${C.chiffon}" stroke-width="2" opacity=".6"/>`, 'Eye of Horus'))

/* ───────────────────────── 03. GOLDEN SCARAB ───────────────────────── */
{
  const feathers: string[] = []
  for (let i = 0; i < 9; i++) {
    const t = i / 8
    const x1 = 150 - t * 6, y1 = 236 + t * 70
    const x2 = 18 + t * 46, y2 = 196 + t * 112
    feathers.push(`<path d="M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}"/>`)
  }
  const half = `
  <g id="scarabHalf">
    <path fill="url(#goldH)" stroke="${C.mahogany}" stroke-width="2.5" stroke-linejoin="round" d="M150 230C110 214 50 196 8 194C14 230 32 280 64 316C96 330 126 322 146 312Z"/>
    <g fill="none" stroke="${C.mahogany}" stroke-width="1.6" opacity=".75">${feathers.join('')}</g>
    <path d="M150 232C108 218 56 204 16 202" fill="none" stroke="${C.chiffon}" stroke-width="2" opacity=".6"/>
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M156 168L118 140L138 112" stroke="${C.mahogany}" stroke-width="13"/>
      <path d="M156 168L118 140L138 112" stroke="url(#goldDeep)" stroke-width="7"/>
      <path d="M140 316L102 352L110 398" stroke="${C.mahogany}" stroke-width="13"/>
      <path d="M140 316L102 352L110 398" stroke="url(#goldDeep)" stroke-width="7"/>
    </g>
    <path fill="url(#gold)" stroke="${C.mahogany}" stroke-width="2.5" d="M200 224L200 384C160 382 132 346 132 296C132 256 154 228 200 224Z"/>
    <path d="M186 244C162 254 150 276 150 300" fill="none" stroke="${C.chiffon}" stroke-width="3" opacity=".6"/>
    <path d="M178 262V364M162 278V350" stroke="${C.mahogany}" stroke-width="1.4" opacity=".5"/>
  </g>`
  write('scarab.svg', svg(400, 420, half, `
<circle cx="200" cy="64" r="52" fill="url(#sunDisk)" stroke="${C.mahogany}" stroke-width="3"/>
<circle cx="200" cy="64" r="42" fill="none" stroke="${C.chiffon}" stroke-width="2" opacity=".6"/>
<use href="#scarabHalf"/>${mirror('scarabHalf', 200)}
<ellipse cx="200" cy="186" rx="68" ry="42" fill="url(#gold)" stroke="${C.mahogany}" stroke-width="2.5"/>
<path d="M146 176C160 156 240 156 254 176" fill="none" stroke="${C.chiffon}" stroke-width="2.4" opacity=".7"/>
<path d="M150 152Q160 118 200 116Q240 118 250 152Z" fill="url(#goldDeep)" stroke="${C.mahogany}" stroke-width="2.5"/>
<path d="M168 122L174 108L182 120L190 106L200 118L210 106L218 120L226 108L232 122" fill="url(#gold)" stroke="${C.mahogany}" stroke-width="2" stroke-linejoin="round"/>
<path d="M200 224V384" stroke="${C.mahogany}" stroke-width="3"/>`, 'Golden scarab'))
}

/* ───────────────────────── 04. WINGED SUN DISK ───────────────────────── */
{
  const lines: string[] = []
  // feather separators across the three wing bands
  for (let i = 0; i <= 15; i++) {
    const t = i / 15
    const x = 346 - t * 300
    lines.push(`<path d="M${n(x)} ${n(150 - t * 4 + Math.sin(t * 3) * 2)}L${n(x - 16 + t * 8)} ${n(186 - t * 0 + t * 12)}"/>`)
  }
  for (let i = 0; i <= 12; i++) {
    const t = i / 12
    const x = 348 - t * 300
    lines.push(`<path d="M${n(x)} ${n(120 - t * 22)}L${n(x - 6)} ${n(150 - t * 12)}" opacity=".7"/>`)
  }
  const scales: string[] = []
  for (let i = 0; i < 14; i++) {
    const t = i / 13
    const x = 340 - t * 300, y = 82 - t * 18 + Math.pow(t, 2) * 6
    scales.push(`<path d="M${n(x)} ${n(y + 8)}q10 -12 20 0" />`)
  }
  const half = `
  <g id="wingHalf">
    <path fill="url(#goldH)" d="M352 84C260 54 132 46 22 62L30 98C130 84 262 92 350 122Z"/>
    <path fill="url(#gold)" d="M350 122C262 96 142 92 36 102L52 142C152 130 262 136 346 152Z"/>
    <path fill="url(#goldDeep)" d="M346 152C262 140 162 142 58 150L94 206C172 190 262 188 340 190Z"/>
    <g fill="none" stroke="${C.mahogany}" stroke-width="2.4" stroke-linejoin="round">
      <path d="M352 84C260 54 132 46 22 62L30 98C130 84 262 92 350 122"/>
      <path d="M350 122C262 96 142 92 36 102L52 142C152 130 262 136 346 152"/>
      <path d="M346 152C262 140 162 142 58 150L94 206C172 190 262 188 340 190"/>
    </g>
    <g fill="none" stroke="${C.mahogany}" stroke-width="1.8">${lines.join('')}</g>
    <g fill="none" stroke="${C.mahogany}" stroke-width="1.5" opacity=".6">${scales.join('')}</g>
    <path d="M346 90C258 64 140 56 34 70" fill="none" stroke="${C.chiffon}" stroke-width="2" opacity=".55"/>
    <path fill="url(#gold)" stroke="${C.mahogany}" stroke-width="2.2" d="M352 118C340 140 336 168 344 190C350 206 346 220 334 226L338 232C356 226 362 208 356 190C350 170 354 146 364 128Z"/>
    <path fill="url(#goldDeep)" stroke="${C.mahogany}" stroke-width="2" d="M330 224C336 214 348 214 352 224C348 232 336 234 330 224Z"/>
  </g>`
  write('winged_sun.svg', svg(800, 250, half, `
<use href="#wingHalf"/>${mirror('wingHalf', 400)}
<circle cx="400" cy="112" r="54" fill="url(#sunDisk)" stroke="${C.mahogany}" stroke-width="3"/>
<circle cx="400" cy="112" r="44" fill="none" stroke="${C.chiffon}" stroke-width="2" opacity=".55"/>
<path d="M372 86A40 40 0 0 1 420 72" fill="none" stroke="${C.chiffon}" stroke-width="5" stroke-linecap="round" opacity=".7"/>`, 'Winged sun disk'))
}

/* ───────────────────────── 05. LOTUS ───────────────────────── */
{
  const petal = (len: number, w: number) =>
    `M200 290C${200 + w} ${290 - len * 0.35} ${200 + w * 0.7} ${290 - len * 0.8} 200 ${290 - len}C${200 - w * 0.7} ${290 - len * 0.8} ${200 - w} ${290 - len * 0.35} 200 290Z`
  const back = [-58, -30, 30, 58].map((a) =>
    `<path transform="rotate(${a} 200 290)" d="${petal(200, 40)}" fill="url(#stoneShade)" stroke="${C.mahogany}" stroke-width="2"/>`).join('')
  const front = [-72, -40, 40, 72].map((a) =>
    `<g transform="rotate(${a} 200 290)"><path d="${petal(a === -72 || a === 72 ? 170 : 210, 44)}" fill="url(#gold)" stroke="${C.mahogany}" stroke-width="2.2"/><path d="M200 282V${a === -72 || a === 72 ? 140 : 110}" stroke="${C.mahogany}" stroke-width="1.4" opacity=".55"/></g>`).join('')
  write('egyptian_lotus.svg', svg(400, 440, '', `
${back}${front}
<path d="${petal(250, 50)}" fill="url(#gold)" stroke="${C.mahogany}" stroke-width="2.4"/>
<path d="M200 282V60" stroke="${C.mahogany}" stroke-width="1.6" opacity=".6"/>
<path d="M200 270C214 200 216 130 204 70" fill="none" stroke="${C.chiffon}" stroke-width="2.5" opacity=".6"/>
<path d="M150 296C170 270 230 270 250 296C232 316 168 316 150 296Z" fill="url(#goldH)" stroke="${C.mahogany}" stroke-width="2.4"/>
<path d="M200 312C198 350 186 392 170 436" fill="none" stroke="${C.mahogany}" stroke-width="14" stroke-linecap="round"/>
<path d="M200 312C198 350 186 392 170 436" fill="none" stroke="url(#goldDeep)" stroke-width="8" stroke-linecap="round"/>`, 'Egyptian lotus'))
}

/* ───────────────────────── 06. COBRA (URAEUS) ───────────────────────── */
{
  const scutes: string[] = []
  for (let i = 0; i < 10; i++) {
    const y = 112 + i * 18
    const w = 30 - Math.abs(i - 4) * 2.2
    scutes.push(`<path d="M${n(150 - w)} ${y}Q150 ${y + 9} ${n(150 + w)} ${y}L${n(150 + w)} ${y + 12}Q150 ${y + 21} ${n(150 - w)} ${y + 12}Z" fill="${i % 2 ? 'url(#goldDeep)' : C.chiffon}" stroke="${C.mahogany}" stroke-width="1.6"/>`)
  }
  write('cobra.svg', svg(300, 450, '', `
<ellipse cx="150" cy="408" rx="118" ry="30" fill="none" stroke="${C.mahogany}" stroke-width="30"/>
<ellipse cx="150" cy="408" rx="118" ry="30" fill="none" stroke="url(#goldH)" stroke-width="22"/>
<path d="M44 404C90 420 210 420 256 404" fill="none" stroke="${C.chiffon}" stroke-width="2" opacity=".5"/>
<path d="M126 290C120 340 150 368 186 392L160 412C112 388 92 344 104 290Z" fill="url(#gold)" stroke="${C.mahogany}" stroke-width="2.4"/>
<path fill="url(#night)" stroke="${C.goldenrod}" stroke-width="3" d="M150 40C204 40 234 92 240 152C246 222 212 272 172 304L128 304C88 272 54 222 60 152C66 92 96 40 150 40Z"/>
<path fill="none" stroke="${C.gold}" stroke-width="2" opacity=".8" d="M150 58C192 58 218 100 222 152C226 210 200 254 166 284M150 58C108 58 82 100 78 152C74 210 100 254 134 284"/>
<g fill="${C.gold}" opacity=".85">
  <path d="M92 150C100 120 112 104 124 98C116 120 112 140 114 170Z"/>
  <path d="M208 150C200 120 188 104 176 98C184 120 188 140 186 170Z"/>
  <path d="M96 196C100 224 112 246 128 262C122 236 120 214 122 190Z"/>
  <path d="M204 196C200 224 188 246 172 262C178 236 180 214 178 190Z"/>
</g>
${scutes.join('')}
<path fill="url(#gold)" stroke="${C.mahogany}" stroke-width="2.4" d="M150 22C172 22 184 40 184 62C184 82 168 98 150 100C132 98 116 82 116 62C116 40 128 22 150 22Z"/>
<path d="M126 56C134 48 140 50 142 58C136 62 130 62 126 56ZM174 56C166 48 160 50 158 58C164 62 170 62 174 56Z" fill="${C.burgundy}"/>
<path d="M144 86Q150 92 156 86" fill="none" stroke="${C.mahogany}" stroke-width="2"/>
<path d="M134 30C140 26 146 26 150 26" fill="none" stroke="${C.chiffon}" stroke-width="3" stroke-linecap="round" opacity=".7"/>`, 'Egyptian cobra'))
}

/* ───────────────────────── 07. PHARAOH ───────────────────────── */
{
  const collar: string[] = []
  const bands = [
    { r: 118, w: 22, c: 'url(#goldH)' },
    { r: 140, w: 18, c: C.rookwood },
    { r: 160, w: 20, c: 'url(#goldH)' },
    { r: 182, w: 22, c: C.mahogany },
    { r: 206, w: 24, c: 'url(#goldH)' },
  ]
  for (const b of bands) {
    collar.push(`<path d="M${300 - b.r} 452A${b.r} ${n(b.r * 0.8)} 0 0 0 ${300 + b.r} 452" fill="none" stroke="${C.burgundy}" stroke-width="${b.w + 3}"/>`)
    collar.push(`<path d="M${300 - b.r} 452A${b.r} ${n(b.r * 0.8)} 0 0 0 ${300 + b.r} 452" fill="none" stroke="${b.c}" stroke-width="${b.w}"/>`)
  }
  // drop-bead fringe on outermost band
  for (let i = 0; i <= 24; i++) {
    const a = Math.PI - (i / 24) * Math.PI
    const r = 218
    const x = 300 + Math.cos(a) * r, y = 452 + Math.sin(a) * r * 0.8
    collar.push(`<path transform="translate(${n(x)} ${n(y)}) rotate(${n(90 - (a * 180) / Math.PI)})" d="M-6 0Q0 18 6 0Z" fill="url(#goldDeep)" stroke="${C.mahogany}" stroke-width="1.4"/>`)
  }
  const half = `
  <g id="pharaohHalf">
    <path fill="url(#nemes)" stroke="${C.mahogany}" stroke-width="3" d="M300 64C222 64 184 110 180 170L94 452L300 452Z"/>
    <path fill="url(#skin)" stroke="${C.mahogany}" stroke-width="2.5" d="M210 248C196 244 190 262 196 282C202 304 214 310 226 306Z"/>
    <path fill="url(#skin)" d="M300 176C250 176 230 206 230 262C230 334 258 388 300 398Z"/>
    <path fill="url(#nemes)" stroke="${C.mahogany}" stroke-width="3" d="M222 196C212 262 212 330 206 384L182 572L248 572L254 400C256 330 252 262 246 196Z"/>
    <path fill="${C.burgundy}" d="M244 266C254 252 280 250 292 264C280 276 256 276 244 266Z"/>
    <path fill="${C.chiffon}" d="M248 266C258 256 278 255 288 265C278 272 258 273 248 266Z"/>
    <circle cx="269" cy="265" r="7.5" fill="${C.burgundy}"/>
    <circle cx="266.5" cy="262.5" r="2.2" fill="${C.chiffon}"/>
    <path d="M244 266L230 262" stroke="${C.burgundy}" stroke-width="4" stroke-linecap="round"/>
    <path d="M238 240C256 228 280 228 296 238" fill="none" stroke="${C.burgundy}" stroke-width="6" stroke-linecap="round"/>
    <path d="M300 270L291 322C294 330 300 331 300 331" fill="none" stroke="${C.almond}" stroke-width="3"/>
    <path d="M300 342C290 342 280 346 274 352C286 356 296 358 300 358Z" fill="${C.rookwood}"/>
    <path d="M300 358C292 358 282 356 276 352C284 364 294 366 300 366Z" fill="${C.mahogany}"/>
    <path d="M300 176C258 178 236 204 232 248" fill="none" stroke="${C.chiffon}" stroke-width="2" opacity=".35"/>
    <path fill="url(#goldH)" stroke="${C.mahogany}" stroke-width="2.4" d="M300 170C252 170 226 180 214 196L222 210C236 196 262 190 300 190Z"/>
  </g>`
  write('pharaoh.svg', svg(600, 760, half, `
<path fill="url(#skin)" stroke="${C.mahogany}" stroke-width="3" d="M70 760C80 590 150 488 236 450L364 450C450 488 520 590 530 760Z"/>
<path fill="url(#skin)" d="M258 380L342 380L350 460L250 460Z"/>
<use href="#pharaohHalf"/>${mirror('pharaohHalf', 300)}
${collar.join('')}
<path fill="url(#nemesV)" stroke="${C.mahogany}" stroke-width="2.4" d="M284 396L316 396L322 478C314 492 286 492 278 478Z"/>
<path d="M278 478C286 496 314 496 322 478" fill="none" stroke="url(#goldDeep)" stroke-width="5"/>
<path fill="url(#gold)" stroke="${C.mahogany}" stroke-width="2.4" d="M300 112C314 112 318 126 312 138C308 146 308 160 312 172L288 172C292 160 292 146 288 138C282 126 286 112 300 112Z"/>
<circle cx="300" cy="126" r="4" fill="${C.burgundy}"/>
<path d="M276 74C290 68 310 68 324 74" fill="none" stroke="${C.chiffon}" stroke-width="3" stroke-linecap="round" opacity=".7"/>`, 'Pharaoh'))
}

/* ───────────────────────── 08. ANUBIS ───────────────────────── */
{
  const pleats = Array.from({ length: 9 }, (_, i) => {
    const t = i / 8
    return `<path d="M${n(258 + t * 92)} 626L${n(238 + t * 136)} 758"/>`
  }).join('')
  const BLACK = '#1d0907'
  write('anubis.svg', svg(500, 1000, '', `
<!-- was-sceptre -->
<path d="M128 116V978" stroke="${C.burgundy}" stroke-width="15" stroke-linecap="round"/>
<path d="M128 116V978" stroke="${C.goldenrod}" stroke-width="9" stroke-linecap="round"/>
<path fill="url(#gold)" stroke="${C.mahogany}" stroke-width="2.4" d="M122 124L94 104L100 92L120 98L144 108L138 128Z"/>
<path d="M128 970L114 996M128 970L142 996" stroke="${C.gold}" stroke-width="7" stroke-linecap="round"/>
<!-- back arm with ankh -->
<path d="M392 372C410 440 414 520 410 600" fill="none" stroke="${C.gold}" stroke-width="40" stroke-linecap="round"/>
<path d="M392 372C410 440 414 520 410 600" fill="none" stroke="${BLACK}" stroke-width="34" stroke-linecap="round"/>
<g transform="translate(386 594) scale(2.1)">${g('ankh', 0, 0, 24, 'url(#gold)')}</g>
<!-- legs -->
<path fill="${BLACK}" stroke="${C.gold}" stroke-width="3" d="M318 756L356 756L368 952L334 952Z"/>
<path fill="${BLACK}" stroke="${C.gold}" stroke-width="3" d="M252 756L292 756L236 952L204 952Z"/>
<path fill="${BLACK}" stroke="${C.gold}" stroke-width="3" d="M196 950L246 946L250 966L180 968C178 958 184 952 196 950Z"/>
<path fill="${BLACK}" stroke="${C.gold}" stroke-width="3" d="M330 950L372 948L386 966L322 968Z"/>
<!-- torso -->
<path fill="${BLACK}" stroke="${C.gold}" stroke-width="3" d="M198 362C224 340 378 340 402 362L392 432C382 500 362 560 352 606L256 606C246 560 230 500 214 432Z"/>
<path d="M300 380C330 420 340 500 330 590" fill="none" stroke="${C.mahogany}" stroke-width="3" opacity=".9"/>
<!-- kilt -->
<path fill="url(#gold)" stroke="${C.mahogany}" stroke-width="2.6" d="M252 616L356 616L384 760L228 760Z"/>
<g stroke="${C.mahogany}" stroke-width="1.5" opacity=".6">${pleats}</g>
<path fill="url(#goldH)" stroke="${C.mahogany}" stroke-width="2.4" d="M250 598H358V622H250Z"/>
<path fill="${C.rookwood}" stroke="${C.mahogany}" stroke-width="2" d="M292 622H318L322 712L306 726L288 712Z"/>
<!-- broad collar -->
<path d="M206 360A96 60 0 0 0 398 360" fill="none" stroke="url(#goldH)" stroke-width="18"/>
<path d="M210 376A92 62 0 0 0 394 376" fill="none" stroke="${C.rookwood}" stroke-width="10"/>
<path d="M216 392A86 60 0 0 0 388 392" fill="none" stroke="url(#goldH)" stroke-width="12"/>
<!-- front arm reaching to sceptre -->
<path d="M210 372C192 430 182 480 186 500C160 512 146 516 134 518" fill="none" stroke="${C.gold}" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M210 372C192 430 182 480 186 500C160 512 146 516 134 518" fill="none" stroke="${BLACK}" stroke-width="34" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M176 478H202V492H176Z" fill="url(#goldH)"/>
<!-- wig lappet behind head -->
<path fill="url(#nemesV)" stroke="${C.mahogany}" stroke-width="2.6" d="M290 176C334 168 362 200 364 252L374 384L300 394L296 290Z"/>
<!-- neck -->
<path fill="${BLACK}" stroke="${C.gold}" stroke-width="3" d="M268 270L320 270L332 352L266 352Z"/>
<!-- jackal head (profile, facing left) -->
<path fill="${BLACK}" stroke="${C.gold}" stroke-width="3" d="M300 36L338 172L274 178Z"/>
<path fill="${C.rookwood}" d="M302 66L326 166L286 170Z"/>
<path fill="${BLACK}" stroke="${C.gold}" stroke-width="3" stroke-linejoin="round" d="M262 166C300 148 344 170 346 214C348 252 328 278 296 288L270 292C250 282 230 272 200 266L170 260C158 256 154 246 160 238L208 214C226 202 244 176 262 166Z"/>
<path d="M164 252C180 256 200 260 222 262" fill="none" stroke="${C.gold}" stroke-width="2" opacity=".7"/>
<circle cx="161" cy="242" r="4.5" fill="${C.gold}"/>
<!-- eye (kohl-lined) -->
<path fill="${C.goldenrod}" d="M246 210C256 200 274 200 284 208C274 216 256 218 246 210Z"/>
<circle cx="264" cy="209" r="4.4" fill="${BLACK}"/>
<path d="M284 208L304 204" stroke="${C.goldenrod}" stroke-width="3" stroke-linecap="round"/>
<path d="M244 196C256 188 274 188 290 194" fill="none" stroke="${C.gold}" stroke-width="2.4" stroke-linecap="round"/>
<path d="M276 176C300 164 330 176 338 204" fill="none" stroke="${C.goldenrod}" stroke-width="2" opacity=".5"/>
<!-- headband -->
<path fill="url(#goldH)" stroke="${C.mahogany}" stroke-width="2" d="M266 170C296 158 330 162 348 178L344 192C326 178 298 176 272 184Z"/>`, 'Anubis'))
}

/* ───────────────────────── 09. HORUS FALCON ───────────────────────── */
{
  const chest: string[] = []
  for (let r = 0; r < 7; r++) for (let c = 0; c < 4; c++) {
    const x = 170 + c * 16 + (r % 2) * 8, y = 214 + r * 22
    if (x < 232 - r * 2) chest.push(`<path d="M${x} ${y}q8 10 16 0"/>`)
  }
  const wingLines = Array.from({ length: 8 }, (_, i) => {
    const t = i / 7
    return `<path d="M${n(196 + t * 60)} ${n(236 + t * 150)}L${n(240 + t * 50)} ${n(250 + t * 190)}"/>`
  }).join('')
  write('horus_falcon.svg', svg(400, 540, '', `
<circle cx="214" cy="58" r="50" fill="url(#sunDisk)" stroke="${C.mahogany}" stroke-width="3"/>
<path d="M176 48A40 40 0 0 1 220 18" fill="none" stroke="${C.chiffon}" stroke-width="5" stroke-linecap="round" opacity=".7"/>
<path fill="url(#gold)" stroke="${C.mahogany}" stroke-width="2" d="M258 64C268 74 268 92 262 104L252 102C256 92 254 80 248 72Z"/>
<!-- tail -->
<path fill="url(#nemesV)" stroke="${C.mahogany}" stroke-width="2.4" d="M166 384L142 500L206 500L232 424Z"/>
<!-- body -->
<path fill="url(#stone)" stroke="${C.mahogany}" stroke-width="2.6" d="M182 186C150 220 140 300 160 384L252 424C282 360 282 262 246 192Z"/>
<g fill="none" stroke="${C.mahogany}" stroke-width="1.5" opacity=".6">${chest.join('')}</g>
<!-- folded wing -->
<path fill="url(#gold)" stroke="${C.mahogany}" stroke-width="2.6" d="M190 214C238 212 282 284 284 362L314 482L228 440C198 384 182 300 190 214Z"/>
<path fill="url(#nemes)" stroke="${C.mahogany}" stroke-width="2" d="M192 226C222 226 250 260 262 300L236 314C224 280 206 254 190 246Z"/>
<g fill="none" stroke="${C.mahogany}" stroke-width="1.8">${wingLines}</g>
<!-- head -->
<path fill="url(#gold)" stroke="${C.mahogany}" stroke-width="2.6" stroke-linejoin="round" d="M178 128C192 104 244 98 262 128C270 144 264 160 254 168L282 182C276 198 254 198 244 188L234 204L180 204C172 178 170 150 178 128Z"/>
<path fill="${C.mahogany}" d="M254 168L282 182C276 198 254 198 244 188Z"/>
<circle cx="230" cy="142" r="10" fill="${C.burgundy}" stroke="${C.chiffon}" stroke-width="2"/>
<circle cx="233" cy="139" r="2.6" fill="${C.chiffon}"/>
<path d="M226 152C226 166 222 178 216 190" fill="none" stroke="${C.mahogany}" stroke-width="7" stroke-linecap="round"/>
<path d="M240 142L256 146" stroke="${C.mahogany}" stroke-width="4" stroke-linecap="round"/>
<path d="M190 120C204 108 230 106 246 114" fill="none" stroke="${C.chiffon}" stroke-width="2.5" opacity=".6"/>
<!-- talons + shen ring -->
<path d="M204 420V478M224 424V478" stroke="${C.mahogany}" stroke-width="12" stroke-linecap="round"/>
<path d="M204 420V478M224 424V478" stroke="${C.goldenrod}" stroke-width="7" stroke-linecap="round"/>
<circle cx="214" cy="500" r="20" fill="none" stroke="${C.mahogany}" stroke-width="12"/>
<circle cx="214" cy="500" r="20" fill="none" stroke="url(#goldH)" stroke-width="7"/>
<path d="M180 524H248" stroke="${C.mahogany}" stroke-width="12" stroke-linecap="round"/>
<path d="M180 524H248" stroke="${C.goldenrod}" stroke-width="7" stroke-linecap="round"/>`, 'Horus falcon'))
}

/* ───────────────────────── 10. PYRAMIDS ───────────────────────── */
{
  const courses = (x1: number, x2: number, apexY: number, baseY: number, step: number) =>
    Array.from({ length: Math.floor((baseY - apexY) / step) }, (_, i) => {
      const y = apexY + (i + 1) * step
      return `<path d="M${x1} ${y}H${x2}"/>`
    }).join('')
  const pyr = (id: string, ax: number, ay: number, l: number, r: number, ridge: number, by: number, step: number) => `
  <clipPath id="${id}"><path d="M${ax} ${ay}L${r} ${by}L${l} ${by}Z"/></clipPath>
  <g>
    <path d="M${ax} ${ay}L${ridge} ${by}L${l} ${by}Z" fill="url(#stone)"/>
    <path d="M${ax} ${ay}L${r} ${by}L${ridge} ${by}Z" fill="url(#stoneShade)"/>
    <g clip-path="url(#${id})" stroke="${C.mahogany}" stroke-width="1.2" opacity=".28">${courses(l, r, ay, by, step)}</g>
    <path d="M${ax} ${ay}L${ridge} ${by}" stroke="${C.chiffon}" stroke-width="2" opacity=".55"/>
    <path d="M${ax} ${ay}L${r} ${by}L${l} ${by}Z" fill="none" stroke="${C.mahogany}" stroke-width="2"/>
  </g>`
  write('pyramids.svg', svg(1200, 540, '', `
${pyr('pm', 900, 150, 690, 1130, 950, 480, 14)}
${pyr('pb', 560, 40, 230, 900, 640, 480, 16)}
<path d="M560 40L586 76L548 76Z" fill="url(#gold)" stroke="${C.mahogany}" stroke-width="1.5"/>
<path d="M560 40L586 76L572 76Z" fill="${C.gold}"/>
${pyr('ps', 260, 278, 80, 430, 290, 480, 12)}
<path fill="url(#stone)" d="M0 470C180 448 360 476 560 462C760 448 960 474 1200 456V540H0Z"/>
<path fill="url(#stoneShade)" opacity=".5" d="M0 504C220 486 420 512 640 496C860 482 1020 506 1200 494V540H0Z"/>
<path d="M0 470C180 448 360 476 560 462C760 448 960 474 1200 456" fill="none" stroke="${C.chiffon}" stroke-width="2" opacity=".6"/>`, 'Pyramids of Giza'))
}

/* ───────────────────────── 11. SPHINX ───────────────────────── */
write('sphinx.svg', svg(800, 430, '', `
<path fill="url(#stoneShade)" stroke="${C.mahogany}" stroke-width="2.4" d="M30 362H770V414H30Z"/>
<g stroke="${C.mahogany}" stroke-width="1.4" opacity=".45"><path d="M30 388H770"/><path d="M120 362V388M260 362V388M400 362V388M540 362V388M680 362V388M190 388V414M330 388V414M470 388V414M610 388V414"/></g>
<path d="M690 350C728 348 748 330 748 298C748 284 742 276 734 274" fill="none" stroke="${C.mahogany}" stroke-width="10" stroke-linecap="round"/>
<path d="M690 350C728 348 748 330 748 298C748 284 742 276 734 274" fill="none" stroke="url(#gold)" stroke-width="5" stroke-linecap="round"/>
<path fill="url(#stone)" stroke="${C.mahogany}" stroke-width="2.6" d="M236 190C310 172 424 190 524 200C606 206 664 232 692 292C706 322 706 350 692 362H154V330C176 320 214 320 232 300Z"/>
<path fill="url(#stoneShade)" opacity=".55" d="M520 238C600 236 668 270 682 330C686 346 684 356 678 362H520C500 330 500 270 520 238Z"/>
<path d="M530 362C520 330 520 280 560 256" fill="none" stroke="${C.mahogany}" stroke-width="2" opacity=".6"/>
<path fill="url(#stone)" stroke="${C.mahogany}" stroke-width="2.4" d="M158 324L44 332C30 336 30 356 44 362H158Z"/>
<path fill="url(#stone)" stroke="${C.mahogany}" stroke-width="2.4" d="M186 336L70 344C58 348 58 360 70 362H186Z"/>
<path d="M44 348H64M48 340H66M74 354H92" stroke="${C.mahogany}" stroke-width="1.6" opacity=".7"/>
<path d="M248 200C300 190 380 200 440 208" fill="none" stroke="${C.chiffon}" stroke-width="2.4" opacity=".6"/>
<!-- chest -->
<path fill="url(#stone)" stroke="${C.mahogany}" stroke-width="2.4" d="M218 196C204 236 206 280 228 312L266 300L270 196Z"/>
<!-- nemes -->
<path fill="url(#nemes)" stroke="${C.mahogany}" stroke-width="2.6" d="M206 74C222 38 304 34 326 80L350 236L262 244L254 196L220 194Z"/>
<!-- face -->
<path fill="url(#skin)" stroke="${C.mahogany}" stroke-width="2.4" stroke-linejoin="round" d="M214 78C204 90 198 108 198 124L184 142L194 150L194 162C194 172 200 176 206 178L204 188C210 198 230 200 248 194L254 108C240 96 228 86 214 78Z"/>
<path fill="url(#goldH)" stroke="${C.mahogany}" stroke-width="2" d="M210 80C232 70 262 72 282 90L276 102C258 88 234 86 214 92Z"/>
<path d="M208 118C214 112 224 112 230 118C224 122 214 122 208 118Z" fill="${C.burgundy}"/>
<path d="M204 112C212 106 224 106 232 110" fill="none" stroke="${C.burgundy}" stroke-width="3" stroke-linecap="round"/>
<path d="M200 168C206 168 210 166 212 164" stroke="${C.rookwood}" stroke-width="3" stroke-linecap="round"/>
<path fill="url(#nemesV)" stroke="${C.mahogany}" stroke-width="2" d="M210 190L214 236L228 236L226 192Z"/>
<path fill="url(#gold)" stroke="${C.mahogany}" stroke-width="2" d="M214 74C212 62 218 54 226 56C224 64 224 70 226 78Z"/>`, 'Great Sphinx'))

/* ───────────────────────── 12. PAPYRUS SCROLL ───────────────────────── */
{
  const fibres: string[] = []
  for (let i = 0; i < 26; i++) {
    const y = 70 + i * 15.5 + rnd() * 4
    fibres.push(`<path d="M44 ${n(y)}H316" opacity="${n(0.1 + rnd() * 0.15)}"/>`)
  }
  for (let i = 0; i < 12; i++) {
    const x = 50 + i * 23 + rnd() * 4
    fibres.push(`<path d="M${n(x)} 62V458" opacity="${n(0.06 + rnd() * 0.1)}"/>`)
  }
  const names = GLYPHS.map((gg) => gg.name)
  const cols: string[] = []
  for (let c = 0; c < 4; c++) {
    const x = 72 + c * 60
    cols.push(`<path d="M${x - 8} 78V446" stroke="${C.rookwood}" stroke-width="1.2" opacity=".5"/>`)
    for (let r = 0; r < 10; r++) cols.push(g(pick(names), x + 4, 84 + r * 36, 30, C.rookwood, 0.85))
  }
  cols.push(`<rect x="300" y="78" width="2" height="368" fill="${C.rookwood}" opacity=".5"/>`)
  const roll = (y: number) => `
  <rect x="24" y="${y}" width="312" height="34" rx="17" fill="url(#goldH)" stroke="${C.mahogany}" stroke-width="2.4"/>
  <ellipse cx="24" cy="${y + 17}" rx="10" ry="17" fill="${C.almond}" stroke="${C.mahogany}" stroke-width="2.4"/>
  <ellipse cx="24" cy="${y + 17}" rx="4" ry="8" fill="${C.mahogany}"/>
  <ellipse cx="336" cy="${y + 17}" rx="10" ry="17" fill="${C.ochre}" stroke="${C.mahogany}" stroke-width="2.4"/>
  <path d="M40 ${y + 8}H320" stroke="${C.chiffon}" stroke-width="2.4" opacity=".6"/>`
  write('papyrus.svg', svg(360, 530, '', `
<path fill="${C.chiffon}" stroke="${C.mahogany}" stroke-width="2.4" d="M36 54H324V468H36Z"/>
<path fill="${C.ochre}" opacity=".25" d="M36 54H324V468H36Z"/>
<g stroke="${C.almond}" stroke-width="1">${fibres.join('')}</g>
${cols.join('')}
${roll(30)}${roll(462)}`, 'Papyrus scroll'))
}

/* ───────────────────────── 13. OBELISK ───────────────────────── */
{
  const names = ['falcon', 'ra', 'reed', 'water', 'ankh', 'loaf', 'cobra', 'eye', 'djed', 'feather', 'scarab', 'arm', 'wave3', 'house']
  const col = names.map((nm, i) => g(nm, 66, 214 + i * 37, 28, C.mahogany, 0.8)).join('')
  write('egyptian_obelisk.svg', svg(160, 820, '', `
<path fill="url(#stoneShade)" stroke="${C.mahogany}" stroke-width="2.4" d="M18 770H142V812H18Z"/>
<path fill="url(#stone)" d="M50 96L80 96L80 772L36 772Z"/>
<path fill="url(#stoneShade)" d="M80 96L110 96L124 772L80 772Z"/>
<path d="M50 96L110 96L124 772L36 772Z" fill="none" stroke="${C.mahogany}" stroke-width="2.4"/>
<path fill="url(#gold)" stroke="${C.mahogany}" stroke-width="2.4" d="M50 96L80 18L110 96Z"/>
<path fill="${C.gold}" d="M80 18L110 96L80 96Z"/>
<rect x="56" y="112" width="48" height="84" rx="22" fill="none" stroke="${C.mahogany}" stroke-width="2.4" opacity=".8"/>
${g('ra', 68, 118, 24, C.mahogany, 0.8)}${g('scarab', 68, 144, 24, C.mahogany, 0.8)}${g('wave3', 68, 168, 24, C.mahogany, 0.8)}
${col}
<path d="M52 104L40 764" stroke="${C.chiffon}" stroke-width="2" opacity=".55"/>`, 'Egyptian obelisk'))
}

/* ───────────────────────── 14. TEMPLE COLUMNS ───────────────────────── */
{
  const column = (cx: number) => {
    const names = ['ankh', 'falcon', 'ra', 'reed', 'eye', 'djed']
    const glyphs = names.map((nm, i) => g(nm, cx - 14, 330 + i * 46, 28, C.mahogany, 0.55)).join('')
    return `
  <g>
    <path fill="url(#stone)" stroke="${C.mahogany}" stroke-width="2.4" d="M${cx - 92} 170C${cx - 70} 200 ${cx - 52} 240 ${cx - 50} 280H${cx + 50}C${cx + 52} 240 ${cx + 70} 200 ${cx + 92} 170Z"/>
    <path fill="url(#goldH)" stroke="${C.mahogany}" stroke-width="2" d="M${cx - 96} 160H${cx + 96}V172H${cx - 96}Z"/>
    <path d="M${cx - 60} 190C${cx - 48} 214 ${cx - 38} 244 ${cx - 36} 276M${cx} 182V276M${cx + 60} 190C${cx + 48} 214 ${cx + 38} 244 ${cx + 36} 276M${cx - 30} 184C${cx - 24} 214 ${cx - 18} 246 ${cx - 18} 276M${cx + 30} 184C${cx + 24} 214 ${cx + 18} 246 ${cx + 18} 276" fill="none" stroke="${C.mahogany}" stroke-width="1.4" opacity=".5"/>
    <path fill="url(#goldH)" stroke="${C.mahogany}" stroke-width="2" d="M${cx - 52} 280H${cx + 52}V312H${cx - 52}Z"/>
    <path d="M${cx - 52} 290H${cx + 52}M${cx - 52} 300H${cx + 52}" stroke="${C.mahogany}" stroke-width="1.4" opacity=".6"/>
    <path fill="url(#stone)" d="M${cx - 50} 312H${cx}V640H${cx - 46}Z"/>
    <path fill="url(#stoneShade)" d="M${cx} 312H${cx + 50}L${cx + 46} 640H${cx}Z"/>
    <path d="M${cx - 50} 312L${cx - 46} 640H${cx + 46}L${cx + 50} 312" fill="none" stroke="${C.mahogany}" stroke-width="2.4"/>
    ${glyphs}
    <path d="M${cx - 44} 316L${cx - 40} 636" stroke="${C.chiffon}" stroke-width="2" opacity=".5"/>
    <path fill="url(#stoneShade)" stroke="${C.mahogany}" stroke-width="2.4" d="M${cx - 66} 640H${cx + 66}V666H${cx - 66}Z"/>
  </g>`
  }
  const cornice: string[] = []
  for (let x = 30; x < 980; x += 20) cornice.push(`<path d="M${x} 62V100"/>`)
  write('temple_columns.svg', svg(1000, 700, '', `
<path fill="url(#stoneShade)" stroke="${C.mahogany}" stroke-width="2.4" d="M10 666H990V700H10Z"/>
${[140, 380, 620, 860].map(column).join('')}
<path fill="url(#stone)" stroke="${C.mahogany}" stroke-width="2.6" d="M20 104H980V160H20Z"/>
<path fill="url(#gold)" stroke="${C.mahogany}" stroke-width="2.6" d="M0 54C20 70 30 92 30 104H970C970 92 980 70 1000 54Z"/>
<g stroke="${C.mahogany}" stroke-width="1.6" opacity=".45">${cornice.join('')}</g>
<path fill="url(#goldH)" stroke="${C.mahogany}" stroke-width="2" d="M0 40H1000V56H0Z"/>
<g opacity=".85">
  <circle cx="500" cy="132" r="18" fill="url(#sunDisk)" stroke="${C.mahogany}" stroke-width="2"/>
  <path d="M478 128C420 112 360 112 300 122L320 140C380 132 430 136 478 142ZM522 128C580 112 640 112 700 122L680 140C620 132 570 136 522 142Z" fill="url(#goldDeep)" stroke="${C.mahogany}" stroke-width="1.8"/>
</g>
${['ankh', 'eye', 'scarab', 'feather', 'ra', 'djed'].map((nm, i) => g(nm, 70 + i * 36, 120, 26, C.mahogany, 0.6)).join('')}
${['djed', 'ra', 'feather', 'scarab', 'eye', 'ankh'].map((nm, i) => g(nm, 726 + i * 36, 120, 26, C.mahogany, 0.6)).join('')}`, 'Temple columns'))
}

/* ───────────────────────── EXTRAS ───────────────────────── */

// Hieroglyph frieze strip (tileable horizontally)
{
  const order = ['ankh', 'falcon', 'water', 'ra', 'reed', 'eye', 'djed', 'cobra', 'loaf', 'scarab', 'feather', 'lotus', 'arm', 'shen', 'house', 'wave3']
  const cells = order.map((nm, i) => g(nm, 12 + i * 48, 14, 28, C.gold)).join('')
  write('hieroglyph_border.svg', svg(768, 56, '', `
<path d="M0 3H768M0 53H768" stroke="${C.gold}" stroke-width="2"/>
<path d="M0 8H768M0 48H768" stroke="${C.gold}" stroke-width="1" opacity=".5"/>
${order.map((_, i) => `<path d="M${i * 48} 10V46" stroke="${C.gold}" stroke-width="1" opacity=".35"/>`).join('')}
${cells}`, 'Hieroglyph border'))
}

// Sun disk
write('sun.svg', svg(400, 400, `
<radialGradient id="halo" cx=".5" cy=".5" r=".5">
  <stop offset=".45" stop-color="${C.goldenrod}" stop-opacity=".55"/>
  <stop offset="1" stop-color="${C.goldenrod}" stop-opacity="0"/>
</radialGradient>`, `
<circle cx="200" cy="200" r="200" fill="url(#halo)"/>
<circle cx="200" cy="200" r="110" fill="url(#sunDisk)"/>
<circle cx="200" cy="200" r="96" fill="none" stroke="${C.chiffon}" stroke-width="2" opacity=".5"/>`, 'Sun'))

// Bird (ibis-style silhouette in flight)
write('bird.svg', svg(120, 60, '', `
<path fill="${C.burgundy}" d="M6 30C24 18 42 16 56 26C62 22 70 22 76 26C90 14 108 12 116 18C104 22 92 30 80 34C74 40 66 40 60 36L36 52L40 38C28 36 16 34 6 30Z"/>`, 'Bird'))

// Favicon — pyramid "A"
write('favicon.svg', svg(64, 64, '', `
<rect width="64" height="64" rx="12" fill="${C.burgundy}"/>
<path d="M32 10L56 54H8Z" fill="url(#gold)"/>
<path d="M32 10L56 54H38Z" fill="${C.gold}"/>
<path d="M19 40H45" stroke="${C.burgundy}" stroke-width="4"/>`, 'LEAD CS 13.0'))

console.log(`\nDone — assets written to ${OUT}`)
