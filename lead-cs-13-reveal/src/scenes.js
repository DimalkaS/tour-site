'use strict';
/* LEAD CS 13.0 — "An ancient world, painted in time, comes alive."  Timeline renderer: draw(t) for t in [0, 90). */
const DURATION = 90;
const CLEAN = /clean/.test(location.search);       // clean plate: leaves the logo area empty for the official logo
const cv = document.getElementById('c'), G = cv.getContext('2d');
let BUF, BG, ASSET = {};

// ============================== shared props ==============================
function drawColumn(g, x, base, top, w, P = P0, o = {}) {
  const capH = w * 1.15, shaftTop = top + capH;
  g.save(); g.lineJoin = 'round';
  // shaft
  g.beginPath(); g.moveTo(x - w * 0.42, base); g.lineTo(x - w * 0.36, shaftTop); g.lineTo(x + w * 0.36, shaftTop); g.lineTo(x + w * 0.42, base); g.closePath();
  const lg = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); lg.addColorStop(0, mixHex(o.stone || P.ivory, '#000000', 0.25)); lg.addColorStop(0.35, o.stone || P.ivory); lg.addColorStop(1, mixHex(o.stone || P.ivory, '#000000', 0.38));
  fs(g, lg, P.ink, o.lw || 3);
  g.save(); g.clip(); g.strokeStyle = 'rgba(60,40,20,0.25)'; g.lineWidth = 2; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(x + i * w * 0.15, base); g.lineTo(x + i * w * 0.13, shaftTop); g.stroke(); }
  // painted bands near top
  const bc = [P.turq, P.gold, P.terra, P.gold, P.turq];
  for (let i = 0; i < bc.length; i++) { g.fillStyle = bc[i]; g.fillRect(x - w, shaftTop + i * w * 0.09, w * 2, w * 0.07); }
  // cartouche panel
  if (o.cartouche !== false) { const cy = lerp(shaftTop, base, 0.38), ch = w * 1.5; g.fillStyle = rgba(P.ivory, 0.85); g.beginPath(); g.roundRect(x - w * 0.22, cy, w * 0.44, ch, w * 0.2); g.fill(); g.strokeStyle = P.ink; g.lineWidth = 2; g.stroke();
    const names = o.glyphs || ['ankh', 'sun', 'feather']; for (let k = 0; k < 3; k++) drawGlyph(g, names[k], x, cy + ch * (0.2 + k * 0.3), w * 0.32, 'paint', { P }); }
  // base band
  g.fillStyle = P.terra; g.fillRect(x - w, base - w * 0.25, w * 2, w * 0.08);
  g.restore();
  // open papyrus capital
  g.beginPath(); g.moveTo(x - w * 0.36, shaftTop); g.bezierCurveTo(x - w * 0.5, shaftTop - capH * 0.4, x - w * 0.95, shaftTop - capH * 0.7, x - w * 0.8, top + w * 0.12); g.lineTo(x + w * 0.8, top + w * 0.12); g.bezierCurveTo(x + w * 0.95, shaftTop - capH * 0.7, x + w * 0.5, shaftTop - capH * 0.4, x + w * 0.36, shaftTop); g.closePath();
  fs(g, o.capCol || P.turq, P.ink, o.lw || 3);
  g.save(); g.clip(); for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(x + i * w * 0.05, shaftTop); g.quadraticCurveTo(x + i * w * 0.12, shaftTop - capH * 0.5, x + i * w * 0.2, top); g.lineWidth = w * 0.06; g.strokeStyle = i % 2 ? P.gold : P.turq2; g.stroke(); } g.restore();
  g.beginPath(); g.rect(x - w * 0.5, top - w * 0.02, w, w * 0.16); fs(g, P.gold, P.ink, o.lw || 3);
  g.beginPath(); g.rect(x - w * 0.46, base - 4, w * 0.92, 10); fs(g, mixHex(o.stone || P.ivory, '#000', 0.2), P.ink, 2);
}
function wingedSun(g, x, y, span, P = P0, alpha = 1) {
  g.save(); g.globalAlpha *= alpha; g.lineJoin = 'round';
  for (const s of [-1, 1]) {
    for (let r = 0; r < 3; r++) { // feather rows
      const len = span * (0.5 - r * 0.07), hh = span * 0.05;
      g.beginPath(); g.moveTo(x + s * span * 0.05, y - hh * 0.6 + r * hh * 0.9);
      g.quadraticCurveTo(x + s * len * 0.6, y - hh * 1.8 + r * hh, x + s * len, y - hh * 0.2 + r * hh * 1.1);
      g.lineTo(x + s * len * 0.96, y + hh * 0.6 + r * hh * 1.1); g.quadraticCurveTo(x + s * len * 0.5, y + r * hh * 1.2, x + s * span * 0.05, y + hh * 0.6 + r * hh * 0.9); g.closePath();
      fs(g, [P.turq, P.gold, P.terra][r], P.ink, 2.5);
      g.save(); g.clip(); g.strokeStyle = rgba(P.ink, 0.5); g.lineWidth = 1.5; for (let k = 1; k < 14; k++) { const fx = x + s * (span * 0.05 + (len - span * 0.05) * k / 14); g.beginPath(); g.moveTo(fx, y - hh * 2 + r * hh); g.lineTo(fx, y + hh * 2 + r * hh); g.stroke(); } g.restore();
    }
  }
  g.beginPath(); g.arc(x, y, span * 0.07, 0, Math.PI * 2); fs(g, P.terra, P.ink, 2.5);
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x + s * span * 0.07, y + span * 0.07); g.quadraticCurveTo(x + s * span * 0.11, y - span * 0.02, x + s * span * 0.08, y - span * 0.07); g.quadraticCurveTo(x + s * span * 0.13, y - span * 0.05, x + s * span * 0.11, y + span * 0.08); g.closePath(); fs(g, P.gold, P.ink, 2); }
  g.restore();
}
function drawBird(g, x, y, s, t, col, P = P0, seed = 0) {
  const fl = Math.sin(t * 7 + seed) * 0.6;
  g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round';
  g.beginPath(); g.moveTo(-30, 0); g.quadraticCurveTo(0, -12, 28, -4); g.lineTo(38, -2); g.lineTo(28, 4); g.quadraticCurveTo(0, 10, -30, 0); fs(g, col, P.ink, 2.4);
  for (const k of [1, -0.6]) { g.beginPath(); g.moveTo(-6, -2); g.quadraticCurveTo(-10, -30 * k - fl * 20, -34, -44 * k - fl * 26); g.quadraticCurveTo(4, -22 * k, 12, -2); g.closePath(); fs(g, k > 0 ? P.ivory : mixHex(col, '#000', 0.2), P.ink, 2.2); }
  g.beginPath(); g.moveTo(-30, 0); g.lineTo(-44, -6); g.lineTo(-42, 6); g.closePath(); fs(g, col, P.ink, 2); g.fillStyle = P.ink; g.beginPath(); g.arc(24, -3, 1.6, 0, 7); g.fill();
  g.restore();
}
function papyrusPlant(g, x, base, h, P = P0, sway = 0) {
  g.save(); g.lineCap = 'round';
  const tx = x + sway, ty = base - h;
  g.beginPath(); g.moveTo(x, base); g.quadraticCurveTo(x, base - h * 0.5, tx, ty); g.lineWidth = 6; g.strokeStyle = P.ink; g.stroke(); g.lineWidth = 3.5; g.strokeStyle = P.turq2; g.stroke();
  g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx - h * 0.16, ty - h * 0.2); g.quadraticCurveTo(tx, ty - h * 0.27, tx + h * 0.16, ty - h * 0.2); g.closePath(); fs(g, P.turq, P.ink, 2.4);
  g.beginPath(); g.moveTo(tx - h * 0.16, ty - h * 0.2); g.quadraticCurveTo(tx, ty - h * 0.29, tx + h * 0.16, ty - h * 0.2); g.lineWidth = 4; g.strokeStyle = P.gold; g.stroke();
  g.restore();
}
function drawPalm(g, x, base, h, P = P0, t = 0, seed = 0) {
  g.save(); g.lineJoin = 'round';
  g.beginPath(); g.moveTo(x - 9, base); g.quadraticCurveTo(x - 4, base - h * 0.5, x + 6, base - h); g.lineTo(x + 16, base - h); g.quadraticCurveTo(x + 8, base - h * 0.5, x + 9, base); g.closePath(); fs(g, P.wood, P.ink, 2.4);
  g.save(); g.clip(); g.strokeStyle = rgba(P.ink, 0.6); g.lineWidth = 2; for (let y = base; y > base - h; y -= 12) { g.beginPath(); g.moveTo(x - 20, y); g.lineTo(x + 20, y - 6); g.stroke(); } g.restore();
  const tx = x + 11, ty = base - h;
  for (let i = 0; i < 9; i++) { const a = -Math.PI + (i / 8) * Math.PI + Math.sin(t * 1.4 + i + seed) * 0.05; const L = h * 0.42; g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(tx + Math.cos(a) * L * 0.6, ty + Math.sin(a) * L * 0.6 - L * 0.25, tx + Math.cos(a) * L, ty + Math.sin(a) * L * 0.4 + L * 0.25); g.quadraticCurveTo(tx + Math.cos(a) * L * 0.5, ty + Math.sin(a) * L * 0.4, tx, ty); fs(g, i % 2 ? P.turq : P.turq2, P.ink, 2); }
  g.restore();
}
function drawBuilding(g, x, base, w, h, P = P0, seed = 0) {
  const r = mulberry32(seed + 3), stone = mixHex(P.pap, P.ivory, r());
  g.save(); g.lineJoin = 'round';
  g.beginPath(); g.moveTo(x, base); g.lineTo(x + w * 0.03, base - h); g.lineTo(x + w * 0.97, base - h); g.lineTo(x + w, base); g.closePath(); fs(g, stone, P.ink, 3);
  g.beginPath(); g.moveTo(x - w * 0.02, base - h); g.quadraticCurveTo(x + w * 0.03, base - h - 16, x - w * 0.03, base - h - 26); g.lineTo(x + w * 1.03, base - h - 26); g.quadraticCurveTo(x + w * 0.97, base - h - 16, x + w * 1.02, base - h); g.closePath(); fs(g, P.gold, P.ink, 2.6);
  g.fillStyle = P.turq; for (let i = 0; i < w / 14; i++) g.fillRect(x - w * 0.02 + i * 14 + 3, base - h - 20, 6, 10);
  g.beginPath(); g.rect(x + w * 0.4, base - h * 0.42, w * 0.2, h * 0.42); fs(g, '#3a2414', P.ink, 2.6);
  g.beginPath(); g.rect(x + w * 0.36, base - h * 0.48, w * 0.28, h * 0.06); fs(g, P.terra, P.ink, 2);
  for (let i = 0; i < 2; i++) { g.beginPath(); g.rect(x + w * (0.12 + i * 0.64), base - h * 0.75, w * 0.12, h * 0.1); fs(g, '#2a1a0e', P.ink, 2); }
  g.fillStyle = rgba(P.ink, 0.12); g.fillRect(x + w * 0.75, base - h, w * 0.22, h);
  g.restore();
}
function drawPylon(g, cx, base, w, h, P = P0, t = 0) {
  g.save(); g.lineJoin = 'round';
  for (const s of [-1, 1]) {
    const x0 = cx + s * w * 0.12, x1 = cx + s * w * 0.5, xi = cx + s * w * 0.14, xo = cx + s * w * 0.45;
    // flagpoles
    for (const k of [0.28, 0.4]) { const px = cx + s * w * k; g.beginPath(); g.moveTo(px, base); g.lineTo(px, base - h * 1.35); g.lineWidth = 7; g.strokeStyle = P.ink; g.stroke(); g.lineWidth = 4; g.strokeStyle = P.wood; g.stroke();
      const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push([px + u * 70 * (0.9 + 0.1 * Math.cos(t * 3 + u * 5)), base - h * 1.33 + Math.sin(u * 5 - t * 6 + k * 9) * 6 * u]); }
      g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts) g.lineTo(p[0], p[1]); for (let i = 10; i >= 0; i--) g.lineTo(pts[i][0], pts[i][1] + 16); g.closePath(); fs(g, k < 0.3 ? P.terra : P.turq, P.ink, 2); }
    g.beginPath(); g.moveTo(x0, base); g.lineTo(xi, base - h); g.lineTo(xo, base - h); g.lineTo(x1, base); g.closePath(); fs(g, P.pap, P.ink, 3.2);
    g.save(); g.clip(); g.fillStyle = rgba(P.ink, s > 0 ? 0.14 : 0); g.fillRect(cx - w, base - h, w * 2, h);
    const fx = (xi + xo) / 2; g.globalAlpha = 0.9; g.save(); g.translate(fx - h * 0.06, base - h * 0.08); g.scale(h * 0.0042 * s, h * 0.0042); drawFigure(g, { armF: { u: 2.0, f: 2.4 }, itemF: 'spear', head: 'nemes', spearAng: 0.15, armband: false }); g.restore(); g.restore();
    g.beginPath(); g.moveTo(xi - s * 6, base - h); g.lineTo(xo + s * 6, base - h); g.lineTo(xo + s * 10, base - h - 18); g.lineTo(xi - s * 10, base - h - 18); g.closePath(); fs(g, P.gold, P.ink, 2.4);
  }
  g.beginPath(); g.rect(cx - w * 0.12, base - h * 0.72, w * 0.24, h * 0.72); fs(g, P.ivory, P.ink, 3);
  g.beginPath(); g.rect(cx - w * 0.07, base - h * 0.55, w * 0.14, h * 0.55); fs(g, '#2c1a0d', P.ink, 2.4);
  wingedSun(g, cx, base - h * 0.64, w * 0.22, P);
  g.restore();
}
function drawObelisk(g, x, base, h, P = P0) {
  const w = h * 0.1; g.save(); g.lineJoin = 'round';
  g.beginPath(); g.moveTo(x - w / 2, base); g.lineTo(x - w * 0.32, base - h * 0.92); g.lineTo(x, base - h); g.lineTo(x + w * 0.32, base - h * 0.92); g.lineTo(x + w / 2, base); g.closePath(); fs(g, P.pap, P.ink, 3);
  g.beginPath(); g.moveTo(x - w * 0.32, base - h * 0.92); g.lineTo(x, base - h); g.lineTo(x + w * 0.32, base - h * 0.92); g.closePath(); fs(g, P.gold2, P.ink, 2.4);
  const names = ['falcon', 'ankh', 'sun', 'reed', 'loaf', 'feather', 'water'];
  for (let i = 0; i < 6; i++) drawGlyph(g, names[i], x, base - h * 0.82 + i * h * 0.11, w * 0.5, 'paint', { P });
  g.fillStyle = rgba(P.ink, 0.15); g.beginPath(); g.moveTo(x, base); g.lineTo(x, base - h); g.lineTo(x + w * 0.32, base - h * 0.92); g.lineTo(x + w / 2, base); g.fill();
  g.restore();
}
function drawSphinx(g, x, base, s, P = PSTONE, flip = false) {
  g.save(); g.translate(x, base); g.scale(flip ? -s : s, s); g.lineJoin = 'round';
  g.beginPath(); g.rect(-130, -24, 260, 24); fs(g, mixHex(P.skin, '#000', 0.15), P.ink, 2.4);
  g.beginPath(); g.moveTo(-120, -24); g.quadraticCurveTo(-128, -70, -96, -80); g.quadraticCurveTo(-20, -88, 40, -84); g.lineTo(50, -30); g.lineTo(112, -30); g.quadraticCurveTo(120, -26, 112, -24); g.closePath(); fs(g, P.skin, P.ink, 2.6);
  g.beginPath(); g.moveTo(-120, -40); g.quadraticCurveTo(-150, -50, -140, -70); g.lineWidth = 6; g.strokeStyle = P.ink; g.stroke(); g.lineWidth = 3.5; g.strokeStyle = P.skin; g.stroke();
  g.save(); g.translate(46, -88); g.scale(1.35, 1.35);
  drawUpper(g, { P, head: 'nemes', armF: { u: 0.0, f: 0.0 }, armB: { u: 0, f: 0 }, armband: false }, k => P[k], 2.2, null);
  g.restore();
  g.restore();
}
function drawPyramid(g, cx, base, w, h, o = {}) {
  const P = P0, apex = [cx, base - h], L = [cx - w / 2, base], R = [cx + w / 2, base], ridge = [cx + w * (o.ridge ?? 0.1), base + h * 0.03];
  const lit = o.lit || '#e0b86b', shade = o.shade || '#a8753f', ink = o.ink || P.ink, haze = o.haze || 0;
  g.save(); g.lineJoin = 'round';
  const face = (pts, col) => { g.beginPath(); g.moveTo(...pts[0]); g.lineTo(...pts[1]); g.lineTo(...pts[2]); g.closePath(); g.fillStyle = col; g.fill(); };
  const lg = g.createLinearGradient(L[0], base, apex[0], apex[1]); lg.addColorStop(0, mixHex(lit, '#8a5a2a', 0.25)); lg.addColorStop(1, mixHex(lit, '#fff4d0', 0.25));
  face([L, apex, ridge], lg); face([ridge, apex, R], shade);
  // courses
  g.save(); g.beginPath(); g.moveTo(...L); g.lineTo(...apex); g.lineTo(...R); g.lineTo(...ridge); g.closePath(); g.clip();
  const n = o.courses || 34; g.lineWidth = Math.max(0.6, h / 500); for (let i = 1; i < n; i++) { const y = base - h * i / n + h * 0.03 * (1 - i / n); g.strokeStyle = 'rgba(70,40,15,0.22)'; g.beginPath(); g.moveTo(L[0] - 10, y); g.lineTo(ridge[0], y + h * 0.03 * (1 - i / n)); g.lineTo(R[0] + 10, y); g.stroke(); }
  if (o.blocks) { const r = mulberry32(9); g.strokeStyle = 'rgba(70,40,15,0.16)'; for (let i = 1; i < n; i++) { const y0 = base - h * i / n, y1 = base - h * (i - 1) / n; for (let k = 0; k < 16; k++) { const x = L[0] + r() * w; g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y1); g.stroke(); } } }
  // capstone
  const ch = h * 0.075; const cl = [lerp(apex[0], L[0], 0.075), lerp(apex[1], L[1], 0.075)], cr = [lerp(apex[0], R[0], 0.075), lerp(apex[1], R[1], 0.075)], crg = [lerp(apex[0], ridge[0], 0.075), lerp(apex[1], ridge[1], 0.075)];
  face([cl, apex, crg], '#f6dc8e'); face([crg, apex, cr], '#c99b42');
  g.restore();
  g.beginPath(); g.moveTo(...L); g.lineTo(...apex); g.lineTo(...R); g.moveTo(...apex); g.lineTo(...ridge); g.moveTo(...L); g.lineTo(...ridge); g.lineTo(...R); g.lineWidth = o.lw || 3; g.strokeStyle = ink; g.stroke();
  if (o.entrance) { const [ex, ey] = o.entrance; o.entranceOut = [ex, ey]; g.beginPath(); g.moveTo(ex - 14, ey + 22); g.lineTo(ex - 14, ey - 4); g.lineTo(ex, ey - 16); g.lineTo(ex + 14, ey - 4); g.lineTo(ex + 14, ey + 22); g.closePath(); fs(g, '#160d06', ink, 2); }
  if (haze) { g.globalAlpha = haze; g.beginPath(); g.moveTo(...L); g.lineTo(...apex); g.lineTo(...R); g.closePath(); g.fillStyle = o.hazeCol || '#f2cf8c'; g.fill(); }
  g.restore();
}
function drawTitle(g, s, x, y, size, al, opt = {}) {
  if (al <= 0) return;
  g.save(); g.font = `${opt.weight || 600} ${size}px ${opt.family || 'Cinzel'}`; g.letterSpacing = (opt.ls ?? size * 0.3) + 'px'; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (opt.blur) g.filter = `blur(${opt.blur}px)`;
  const lg = g.createLinearGradient(0, y - size * 0.6, 0, y + size * 0.6); lg.addColorStop(0, '#f8e2a0'); lg.addColorStop(0.45, '#d6a84c'); lg.addColorStop(0.55, '#C99B42'); lg.addColorStop(1, '#8a6424');
  g.globalAlpha = al; g.shadowColor = 'rgba(201,155,66,0.55)'; g.shadowBlur = opt.glow ?? 22; g.fillStyle = lg; g.fillText(s, x + (opt.ls ?? size * 0.3) / 2, y);
  if (opt.orn) { const w = g.measureText(s).width / 2; g.shadowBlur = 6; g.strokeStyle = '#C99B42'; g.lineWidth = 1.5; g.globalAlpha = al * 0.8;
    for (const sd of [-1, 1]) { const a = x + sd * (w + 36), b = x + sd * (w + 36 + opt.orn); g.beginPath(); g.moveTo(a, y); g.lineTo(b, y); g.stroke(); g.save(); g.translate(a - sd * 10, y); g.rotate(Math.PI / 4); g.fillStyle = '#C99B42'; g.fillRect(-4, -4, 8, 8); g.restore(); } }
  g.restore();
}

