'use strict';
/* LEAD CS 13.0 — shared drawing library: palette, maths, textures, glyphs, mural figures. */
const W = 1920, H = 1080;
const PAL = { obs: '#171512', gold: '#C99B42', pap: '#D8BC87', terra: '#A94F32', turq: '#176D69', ivory: '#E7D9B9' };

// Role palettes for painted figures (P0) and carved sandstone statues (PSTONE)
const P0 = { ink: '#1b130d', skin: '#9c4b2c', skin2: '#7f3b20', linen: '#f1e7cf', linen2: '#d8c7a0', hair: '#16110d',
  gold: '#C99B42', gold2: '#ecc871', turq: '#176D69', turq2: '#2b9c92', terra: '#A94F32', ivory: '#E7D9B9', wood: '#6b4423', eye: '#f4ecd8', pap: '#D8BC87' };
const PSTONE = { ink: '#4a321c', skin: '#b98c52', skin2: '#a17644', linen: '#cfae74', linen2: '#bb975e', hair: '#94703f',
  gold: '#d0aa66', gold2: '#e0c080', turq: '#bf9b62', turq2: '#c9a76e', terra: '#ba955d', ivory: '#e2cb98', wood: '#a07c4a', eye: '#e2cb98', pap: '#d9be89' };

// ---------- maths ----------
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const E = {
  inOut: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  out: t => 1 - Math.pow(1 - t, 3),
  in: t => t * t * t,
  outQuint: t => 1 - Math.pow(1 - t, 5),
  inQuad: t => t * t,
  outExpo: t => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  inExpo: t => (t <= 0 ? 0 : Math.pow(2, 10 * t - 10)),
  sine: t => -(Math.cos(Math.PI * t) - 1) / 2,
};
function mulberry32(a) { return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
function noise1(x) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u); }

const _rgbCache = {};
function rgb(hex) { if (_rgbCache[hex]) return _rgbCache[hex]; const n = parseInt(hex.slice(1), 16); return (_rgbCache[hex] = [(n >> 16) & 255, (n >> 8) & 255, n & 255]); }
function mix(a, b, t) { const A = rgb(a), B = rgb(b); return `rgb(${(A[0] + (B[0] - A[0]) * t) | 0},${(A[1] + (B[1] - A[1]) * t) | 0},${(A[2] + (B[2] - A[2]) * t) | 0})`; }
function mixHex(a, b, t) { const A = rgb(a), B = rgb(b); const c = i => Math.round(A[i] + (B[i] - A[i]) * t).toString(16).padStart(2, '0'); return '#' + c(0) + c(1) + c(2); }
function rgba(hex, a) { const A = rgb(hex); return `rgba(${A[0]},${A[1]},${A[2]},${a})`; }
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

// ---------- textures ----------
const TEX = {};
function buildTextures() {
  // papyrus / plaster fibre texture (used with multiply)
  {
    const S = 1024, c = mkCanvas(S, S), g = c.getContext('2d'), r = mulberry32(11);
    const wrap = (fn) => { for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) fn(dx, dy); };
    for (let i = 0; i < 260; i++) {
      const x = r() * S, y = r() * S, rad = 20 + r() * 170, a = 0.015 + r() * 0.06;
      wrap((dx, dy) => { const rg = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, rad); rg.addColorStop(0, `rgba(105,65,28,${a})`); rg.addColorStop(1, 'rgba(105,65,28,0)'); g.fillStyle = rg; g.fillRect(x + dx - rad, y + dy - rad, rad * 2, rad * 2); });
    }
    for (let i = 0; i < 520; i++) { // horizontal fibres
      const y = r() * S, a = 0.02 + r() * 0.07, amp = r() * 3;
      g.strokeStyle = `rgba(90,58,26,${a})`; g.lineWidth = 0.5 + r() * 2.2; g.beginPath();
      for (let x = 0; x <= S; x += 32) g.lineTo(x, y + Math.sin(x * 0.012 + i) * amp);
      g.stroke();
    }
    for (let i = 0; i < 180; i++) { const x = r() * S, a = 0.015 + r() * 0.05; g.strokeStyle = `rgba(90,58,26,${a})`; g.lineWidth = 0.5 + r() * 2; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (r() - 0.5) * 6, S); g.stroke(); }
    for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(60,38,18,${r() * 0.22})`; g.fillRect(r() * S, r() * S, 1 + r() * 1.6, 1 + r() * 1.6); }
    TEX.papyrus = c;
  }
  // stone speckle texture
  {
    const S = 512, c = mkCanvas(S, S), g = c.getContext('2d'), r = mulberry32(23);
    for (let i = 0; i < 140; i++) { const x = r() * S, y = r() * S, rad = 10 + r() * 80, a = 0.03 + r() * 0.08; for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { const rg = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, rad); rg.addColorStop(0, `rgba(70,45,20,${a})`); rg.addColorStop(1, 'rgba(70,45,20,0)'); g.fillStyle = rg; g.fillRect(x + dx - rad, y + dy - rad, rad * 2, rad * 2); } }
    for (let i = 0; i < 9000; i++) { const d = r() < 0.5; g.fillStyle = d ? `rgba(50,30,12,${r() * 0.35})` : `rgba(255,240,200,${r() * 0.25})`; const s = r() < 0.9 ? 1 : 2.5; g.fillRect(r() * S, r() * S, s, s); }
    for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(50,30,12,${0.05 + r() * 0.1})`; g.lineWidth = 0.6; g.beginPath(); let x = r() * S, y = r() * S; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 30; y += (r() - 0.5) * 30; g.lineTo(x, y); } g.stroke(); }
    TEX.stone = c;
  }
  // film grain frames
  TEX.grain = [];
  for (let k = 0; k < 6; k++) {
    const S = 480, c = mkCanvas(S, 270), g = c.getContext('2d'), id = g.createImageData(S, 270), r = mulberry32(100 + k);
    for (let i = 0; i < id.data.length; i += 4) { const v = (r() * 255) | 0; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
    g.putImageData(id, 0, 0); TEX.grain.push(c);
  }
}
function texOverlay(g, tex, alpha, ox, oy, sc = 1, op = 'multiply', rect = [0, 0, W, H]) {
  const p = g.createPattern(tex, 'repeat');
  p.setTransform(new DOMMatrix([sc, 0, 0, sc, ox, oy]));
  g.save(); g.globalCompositeOperation = op; g.globalAlpha = alpha; g.fillStyle = p; g.fillRect(...rect); g.restore();
}

