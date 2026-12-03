/**
 * Renders reveal.html to frames (30 fps, 1920×1080) and muxes with the soundtrack.
 *   node render.cjs --frames 0,240,480   → preview stills only
 *   node render.cjs                      → full render → out/LEAD_CS_13_0_THEME_REVEAL.mp4
 */
const { chromium } = require('playwright')
const { execFileSync } = require('child_process')
const fs = require('fs')
const path = require('path')
const FPS = 30, SECONDS = 50
const root = __dirname, frames = path.join(root, '.frames'), out = path.join(root, 'out')
;(async () => {
  const only = process.argv.includes('--frames') ? process.argv[process.argv.indexOf('--frames') + 1].split(',').map(Number) : null
  fs.mkdirSync(frames, { recursive: true }); fs.mkdirSync(out, { recursive: true })
  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  await page.addInitScript(() => { window.__RENDERING__ = true })
  await page.goto('file://' + path.join(root, 'reveal.html'))
  await page.evaluate(() => window.__ready)
  const list = only ?? Array.from({ length: FPS * SECONDS }, (_, i) => i)
  const t0 = Date.now()
  for (const f of list) {
    await page.evaluate((t) => window.renderFrame(t), f / FPS)
    await page.screenshot({ path: path.join(frames, `f${String(f).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 93 })
    if (!only && f % 150 === 0) console.log(`frame ${f}/${list.length} · ${((Date.now() - t0) / 1000).toFixed(0)}s`)
  }
  await browser.close()
  if (errors.length) { console.error('PAGE ERRORS', errors); process.exit(1) }
  if (only) return console.log('preview frames in', frames)
  const audio = path.join(out, 'soundtrack.wav')
  const args = ['-y', '-framerate', String(FPS), '-i', path.join(frames, 'f%04d.jpg')]
  if (fs.existsSync(audio)) args.push('-i', audio)
  args.push('-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', String(FPS))
  if (fs.existsSync(audio)) args.push('-c:a', 'aac', '-b:a', '256k', '-shortest')
  args.push('-movflags', '+faststart', path.join(out, 'LEAD_CS_13_0_THEME_REVEAL.mp4'))
  execFileSync('ffmpeg', args, { stdio: 'inherit' })
  console.log('done')
})()
