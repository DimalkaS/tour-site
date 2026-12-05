/**
 * Renders comp.html (trailer edit) at 30 fps and muxes with out/trailer.wav.
 *   node comp-render.cjs --frames 120,300     → preview stills
 *   node comp-render.cjs                      → out/LEAD_CS_13_0_TRAILER_CUT.mp4
 */
const { chromium } = require('playwright')
const { execFileSync } = require('child_process')
const fs = require('fs')
const path = require('path')
const FPS = 30
const root = __dirname, frames = path.join(root, '.frames-trailer'), out = path.join(root, 'out')
;(async () => {
  const only = process.argv.includes('--frames') ? process.argv[process.argv.indexOf('--frames') + 1].split(',').map(Number) : null
  fs.mkdirSync(frames, { recursive: true })
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] })
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('file://' + path.join(root, 'comp.html'))
  await page.evaluate(() => window.__ready)
  const total = await page.evaluate(() => window.TOTAL)
  const list = only ?? Array.from({ length: Math.round(total * FPS) }, (_, i) => i)
  const t0 = Date.now()
  for (const f of list) {
    await page.evaluate((t) => window.renderFrame(t), f / FPS)
    await page.screenshot({ path: path.join(frames, `f${String(f).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 93 })
    if (!only && f % 150 === 0) console.log(`frame ${f}/${list.length} · ${((Date.now() - t0) / 1000).toFixed(0)}s`)
  }
  await browser.close()
  if (errors.length) { console.error('PAGE ERRORS', errors); process.exit(1) }
  if (only) return console.log('preview frames in', frames, 'total', total)
  const audio = path.join(out, 'trailer.wav')
  const args = ['-y', '-v', 'error', '-framerate', String(FPS), '-i', path.join(frames, 'f%04d.jpg')]
  if (fs.existsSync(audio)) args.push('-i', audio, '-c:a', 'aac', '-b:a', '256k', '-shortest')
  args.push('-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path.join(out, 'LEAD_CS_13_0_TRAILER_CUT.mp4'))
  execFileSync('ffmpeg', args, { stdio: 'inherit' })
  console.log('done', total.toFixed(2) + 's')
})()