// ---------- hieroglyphic signs (pictorial, unit box 100) ----------
const GLYPH = {};
function buildGlyphs() {
  const P = () => new Path2D();
  let f, s;
  // ankh
  f = P(); f.ellipse(0, -27, 15, 20, 0, 0, Math.PI * 2); f.ellipse(0, -27, 7, 12, 0, 0, Math.PI * 2); f.rect(-30, -6, 60, 12); f.moveTo(-7, 6); f.lineTo(7, 6); f.lineTo(11, 48); f.lineTo(-11, 48); f.closePath();
  GLYPH.ankh = { fill: f, eo: true };
  // djed pillar
  f = P(); f.moveTo(-12, 48); f.lineTo(12, 48); f.lineTo(10, -20); f.lineTo(-10, -20); f.closePath();
  for (let i = 0; i < 4; i++) f.rect(-22, -46 + i * 7, 44, 4.5);
  f.rect(-14, -50, 28, 4);
  GLYPH.djed = { fill: f };
  // was sceptre
  s = P(); s.moveTo(-6, 48); s.lineTo(-2, 38); s.lineTo(2, 48); s.moveTo(-2, 38); s.lineTo(-2, -36); s.quadraticCurveTo(-2, -46, 8, -46); s.lineTo(18, -40); s.moveTo(-2, -36); s.lineTo(-10, -44);
  GLYPH.was = { stroke: s, w: 7 };
  // scarab with sun disk
  f = P(); f.ellipse(0, 12, 20, 26, 0, 0, Math.PI * 2); f.moveTo(16, -12); f.arc(0, -12, 16, 0, Math.PI, true); f.closePath(); f.moveTo(14, -36); f.arc(0, -36, 14, 0, Math.PI * 2);
  s = P(); s.moveTo(0, -10); s.lineTo(0, 38); for (const sy of [-1, 1]) { s.moveTo(sy * 18, 0); s.lineTo(sy * 34, -12); s.moveTo(sy * 19, 14); s.lineTo(sy * 36, 16); s.moveTo(sy * 16, 28); s.lineTo(sy * 30, 44); }
  GLYPH.scarab = { fill: f, stroke: s, w: 4 };
  // maat feather
  f = P(); f.moveTo(-4, 48); f.quadraticCurveTo(-10, 0, -6, -36); f.quadraticCurveTo(4, -52, 16, -40); f.quadraticCurveTo(8, -36, 10, -20); f.quadraticCurveTo(10, 10, 4, 48); f.closePath();
  s = P(); s.moveTo(0, 48); s.quadraticCurveTo(-2, 0, 4, -38);
  GLYPH.feather = { fill: f, stroke: s, w: 2.5 };
  // sun disk
  f = P(); f.arc(0, 0, 30, 0, Math.PI * 2);
  GLYPH.sun = { fill: f, color: 'terra' };
  // water (n)
  s = P(); for (let r = 0; r < 3; r++) { const y = -18 + r * 18; s.moveTo(-40, y); for (let i = 0; i < 8; i++) s.lineTo(-40 + (i + 1) * 10, y + (i % 2 ? 0 : -7)); }
  GLYPH.water = { stroke: s, w: 5, color: 'turq' };
  // reed leaf
  f = P(); f.moveTo(-2, 48); f.quadraticCurveTo(-14, 0, 2, -48); f.quadraticCurveTo(16, -10, 6, 20); f.lineTo(4, 48); f.closePath();
  GLYPH.reed = { fill: f, color: 'turq' };
  // lotus
  f = P(); f.moveTo(0, -6); f.quadraticCurveTo(-30, -20, -26, -48); f.quadraticCurveTo(-10, -30, 0, -46); f.quadraticCurveTo(10, -30, 26, -48); f.quadraticCurveTo(30, -20, 0, -6); f.closePath(); f.moveTo(-3, -6); f.lineTo(3, -6); f.lineTo(3, 48); f.lineTo(-3, 48); f.closePath();
  GLYPH.lotus = { fill: f, color: 'turq' };
  // loaf (t)
  f = P(); f.moveTo(-28, 10); f.quadraticCurveTo(0, -28, 28, 10); f.closePath();
  GLYPH.loaf = { fill: f, color: 'terra' };
  // basket
  f = P(); f.moveTo(-34, -10); f.lineTo(34, -10); f.quadraticCurveTo(30, 22, 0, 22); f.quadraticCurveTo(-30, 22, -34, -10); f.closePath();
  GLYPH.basket = { fill: f, color: 'gold' };
  // falcon (standing, profile right)
  f = P(); f.moveTo(14, -40); f.quadraticCurveTo(26, -40, 26, -30); f.lineTo(20, -28); f.quadraticCurveTo(16, -20, 18, -6); f.quadraticCurveTo(16, 18, -6, 30); f.lineTo(-28, 44); f.lineTo(-22, 30); f.quadraticCurveTo(-20, 0, -4, -16); f.quadraticCurveTo(0, -38, 14, -40); f.closePath(); f.rect(0, 30, 3, 16); f.rect(8, 26, 3, 20);
  s = P(); s.moveTo(14, -34); s.lineTo(17, -24); s.moveTo(-8, -6); s.quadraticCurveTo(0, 10, -18, 30);
  GLYPH.falcon = { fill: f, stroke: s, w: 2.5, color: 'gold' };
  // wedjat eye (small sign)
  s = P(); s.moveTo(-30, -2); s.quadraticCurveTo(-4, -26, 26, -2); s.quadraticCurveTo(-4, 14, -30, -2); s.moveTo(26, -2); s.lineTo(44, -2); s.moveTo(-34, -22); s.quadraticCurveTo(0, -40, 42, -24); s.moveTo(-8, 8); s.lineTo(-12, 40); s.moveTo(8, 8); s.quadraticCurveTo(12, 30, 22, 36); s.quadraticCurveTo(30, 30, 22, 26);
  f = P(); f.arc(-2, -4, 8, 0, Math.PI * 2);
  GLYPH.eye = { fill: f, stroke: s, w: 5, color: 'ink' };
  // cartouche ring
  s = P(); s.roundRect(-22, -48, 44, 92, 22); s.moveTo(-26, 48); s.lineTo(26, 48);
  GLYPH.cartouche = { stroke: s, w: 4 };
}
const GLYPH_SET = ['ankh', 'djed', 'was', 'scarab', 'feather', 'sun', 'water', 'reed', 'lotus', 'loaf', 'basket', 'falcon', 'eye'];