// ============================== asset builds ==============================
function buildWall() { // sandstone exterior wall with narrow opening (scene 2)
  const WW = 3400, WH = 1400, SC = 1.25, c = mkCanvas(WW * SC, WH * SC), g = c.getContext('2d'); g.scale(SC, SC);
  const r = mulberry32(42), GAP0 = 2590, GAP1 = 2710;
  g.fillStyle = '#2a1c10'; g.fillRect(0, 0, WW, WH);
  const blocks = []; let y = 0;
  while (y < WH) { const h = 250 + r() * 90; let x = -r() * 300; while (x < WW) { let w = 420 + r() * 380; let x0 = x, x1 = x + w; if (x0 < GAP1 && x1 > GAP0) { if (x0 < GAP0) blocks.push([x0, y, GAP0 - x0, h]); x = GAP1; continue; } blocks.push([x0, y, w, h]); x += w; } y += h; }
  // monumental jamb blocks either side of the gap
  blocks.push([GAP0 - 260, -20, 260, WH + 40, 1]); blocks.push([GAP1, -20, 280, WH + 40, 1]);
  const cols = ['#b89567', '#c4a172', '#a98657', '#c9a878', '#b08a5c'];
  for (const [bx, by, bw, bh, jamb] of blocks) {
    const base = cols[(r() * cols.length) | 0];
    g.save(); g.beginPath(); g.rect(bx + 3, by + 3, bw - 6, bh - 6); g.clip();
    const lg = g.createLinearGradient(0, by, 0, by + bh); lg.addColorStop(0, mixHex(base, '#f3dcaa', 0.18)); lg.addColorStop(0.5, base); lg.addColorStop(1, mixHex(base, '#3a2814', 0.25)); g.fillStyle = lg; g.fillRect(bx, by, bw, bh);
    const p = g.createPattern(TEX.stone, 'repeat'); g.globalCompositeOperation = 'multiply'; g.fillStyle = p; g.fillRect(bx, by, bw, bh); g.globalCompositeOperation = 'source-over';
    if (jamb) { const jg = g.createLinearGradient(bx, 0, bx + bw, 0); const toGap = bx < GAP0; jg.addColorStop(toGap ? 0 : 1, 'rgba(0,0,0,0)'); jg.addColorStop(toGap ? 1 : 0, 'rgba(0,0,0,0.55)'); g.fillStyle = jg; g.fillRect(bx, by, bw, bh); }
    // engraved hieroglyph columns + gold pigment traces
    if (!jamb && r() < 0.45 && bw > 300) { const n = 2 + ((r() * 2) | 0), sz = 62 + r() * 18; for (let k = 0; k < n; k++) { const gx = bx + bw * (0.3 + 0.4 * r()), gy = by + bh * 0.25 + k * (bh * 0.5 / n) + 20; drawGlyph(g, GLYPH_SET[(r() * GLYPH_SET.length) | 0], gx, gy, sz, 'carve', { pigment: 0.12 + r() * 0.3, depth: 3 }); } }
    if (jamb) { for (let k = 0; k < 6; k++) drawGlyph(g, ['ankh', 'djed', 'was', 'eye', 'feather', 'scarab'][k], bx + bw / 2, 180 + k * 190, 90, 'carve', { pigment: 0.25, depth: 4 }); }
    // cracks
    for (let k = 0; k < 2; k++) if (r() < 0.6) { let cx = bx + r() * bw, cy = by + r() * bh; g.beginPath(); g.moveTo(cx, cy); for (let i = 0; i < 9; i++) { cx += (r() - 0.5) * 60; cy += (r() - 0.3) * 40; g.lineTo(cx, cy); } g.strokeStyle = 'rgba(40,24,10,0.6)'; g.lineWidth = 1.6; g.stroke(); g.translate(-1.2, -1.2); g.strokeStyle = 'rgba(255,230,180,0.25)'; g.lineWidth = 1; g.stroke(); g.translate(1.2, 1.2); }
    // edge chips
    for (let k = 0; k < 6; k++) { const ex = bx + r() * bw, ey = r() < 0.5 ? by + 4 : by + bh - 4; g.fillStyle = 'rgba(40,25,12,0.5)'; g.beginPath(); g.ellipse(ex, ey, 6 + r() * 14, 3 + r() * 6, r(), 0, 7); g.fill(); }
    g.restore();
    g.strokeStyle = 'rgba(255,236,196,0.32)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(bx + 4, by + 4); g.lineTo(bx + bw - 4, by + 4); g.stroke();
  }
  // faded painted remnants: border band + ghost figures
  g.save(); g.globalAlpha = 0.28; g.globalCompositeOperation = 'multiply'; blockBorder(g, 0, 556, GAP0 - 260, 22, false, 24); blockBorder(g, GAP1 + 280, 556, 600, 22, false, 24);
  for (let i = 0; i < 4; i++) { g.save(); g.translate(700 + i * 380, 1240); g.scale(1.6, 1.6); drawFigure(g, { walk: i * 1.3, stride: 0.3, itemF: i % 2 ? 'jar' : 'tray', armF: { u: 2.6, f: 3.0 }, long: i % 2 === 0 }); g.restore(); }
  g.restore();
  // the opening
  const gg = g.createLinearGradient(GAP0, 0, GAP1, 0); gg.addColorStop(0, '#0d0805'); gg.addColorStop(0.5, '#000'); gg.addColorStop(1, '#0d0805'); g.fillStyle = gg; g.fillRect(GAP0, -10, GAP1 - GAP0, WH + 20);
  ASSET.wall = { c, WW, WH, gapX: (GAP0 + GAP1) / 2 };
}

