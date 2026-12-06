// Renders src/index.html frame-by-frame to H.264 segments, then concatenates them.
// usage: node tools/render.js <out.mp4> [--fps 30] [--workers 3] [--from 0] [--to 90] [--query ?clean]
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const path = require('path'), fs = require('fs');
const args = process.argv.slice(2), opt = k => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : null; };
const OUT = path.resolve(args[0] || 'out/video.mp4');
const FPS = +(opt('fps') || 30), WORKERS = +(opt('workers') || 3), FROM = +(opt('from') || 0), TO = +(opt('to') || 90), Q = opt('query') || '';
const SRC = 'file://' + path.resolve(__dirname, '../src/index.html') + Q;
const TMP = OUT + '.parts'; fs.mkdirSync(TMP, { recursive: true });
const f0 = Math.round(FROM * FPS), f1 = Math.round(TO * FPS), N = f1 - f0;

async function worker(w, a, b) {
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('pageerror', e => console.error('[page]', e.message));
  await page.goto(SRC); await page.waitForFunction(() => window.READY, null, { timeout: 180000 });
  const part = path.join(TMP, `part${String(w).padStart(2, '0')}.mp4`);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', '-tune', 'film', part], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = a; f < b; f++) {
    const d = await page.evaluate(t => { renderFrame(t); return document.getElementById('c').toDataURL('image/jpeg', 0.95); }, f / FPS);
    const buf = Buffer.from(d.slice(d.indexOf(',') + 1), 'base64');
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if ((f - a) % 150 === 0) console.log(`w${w} frame ${f}/${b} (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await browser.close();
  return part;
}
(async () => {
  const per = Math.ceil(N / WORKERS), jobs = [];
  for (let w = 0; w < WORKERS; w++) { const a = f0 + w * per, b = Math.min(f1, a + per); if (a < b) jobs.push(worker(w, a, b)); }
  const parts = await Promise.all(jobs);
  fs.writeFileSync(path.join(TMP, 'list.txt'), parts.map(p => `file '${p}'`).join('\n'));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(TMP, 'list.txt'), '-c', 'copy', OUT]);
  console.log('wrote', OUT);
})();