// mode: paint | carve | glow | sil
function drawGlyph(g, name, x, y, size, mode = 'paint', opt = {}) {
  const G = GLYPH[name]; if (!G) return;
  const P = opt.P || P0;
  g.save(); g.translate(x, y); if (opt.rot) g.rotate(opt.rot); g.scale(size / 100, size / 100);
  g.lineJoin = 'round'; g.lineCap = 'round';
  if (mode === 'paint') {
    const col = opt.color || P[G.color || 'gold'];
    if (G.fill) { g.fillStyle = col; g.fill(G.fill, G.eo ? 'evenodd' : 'nonzero'); g.strokeStyle = P.ink; g.lineWidth = 3.2; g.stroke(G.fill); }
    if (G.stroke) { g.strokeStyle = G.fill ? P.ink : col === P.gold ? P.ink : col; g.lineWidth = G.w; g.stroke(G.stroke); }
  } else if (mode === 'carve') {
    const d = opt.depth || 3;
    for (const [dx, col] of [[d, opt.shadow || 'rgba(40,24,10,0.55)'], [-d * 0.6, opt.light || 'rgba(255,236,190,0.35)']]) {
      g.save(); g.translate(dx, dx); g.strokeStyle = col; g.fillStyle = 'rgba(0,0,0,0)'; g.lineWidth = (G.w || 4) + 2;
      if (G.fill) g.stroke(G.fill); if (G.stroke) g.stroke(G.stroke); g.restore();
    }
    if (opt.pigment) { g.globalAlpha = opt.pigment; g.fillStyle = P0.gold; if (G.fill) g.fill(G.fill, G.eo ? 'evenodd' : 'nonzero'); g.strokeStyle = P0.gold; g.lineWidth = G.w || 4; if (G.stroke) g.stroke(G.stroke); }
  } else if (mode === 'glow' || mode === 'sil') {
    const col = opt.color || '#ffd27a';
    g.fillStyle = col; g.strokeStyle = col; g.lineWidth = (G.w || 3) + (opt.extra || 0);
    if (G.fill) { g.fill(G.fill, G.eo ? 'evenodd' : 'nonzero'); if (opt.extra) g.stroke(G.fill); }
    if (G.stroke) g.stroke(G.stroke);
  }
  g.restore();
}

// sample points inside a drawn shape: draws via fn on offscreen and returns pixel points
function samplePoints(w, h, fn, step = 4, thresh = 100) {
  const c = mkCanvas(w, h), g = c.getContext('2d'); fn(g);
  const d = g.getImageData(0, 0, w, h).data, pts = [];
  for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) { if (d[(y * w + x) * 4 + 3] > thresh) pts.push([x + (hash(x * 7 + y) - 0.5) * step, y + (hash(x + y * 13) - 0.5) * step]); }
  return pts;
}

// ---------- decorative borders ----------
function blockBorder(g, x, y, w, h, vertical = false, unit = 26, P = P0, alpha = 1) {
  const cols = [P.turq, P.ivory, P.terra, P.ivory, P.gold, P.ivory];
  g.save(); g.globalAlpha *= alpha;
  g.fillStyle = P.ink; g.fillRect(x, y, w, h);
  const n = Math.ceil((vertical ? h : w) / unit);
  for (let i = 0; i < n; i++) {
    g.fillStyle = cols[i % cols.length];
    if (vertical) g.fillRect(x + 3, y + i * unit + 2, w - 6, Math.min(unit - 4, h - i * unit - 4));
    else g.fillRect(x + i * unit + 2, y + 3, Math.min(unit - 4, w - i * unit - 4), h - 6);
  }
  g.restore();
}
function khekher(g, x, y, w, h, P = P0, alpha = 1) { // frieze of knotted reed bundles
  g.save(); g.globalAlpha *= alpha; const u = h * 0.42, n = Math.ceil(w / u);
  for (let i = 0; i < n; i++) {
    const cx = x + i * u + u / 2, col = [P.turq, P.terra, P.gold][i % 3];
    g.beginPath(); g.moveTo(cx - u * 0.38, y + h); g.lineTo(cx - u * 0.38, y + h * 0.45); g.quadraticCurveTo(cx - u * 0.5, y + h * 0.2, cx, y); g.quadraticCurveTo(cx + u * 0.5, y + h * 0.2, cx + u * 0.38, y + h * 0.45); g.lineTo(cx + u * 0.38, y + h); g.closePath();
    g.fillStyle = col; g.fill(); g.lineWidth = 2; g.strokeStyle = P.ink; g.stroke();
    g.fillStyle = P.ivory; g.beginPath(); g.ellipse(cx, y + h * 0.55, u * 0.2, h * 0.08, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  }
  g.restore();
}

// ---------- mural figures ----------
function limb(g, pts, ws) {
  const L = [], R = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
    L.push([pts[i].x + nx * ws[i], pts[i].y + ny * ws[i]]); R.push([pts[i].x - nx * ws[i], pts[i].y - ny * ws[i]]);
  }
  g.beginPath(); g.moveTo(L[0][0], L[0][1]);
  for (let i = 1; i < L.length; i++) g.lineTo(L[i][0], L[i][1]);
  const e = pts[pts.length - 1]; g.arc(e.x, e.y, ws[ws.length - 1], Math.atan2(L[L.length - 1][1] - e.y, L[L.length - 1][0] - e.x), Math.atan2(R[R.length - 1][1] - e.y, R[R.length - 1][0] - e.x));
  for (let i = R.length - 1; i >= 0; i--) g.lineTo(R[i][0], R[i][1]);
  g.closePath();
}
function fs(g, fill, ink, lw) { g.fillStyle = fill; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = ink; g.stroke(); } }
const armAt = (sh, u, f, L1 = 34, L2 = 31) => { const e = { x: sh.x + Math.sin(u) * L1, y: sh.y + Math.cos(u) * L1 }; return [sh, e, { x: e.x + Math.sin(f) * L2, y: e.y + Math.cos(f) * L2 }]; };