const MW = 5400, MH = 1080, MS = 1.5;
const TB = { x: 2230, y: 960, s: 3.45 };               // painted torchbearer on the mural
function buildMural() {
  const c = mkCanvas(MW * MS, MH * MS), g = c.getContext('2d'); g.scale(MS, MS); const r = mulberry32(77);
  g.fillStyle = '#dcc596'; g.fillRect(0, 0, MW, MH);
  const pt = g.createPattern(TEX.papyrus, 'repeat'); g.globalCompositeOperation = 'multiply'; g.fillStyle = pt; g.fillRect(0, 0, MW, MH); g.globalCompositeOperation = 'source-over';
  // frame bands
  khekher(g, 0, 0, MW, 58); blockBorder(g, 0, 58, MW, 22, false, 24); blockBorder(g, 0, 1000, MW, 22, false, 24);
  g.fillStyle = PAL.terra; g.fillRect(0, 1022, MW, 58); g.fillStyle = P0.ink; g.fillRect(0, 1022, MW, 4); g.fillStyle = rgba(P0.gold, 0.8); g.fillRect(0, 1040, MW, 3);
  // ---- Panel A: two registers ----
  blockBorder(g, 80, 528, 1700, 18, false, 18);
  for (let i = 0; i < 5; i++) {
    const fx = 260 + i * 310; g.save(); g.translate(fx, 524); g.scale(1.72, 1.72);
    const it = ['jar', 'tray', 'jar', 'tray', 'jar'][i];
    drawFigure(g, { aF: 0.24, aB: -0.17, armF: { u: 2.65, f: 3.05 }, itemF: it, armB: { u: 0.05, f: 0.1 }, long: i % 2 === 1, head: i % 2 ? 'priest' : 'wig', jarCol: i % 2 ? 'turq' : 'terra' });
    g.restore();
    // glyph column between figures
    const gx = fx + 150; g.strokeStyle = rgba(P0.ink, 0.6); g.lineWidth = 2; g.beginPath(); g.moveTo(gx - 34, 100); g.lineTo(gx - 34, 330); g.moveTo(gx + 34, 100); g.lineTo(gx + 34, 330); g.stroke();
    for (let k = 0; k < 4; k++) drawGlyph(g, GLYPH_SET[(r() * GLYPH_SET.length) | 0], gx, 128 + k * 56, 46, 'paint');
  }
  // register 2: marsh with boat and birds
  g.save(); g.beginPath(); g.rect(80, 546, 1700, 454); g.clip();
  g.fillStyle = rgba(PAL.turq, 0.85); g.fillRect(80, 948, 1700, 52); for (let k = 0; k < 2; k++) { g.save(); g.translate(0, 0); for (let x = 90; x < 1780; x += 90) drawGlyph(g, 'water', x + k * 45, 962 + k * 20, 80, 'paint', { color: P0.ivory }); g.restore(); }
  for (let i = 0; i < 38; i++) { const x = 100 + i * 46 + r() * 20; if (x > 620 && x < 1160) continue; papyrusPlant(g, x, 950, 230 + r() * 170, P0, (r() - 0.5) * 30); }
  for (let i = 0; i < 9; i++) drawBird(g, 160 + r() * 1500, 600 + r() * 160, 1.1 + r() * 0.5, r() * 10, [PAL.terra, PAL.turq, PAL.gold][i % 3], P0, i);
  // reed boat
  g.save(); g.translate(890, 936); g.beginPath(); g.moveTo(-260, -50); g.quadraticCurveTo(-200, 20, 0, 18); g.quadraticCurveTo(200, 20, 260, -60); g.quadraticCurveTo(200, -8, 0, -10); g.quadraticCurveTo(-200, -8, -260, -50); fs(g, PAL.gold, P0.ink, 3);
  g.strokeStyle = rgba(P0.ink, 0.6); g.lineWidth = 2; for (let x = -220; x < 230; x += 22) { g.beginPath(); g.moveTo(x, -6); g.lineTo(x + 4, 14); g.stroke(); } g.restore();
  for (const [x, it, s] of [[800, 'staff', 1.25], [960, 'fan', 1.25]]) { g.save(); g.translate(x, 928); g.scale(s, s); drawFigure(g, { armF: { u: 1.6, f: 2.4 }, itemF: it, poleAng: 0.25, long: x > 900 }); g.restore(); }
  g.restore();
  // ---- pillars between panels ----
  for (const px of [1780, 3380]) { blockBorder(g, px, 80, 22, 920, true, 24); blockBorder(g, px + 78, 80, 22, 920, true, 24); g.fillStyle = '#e6d3a6'; g.fillRect(px + 22, 80, 56, 920); g.globalCompositeOperation = 'multiply'; g.fillStyle = pt; g.fillRect(px + 22, 80, 56, 920); g.globalCompositeOperation = 'source-over';
    for (let k = 0; k < 12; k++) drawGlyph(g, ['ankh', 'djed', 'was'][k % 3], px + 50, 130 + k * 74, 52, 'paint'); }
  // ---- Panel B: torchbearer panel ----
  wingedSun(g, 2630, 150, 1250);
  g.fillStyle = P0.ink; g.fillRect(1880, 960, 1500, 6);
  for (let col = 0; col < 2; col++) { const gx = 1950 + col * 90; g.strokeStyle = rgba(P0.ink, 0.55); g.lineWidth = 2.2; g.beginPath(); g.moveTo(gx - 40, 250); g.lineTo(gx - 40, 900); g.stroke(); for (let k = 0; k < 8; k++) drawGlyph(g, GLYPH_SET[(r() * GLYPH_SET.length) | 0], gx, 290 + k * 80, 62, 'paint'); }
  for (let col = 0; col < 6; col++) { const gx = 2620 + col * 92; g.strokeStyle = rgba(P0.ink, 0.55); g.lineWidth = 2.2; g.beginPath(); g.moveTo(gx - 42, 250); g.lineTo(gx - 42, 640); g.stroke(); for (let k = 0; k < 5; k++) drawGlyph(g, GLYPH_SET[(r() * GLYPH_SET.length) | 0], gx, 290 + k * 78, 62, 'paint'); }
  g.strokeStyle = rgba(P0.ink, 0.55); g.beginPath(); g.moveTo(2620 + 6 * 92 - 42, 250); g.lineTo(2620 + 6 * 92 - 42, 640); g.stroke();
  drawGlyph(g, 'falcon', 3170, 800, 360, 'paint'); drawGlyph(g, 'sun', 3185, 600, 90, 'paint');
  // offering table with lotus
  g.save(); g.translate(2780, 960); g.beginPath(); g.moveTo(-60, 0); g.lineTo(-24, -12); g.lineTo(-24, -150); g.lineTo(24, -150); g.lineTo(24, -12); g.lineTo(60, 0); g.closePath(); fs(g, PAL.gold, P0.ink, 3);
  g.beginPath(); g.rect(-120, -166, 240, 16); fs(g, PAL.terra, P0.ink, 3);
  for (let i = 0; i < 5; i++) drawGlyph(g, ['loaf', 'lotus', 'basket', 'lotus', 'loaf'][i], -90 + i * 45, -200 - (i % 2) * 30, 64, 'paint'); g.restore();
  // ---- Panel C: painted temple colonnade ----
  g.fillStyle = 'rgba(214,160,70,0.22)'; g.fillRect(3480, 80, 1920, 920);
  g.save(); g.globalAlpha = 0.85; drawPyramid(g, 4420, 960, 700, 380, { courses: 14, lw: 3, haze: 0.25 }); g.restore();
  for (let i = 0; i < 5; i++) drawColumn(g, 3650 + i * 360, 960, 170, 120, P0, { glyphs: [GLYPH_SET[i], GLYPH_SET[i + 3], GLYPH_SET[i + 6]] });
  blockBorder(g, 3480, 112, 1920, 26, false, 26); g.fillStyle = PAL.pap; g.fillRect(3480, 138, 1920, 24); g.fillStyle = P0.ink; g.fillRect(3480, 160, 1920, 4);
  for (let i = 0; i < 8; i++) { g.save(); g.translate(3560 + i * 220 + (i % 2) * 40, 960); g.scale(1.0, 1.0); drawFigure(g, { aF: 0.24, aB: -0.17, armF: { u: 2.6, f: 3.0 }, itemF: ['jar', 'banner', 'tray', 'fan'][i % 4], long: i % 2 === 0, head: i % 3 ? 'wig' : 'priest', seed: i }); g.restore(); }
  g.fillStyle = P0.ink; g.fillRect(3480, 960, 1920, 6);
  // weathering: flakes + cracks + edge darkening
  for (let i = 0; i < 420; i++) { const x = r() * MW, y = 80 + r() * 940, s = 3 + r() * 16; g.fillStyle = `rgba(222,200,150,${0.3 + r() * 0.5})`; g.beginPath(); g.ellipse(x, y, s, s * (0.4 + r() * 0.6), r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 26; i++) { let x = r() * MW, y = r() * MH; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 14; k++) { x += (r() - 0.5) * 70; y += (r() - 0.2) * 50; g.lineTo(x, y); } g.strokeStyle = 'rgba(50,30,14,0.45)'; g.lineWidth = 1.4; g.stroke(); }
  g.globalCompositeOperation = 'multiply'; const vg = g.createLinearGradient(0, 0, 0, MH); vg.addColorStop(0, 'rgba(120,80,40,0.35)'); vg.addColorStop(0.15, 'rgba(255,255,255,0)'); vg.addColorStop(0.85, 'rgba(255,255,255,0)'); vg.addColorStop(1, 'rgba(120,80,40,0.35)'); g.fillStyle = vg; g.fillRect(0, 0, MW, MH);
  ASSET.mural = c;
}

function buildGlyphPoints() {
  ASSET.gpts = {};
  for (const n of ['ankh', 'djed', 'scarab', 'was']) ASSET.gpts[n] = samplePoints(320, 320, g => drawGlyph(g, n, 160, 160, 270, 'glow', { extra: 3 }), 3);
}

// Eye of Horus geometry (unit space) — sampled polylines
function eyeStrokes() {
  const B = (p0, p1, p2, p3, n = 40) => { const o = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; o.push([u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]); } return o; };
  const S = [];
  S.push({ pts: B([-1.25, -0.62], [-0.6, -1.05], [0.6, -1.0], [1.65, -0.66]), w: 0.075 });       // brow
  S.push({ pts: B([-1.0, 0.0], [-0.55, -0.5], [0.45, -0.52], [1.02, -0.02]), w: 0.06 });         // upper lid
  S.push({ pts: B([-1.0, 0.0], [-0.5, 0.32], [0.5, 0.3], [1.02, -0.02]), w: 0.045 });            // lower lid
  S.push({ pts: B([1.02, -0.02], [1.25, -0.02], [1.5, -0.03], [1.75, -0.03], 20), w: 0.06 });     // extension
  const iris = []; for (let i = 0; i <= 48; i++) { const a = (i / 48) * Math.PI * 2; iris.push([0.0 + Math.cos(a) * 0.24, -0.07 + Math.sin(a) * 0.24]); } S.push({ pts: iris, w: 0.06, fill: true });
  S.push({ pts: B([-0.32, 0.27], [-0.34, 0.6], [-0.38, 0.9], [-0.42, 1.18], 24), w: 0.055 });   // tear marking
  S.push({ pts: B([0.25, 0.26], [0.35, 0.65], [0.85, 0.95], [0.95, 0.72], 30).concat(B([0.95, 0.72], [1.02, 0.52], [0.72, 0.5], [0.74, 0.68], 16)), w: 0.05 }); // spiral
  return S;
}
function strokeLen(pts) { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; }

// ============================== SCENE 1 — the mystery ==============================
function s1(g, t) {
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  const fogA = seg(t, 1, 5) * (1 - seg(t, 9.3, 10)) * 0.5;
  if (fogA > 0) { const rg = g.createRadialGradient(960, 560, 0, 960, 560, 900); rg.addColorStop(0, `rgba(60,38,16,${0.35 * fogA})`); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(0, 0, W, H); }
  dust(g, t, 70, { seed: 3, alpha: 0.32 * seg(t, 1, 4) * (1 - seg(t, 9.3, 10)), size: 1.5, drift: [7, -9] });
  const lines = [['NOTHING YET.', 1.2, 3.7], ['NOT EVERYTHING IS REVEALED.', 4.1, 6.75], ['THE STORY REMAINS HIDDEN.', 7.15, 9.55]];
  for (const [s, a, b] of lines) {
    if (t < a || t > b) continue;
    const fin = E.out(seg(t, a, a + 1.1)), fout = E.inQuad(seg(t, b - 0.95, b)), al = fin * (1 - fout);
    drawTitle(g, s, 960, 540 + (1 - fin) * 8 - fout * 4, 54, al, { ls: 14 + (t - a) * 2.2, blur: (1 - fin) * 6 + fout * 8, orn: 70 * fin });
  }
  const k = seg(t, 9.62, 9.7) * (1 - seg(t, 9.7, 10.05));
  if (k > 0) { g.save(); g.globalCompositeOperation = 'lighter'; const lg = g.createLinearGradient(0, 0, W, 0); lg.addColorStop(0, 'rgba(201,155,66,0)'); lg.addColorStop(0.5, `rgba(255,214,140,${k})`); lg.addColorStop(1, 'rgba(201,155,66,0)'); g.fillStyle = lg; g.fillRect(0, 538, W, 4); g.globalAlpha = k * 0.4; g.fillRect(0, 520, W, 40); g.restore(); }
}

