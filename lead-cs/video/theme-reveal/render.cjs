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
const NOTEXT = process.argv.includes('--notext')
const SCENE4 = process.argv.includes('--scene4') ? process.argv[process.argv.indexOf('--scene4') + 1] : 'trials'
const root = __dirname, frames = path.join(root, NOTEXT ? '.frames-notext' : '.frames'), out = path.join(root, 'out')
;(async () => {
  const only = process.argv.includes('--frames') ? process.argv[process.argv.indexOf('--frames') + 1].split(',').map(Number) : null
  fs.mkdirSync(frames, { recursive: true }); fs.mkdirSync(out, { recursive: true })
  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  await page.addInitScript(([nt, s4]) => { window.__RENDERING__ = true; window.__NO_TEXT__ = nt; window.__SCENE4__ = s4 }, [NOTEXT, SCENE4])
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
  args.push('-movflags', '+faststart', path.join(out, NOTEXT ? 'LEAD_CS_13_0_THEME_REVEAL_NO_TEXT.mp4' : 'LEAD_CS_13_0_THEME_REVEAL.mp4'))
  execFileSync('ffmpeg', args, { stdio: 'inherit' })
  if (NOTEXT) {
    // scene-by-scene clips, cut on the transitions so each starts and ends cleanly
    const SCENES = [['01_VISION', 0, 240], ['02_COURAGE', 240, 480], ['03_UNITY', 480, 720], ['04_LEADERS', 720, 998], ['05_NEW_ERA', 998, 1200], ['06_LOGO_REVEAL', 1200, 1500]]
    const clipDir = path.join(out, 'scenes')
    fs.mkdirSync(clipDir, { recursive: true })
    for (const [name, a, b] of SCENES) {
      const n = b - a, dur = n / FPS
      const cargs = ['-y', '-v', 'error', '-framerate', String(FPS), '-start_number', String(a), '-i', path.join(frames, 'f%04d.jpg')]
      if (fs.existsSync(audio)) cargs.push('-ss', (a / FPS).toFixed(3), '-t', dur.toFixed(3), '-i', audio)
      cargs.push('-frames:v', String(n), '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p')
      if (fs.existsSync(audio)) cargs.push('-af', `afade=t=in:d=0.04,afade=t=out:st=${(dur - 0.08).toFixed(3)}:d=0.08`, '-c:a', 'aac', '-b:a', '256k')
      cargs.push('-movflags', '+faststart', path.join(clipDir, `LEAD_CS_13_0_SCENE_${name}.mp4`))
      execFileSync('ffmpeg', cargs, { stdio: 'inherit' })
      console.log('clip', name, dur.toFixed(2) + 's')
    }
  }
  console.log('done')
})()