function drawFlame(g, x, y, sz, t, k = 1, seed = 0) {
  if (k <= 0.001) return;
  const fl = noise1(t * 9 + seed) * 0.6 + noise1(t * 23 + seed * 3) * 0.4, sw = (noise1(t * 5 + seed + 9) - 0.5) * sz * 0.9;
  g.save(); g.globalCompositeOperation = 'lighter';
  const R = sz * 4 * k * (0.85 + fl * 0.3);
  const rg = g.createRadialGradient(x, y - sz * 0.5, 0, x, y - sz * 0.5, R);
  rg.addColorStop(0, `rgba(255,190,90,${0.45 * k})`); rg.addColorStop(0.4, `rgba(230,130,40,${0.15 * k})`); rg.addColorStop(1, 'rgba(200,90,20,0)');
  g.fillStyle = rg; g.beginPath(); g.arc(x, y - sz * 0.5, R, 0, Math.PI * 2); g.fill();
  const layers = [['rgba(190,70,25,0.85)', 1], ['rgba(236,140,45,0.9)', 0.74], ['rgba(255,205,110,0.95)', 0.5], ['rgba(255,246,215,0.95)', 0.27]];
  for (const [c, sc] of layers) {
    const r = sz * 0.42 * sc * k, h = sz * 1.7 * sc * k * (0.8 + fl * 0.45);
    g.fillStyle = c; g.beginPath(); g.moveTo(x + sw * sc, y - h);
    g.bezierCurveTo(x + r * 1.1 + sw * 0.3, y - h * 0.45, x + r * 1.25, y - r * 0.1, x, y + r);
    g.bezierCurveTo(x - r * 1.25, y - r * 0.1, x - r * 1.1 + sw * 0.3, y - h * 0.45, x + sw * sc, y - h); g.fill();
  }
  g.restore();
}

function drawHead(g, o, C, LW) {
  const P = o.P || P0;
  // face
  g.beginPath(); g.moveTo(-6, 4); g.lineTo(7, 6); g.quadraticCurveTo(13, 6.5, 13, 1); g.lineTo(12, -2); g.quadraticCurveTo(15, -3, 14.2, -5); g.lineTo(13, -6); g.quadraticCurveTo(15.2, -7, 14.6, -9.5);
  g.lineTo(14.3, -11); g.quadraticCurveTo(19.5, -11.5, 19, -14.5); g.lineTo(14.8, -22); g.lineTo(14.8, -25); g.quadraticCurveTo(15.5, -31, 12, -35); g.lineTo(0, -38); g.lineTo(-14, -28); g.lineTo(-14, -4); g.closePath();
  fs(g, C('skin'), C('ink'), LW);
  const hd = o.head || 'wig';
  if (hd === 'nemes') {
    const np = new Path2D(); np.moveTo(15.5, -24.5); np.quadraticCurveTo(14.5, -44, -1, -44); np.quadraticCurveTo(-17, -43, -19.5, -26); np.lineTo(-28, 15); np.lineTo(-9, 17); np.lineTo(-5, -6); np.quadraticCurveTo(0, -12, 4, -15); np.lineTo(5, -24); np.closePath();
    const lp = new Path2D(); lp.moveTo(-2, -15); lp.lineTo(5, -15); lp.lineTo(10, 24); lp.lineTo(-1, 26); lp.closePath();
    for (const p of [np, lp]) {
      g.save(); g.clip(p); g.fillStyle = C('gold'); g.fill(p);
      if (!o.sil) { g.fillStyle = C('turq'); for (let y = -46; y < 30; y += 6) g.fillRect(-30, y, 50, 3); }
      g.restore(); g.lineWidth = LW; g.strokeStyle = C('ink'); g.stroke(p);
    }
    g.beginPath(); g.moveTo(15.5, -24.5); g.quadraticCurveTo(9, -27.5, 4.5, -24); g.lineWidth = 3.4; g.strokeStyle = C('gold2'); g.stroke();
    // uraeus
    g.beginPath(); g.moveTo(14.5, -27); g.quadraticCurveTo(19, -33, 16.5, -38); g.quadraticCurveTo(14, -40, 13, -36); g.quadraticCurveTo(15.5, -33, 13, -28); g.closePath(); fs(g, C('gold2'), C('ink'), LW * 0.6);
    if (o.beard !== false) { g.beginPath(); g.moveTo(8.5, 5); g.lineTo(13.5, 5); g.lineTo(15.5, 19); g.lineTo(10.5, 19.5); g.closePath(); fs(g, C('hair'), C('ink'), LW * 0.6); }
  } else {
    const wp = new Path2D(); wp.moveTo(13.8, -26); wp.quadraticCurveTo(15.5, -41, 0, -42); wp.quadraticCurveTo(-20, -41, -20.5, -20); wp.lineTo(-19.5, 3); wp.quadraticCurveTo(-12, 8, -5, 3); wp.lineTo(-3, -9); wp.quadraticCurveTo(3, -12, 5, -20); wp.quadraticCurveTo(8, -25, 13.8, -26); wp.closePath();
    g.fillStyle = C('hair'); g.fill(wp); g.lineWidth = LW; g.strokeStyle = C('ink'); g.stroke(wp);
    if (!o.sil) { g.save(); g.clip(wp); g.strokeStyle = 'rgba(255,255,255,0.07)'; g.lineWidth = 1.2; for (let x = -20; x < 14; x += 3.2) { g.beginPath(); g.moveTo(x, -42); g.lineTo(x - 1, 6); g.stroke(); } g.restore(); }
    if (hd === 'band') { g.beginPath(); g.moveTo(14, -27); g.quadraticCurveTo(0, -31, -20, -24); g.lineWidth = 3.2; g.strokeStyle = C(o.bandCol || 'terra'); g.stroke(); }
    if (hd === 'priest') { /* shaven priest: cover wig with skin cap */ g.fillStyle = C('skin'); g.fill(wp); g.strokeStyle = C('ink'); g.lineWidth = LW; g.stroke(wp); }
  }
  if (!o.sil) {
    // eye + kohl + brow
    g.beginPath(); g.moveTo(4.5, -19); g.quadraticCurveTo(8.5, -22.3, 12.6, -19.4); g.quadraticCurveTo(8.5, -16.8, 4.5, -19); g.fillStyle = P.eye; g.fill();
    g.fillStyle = C('ink'); g.beginPath(); g.arc(9.4, -19.4, 1.75, 0, Math.PI * 2); g.fill();
    g.lineWidth = 1.3; g.strokeStyle = C('ink'); g.beginPath(); g.moveTo(12.6, -19.4); g.quadraticCurveTo(8.5, -22.3, 4.5, -19); g.lineTo(0, -18); g.stroke();
    g.beginPath(); g.moveTo(3.8, -23.2); g.quadraticCurveTo(9, -26, 13.6, -23.8); g.lineWidth = 1.5; g.stroke();
  }
}