// ============================== SCENE 2 — the entrance ==============================
function s2wall(g, t) {
  const A = ASSET.wall;
  const p = E.inOut(seg(t, 10, 16.4));
  let cx = lerp(1050, A.gapX, p), cy = lerp(760, 700, p), z = lerp(1.55, 1.25, p);
  const q = seg(t, 16.4, 18.7); if (q > 0) { z = 1.25 * Math.exp(Math.log(34) * E.inExpo(q) * 0.999 + Math.log(1.6) * E.inOut(Math.min(1, q * 2)) * (1 - E.inExpo(q))); cx = A.gapX; }
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  g.save(); g.translate(960, 540); g.scale(z, z); g.translate(-cx, -cy); g.drawImage(A.c, 0, 0, A.WW, A.WH); g.restore();
  // raking warm light from upper left + darkness near the opening
  g.save(); g.globalCompositeOperation = 'soft-light'; const lg = g.createLinearGradient(0, 0, W, H); lg.addColorStop(0, 'rgba(255,190,110,0.75)'); lg.addColorStop(0.6, 'rgba(120,70,30,0.2)'); lg.addColorStop(1, 'rgba(0,0,0,0.6)'); g.fillStyle = lg; g.fillRect(0, 0, W, H); g.restore();
  const gx = 960 + (A.gapX - cx) * z;
  const dk = 0.25 + 0.55 * seg(t, 14.5, 18.2);
  const rg = g.createRadialGradient(gx, 560, 40 * z, gx, 560, 1300); rg.addColorStop(0, `rgba(0,0,0,${dk})`); rg.addColorStop(0.4, `rgba(0,0,0,${dk * 0.35})`); rg.addColorStop(1, `rgba(0,0,0,${0.2 + dk * 0.3})`); g.fillStyle = rg; g.fillRect(0, 0, W, H);
  // shaft of light grazing the wall
  g.save(); g.globalCompositeOperation = 'lighter'; const bx = 520 - (cx - 1050) * z * 0.25; const bg = g.createLinearGradient(bx, 0, bx + 500, H); bg.addColorStop(0, 'rgba(255,200,120,0.10)'); bg.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = bg; g.beginPath(); g.moveTo(bx, 0); g.lineTo(bx + 260, 0); g.lineTo(bx + 760, H); g.lineTo(bx + 300, H); g.fill(); g.restore();
  dust(g, t, 120, { seed: 9, alpha: 0.55, size: 1.8, drift: [10, -4], mask: (x, y) => clamp(1 - Math.abs(x - (bx + 250 + y * 0.42)) / 380) + 0.15 });
  g.fillStyle = `rgba(0,0,0,${1 - E.out(seg(t, 10, 11.8))})`; g.fillRect(0, 0, W, H);
  if (q > 0.85) { g.fillStyle = `rgba(0,0,0,${seg(q, 0.85, 1)})`; g.fillRect(0, 0, W, H); }
}

const CF = 900, CHW = 1.15, CHH = 0.95, CSEG = 1.25, CEND = 36;
let CDUST;
function drawCorridor(g, t, camZ, o = {}) {
  const vx = 960, vy = 560, zmin = 0.1, P = (x, y, z) => [vx + x * CF / z, vy + y * CF / z];
  if (!CDUST) { const r = mulberry32(5); CDUST = []; for (let i = 0; i < 520; i++) CDUST.push([(r() * 2 - 1) * CHW, (r() * 2 - 1) * CHH, r() * CEND, r()]); }
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  const bright = o.bright ?? 1, glowK = o.glowK || 0, fl = 0.75 + 0.25 * noise1(t * 8);
  const ze = CEND - camZ;
  const quad = (a, b, c, d, fill, lw) => { g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.lineTo(...d); g.closePath(); g.fillStyle = fill; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = 'rgba(0,0,0,0.55)'; g.stroke(); } };
  if (ze > zmin) {
    const [x0, y0] = P(-CHW, -CHH, ze), [x1, y1] = P(CHW, CHH, ze);
    if (o.royal) { g.save(); g.globalAlpha = o.royalK ?? 1; g.drawImage(o.royal, x0, y0, x1 - x0, y1 - y0); g.restore(); }
    else { g.fillStyle = mix('#040302', '#3a220e', clamp(glowK * fl * 0.8)); g.fillRect(x0, y0, x1 - x0, y1 - y0); }
  }
  const beams = [7, 15.5, 24.5];
  for (let i = Math.ceil(CEND / CSEG) - 1; i >= 0; i--) {
    const z0 = i * CSEG - camZ, z1 = z0 + CSEG; if (z1 <= zmin) continue;
    const za = Math.max(z0, zmin), zb = Math.min(z1, ze); if (zb <= za) continue;
    const zm = (za + zb) / 2, fog = Math.exp(-zm * 0.085) * bright, warm = glowK * fl * Math.exp(-(ze - zm) * 0.25);
    let beamL = 0; for (const bz of beams) beamL += Math.exp(-Math.abs(i * CSEG + CSEG / 2 - bz) * 0.9) * 0.5;
    const lum = clamp(fog * 0.7 + warm * 0.9 + beamL * fog), stone = mixHex('#6e5030', '#a07c52', hash(i * 3.7));
    const C = (base, k = 1) => mix('#020101', mixHex(base, '#e9a24e', clamp(warm * 0.6)), clamp(lum * k));
    const lw = Math.max(0.8, 2.5 * CF / zm / 500);
    for (const sx of [-1, 1]) {
      const x = sx * CHW;
      quad(P(x, -CHH, za), P(x, CHH, za), P(x, CHH, zb), P(x, -CHH, zb), C(stone, sx < 0 ? 1 : 0.82), lw);
      const bands = [[-0.66, -0.6, P0.gold], [-0.6, -0.54, P0.terra], [-0.54, -0.48, P0.turq], [0.5, 0.58, P0.terra], [0.58, 0.61, P0.gold]];
      for (const [y0, y1, col] of bands) quad(P(x, y0, za), P(x, y1, za), P(x, y1, zb), P(x, y0, zb), C(mixHex(col, stone, 0.62), sx < 0 ? 1 : 0.82));
      g.strokeStyle = 'rgba(0,0,0,0.45)'; g.lineWidth = lw * 0.8; for (const yy of [-0.12, 0.24]) { g.beginPath(); g.moveTo(...P(x, yy, za)); g.lineTo(...P(x, yy, zb)); g.stroke(); }
      if (hash(i * 9.1 + sx) > 0.42 && zm > 0.6) {
        const zz = zm, s = 0.0024, dXz = -x * CF / (zz * zz);
        for (let k = 0; k < 2; k++) { const v = -0.3 + k * 0.42, dYz = -v * CF / (zz * zz), [X, Y] = P(x, v, zz);
          g.save(); g.setTransform(dXz * s * -sx * 1, dYz * s * -sx, 0, CF / zz * s, X, Y); g.globalAlpha = clamp(lum * 1.4);
          drawGlyph(g, GLYPH_SET[(hash(i * 13 + k + sx) * GLYPH_SET.length) | 0], 0, 0, 100, 'carve', { pigment: 0.35, depth: 4 }); g.restore(); }
      }
    }
    quad(P(-CHW, -CHH, za), P(CHW, -CHH, za), P(CHW, -CHH, zb), P(-CHW, -CHH, zb), C(stone, 0.5), lw);
    quad(P(-CHW, CHH, za), P(CHW, CHH, za), P(CHW, CHH, zb), P(-CHW, CHH, zb), C(stone, 0.68), lw);
  }
  // shafts of light from ceiling slits
  g.save(); g.globalCompositeOperation = 'lighter';
  for (const bz of beams) { const zr = bz - camZ; if (zr < 0.25 || zr > ze) continue; const f = Math.exp(-zr * 0.07) * bright * 0.22;
    const a = P(0.2, -CHH, zr), b = P(0.42, -CHH, zr), c = P(0.05, CHH, zr), d = P(-0.2, CHH, zr);
    const lg = g.createLinearGradient(0, a[1], 0, c[1]); lg.addColorStop(0, `rgba(255,214,150,${f})`); lg.addColorStop(1, `rgba(255,190,110,${f * 0.25})`); g.fillStyle = lg;
    g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.lineTo(...d); g.closePath(); g.fill();
    const fp = P(-0.07, CHH, zr); g.fillStyle = `rgba(255,200,120,${f * 0.6})`; g.beginPath(); g.ellipse(fp[0], fp[1], 0.3 * CF / zr, 0.05 * CF / zr, 0, 0, 7); g.fill(); }
  // dust motes
  for (const [x, y, z, h] of CDUST) {
    const zr = z - camZ; if (zr < 0.2 || zr > ze) continue;
    const xx = x + Math.sin(t * 0.4 + h * 20) * 0.05, yy = y + Math.sin(t * 0.25 + h * 9) * 0.06 - (o.frozen ? 0 : 0);
    let near = 0; for (const bz of beams) near = Math.max(near, Math.exp(-Math.abs(z - bz) * 2.2) * clamp(1 - Math.abs(xx - (0.31 - (yy + CHH) / (2 * CHH) * 0.52)) * 2.5));
    const a = (0.08 + near * 0.9) * Math.exp(-zr * 0.07) * bright; if (a < 0.02) continue;
    const [X, Y] = P(xx, yy, zr); g.fillStyle = `rgba(255,220,160,${a})`; g.beginPath(); g.arc(X, Y, Math.max(0.6, 0.007 * CF / zr), 0, 7); g.fill();
  }
  // distant flame
  if (glowK > 0 && ze > 0.5) { const [X, Y] = P(0.02, 0.18, ze - 0.4); const sc = CF / (ze - 0.4); drawFlame(g, X, Y, 0.06 * sc * (0.6 + glowK * 0.4), t, glowK, 7);
    const rg = g.createRadialGradient(X, Y, 0, X, Y, 1.6 * sc); rg.addColorStop(0, `rgba(255,170,70,${0.35 * glowK * fl})`); rg.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = rg; g.fillRect(X - 2 * sc, Y - 2 * sc, 4 * sc, 4 * sc); }
  if (o.streak) { g.strokeStyle = `rgba(255,214,150,${0.18 * o.streak})`; for (let i = 0; i < 80; i++) { const a = hash(i * 3.3) * Math.PI * 2, r0 = 120 + hash(i * 5.1 + Math.floor(t * 30)) * 600, L = 200 * o.streak; g.lineWidth = 1 + hash(i) * 2; g.beginPath(); g.moveTo(vx + Math.cos(a) * r0, vy + Math.sin(a) * r0); g.lineTo(vx + Math.cos(a) * (r0 + L), vy + Math.sin(a) * (r0 + L)); g.stroke(); } }
  g.restore();
}
function s2corr(g, t) {
  const camZ = 26.5 * E.inOut(seg(t, 18.4, 22.8)) + 1.2 * seg(t, 18.4, 22.8);
  drawCorridor(g, t, camZ, { bright: 0.9, glowK: E.inOut(seg(t, 20.0, 21.6)) * (0.8 + 0.2 * Math.sin(t * 13)) });
  g.fillStyle = `rgba(0,0,0,${1 - E.out(seg(t, 18.45, 19.6))})`; g.fillRect(0, 0, W, H);
}

