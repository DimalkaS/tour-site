/**
 * Renders video/loader-scene.html to a seamless 8 s, 24 fps, 1920×1080 loop.
 *   node video/render.cjs                → full render + encode
 *   node video/render.cjs --frames 0,48  → just those frames as PNGs (preview)
 */
const { chromium } = require('playwright')
const { execFileSync } = require('child_process')
const fs = require('fs')
const path = require('path')

const FPS = 24, SECONDS = 8, W = 1920, H = 1080
const root = __dirname
const framesDir = path.join(root, '.frames')
const outDir = path.join(root, '..', 'public', 'video')

;(async () => {
  const only = process.argv.includes('--frames') ? process.argv[process.argv.indexOf('--frames') + 1].split(',').map(Number) : null
  fs.mkdirSync(framesDir, { recursive: true })
  const browser = await chromium.launch()
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  await page.addInitScript(() => { window.__RENDERING__ = true })
  await page.goto('file://' + path.join(root, 'loader-scene.html'))
  const total = FPS * SECONDS
  const list = only ?? Array.from({ length: total }, (_, i) => i)
  for (const f of list) {
    await page.evaluate((t) => window.renderFrame(t), f / FPS)
    await page.screenshot({ path: path.join(framesDir, `f${String(f).padStart(3, '0')}.png`) })
  }
  await browser.close()
  if (errors.length) { console.error('Page errors:', errors); process.exit(1) }
  if (only) return console.log('preview frames written to', framesDir)

  fs.mkdirSync(outDir, { recursive: true })
  const input = ['-y', '-framerate', String(FPS), '-i', path.join(framesDir, 'f%03d.png')]
  execFileSync('ffmpeg', [...input, '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', path.join(outDir, 'lead-cs-loader.mp4')], { stdio: 'inherit' })
  execFileSync('ffmpeg', [...input, '-c:v', 'libvpx-vp9', '-crf', '30', '-b:v', '0', '-row-mt', '1', '-pix_fmt', 'yuv420p', '-an', path.join(outDir, 'lead-cs-loader.webm')], { stdio: 'inherit' })
  execFileSync('ffmpeg', ['-y', '-i', path.join(framesDir, 'f150.png'), '-q:v', '3', path.join(outDir, 'lead-cs-loader-poster.jpg')], { stdio: 'inherit' })
  console.log('done →', outDir)
})()