// draws the upper body (waist at y=-112). Returns hand positions in canvas space via o.out
function drawUpper(g, o, C, LW, legsFn) {
  const P = o.P || P0, t = o.t || 0;
  const shF = { x: 26, y: -146 }, shB = { x: -24, y: -146 };
  const aB = o.armB || { u: -0.05, f: -0.02 }, aF = o.armF || { u: 0.08, f: 0.12 };
  const AB = armAt(shB, aB.u, aB.f), AF = armAt(shF, aF.u, aF.f);
  // back arm + held item
  limb(g, AB, [5.4, 4.4, 3.7]); fs(g, C('skin2'), C('ink'), LW);
  if (o.itemB) drawItem(g, o, o.itemB, AB, C, LW, 'B');
  g.beginPath(); g.ellipse(AB[2].x, AB[2].y, 5, 4.6, aB.f, 0, Math.PI * 2); fs(g, C('skin2'), C('ink'), LW * 0.8);
  if (legsFn) legsFn();
  // neck
  g.beginPath(); g.moveTo(0, -150); g.lineTo(1.5, -166); g.lineTo(12.5, -166); g.lineTo(13, -150); g.closePath(); fs(g, C('skin'), C('ink'), LW);
  // torso (frontal shoulders, profile waist)
  g.beginPath(); g.moveTo(-9, -112); g.bezierCurveTo(-12, -125, -30, -132, -31, -144); g.quadraticCurveTo(-30, -152, -20, -153); g.lineTo(-3, -156); g.lineTo(12, -156); g.lineTo(24, -153);
  g.quadraticCurveTo(32, -151, 31, -143); g.bezierCurveTo(28, -136, 17, -131, 15.5, -124); g.quadraticCurveTo(13, -118, 11, -112); g.closePath();
  fs(g, C('skin'), C('ink'), LW);
  if (!o.sil) { g.save(); g.clip(); g.fillStyle = 'rgba(0,0,0,0.10)'; g.beginPath(); g.ellipse(-22, -132, 12, 26, 0.3, 0, Math.PI * 2); g.fill(); g.fillStyle = 'rgba(255,220,170,0.10)'; g.beginPath(); g.ellipse(14, -138, 9, 14, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
  if (o.itemS) drawItem(g, o, o.itemS, AB, C, LW, 'S');
  // broad collar (wesekh)
  const cx = 4, cy = -155, bands = o.sil ? [[27, 'ink']] : [[27, 'gold'], [22.5, 'turq'], [18.5, 'terra'], [14.5, 'turq2'], [11, 'gold2']];
  for (let i = 0; i < bands.length; i++) {
    const [r, k] = bands[i], r2 = 8.5; g.beginPath(); g.ellipse(cx, cy, r, r * 0.82, 0, 0, Math.PI); g.ellipse(cx, cy, r2, r2 * 0.82, 0, Math.PI, 0, true); g.closePath(); g.fillStyle = o.sil || P[k]; g.fill();
  }
  g.beginPath(); g.ellipse(cx, cy, 27, 27 * 0.82, 0, 0, Math.PI); g.lineWidth = LW * 0.8; g.strokeStyle = C('ink'); g.stroke();
  if (!o.sil) for (let a = 0.15; a < Math.PI; a += 0.26) { const px = cx + Math.cos(a) * 28.5, py = cy + Math.sin(a) * 23.5; g.beginPath(); g.ellipse(px, py, 1.6, 2.6, a - Math.PI / 2, 0, Math.PI * 2); g.fillStyle = P.gold2; g.fill(); }
  // head
  g.save(); g.translate(3, -165); g.rotate(o.headTilt || 0); g.scale(1.1, 1.1); drawHead(g, o, C, LW); g.restore();
  // front arm + item + hand
  limb(g, AF, [5.6, 4.6, 3.8]); fs(g, C('skin'), C('ink'), LW);
  if (o.armband !== false && !o.sil) { const m = { x: lerp(AF[0].x, AF[1].x, 0.55), y: lerp(AF[0].y, AF[1].y, 0.55) }; g.save(); g.translate(m.x, m.y); g.rotate(-aF.u); g.fillStyle = P.gold; g.fillRect(-5.2, -2, 10.4, 4); g.restore(); }
  if (o.itemF) drawItem(g, o, o.itemF, AF, C, LW, 'F');
  const hF = AF[2];
  g.beginPath(); g.ellipse(hF.x, hF.y, 5.2, 4.8, -aF.f, 0, Math.PI * 2); fs(g, C('skin'), C('ink'), LW * 0.8);
  if (o.point) { const dx = Math.sin(aF.f), dy = Math.cos(aF.f); g.beginPath(); g.moveTo(hF.x + dx * 3 - dy * 1.6, hF.y + dy * 3 + dx * 1.6); g.lineTo(hF.x + dx * 13, hF.y + dy * 13); g.lineTo(hF.x + dx * 3 + dy * 1.6, hF.y + dy * 3 - dx * 1.6); g.closePath(); fs(g, C('skin'), C('ink'), LW * 0.6); }
  if (o.out) { const m = g.getTransform(); o.out.handF = m.transformPoint(new DOMPoint(hF.x, hF.y)); o.out.head = m.transformPoint(new DOMPoint(10, -195)); }
}

function drawItem(g, o, item, A, C, LW, which) {
  const h = A[2], t = o.t || 0, P = o.P || P0;
  if (item === 'torch') {
    const ang = o.torchAng ?? 0.25, dx = Math.sin(ang), dy = -Math.cos(ang);
    const b = { x: h.x - dx * 16, y: h.y - dy * 16 }, top = { x: h.x + dx * 34, y: h.y + dy * 34 };
    g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(top.x, top.y); g.lineWidth = 5; g.strokeStyle = C('ink'); g.lineCap = 'round'; g.stroke(); g.lineWidth = 3; g.strokeStyle = C('wood'); g.stroke();
    g.beginPath(); g.moveTo(top.x - dx * 2 - 4.5, top.y); g.lineTo(top.x + 4.5, top.y); g.lineTo(top.x + dx * 9 + 3.5, top.y + dy * 9); g.lineTo(top.x + dx * 9 - 3.5, top.y + dy * 9); g.closePath(); fs(g, C('gold'), C('ink'), LW * 0.7);
    const fx = top.x + dx * 9, fy = top.y + dy * 9;
    if (o.out) { const m = g.getTransform(); o.out.flame = m.transformPoint(new DOMPoint(fx, fy - 8)); }
    if (!o.sil && (o.flame ?? 1) > 0) drawFlame(g, fx, fy, 11, t, o.flame ?? 1, 3);
  } else if (item === 'spear') {
    const ang = o.spearAng ?? 0.06, dx = Math.sin(ang), dy = -Math.cos(ang);
    const a = { x: h.x - dx * 70, y: h.y - dy * 70 }, b = { x: h.x + dx * 118, y: h.y + dy * 118 };
    g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.lineCap = 'round'; g.lineWidth = 4.4; g.strokeStyle = C('ink'); g.stroke(); g.lineWidth = 2.4; g.strokeStyle = C('wood'); g.stroke();
    g.save(); g.translate(b.x, b.y); g.rotate(ang); g.beginPath(); g.moveTo(0, -20); g.quadraticCurveTo(6, -8, 3, 2); g.lineTo(-3, 2); g.quadraticCurveTo(-6, -8, 0, -20); fs(g, C('gold2'), C('ink'), LW * 0.7); g.restore();
  } else if (item === 'shield') {
    g.save(); g.translate(o.shieldX ?? -2, -116); g.beginPath(); g.moveTo(-17, 30); g.lineTo(-17, -16); g.quadraticCurveTo(-17, -34, 0, -34); g.quadraticCurveTo(17, -34, 17, -16); g.lineTo(17, 30); g.closePath();
    fs(g, C(o.shieldCol || 'terra'), C('ink'), LW);
    if (!o.sil) { g.save(); g.clip(); const r = mulberry32(o.seed || 5); g.fillStyle = P.ivory; for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(-12 + r() * 24, -26 + r() * 52, 3 + r() * 3, 2 + r() * 3, r() * 3, 0, Math.PI * 2); g.fill(); } g.restore(); g.beginPath(); g.moveTo(-12, -10); g.lineTo(12, -10); g.lineWidth = 2; g.strokeStyle = C('gold'); g.stroke(); }
    g.restore();
  } else if (item === 'banner' || item === 'fan' || item === 'staff' || item === 'crook') {
    const len = item === 'banner' ? 175 : item === 'fan' ? 140 : 95;
    const ang = o.poleAng ?? 0, dx = Math.sin(ang), dy = -Math.cos(ang);
    const a = { x: h.x - dx * (item === 'crook' ? 8 : 40), y: h.y - dy * (item === 'crook' ? 8 : 40) }, b = { x: h.x + dx * len, y: h.y + dy * len };
    g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.lineCap = 'round'; g.lineWidth = 4.6; g.strokeStyle = C('ink'); g.stroke(); g.lineWidth = 2.6; g.strokeStyle = item === 'crook' ? C('gold') : C('wood'); g.stroke();
    if (item === 'crook') { g.beginPath(); g.moveTo(b.x, b.y); g.quadraticCurveTo(b.x, b.y - 12, b.x - 8, b.y - 12); g.quadraticCurveTo(b.x - 14, b.y - 12, b.x - 13, b.y - 5); g.lineWidth = 4.6; g.strokeStyle = C('ink'); g.stroke(); g.lineWidth = 2.6; g.strokeStyle = C('gold'); g.stroke(); if (!o.sil) { g.strokeStyle = C('turq'); g.lineWidth = 2.6; g.setLineDash([3, 4]); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); g.setLineDash([]); } }
    if (item === 'fan') {
      g.save(); g.translate(b.x, b.y); g.rotate(ang + Math.sin(t * 1.3 + (o.seed || 0)) * 0.05);
      for (let i = -5; i <= 5; i++) { g.save(); g.rotate(i * 0.17); g.beginPath(); g.ellipse(0, -26, 6.5, 26, 0, 0, Math.PI * 2); fs(g, i % 2 ? C('ivory') : C('linen'), C('ink'), LW * 0.6); g.restore(); }
      g.beginPath(); g.arc(0, 0, 7, Math.PI, 0); g.closePath(); fs(g, C('gold'), C('ink'), LW * 0.6); g.restore();
    }
    if (item === 'banner') {
      const wind = o.wind ?? 1, Lf = 70, Hf = 44, N = 14, pts = [];
      for (let i = 0; i <= N; i++) { const s = i / N, wv = Math.sin(s * 5.5 - t * 6 * wind + (o.seed || 0)) * 7 * s * wind; pts.push([b.x - s * Lf * (0.92 + 0.08 * Math.cos(t * 3 + s * 4)), b.y + 6 + wv]); }
      g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts) g.lineTo(p[0], p[1]); for (let i = N; i >= 0; i--) g.lineTo(pts[i][0], pts[i][1] + Hf); g.closePath();
      fs(g, C(o.bannerCol || 'terra'), C('ink'), LW * 0.8);
      if (!o.sil) { g.save(); g.clip(); g.fillStyle = C('gold'); for (let i = 0; i <= N; i++) { g.fillRect(pts[i][0] - 6, pts[i][1] + Hf - 7, 7, 4); } const mi = N >> 1; drawGlyph(g, o.bannerGlyph || 'ankh', pts[mi][0], pts[mi][1] + Hf * 0.45, 26, 'paint', { color: P.gold2 }); g.restore(); }
      g.beginPath(); g.arc(b.x, b.y, 4.5, 0, Math.PI * 2); fs(g, C('gold2'), C('ink'), LW * 0.6);
    }
  } else if (item === 'jar') {
    g.save(); g.translate(h.x - 4, h.y - 4); g.beginPath(); g.moveTo(-6, -2); g.quadraticCurveTo(-16, -14, -10, -30); g.lineTo(-6, -36); g.lineTo(6, -36); g.lineTo(10, -30); g.quadraticCurveTo(16, -14, 6, -2); g.closePath(); fs(g, C(o.jarCol || 'terra'), C('ink'), LW);
    if (!o.sil) { g.strokeStyle = C('turq'); g.lineWidth = 2; g.beginPath(); g.moveTo(-12, -20); g.lineTo(12, -20); g.stroke(); }
    g.restore();
  } else if (item === 'tray') {
    g.save(); g.translate(h.x, h.y - 6); g.beginPath(); g.ellipse(0, 0, 16, 4, 0, 0, Math.PI * 2); fs(g, C('gold'), C('ink'), LW * 0.7);
    for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(-8 + i * 8, -6 - (i % 2) * 4, 6, 7, 0, 0, Math.PI * 2); fs(g, [C('terra'), C('turq'), C('gold2')][i], C('ink'), LW * 0.6); }
    g.restore();
  }
}