// ============================== SCENE 3 — the walls come alive ==============================
const TB_ARM0 = { u: 1.05, f: 2.45 }, TB_ARM1 = { u: 1.22, f: 2.62 };
function tbState(t) { // torchbearer state in mural world
  const sep = E.inOut(seg(t, 28.4, 30.4)), step = E.inOut(seg(t, 30.4, 31.1));
  const arm = { u: lerp(TB_ARM0.u, TB_ARM1.u, E.inOut(seg(t, 27.3, 28.3))), f: lerp(TB_ARM0.f, TB_ARM1.f, E.inOut(seg(t, 27.3, 28.3))) };
  const tilt = -0.13 * E.inOut(seg(t, 26.9, 27.7)) + 0.13 * E.inOut(seg(t, 27.9, 28.7)) + 0.03 * Math.sin(Math.max(0, t - 28.7) * 2);
  let x = TB.x, y = TB.y, walk = null, stride = 0.36, lean = 0;
  const w0 = 31.1, w1 = 35.4, L0 = 0, L1 = 36.35;
  if (t > w0) { const d = Math.min(t, w1) - w0; x = TB.x + d * 216; walk = (x - TB.x) / 462 * Math.PI * 2; }
  if (t > w1) { const q = seg(t, w1, L1), e = E.inOut(q); x = lerp(TB.x + (w1 - w0) * 216, 3780, e); y = TB.y - Math.sin(Math.PI * q) * 250; walk = Math.PI * 0.5; stride = lerp(0.36, 0.62, Math.sin(Math.PI * q)); lean = 0.1 * Math.sin(Math.PI * q); }
  if (t > L1) { const d = t - L1; x = 3780 + d * 230; y = TB.y - Math.max(0, 22 * Math.sin(Math.min(1, d * 5) * Math.PI)) ; walk = Math.PI * 0.5 + d * 230 / 462 * Math.PI * 2; stride = 0.36; }
  return { sep, step, arm, tilt, x, y, walk, stride, lean, scale: TB.s * (1 + 0.04 * sep + 0.06 * step) };
}
function s3cam(t) {
  let cx = 2518, cy = 300, z = 1.7;
  const a = E.inOut(seg(t, 22.3, 25.2)); cx = lerp(2518, 2330, a); cy = lerp(300, 560, a); z = lerp(1.7, 1.0, a);
  const b = E.inOut(seg(t, 25.2, 28.4)); z = lerp(z, 1.12, b); cx = lerp(cx, 2360, b);
  const S = tbState(t);
  const c = E.inOut(seg(t, 29.6, 31.4)); cx = lerp(cx, S.x + 260, c); z = lerp(z, 0.98, c); cy = lerp(cy, 540 + (S.y - TB.y) * 0.35, c);
  return { cx, cy, z };
}
function s3(g, t) {
  const cam = s3cam(t), S = tbState(t);
  const toS = (x, y) => [960 + (x - cam.cx) * cam.z, 540 + (y - cam.cy) * cam.z];
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  g.save(); g.translate(960, 540); g.scale(cam.z, cam.z); g.translate(-cam.cx, -cam.cy);
  g.drawImage(ASSET.mural, 0, 0, MW, MH);
  const o = { t, armF: S.arm, itemF: 'torch', torchAng: 0.2, headTilt: S.tilt, walk: S.walk, stride: S.stride, out: {}, flame: 0 };
  const ign = seg(t, 25.0, 25.7); o.flame = t < 25 ? 0.18 + 0.08 * Math.sin(t * 11) : E.outExpo(ign) * (1 + 0.35 * Math.sin(Math.PI * ign));
  if (S.walk == null) { o.walk = null; }
  if (S.walk != null && t < 31.4) { /* blend into first step */ }
  // ghost silhouette left in the wall once he steps out
  if (S.sep > 0.25) { g.save(); g.translate(TB.x, TB.y); g.scale(TB.s, TB.s); g.globalAlpha = 0.32 * seg(S.sep, 0.25, 1); drawFigure(g, Object.assign({}, o, { walk: null, armF: TB_ARM1, headTilt: 0, sil: '#5a3a1c', out: null })); g.restore(); }
  // cast shadow + golden rim as the figure separates
  const lift = S.sep * 0.6 + S.step * 0.4;
  if (lift > 0) {
    blurLayer(g, d => { d.translate(S.x - 26 * lift * TB.s * 0.6, S.y + 6 * lift); d.scale(S.scale, S.scale * (1 - 0.03 * lift)); d.rotate(S.lean); drawFigure(d, Object.assign({}, o, { sil: '#140a04', out: null })); }, (3 + 10 * lift) * cam.z, 0.5 * lift);
    const rim = Math.sin(Math.PI * seg(t, 28.4, 31.4)) * 0.9 + 0.15 * lift;
    blurLayer(g, d => { d.translate(S.x, S.y); d.scale(S.scale * 1.012, S.scale * 1.012); d.rotate(S.lean); drawFigure(d, Object.assign({}, o, { sil: '#ffcf7a', out: null })); }, 6 * cam.z, Math.min(1, rim));
  }
  g.save(); g.translate(S.x, S.y); g.scale(S.scale, S.scale); g.rotate(S.lean); drawFigure(g, o); g.restore();
  g.restore();
  // separation flakes
  const pk = seg(t, 28.4, 31.8); if (pk > 0 && pk < 1) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 90; i++) { const lx = -35 + hash(i * 1.7) * 120, ly = -205 + hash(i * 2.9) * 205, st = hash(i * 4.1) * 0.6, q = seg(pk, st, st + 0.4); if (q <= 0 || q >= 1) continue; const [X, Y] = toS(TB.x + lx * TB.s + (hash(i * 7) - 0.3) * 160 * q, TB.y + ly * TB.s - 120 * q * q); g.fillStyle = `rgba(255,${200 + (hash(i) * 50) | 0},120,${(1 - q) * 0.9})`; g.fillRect(X, Y, 3 + hash(i * 9) * 3, 3 + hash(i * 9) * 3); } g.restore(); }
  // torch light
  const fp = o.out.flame || { x: 960, y: 300 }, R = (t < 25 ? 220 : lerp(220, 1650, E.out(seg(t, 25.0, 27.2)))) * cam.z * (0.94 + 0.06 * noise1(t * 7)), amb = t < 25 ? 0.16 + 0.04 * seg(t, 22.3, 25) : lerp(0.2, 0.3, seg(t, 25, 28));
  darkness(g, [{ x: fp.x, y: fp.y, r: R, k: t < 25 ? 0.55 : 1 }], amb);
  dust(g, t, 90, { seed: 21, alpha: 0.5, size: 1.7, drift: [6, -8], mask: (x, y) => clamp(1 - Math.hypot(x - fp.x, y - fp.y) / R) });
  // ignition burst
  const ib = seg(t, 25.0, 25.9); if (ib > 0 && ib < 1) { g.save(); g.globalCompositeOperation = 'lighter'; const rg = g.createRadialGradient(fp.x, fp.y, 0, fp.x, fp.y, 500 * ib); rg.addColorStop(0, `rgba(255,210,130,${0.6 * (1 - ib)})`); rg.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = rg; g.fillRect(0, 0, W, H); g.restore(); }
  // leap whoosh streaks
  const lp = Math.sin(Math.PI * seg(t, 35.4, 36.35)); if (lp > 0.01) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 40; i++) { const y = hash(i * 3.1) * H, x = (hash(i * 7.3) * W * 1.4 - (t * 2400) % (W * 1.4)); g.fillStyle = `rgba(255,214,150,${0.08 * lp})`; g.fillRect(x, y, 260 * lp, 2); } g.restore(); }
  texOverlay(g, TEX.papyrus, 0.25, 960 - cam.cx * cam.z, 540 - cam.cy * cam.z, cam.z);
}

// ============================== SCENE 4 — the ancient world unfolds ==============================
const CAMK = [[37.6, -350, 150], [43.5, 2400, null], [48, 4600, null], [52.5, 6600, null], [56.5, 8600, null], [60.8, 10200, 0]];
(function () { for (let i = 0; i < CAMK.length; i++) if (CAMK[i][2] == null) CAMK[i][2] = (CAMK[i + 1][1] - CAMK[i - 1][1]) / (CAMK[i + 1][0] - CAMK[i - 1][0]); })();
function camX4(t) {
  if (t <= CAMK[0][0]) return CAMK[0][1] + (t - CAMK[0][0]) * CAMK[0][2];
  if (t >= CAMK[CAMK.length - 1][0]) return CAMK[CAMK.length - 1][1];
  let i = 0; while (t > CAMK[i + 1][0]) i++;
  const [t0, x0, v0] = CAMK[i], [t1, x1, v1] = CAMK[i + 1], h = t1 - t0, s = (t - t0) / h, s2 = s * s, s3 = s2 * s;
  return (2 * s3 - 3 * s2 + 1) * x0 + (s3 - 2 * s2 + s) * h * v0 + (-2 * s3 + 3 * s2) * x1 + (s3 - s2) * h * v1;
}
const TF = 61.3; // the freeze
const GLY4 = [[42.9, 'ankh'], [47.5, 'djed'], [51.9, 'scarab'], [55.9, 'was']];
let W4;
function buildWorld4() {
  const r = mulberry32(101); W4 = { far: [], mid: [], sold: [], main: [], fore: [] };
  // far layer (par .22)
  for (let i = 0; i < 26; i++) { const x = i * 60 + r() * 40, h = 30 + r() * 60, w = 40 + r() * 80; W4.far.push({ x, f: (g, sx) => { g.fillStyle = '#c99a5c'; g.fillRect(sx, 640 - h, w, h); g.fillStyle = '#b5864c'; g.fillRect(sx + w * 0.7, 640 - h, w * 0.3, h); } }); }
  for (let i = 0; i < 9; i++) { const x = 200 + i * 130 + r() * 60, h = 90 + r() * 50; W4.far.push({ x, f: (g, sx, t) => { g.globalAlpha = 0.55; drawPalm(g, sx, 642, h, P0, t, i); g.globalAlpha = 1; } }); }
  for (const [x, w, h] of [[1820, 420, 230], [2120, 950, 500], [2680, 640, 340], [3150, 380, 200]]) W4.far.push({ x, f: (g, sx) => drawPyramid(g, sx, 645, w, h, { courses: 22, lw: 2.2, haze: 0.28, ridge: 0.12 }) });
  // mid layer (par .55)
  for (let i = 0; i < 7; i++) { const x = 60 + i * 270; W4.mid.push({ x, f: (g, sx) => drawColumn(g, sx, 772, 118, 112, P0, { glyphs: [GLYPH_SET[i % 13], GLYPH_SET[(i + 4) % 13], GLYPH_SET[(i + 8) % 13]] }) }); }
  W4.mid.push({ x: -100, f: (g, sx) => { blockBorder(g, sx, 64, 2060, 30, false, 28); g.fillStyle = PAL.pap; g.fillRect(sx, 94, 2060, 26); g.fillStyle = P0.ink; g.fillRect(sx, 118, 2060, 4); g.fillRect(sx, 62, 2060, 4); } });
  W4.mid.push({ x: 2120, f: (g, sx, t) => drawPylon(g, sx, 772, 760, 470, P0, t) });
  for (let i = 0; i < 6; i++) { const x = 2600 + i * 165 + r() * 30, w = 150 + r() * 90, h = 150 + r() * 140; W4.mid.push({ x, f: (g, sx) => drawBuilding(g, sx, 772, w, h, P0, i) }); }
  W4.mid.push({ x: 3020, f: (g, sx) => drawObelisk(g, sx, 772, 520) }); W4.mid.push({ x: 3330, f: (g, sx) => drawObelisk(g, sx, 772, 470) });
  for (const [x, s] of [[3980, 2.75], [4480, 2.75]]) W4.mid.push({ x, f: (g, sx) => { g.save(); g.translate(sx, 742); g.scale(s, s); g.beginPath(); g.rect(-60, 0, 130, 11); fs(g, PSTONE.skin2, PSTONE.ink, 2); drawSeated(g, { P: PSTONE, head: 'nemes', armF: { u: 0.62, f: 1.5 }, armB: { u: 0.62, f: 1.45 }, lw: 2.2, armband: false }); g.restore(); } });
  for (let i = 0; i < 6; i++) { const x = 4900 + i * 230 + r() * 80; W4.mid.push({ x, f: (g, sx, t) => drawPalm(g, sx, 772, 230 + (i % 3) * 40, P0, t, i) }); }
  // marching soldier ranks (par .75)
  for (let i = 0; i < 34; i++) { const x = 6950 + i * 72, ban = i % 6 === 2; W4.sold.push({ x, i, ban }); }
  // main layer (par 1)
  for (const [x, it, flip, head] of [[2950, 'jar', false, 'wig'], [3420, 'tray', true, 'priest'], [3880, 'staff', false, 'band'], [4300, 'fan', true, 'priest']]) W4.main.push({ x, f: (g, sx, t) => { g.save(); g.translate(sx, 900); g.scale(1.45, 1.45); drawFigure(g, { t, flip, head, long: head === 'priest', armF: it === 'jar' || it === 'tray' ? { u: 2.65, f: 3.05 } : { u: 1.4, f: 2.3 }, itemF: it, poleAng: 0.2, walk: null }); g.restore(); } });
  for (let i = 0; i < 5; i++) { const x = 4900 + i * 420; W4.main.push({ x, f: (g, sx) => drawSphinx(g, sx, 884, 1.05, PSTONE) }); }
  for (let i = 0; i < 4; i++) { const x = 7200 + i * 380 + r() * 100; W4.main.push({ x, f: (g, sx) => { g.fillStyle = '#9b6e3e'; g.beginPath(); g.ellipse(sx, 900, 40 + i * 6, 14, 0, Math.PI, 0); g.fill(); g.lineWidth = 2; g.strokeStyle = P0.ink; g.stroke(); } }); }
  W4.proc = [];
  const roles = [['fan', 'priest'], ['tray', 'wig'], ['banner', 'band'], ['jar', 'wig'], ['fan', 'priest'], ['banner', 'band'], ['tray', 'wig'], ['staff', 'priest']];
  for (let i = 0; i < 8; i++) W4.proc.push({ x0: 8600 + i * 150, it: roles[i][0], head: roles[i][1], seed: i });
  W4.royal = { x: 10950, w: 900 };
  // foreground (par 1.5)
  for (const x of [1750, 2750, 3650]) W4.fore.push({ x, f: (g, sx) => { drawColumn(g, sx, 1300, -260, 300, P0, { stone: '#4a3522', capCol: '#1d3d3a', cartouche: false, lw: 4 }); } });
  for (let i = 0; i < 16; i++) { const x = 4200 + i * 420 + r() * 200; W4.fore.push({ x, f: (g, sx, t) => { for (let k = 0; k < 5; k++) papyrusPlant(g, sx + k * 26, 1090, 170 + ((k * 37) % 60), P0, Math.sin(t * 1.2 + k + i) * 8); } }); }
  if (0) for (let i = 0; i < 6; i++) { const x = 13200 + i * 260; W4.fore.push({ x, f: (g, sx, t) => { g.save(); g.translate(sx, 1180); g.scale(1.9, 1.9); drawFigure(g, { t, head: 'band', armF: { u: 0.55, f: 2.3 }, itemF: 'spear', itemS: 'shield', walk: t * 4 + i, stride: 0.3, seed: i }); g.restore(); } }); }
}
function layerDraw(g, list, camX, par, t, pad = 900) { const off = camX * par; for (const e of list) { const sx = e.x - off; if (sx < -pad || sx > W + pad) continue; e.f(g, sx, t); } }
function drawRoyalPanel(g, x0, t, P = P0) {
  const w = W4.royal.w, top = 86, bot = 900;
  g.save(); g.lineJoin = 'round';
  g.fillStyle = '#d8bf8e'; g.fillRect(x0, top, w, bot - top);
  texOverlay(g, TEX.papyrus, 0.9, x0, 0, 1, 'multiply', [x0, top, w, bot - top]);
  blockBorder(g, x0 - 26, top - 26, w + 52, 26, false, 26); blockBorder(g, x0 - 26, top, 26, bot - top, true, 26); blockBorder(g, x0 + w, top, 26, bot - top, true, 26);
  khekher(g, x0 - 26, top - 80, w + 52, 54);
  wingedSun(g, x0 + w / 2, top + 70, w * 0.86, P);
  // pharaoh enthroned facing the arriving torchbearer (left)
  g.save(); g.translate(x0 + w * 0.66, 880); g.beginPath(); g.rect(-190, 0, 330, 20); fs(g, P.gold, P.ink, 3); g.scale(2.25, 2.25); drawSeated(g, { t, flip: true, head: 'nemes', armB: { u: 1.15, f: 1.6 }, itemB: 'crook', armF: { u: 0.65, f: 1.55 } }); g.restore();
  // falcon guardian behind the throne
  drawGlyph(g, 'falcon', x0 + w * 0.9, 400, 160, 'paint');
  // offering table and glyph columns
  g.save(); g.translate(x0 + w * 0.3, 880); g.beginPath(); g.moveTo(-40, 0); g.lineTo(-16, -10); g.lineTo(-16, -110); g.lineTo(16, -110); g.lineTo(16, -10); g.lineTo(40, 0); g.closePath(); fs(g, P.gold, P.ink, 3); g.beginPath(); g.rect(-80, -122, 160, 12); fs(g, P.terra, P.ink, 3); for (let i = 0; i < 4; i++) drawGlyph(g, ['lotus', 'loaf', 'basket', 'lotus'][i], -54 + i * 36, -150, 48, 'paint'); g.restore();
  for (let c2 = 0; c2 < 3; c2++) { const gx = x0 + 70 + c2 * 70; for (let k = 0; k < 6; k++) drawGlyph(g, GLYPH_SET[(c2 * 5 + k * 3) % 13], gx, 220 + k * 66, 50, 'paint'); }
  g.fillStyle = P.ink; g.fillRect(x0, 880, w, 6);
  g.restore();
}
function s4(g, t) {
  const tA = Math.min(t, TF), cam = camX4(t), vcam = (camX4(t + 0.02) - camX4(t - 0.02)) / 0.04;
  // match-cut from the mural: start framed exactly like scene 3's last shot, then pull back to reveal the world
  const mk = E.inOut(seg(t, 37.9, 40.6)), Z3 = 0.98, zoom = lerp(TB.s * Z3 / 1.55, 1, mk);
  g.save(); g.translate(lerp(960 - 260 * Z3, 640, mk), lerp(540 + 420 * Z3, 900, mk)); g.scale(zoom, zoom); g.translate(-640, -900);
  // sky
  const pyr = seg(cam, 5600, 7000) * (1 - seg(cam, 9200, 10200) * 0.5);
  const sk = g.createLinearGradient(0, 0, 0, 660); sk.addColorStop(0, mixHex('#7c3f1c', '#5e2c14', pyr)); sk.addColorStop(0.55, mixHex('#cf8d3c', '#d98a32', pyr)); sk.addColorStop(1, mixHex('#f2cd88', '#ffd890', pyr)); g.fillStyle = sk; g.fillRect(0, 0, W, 700);
  const sunX = 1380 - cam * 0.04, sunY = 380 + 60 * (1 - pyr);
  g.save(); g.globalCompositeOperation = 'lighter'; const sg = g.createRadialGradient(sunX, sunY, 0, sunX, sunY, 520); sg.addColorStop(0, 'rgba(255,220,140,0.55)'); sg.addColorStop(1, 'rgba(255,170,60,0)'); g.fillStyle = sg; g.fillRect(0, 0, W, 800);
  g.globalAlpha = 0.08 + 0.1 * pyr; for (let i = 0; i < 14; i++) { const a = -Math.PI + i / 13 * Math.PI + Math.sin(tA * 0.1) * 0.02; g.fillStyle = '#ffe2a0'; g.beginPath(); g.moveTo(sunX, sunY); g.lineTo(sunX + Math.cos(a - 0.03) * 1600, sunY + Math.sin(a - 0.03) * 1600); g.lineTo(sunX + Math.cos(a + 0.03) * 1600, sunY + Math.sin(a + 0.03) * 1600); g.fill(); } g.restore();
  g.beginPath(); g.arc(sunX, sunY, 110, 0, 7); fs(g, '#e9b14e', P0.ink, 3); g.beginPath(); g.arc(sunX, sunY, 80, 0, 7); g.fillStyle = '#f6d27c'; g.fill();
  // far
  g.fillStyle = '#e3bd7c'; g.beginPath(); g.moveTo(0, 700); for (let x = 0; x <= W; x += 40) g.lineTo(x, 632 - 22 * noise1((x + cam * 0.22) * 0.004) - 14 * noise1((x + cam * 0.22) * 0.011 + 5)); g.lineTo(W, 820); g.lineTo(0, 820); g.fill();
  layerDraw(g, W4.far, cam, 0.22, tA);
  g.fillStyle = 'rgba(242,207,140,0.35)'; g.fillRect(0, 560, W, 140);
  // mid
  g.fillStyle = '#d0a465'; g.beginPath(); g.moveTo(0, 780); for (let x = 0; x <= W; x += 40) g.lineTo(x, 762 - 16 * noise1((x + cam * 0.55) * 0.006 + 2)); g.lineTo(W, 1080); g.lineTo(0, 1080); g.fill();
  layerDraw(g, W4.mid, cam, 0.55, tA, 1100);
  // light shafts in colonnade
  const col = 1 - seg(cam, 1500, 2600); if (col > 0) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++) { const x = 60 + i * 270 + 135 - cam * 0.55; g.fillStyle = `rgba(255,214,150,${0.09 * col})`; g.beginPath(); g.moveTo(x - 40, 120); g.lineTo(x + 40, 120); g.lineTo(x + 180, 900); g.lineTo(x + 40, 900); g.fill(); } g.restore(); }
  // soldiers (par .75)
  const so = cam * 0.75, march = Math.max(0, tA - 54) * 90;
  for (const s of W4.sold) { const sx = s.x - so + march; if (sx < -200 || sx > W + 200) continue;
    for (const rk of [0, 1]) { g.save(); g.translate(sx + rk * 30, 846 - rk * 14); g.scale(0.92, 0.92); if (rk === 0) g.filter = 'none'; drawFigure(g, { t: tA, head: 'band', bandCol: rk ? 'turq' : 'terra', walk: (march / 150) * Math.PI * 2 + s.i * 0.0 + rk * 0.3, stride: 0.34, armF: s.ban && rk === 0 ? { u: 2.6, f: 3.0 } : { u: 0.6, f: 2.4 }, itemF: s.ban && rk === 0 ? 'banner' : 'spear', bannerCol: s.i % 12 === 2 ? 'turq' : 'terra', bannerGlyph: ['ankh', 'eye', 'scarab', 'djed'][s.i % 4], itemS: 'shield', shieldCol: rk ? 'turq' : 'terra', seed: s.i * 2 + rk, wind: 1.2 }); g.restore(); } }
  // main ground
  const gg = g.createLinearGradient(0, 880, 0, 1030); gg.addColorStop(0, '#b98a4f'); gg.addColorStop(1, '#8e6334'); g.fillStyle = gg; g.fillRect(0, 900, W, 130);
  if (cam < 2600) { g.strokeStyle = 'rgba(60,35,15,0.35)'; g.lineWidth = 2; for (let k = 0; k < 4; k++) { const y = 912 + k * 30; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); for (let x = -((cam * (1 + k * 0.1)) % 180); x < W; x += 180) { g.beginPath(); g.moveTo(x + k * 40, y); g.lineTo(x + k * 40, y + 30); g.stroke(); } } }
  g.fillStyle = P0.ink; g.fillRect(0, 898, W, 5);
  layerDraw(g, W4.main, cam, 1, tA);
  drawRoyalPanel(g, W4.royal.x - cam, tA);
  // procession
  for (const p of W4.proc) { const px = p.x0 + Math.max(0, tA - 55.5) * 150 - cam; if (px < -200 || px > W + 200) continue; g.save(); g.translate(px, 900); g.scale(1.4, 1.4); drawFigure(g, { t: tA, head: p.head, long: p.head === 'priest', walk: Math.max(0, tA - 55.5) * 150 / 1.4 / 140 * Math.PI * 2 + p.seed, stride: 0.3, armF: p.it === 'jar' || p.it === 'tray' ? { u: 2.65, f: 3.05 } : { u: 1.5, f: 2.55 }, itemF: p.it, poleAng: 0.08, seed: p.seed, bannerCol: p.seed % 2 ? 'turq' : 'terra', wind: 1 }); g.restore(); }
  // torchbearer — our guide
  const v = clamp(vcam / 380), sx = 640;
  const wOff = tbState(37.95).walk - camX4(37.95) / 282 * Math.PI * 2;
  const tb = { t: t < TF ? t : TF, armF: TB_ARM1, itemF: 'torch', torchAng: 0.2, walk: cam / 282 * Math.PI * 2 + wOff, stride: lerp(0.36, 0.5 * v + 0.0001, seg(t, 38.2, 39.5)), out: {}, flame: 1 };
  if (v < 0.02) { tb.walk = null; }
  // freeze / flicker / extinguish
  if (t >= TF) { tb.walk = null; if (t > 62.35 && t < 62.75) { tb.t = t; tb.flame = 0.55 + 0.45 * Math.abs(Math.sin((t - 62.35) * 22)); } else if (t >= 62.75) tb.flame = Math.max(0, 1 - E.in(seg(t, 63.05, 63.4))) ; }
  g.save(); g.translate(sx, 900); g.scale(1.55, 1.55); drawFigure(g, tb); g.restore();
  layerDraw(g, W4.fore, cam, 1.5, tA, 600);
  // glyph transitions
  for (const [t0, n] of GLY4) { const q = t - t0; if (q < 0 || q > 2.0) continue; const gx = 1360, gy = 340;
    if (q < 0.95) { const a = E.out(seg(q, 0, 0.5)); g.save(); g.globalCompositeOperation = 'lighter'; g.filter = 'blur(14px)'; drawGlyph(g, n, gx, gy, 260 * (0.92 + 0.08 * a), 'glow', { color: `rgba(255,200,110,${0.6 * a})`, extra: 6 }); g.filter = 'none'; drawGlyph(g, n, gx, gy, 260 * (0.92 + 0.08 * a), 'glow', { color: `rgba(255,232,170,${0.85 * a})` }); g.restore(); }
    if (q > 0.8) { const d = E.out(seg(q, 0.8, 2.0)); g.save(); g.globalCompositeOperation = 'lighter'; const pts = ASSET.gpts[n]; for (let i = 0; i < pts.length; i += 2) { const p = pts[i], h1 = hash(i * 1.37), x = gx - 160 + p[0] + d * (140 + h1 * 380), y = gy - 160 + p[1] - d * (60 + hash(i * 2.1) * 160) + Math.sin(d * 6 + i) * 10 * d; g.fillStyle = `rgba(255,${210 + (h1 * 40) | 0},130,${(1 - d) * 0.9})`; g.fillRect(x, y, 2.4, 2.4); } g.restore(); }
  }
  // mural frame: this world is still painted
  g.restore();
  khekher(g, 0, -6, W, 44); blockBorder(g, 0, 36, W, 18, false, 22); blockBorder(g, 0, 1028, W, 18, false, 22); g.fillStyle = PAL.terra; g.fillRect(0, 1046, W, 34); g.fillStyle = P0.ink; g.fillRect(0, 1046, W, 3);
  texOverlay(g, TEX.papyrus, 0.32, -cam, 0, 1);
  // dust & atmosphere
  dust(g, tA, 80, { seed: 33, alpha: 0.35, size: 2, drift: [-30, -6], frozen: t >= TF });
  // dusk + torch-only light at the royal panel, then darkness
  const dusk = seg(t, 59.0, 61.0), fp = tb.out.flame || { x: 700, y: 560 };
  if (dusk > 0) { const k = tb.flame; const amb = lerp(1, 0.33, dusk) * (t > 63.0 ? lerp(1, 0.05, seg(t, 63.05, 63.45)) : 1); darkness(g, [{ x: fp.x, y: fp.y, r: 1300 * k * (t < TF ? 0.95 + 0.05 * noise1(t * 7) : 1), k: k }], amb); }
  // smoke wisp after extinguish
  const sm = seg(t, 63.3, 64.6); if (sm > 0 && sm < 1) { g.save(); for (let i = 0; i < 14; i++) { const y = fp.y - sm * 160 - i * 9, x = fp.x + Math.sin(sm * 5 + i * 0.8) * (6 + i * 2); g.fillStyle = `rgba(120,100,80,${0.12 * (1 - sm) * (1 - i / 14)})`; g.beginPath(); g.arc(x, y, 6 + i * 1.5, 0, 7); g.fill(); } g.restore(); }
}