function legPts(hip, a, k) { const knee = { x: hip.x + Math.sin(a) * 46, y: hip.y + Math.cos(a) * 46 }, sa = a - k; return [hip, knee, { x: knee.x + Math.sin(sa) * 42, y: knee.y + Math.cos(sa) * 42 }]; }
function drawFoot(g, ank, tilt, fill, C, LW) {
  g.save(); g.translate(ank.x, ank.y); g.rotate(tilt);
  g.beginPath(); g.moveTo(-6, -4); g.lineTo(-8, 5); g.quadraticCurveTo(-8, 7, -5, 7); g.lineTo(21, 7); g.quadraticCurveTo(25, 7, 24, 4); g.quadraticCurveTo(14, 1, 5, -3); g.closePath(); fs(g, fill, C('ink'), LW);
  g.restore();
}

/* Standing / walking mural figure. Local units: ~210 tall, feet at y=0, facing +x. */
function drawFigure(g, o) {
  const P = o.P || P0, C = k => o.sil || P[k], LW = o.lw || 2.4;
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  if (o.flip) g.scale(-1, 1);
  let aF, aB, kF = 0, kB = 0;
  if (o.walk != null) { const p = o.walk, A = o.stride ?? 0.36; aF = A * Math.sin(p); aB = -A * Math.sin(p); kF = 0.55 * Math.max(0, Math.cos(p)) * Math.abs(Math.sin(p) + 0.4) * (A / 0.36); kB = 0.55 * Math.max(0, -Math.cos(p)) * Math.abs(-Math.sin(p) + 0.4) * (A / 0.36); }
  else { aF = o.aF ?? 0.24; aB = o.aB ?? -0.17; kF = o.kF || 0; kB = o.kB || 0; }
  const LF = legPts({ x: 5, y: -98 }, aF, kF), LB = legPts({ x: -3, y: -98 }, aB, kB);
  const off = o.seated ? 0 : -(Math.max(LF[2].y, LB[2].y) + 7);
  g.translate(0, off + (o.bob || 0));
  const legs = () => {
    limb(g, LB, [7.5, 5.6, 4]); fs(g, C('skin2'), C('ink'), LW); drawFoot(g, LB[2], LB[2].y < LF[2].y - 2 ? 0.25 * kB : 0, C('skin2'), C, LW);
    limb(g, LF, [7.8, 5.8, 4.2]); fs(g, C('skin'), C('ink'), LW); drawFoot(g, LF[2], LF[2].y < LB[2].y - 2 ? -0.15 * kF : 0, C('skin'), C, LW);
    // kilt
    const hem = o.long ? -34 : -80, fl = o.long ? 34 : 26;
    g.beginPath(); g.moveTo(-12, -116); g.lineTo(12, -116); g.lineTo(14, -108); g.lineTo(fl, hem + 2); g.quadraticCurveTo(5, hem + 6, -16, hem); g.lineTo(-13, -108); g.closePath();
    fs(g, o.kiltCol ? C(o.kiltCol) : C('linen'), C('ink'), LW);
    if (!o.sil) {
      g.save(); g.clip(); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(-16, -116, 9, 90);
      g.beginPath(); g.moveTo(7, -112); g.lineTo(fl, hem + 1); g.lineTo(fl - 13, hem + 3); g.closePath(); g.fillStyle = C('linen2'); g.fill();
      g.strokeStyle = 'rgba(120,90,50,0.45)'; g.lineWidth = 1; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(8 + i * 1.2, -110); g.lineTo(fl - 12 + i * 2.5, hem + 2); g.stroke(); }
      g.restore();
    }
    g.beginPath(); g.rect(-12.5, -119, 25.5, 7); fs(g, C(o.beltCol || 'gold'), C('ink'), LW * 0.7);
    if (!o.sil) { g.fillStyle = P.turq; for (let x = -10; x < 12; x += 6) g.fillRect(x, -117.5, 3, 4); }
  };
  drawUpper(g, o, C, LW, legs);
  g.restore();
}