// ============================== SCENE 5 — everything stops / pull back ==============================
function royalFrame() {
  if (ASSET.royalFrame) return ASSET.royalFrame;
  const c = mkCanvas(W, H), g = c.getContext('2d'); s4(g, 61.0); ASSET.royalFrame = c; return c;
}
function s5(g, t) {
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  const RF = royalFrame();
  if (t < 65.35) { // flash reveals the frozen world, rushing away into the pyramid
    const q = seg(t, 64.6, 65.35), z = Math.exp(lerp(0, Math.log(0.12), E.in(q)));
    const flash = Math.exp(-(t - 64.6) * 7);
    g.save(); g.globalAlpha = clamp(0.35 + flash); g.translate(960, 560); g.scale(z, z); g.drawImage(RF, -960, -560); g.restore();
    g.fillStyle = `rgba(0,0,0,${0.55 - 0.45 * flash})`; g.fillRect(0, 0, W, H);
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,214,150,${0.5 * flash})`; g.fillRect(0, 0, W, H); g.restore();
    if (q > 0.5) { g.save(); g.globalAlpha = seg(q, 0.5, 1); drawCorridor(g, t, 34.3, { bright: 0.5, royal: RF, royalK: 0.6 }); g.restore(); }
  } else if (t < 67.05) {
    const q = seg(t, 65.35, 67.05), camZ = lerp(34.3, -0.2, E.inOut(q));
    drawCorridor(g, t, camZ, { bright: 0.55 + 0.4 * q, royal: RF, royalK: 0.6, streak: Math.sin(Math.PI * q) * 1.4 });
  } else { // out through the opening into daylight
    const A = ASSET.wall, q = seg(t, 67.05, 68.0), z = Math.exp(lerp(Math.log(30), Math.log(1.35), E.outQuint(q)));
    g.save(); g.translate(960, 540); g.scale(z, z); g.translate(-A.gapX, -700); g.drawImage(A.c, 0, 0, A.WW, A.WH); g.restore();
    g.save(); g.globalCompositeOperation = 'soft-light'; g.fillStyle = 'rgba(255,190,110,0.6)'; g.fillRect(0, 0, W, H); g.restore();
    g.fillStyle = `rgba(0,0,0,${0.6 * (1 - q)})`; g.fillRect(0, 0, W, H);
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,226,170,${E.in(seg(t, 67.5, 68.0))})`; g.fillRect(0, 0, W, H); g.restore();
  }
}