/* Seated king on block throne. origin = floor under throne front, units like drawFigure. */
function drawThrone(g, P = P0, LW = 2.4, sil) {
  const C = k => sil || P[k];
  g.save(); g.lineJoin = 'round';
  g.beginPath(); g.moveTo(-40, 0); g.lineTo(-40, -150); g.lineTo(-28, -150); g.lineTo(-28, -88); g.lineTo(30, -88); g.lineTo(30, 0); g.closePath(); fs(g, C('gold'), C('ink'), LW);
  if (!sil) {
    g.beginPath(); g.rect(-33, -80, 57, 72); fs(g, P.turq, P.ink, LW * 0.6);
    g.save(); g.beginPath(); g.rect(-33, -80, 57, 72); g.clip(); g.strokeStyle = P.gold2; g.lineWidth = 1.6;
    for (let y = -78; y < -6; y += 7) for (let x = -33 + ((y / 7) % 2 ? 3.5 : 0); x < 26; x += 7) { g.beginPath(); g.arc(x, y, 3.5, 0, Math.PI); g.stroke(); }
    g.restore();
    g.beginPath(); g.rect(-33, -80, 57, 72); g.lineWidth = 3; g.strokeStyle = P.terra; g.stroke();
    // lion paw legs
    for (const x of [-36, 22]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, -10); g.quadraticCurveTo(x + 6, -14, x + 12, -6); g.lineTo(x + 12, 0); g.closePath(); fs(g, P.gold2, P.ink, LW * 0.6); }
  }
  g.restore();
}
function drawSeated(g, o) {
  const P = o.P || P0, C = k => o.sil || P[k], LW = o.lw || 2.4;
  g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  if (o.flip) g.scale(-1, 1);
  if (o.throne !== false) drawThrone(g, P, LW, o.sil);
  // legs (both, back slightly offset)
  const legs = () => {
    for (const [dx, sk] of [[-5, 'skin2'], [0, 'skin']]) {
      const pts = [{ x: -10 + dx, y: -100 }, { x: 44 + dx, y: -102 }, { x: 46 + dx, y: -9 }];
      limb(g, pts, [11, 7, 4.6]); fs(g, C(sk), C('ink'), LW); drawFoot(g, pts[2], 0, C(sk), C, LW);
    }
    g.beginPath(); g.moveTo(-14, -122); g.lineTo(14, -122); g.lineTo(34, -112); g.lineTo(44, -96); g.lineTo(26, -90); g.lineTo(-18, -88); g.closePath(); fs(g, C('linen'), C('ink'), LW);
    if (!o.sil) { g.save(); g.clip(); g.strokeStyle = 'rgba(120,90,50,0.4)'; g.lineWidth = 1; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(-10 + i * 4, -120); g.lineTo(i * 7, -89); g.stroke(); } g.restore();
      g.beginPath(); g.moveTo(16, -112); g.lineTo(30, -58); g.lineTo(18, -56); g.lineTo(10, -112); g.closePath(); fs(g, P.gold, P.ink, LW * 0.6); g.fillStyle = P.turq; for (let y = -104; y < -62; y += 8) g.fillRect(14 + (y + 112) * 0.2, y, 7, 3.5); }
    g.beginPath(); g.rect(-14, -125, 29, 7); fs(g, C('gold'), C('ink'), LW * 0.7);
  };
  g.translate(-2, -10);
  drawUpper(g, Object.assign({}, o, { P }), C, LW, () => { g.save(); g.translate(2, 10); legs(); g.restore(); });
  g.restore();
}