// ============================== SCENES 6–8 — the Pharaoh, the Eye, the logo ==============================
let ARMY, EYE, LOGO;
function buildExterior() {
  ARMY = []; const r = mulberry32(606);
  const rows = [700, 722, 748, 778, 812, 852, 898, 950, 1010];
  rows.forEach((y, ri) => {
    const s = 0.16 + Math.pow((y - 690) / 330, 1.25) * 0.72, sp = Math.max(17, 54 * s);
    for (const side of [-1, 1]) {
      const xin = side < 0 ? 960 - 230 - (y - 700) * 0.55 : 960 + 230 + (y - 700) * 0.55;
      const xout = side < 0 ? -60 : W + 60;
      let k = 0;
      for (let x = xin; side < 0 ? x > xout : x < xout; x += side * sp) {
        ARMY.push({ x: x + (r() - 0.5) * 3, y, s, flip: side > 0, ban: k % 7 === 3, seed: ri * 100 + k + (side > 0 ? 50 : 0), ri }); k++; if (k > 80) break;
      }
    }
  });
  ARMY.sort((a, b) => a.y - b.y);
  EYE = eyeStrokes(); EYE.forEach(s => { s.len = strokeLen(s.pts); });
  // logo target points
  LOGO = {};
  LOGO.draw = (g, al = 1) => { g.save(); g.globalAlpha = al; g.font = '700 150px Cinzel'; g.letterSpacing = '16px'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText('LEAD CS 13.0', 968, 500); g.restore(); };
  LOGO.pts = CLEAN ? (() => { const p = []; for (let i = 0; i < 2600; i++) { const a = i / 2600 * Math.PI * 2; p.push([960 + Math.cos(a) * 640 * (1 + 0.02 * Math.sin(a * 9)), 520 + Math.sin(a) * 250]); } return p; })() : samplePoints(W, H, g => LOGO.draw(g), 4);
  // eye points in screen space (camera static from 82.4)
  const eyePts = []; for (const s of EYE) { const n = Math.max(20, Math.round(s.len * 300)); for (let i = 0; i < n; i++) { const p = s.pts[Math.floor(i / n * (s.pts.length - 1))]; const e = eyeToScreen(p); eyePts.push([e[0] + (hash(i * 1.7 + s.len) - 0.5) * 10, e[1] + (hash(i * 3.1 + s.len) - 0.5) * 10]); } }
  LOGO.src = eyePts;
}
const EYE_C = [960, -380], EYE_S = 330, EYE_OX = -0.25;
function extCam(t) {
  let cx = 960, cy = 540, z = 1;
  const ent = [735, 560];
  if (t < 70.8) { const q = E.out(seg(t, 68, 70.8)); z = Math.exp(lerp(Math.log(4.2), 0, q)); cx = lerp(ent[0], 960, q); cy = lerp(ent[1], 540, q); }
  else { z = lerp(1, 1.04, seg(t, 70.8, 73.2)); }
  const p = E.inOut(seg(t, 73.2, 80.0)); z = lerp(z, 1.9, p); cx = lerp(cx, 965, p); cy = lerp(cy, 680, p);
  const u = E.inOut(seg(t, 79.9, 82.4)); z = lerp(z, 1.0, u); cy = lerp(cy, -330, u);
  return { cx, cy, z };
}
function eyeToScreen(p) { return [960 + (EYE_C[0] - 960) + (p[0] + EYE_OX) * EYE_S, 540 + (EYE_C[1] + 330) + p[1] * EYE_S]; }
function sExt(g, t) {
  const cam = extCam(t);
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  g.save(); g.translate(960, 540); g.scale(cam.z, cam.z); g.translate(-cam.cx, -cam.cy);
  // sky (extends high for the upward tilt)
  const sk = g.createLinearGradient(0, -1100, 0, 700); sk.addColorStop(0, '#1b120c'); sk.addColorStop(0.35, '#4a2412'); sk.addColorStop(0.62, '#a2541f'); sk.addColorStop(0.82, '#dc9a40'); sk.addColorStop(1, '#f6d58e'); g.fillStyle = sk; g.fillRect(-1200, -1400, W + 2400, 2200);
  // banded clouds
  g.save(); g.globalAlpha = 0.25; for (let i = 0; i < 7; i++) { const y = 80 + i * 55 - 260 * (i % 3), x = ((i * 530 + t * 8) % 3200) - 900; g.fillStyle = i % 2 ? '#f3c779' : '#c77a35'; g.beginPath(); g.ellipse(x, y, 520, 12 + i * 2, 0, 0, 7); g.fill(); } g.restore();
  // sun
  const sx = 430, sy = 360;
  g.save(); g.globalCompositeOperation = 'lighter'; const sg = g.createRadialGradient(sx, sy, 0, sx, sy, 800); sg.addColorStop(0, 'rgba(255,226,150,0.7)'); sg.addColorStop(0.3, 'rgba(255,180,80,0.25)'); sg.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = sg; g.fillRect(-600, -600, 2400, 1600);
  g.globalAlpha = 0.07; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2 + t * 0.01; g.fillStyle = '#ffe6a8'; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + Math.cos(a - 0.025) * 2400, sy + Math.sin(a - 0.025) * 2400); g.lineTo(sx + Math.cos(a + 0.025) * 2400, sy + Math.sin(a + 0.025) * 2400); g.fill(); } g.restore();
  g.beginPath(); g.arc(sx, sy, 120, 0, 7); fs(g, '#eab04c', P0.ink, 3); g.beginPath(); g.arc(sx, sy, 92, 0, 7); g.fillStyle = '#fbdc8a'; g.fill();
  // distant dunes + pyramids
  g.fillStyle = '#e8c486'; g.beginPath(); g.moveTo(-800, 720); for (let x = -800; x <= W + 800; x += 40) g.lineTo(x, 668 - 26 * noise1(x * 0.003) - 10 * noise1(x * 0.01 + 3)); g.lineTo(W + 800, 760); g.lineTo(-800, 760); g.fill();
  drawPyramid(g, 190, 690, 380, 230, { courses: 20, lw: 2, haze: 0.4, ridge: 0.14 });
  drawPyramid(g, 1720, 692, 420, 250, { courses: 20, lw: 2, haze: 0.4, ridge: 0.1 });
  const eyeGlow = seg(t, 81.2, 83.5) * (1 - seg(t, 85.5, 87));
  const pyo = { courses: 44, lw: 3.4, ridge: 0.1, entrance: true, blocks: true, lit: '#e6be70', shade: '#a2703c', entrance: [735, 560] };
  drawPyramid(g, 960, 705, 1320, 540, pyo);
  // capstone gleam
  g.save(); g.globalCompositeOperation = 'lighter'; const cg = g.createRadialGradient(960, 168, 0, 960, 168, 160 + 260 * eyeGlow); cg.addColorStop(0, `rgba(255,236,170,${0.6 + 0.4 * eyeGlow})`); cg.addColorStop(1, 'rgba(255,200,100,0)'); g.fillStyle = cg; g.fillRect(500, -300, 920, 900); g.restore();
  // ground
  const gg = g.createLinearGradient(0, 690, 0, 1100); gg.addColorStop(0, '#d9ae6a'); gg.addColorStop(1, '#a8743e'); g.fillStyle = gg; g.fillRect(-1200, 700, W + 2400, 900);
  g.fillStyle = 'rgba(255,230,180,0.18)'; g.beginPath(); g.moveTo(930, 708); g.lineTo(990, 708); g.lineTo(1320, 1100); g.lineTo(600, 1100); g.fill();
  g.strokeStyle = 'rgba(90,55,20,0.25)'; g.lineWidth = 1.5; for (let k = 0; k < 12; k++) { const y = 712 + Math.pow(k / 12, 1.8) * 390, hw = 40 + (y - 708) * 0.94; g.beginPath(); g.moveTo(960 - hw, y); g.lineTo(960 + hw, y); g.stroke(); }
  g.fillStyle = 'rgba(246,213,142,0.35)'; g.fillRect(-1200, 640, W + 2400, 90);
  // the army
  const tt = t;
  for (const a of ARMY) {
    if (a.y > 1000 && Math.abs(a.x - 960) < 380) continue;
    g.save(); g.translate(a.x, a.y); g.fillStyle = 'rgba(70,40,15,0.22)'; g.beginPath(); g.ellipse(a.flip ? -10 * a.s : 10 * a.s, 0, 30 * a.s, 6 * a.s, 0, 0, 7); g.fill(); g.scale(a.s, a.s);
    drawFigure(g, { t: tt, flip: a.flip, head: 'band', bandCol: a.ri % 2 ? 'turq' : 'terra', aF: 0.12, aB: -0.08, armF: a.ban ? { u: 2.6, f: 3.0 } : { u: 0.55, f: 2.45 }, itemF: a.ban ? 'banner' : 'spear', spearAng: 0.04 + Math.sin(tt * 0.8 + a.seed) * 0.015, itemS: a.s > 0.3 ? 'shield' : null, shieldCol: a.ri % 2 ? 'turq' : 'terra', bannerCol: a.seed % 2 ? 'turq' : 'terra', bannerGlyph: ['ankh', 'eye', 'scarab', 'djed', 'sun'][a.seed % 5], seed: a.seed, wind: 1.1, lw: a.s < 0.3 ? 3.4 : 2.4 });
    g.restore();
  }
  // royal procession: fan-bearers, palanquin, Pharaoh
  for (const [x, flip] of [[600, false], [1320, true]]) { g.save(); g.translate(x, 1030); g.scale(1.02, 1.02); drawFigure(g, { t, flip, head: 'priest', long: true, armF: { u: 1.5, f: 2.6 }, itemF: 'fan', poleAng: 0.15, seed: x }); g.restore(); }
  const BS = 0.82, BY = 1012, poleY = BY - 208 * BS;
  const bearer = (x, dark) => { g.save(); g.translate(x, BY - (dark ? 6 : 0)); g.scale(BS, BS); drawFigure(g, { t, head: 'wig', aF: 0.2, aB: -0.14, armF: { u: 2.72, f: 3.08 }, armB: { u: 2.55, f: 3.0 }, P: dark ? Object.assign({}, P0, { skin: P0.skin2, linen: P0.linen2 }) : P0 }); g.restore(); };
  bearer(790, true); bearer(1150, true);
  g.lineCap = 'round'; g.beginPath(); g.moveTo(700, poleY); g.lineTo(1225, poleY); g.lineWidth = 11; g.strokeStyle = P0.ink; g.stroke(); g.lineWidth = 7; g.strokeStyle = P0.gold; g.stroke();
  // palanquin + canopy + throne + Pharaoh
  const PS = 1.55, raise = E.inOut(seg(t, 76.0, 77.6));
  g.save(); g.translate(955, poleY - 4); g.scale(PS, PS);
  g.beginPath(); g.rect(-90, -8, 180, 14); fs(g, P0.gold, P0.ink, 2.6); g.fillStyle = P0.turq; for (let x = -84; x < 84; x += 12) g.fillRect(x, -5, 6, 8);
  for (const px of [-82, 82]) { g.beginPath(); g.rect(px - 4, -290, 8, 282); fs(g, P0.gold, P0.ink, 2.2); g.fillStyle = P0.turq; for (let y = -280; y < -10; y += 22) g.fillRect(px - 4, y, 8, 8); }
  g.beginPath(); g.rect(-98, -308, 196, 20); fs(g, P0.gold, P0.ink, 2.6); blockBorder(g, -98, -300, 196, 8, false, 12);
  for (let x = -92; x <= 92; x += 10) { g.beginPath(); g.moveTo(x - 3, -308); g.quadraticCurveTo(x - 4, -320, x, -324); g.quadraticCurveTo(x + 4, -320, x + 3, -308); fs(g, P0.gold2, P0.ink, 1.2); }
  const ph = { t, head: 'nemes', armB: { u: 1.15, f: 1.6 }, itemB: 'crook', armF: { u: lerp(0.62, 2.55, raise), f: lerp(1.55, 2.72, raise) }, point: raise > 0.55, out: {} };
  drawSeated(g, ph);
  g.restore();
  bearer(705, false); bearer(1205, false);
  // royal glow on Pharaoh during push-in
  const halo = seg(t, 73.5, 78);
  if (halo > 0) { g.save(); g.globalCompositeOperation = 'lighter'; const hg = g.createRadialGradient(965, 560, 0, 965, 560, 320); hg.addColorStop(0, `rgba(255,210,130,${0.22 * halo})`); hg.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = hg; g.fillRect(600, 300, 800, 600); g.restore(); }
  // sky darkens, Eye of Horus forms
  const dk = seg(t, 80.0, 83.0) * 0.6;
  if (dk > 0) { const dg = g.createLinearGradient(0, -900, 0, 700); dg.addColorStop(0, `rgba(10,6,4,${dk})`); dg.addColorStop(0.7, `rgba(10,6,4,${dk * 0.6})`); dg.addColorStop(1, 'rgba(10,6,4,0)'); g.fillStyle = dg; g.fillRect(-1200, -1400, W + 2400, 2100); }
  g.restore();
  // ---- screen space from here (camera static after 82.4) ----
  const drawP = seg(t, 81.0, 83.1), burst = 84.2;
  if (t >= 81.0 && t < burst + 0.25) {
    const toS = p => { const wx = EYE_C[0] + (p[0] + EYE_OX) * EYE_S, wy = EYE_C[1] + p[1] * EYE_S; return [960 + (wx - cam.cx) * cam.z, 540 + (wy - cam.cy) * cam.z]; };
    const grow = 1 + 0.25 * E.in(seg(t, 83.2, burst)), bright = 0.75 + 0.25 * seg(t, 83.0, burst) + 0.4 * seg(t, burst - 0.15, burst);
    const ec = toS([-EYE_OX, 0]);
    g.save(); g.globalCompositeOperation = 'lighter';
    const hg = g.createRadialGradient(ec[0], ec[1], 0, ec[0], ec[1], 900 * grow); hg.addColorStop(0, `rgba(255,200,110,${0.28 * drawP * bright})`); hg.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = hg; g.fillRect(0, 0, W, H);
    const total = EYE.reduce((a, s) => a + s.len, 0); let acc = 0; const lim = E.inOut(drawP) * total;
    for (const pass of [0, 1]) {
      acc = 0;
      for (const s of EYE) {
        const take = clamp((lim - acc) / s.len); acc += s.len; if (take <= 0) continue;
        g.beginPath(); const n = Math.max(2, Math.floor(s.pts.length * take)); for (let i = 0; i < n; i++) { let [x, y] = toS(s.pts[i]); x = ec[0] + (x - ec[0]) * grow; y = ec[1] + (y - ec[1]) * grow; i ? g.lineTo(x, y) : g.moveTo(x, y); }
        g.lineCap = 'round'; g.lineJoin = 'round';
        if (pass === 0) { g.filter = 'blur(16px)'; g.strokeStyle = `rgba(255,170,60,${0.8 * bright})`; g.lineWidth = s.w * EYE_S * 1.9; g.stroke(); g.filter = 'none'; }
        else { g.strokeStyle = `rgba(255,226,150,${bright})`; g.lineWidth = s.w * EYE_S; g.stroke(); g.strokeStyle = `rgba(255,252,235,${0.7 * bright})`; g.lineWidth = s.w * EYE_S * 0.3; g.stroke(); if (s.fill && take >= 1) { g.fillStyle = `rgba(255,214,130,${0.7 * bright})`; g.fill(); } }
      }
    }
    // sparkle along the drawing head
    for (let i = 0; i < 40; i++) { const h = hash(i * 5.7 + Math.floor(t * 24)); g.fillStyle = `rgba(255,240,200,${0.6 * drawP * (1 - seg(t, 83, 84))})`; g.fillRect(ec[0] + (hash(i * 2.2) - 0.5) * 900, ec[1] + (hash(i * 9.4) - 0.5) * 420, 2 + h * 2, 2 + h * 2); }
    g.restore();
    if (t > burst - 0.1) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,230,170,${0.55 * (1 - seg(t, burst, burst + 0.5))})`; g.fillRect(0, 0, W, H); g.restore(); }
  }
  // obsidian end plate
  const ob = E.inOut(seg(t, 85.4, 87.2));
  if (ob > 0) { g.fillStyle = `rgba(23,21,18,${ob})`; g.fillRect(0, 0, W, H); endPlate(g, t, ob); }
  // particles: eye → swirl → logo
  if (t >= burst) particles(g, t, burst);
  if (t >= 86.9) logo(g, t);
}
function endPlate(g, t, ob) {
  g.save(); g.globalAlpha = ob;
  const rg = g.createRadialGradient(960, 520, 0, 960, 520, 1000); rg.addColorStop(0, 'rgba(70,46,20,0.55)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(0, 0, W, H);
  g.globalAlpha = ob * 0.09; wingedSun(g, 960, 520, 1500, { ink: '#C99B42', gold: '#171512', turq: '#171512', terra: '#171512', gold2: '#171512' });
  g.globalAlpha = ob * 0.35; g.strokeStyle = '#C99B42'; g.lineWidth = 1.5; g.strokeRect(70, 70, W - 140, H - 140); g.strokeRect(84, 84, W - 168, H - 168);
  g.globalAlpha = ob * 0.12; for (let k = 0; k < 18; k++) { drawGlyph(g, GLYPH_SET[k % 13], 140, 150 + k * 44, 30, 'glow', { color: '#C99B42' }); drawGlyph(g, GLYPH_SET[(k + 5) % 13], W - 140, 150 + k * 44, 30, 'glow', { color: '#C99B42' }); }
  g.restore();
  dust(g, t, 70, { seed: 77, alpha: 0.4 * ob, size: 1.6, drift: [4, -10] });
}
function particles(g, t, t0) {
  const src = LOGO.src, tgt = LOGO.pts, N = tgt.length, cx = 960, cy = 470;
  const fade = CLEAN ? 1 - seg(t, 87.6, 88.6) : 1 - seg(t, 87.55, 88.3);
  if (fade <= 0) return;
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < N; i++) {
    const s = src[(i * 7) % src.length], h = hash(i * 1.913), h2 = hash(i * 7.31);
    const q = t - t0, sw = E.out(clamp(q / 1.9));
    const ang = sw * (2.2 + h * 1.6) + Math.sin(q * 2 + i) * 0.03, rad = 1 + 0.55 * Math.sin(Math.PI * clamp(q / 2.2)) * (0.4 + h), ex = q * 40 * (h2 - 0.5);
    const dx = s[0] - cx, dy = s[1] - cy;
    let x = cx + (dx * Math.cos(ang) - dy * Math.sin(ang)) * rad + ex, y = cy + (dx * Math.sin(ang) + dy * Math.cos(ang)) * rad * 0.8;
    const w = E.inOut(seg(t, 85.7 + h * 0.6, 87.3 + h * 0.25));
    const T = tgt[i]; const cu = Math.sin(Math.PI * w) * 120 * (h2 - 0.5);
    x = lerp(x, T[0], w) + cu; y = lerp(y, T[1], w) - cu * 0.5;
    const a = (0.55 + 0.45 * Math.sin(t * 9 + i)) * fade, sz = 1.6 + h * 2.2 * (1 - w * 0.5);
    g.fillStyle = `rgba(255,${200 + (h * 50) | 0},${110 + (h2 * 60) | 0},${a})`; g.fillRect(x - sz / 2, y - sz / 2, sz, sz);
  }
  g.restore();
}
function logo(g, t) {
  const a = E.out(seg(t, 87.15, 87.9));
  if (!CLEAN) {
    // metallic wordmark with shimmer
    const c = ASSET.logoC || (ASSET.logoC = mkCanvas(W, H)), d = c.getContext('2d');
    d.clearRect(0, 0, W, H); d.save(); d.font = '700 150px Cinzel'; d.letterSpacing = '16px'; d.textAlign = 'center'; d.textBaseline = 'middle';
    const lg = d.createLinearGradient(0, 420, 0, 580); lg.addColorStop(0, '#fbe7a8'); lg.addColorStop(0.42, '#d9ab50'); lg.addColorStop(0.5, '#a8772c'); lg.addColorStop(0.62, '#e2b75c'); lg.addColorStop(1, '#8a6424'); d.fillStyle = lg; d.fillText('LEAD CS 13.0', 968, 500);
    d.globalCompositeOperation = 'source-atop'; const sh = seg(t, 88.45, 89.35); if (sh > 0 && sh < 1) { const x = lerp(200, 1800, E.inOut(sh)); const s2 = d.createLinearGradient(x - 160, 0, x + 160, 0); s2.addColorStop(0, 'rgba(255,255,255,0)'); s2.addColorStop(0.5, 'rgba(255,250,225,0.95)'); s2.addColorStop(1, 'rgba(255,255,255,0)'); d.fillStyle = s2; d.save(); d.transform(1, 0, -0.35, 1, 180, 0); d.fillRect(x - 200, 380, 400, 260); d.restore(); }
    d.restore();
    const pulse = 1 + 0.012 * Math.exp(-Math.max(0, t - 88.5) * 5) * (t > 88.5 ? 1 : 0);
    g.save(); g.translate(960, 500); g.scale(pulse, pulse); g.translate(-960, -500);
    g.globalAlpha = a; g.filter = 'blur(18px)'; g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * 0.55; g.drawImage(c, 0, 0); g.filter = 'none'; g.globalCompositeOperation = 'source-over'; g.globalAlpha = a; g.drawImage(c, 0, 0);
    g.restore();
    drawTitle(g, 'LEADERSHIP DEVELOPMENT SEMINAR', 960, 618, 30, E.out(seg(t, 87.5, 88.3)), { ls: 12, glow: 10, orn: 90 });
    drawTitle(g, 'AIESEC IN UNIVERSITY OF MORATUWA', 960, 372, 22, E.out(seg(t, 87.7, 88.5)) * 0.85, { ls: 9, glow: 8, weight: 400 });
  }
  drawTitle(g, 'SOMETHING LEGENDARY IS ABOUT TO BEGIN.', 960, 880, 34, E.out(seg(t, 88.0, 88.9)), { ls: 8, glow: 16, blur: (1 - E.out(seg(t, 88.0, 88.9))) * 5 });
  // final shimmer sparks
  const fs2 = seg(t, 88.5, 90); if (fs2 > 0) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 60; i++) { const h = hash(i * 3.3), q = seg(fs2, h * 0.6, h * 0.6 + 0.4); if (q <= 0 || q >= 1) continue; const x = 300 + hash(i * 8.1) * 1320, y = 420 + hash(i * 4.4) * 170; const s = Math.sin(Math.PI * q) * 9; g.fillStyle = `rgba(255,240,200,${Math.sin(Math.PI * q)})`; g.fillRect(x - s / 2, y - 0.75, s, 1.5); g.fillRect(x - 0.75, y - s / 2, 1.5, s); } g.restore(); }
}

// ============================== master timeline ==============================
function cross(g, fa, fb, k) {
  if (k <= 0) return fa(g); if (k >= 1) return fb(g);
  fa(g); BG.setTransform(1, 0, 0, 1, 0, 0); BG.globalAlpha = 1; BG.globalCompositeOperation = 'source-over'; BG.filter = 'none'; fb(BG); g.save(); g.globalAlpha = k; g.drawImage(BUF, 0, 0); g.restore();
}
function render(t) {
  const g = G; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none';
  if (t < 10) s1(g, t);
  else if (t < 18.4) s2wall(g, t);
  else if (t < 22.3) s2corr(g, t);
  else if (t < 22.9) cross(g, g2 => s2corr(g2, t), g2 => s3(g2, t), E.inOut(seg(t, 22.3, 22.9)));
  else if (t < 37.5) s3(g, t);
  else if (t < 38.4) cross(g, g2 => s3(g2, t), g2 => s4(g2, t), E.inOut(seg(t, 37.5, 38.4)));
  else if (t < 64.6) s4(g, t);
  else if (t < 68.0) s5(g, t);
  else { sExt(g, t); if (t < 69.0) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,226,170,${1 - E.out(seg(t, 68, 69.0))})`; g.fillRect(0, 0, W, H); g.restore(); } }
  // film finish: grade, grain, vignette
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none';
  vignette(g, 0.55);
  g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.09; g.drawImage(TEX.grain[Math.floor(t * 24) % TEX.grain.length], 0, 0, W, H); g.restore();
  if (t > 89.75) { g.fillStyle = `rgba(0,0,0,${seg(t, 89.75, 90) * 0.0})`; g.fillRect(0, 0, W, H); }
}

async function init() {
  await Promise.all([document.fonts.load('600 54px Cinzel'), document.fonts.load('700 150px Cinzel'), document.fonts.load('400 22px Cinzel')]);
  buildTextures(); buildGlyphs(); buildWall(); buildMural(); buildGlyphPoints(); buildWorld4(); buildExterior();
  BUF = mkCanvas(W, H); BG = BUF.getContext('2d');
  royalFrame();
  window.READY = true;
}
window.renderFrame = t => { render(t); return true; };
window.addEventListener('load', () => init().then(() => {
  if (/play/.test(location.search) || !navigator.webdriver) { const t0 = performance.now(), st = parseFloat((location.search.match(/t=([\d.]+)/) || [])[1] || 0); const loop = () => { const t = st + (performance.now() - t0) / 1000; render(t % DURATION); requestAnimationFrame(loop); }; loop(); }
}));