// ---------- light helpers ----------
function darkness(g, lights, amb, col = '#0b0806') {
  // lights: [{x,y,r,k}] in canvas space. Draws a darkness layer with holes.
  const c = TEX.dark || (TEX.dark = mkCanvas(W, H)), d = c.getContext('2d');
  d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, W, H); d.fillStyle = col; d.globalAlpha = 1 - amb; d.fillRect(0, 0, W, H); d.globalAlpha = 1;
  d.globalCompositeOperation = 'destination-out';
  for (const L of lights) { if (L.k <= 0) continue; const rg = d.createRadialGradient(L.x, L.y, 0, L.x, L.y, L.r); rg.addColorStop(0, `rgba(0,0,0,${L.k})`); rg.addColorStop(0.35, `rgba(0,0,0,${L.k * 0.75})`); rg.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = rg; d.fillRect(L.x - L.r, L.y - L.r, L.r * 2, L.r * 2); }
  g.drawImage(c, 0, 0);
  g.save(); g.globalCompositeOperation = 'soft-light';
  for (const L of lights) { if (L.k <= 0) continue; const rg = g.createRadialGradient(L.x, L.y, 0, L.x, L.y, L.r * 0.8); rg.addColorStop(0, `rgba(255,170,70,${0.55 * L.k})`); rg.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = rg; g.fillRect(L.x - L.r, L.y - L.r, L.r * 2, L.r * 2); }
  g.restore();
}
function vignette(g, k = 0.6) { const rg = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 1.05); rg.addColorStop(0, 'rgba(0,0,0,0)'); rg.addColorStop(1, `rgba(0,0,0,${k})`); g.fillStyle = rg; g.fillRect(0, 0, W, H); }
function dust(g, t, n, opts = {}) {
  const { seed = 1, alpha = 0.5, color = [255, 214, 150], size = 2.2, region = [0, 0, W, H], drift = [12, -6], frozen = false } = opts;
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const hx = hash(i * 3.1 + seed), hy = hash(i * 7.7 + seed * 2), hz = hash(i * 1.3 + seed * 5);
    const sp = 0.4 + hz;
    let x = region[0] + ((hx * region[2] + t * drift[0] * sp + Math.sin(t * 0.7 + i) * 8) % region[2] + region[2]) % region[2];
    let y = region[1] + ((hy * region[3] + t * drift[1] * sp + Math.cos(t * 0.5 + i * 1.7) * 6) % region[3] + region[3]) % region[3];
    const tw = frozen ? 0.7 : 0.5 + 0.5 * Math.sin(t * (1 + hz * 2) + i);
    const a = alpha * tw * (0.3 + hz * 0.7), s = size * (0.5 + hz);
    if (opts.mask) { const m = opts.mask(x, y); if (m <= 0.01) continue; g.globalAlpha = Math.min(1, a * m); } else g.globalAlpha = a;
    g.fillStyle = `rgb(${color[0]},${color[1]},${color[2]})`; g.beginPath(); g.arc(x, y, s, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}

// draw something blurred cheaply: render at half resolution with the current transform, then blur once
function blurLayer(g, fn, px, alpha = 1, op = 'source-over') {
  const c = TEX.blurC || (TEX.blurC = mkCanvas(W / 2, H / 2)), d = c.getContext('2d');
  d.setTransform(1, 0, 0, 1, 0, 0); d.clearRect(0, 0, W / 2, H / 2);
  const m = g.getTransform(); d.setTransform(m.a / 2, m.b / 2, m.c / 2, m.d / 2, m.e / 2, m.f / 2); fn(d);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = alpha; g.globalCompositeOperation = op; g.filter = `blur(${px}px)`; g.drawImage(c, 0, 0, W, H); g.restore();
}
