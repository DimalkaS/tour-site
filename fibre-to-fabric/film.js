// FIBRE TO FABRIC — one timeline for the whole 60 s film (120 BPM: beat 0.5 s, bar 2 s).
// render(t) draws film second t; ?a=&b= renders a span of it, ?nocap=1 hides the captions.
(function () {
  const { W, H, E, PAL, clamp, lerp, inv, rgba, mix, CELL } = G;
  const F = G.F, CREAM = G.CREAM, LINT = G.LINT, LINT2 = G.LINT2, SEED = G.SEED;
  const FULL = 60;
  const ST = { x: 1290, y: 490, r: 350 };          // the stage disc: every pictogram lives on it
  const TX = 130;                                   // the text column

  // ───────── shot list (film seconds) ─────────
  const SHOTS = [
    { t0: 0.0, kind: 'shirt' },
    { t0: 3.0, kind: 'push' },
    { t0: 9.5, kind: 'chap', i: 0 },
    { t0: 11.5, kind: 'grow' },
    { t0: 16.5, kind: 'pick' },
    { t0: 19.5, kind: 'chap', i: 1 },
    { t0: 21.5, kind: 'gin' },
    { t0: 24.5, kind: 'card' },
    { t0: 29.0, kind: 'spin' },
    { t0: 34.0, kind: 'chap', i: 2 },
    { t0: 36.0, kind: 'weave' },
    { t0: 43.0, kind: 'dye' },
    { t0: 49.0, kind: 'wall' },
    { t0: 55.0, kind: 'end' },
  ];
  SHOTS.forEach((s, i) => (s.t1 = i + 1 < SHOTS.length ? SHOTS[i + 1].t0 : FULL));
  const TRANS = { 9.5: 'quarter', 11.5: 'rows', 16.5: 'slide', 19.5: 'cols', 21.5: 'rows', 24.5: 'slide', 29.0: 'quarter', 34.0: 'cols', 36.0: 'rows', 43.0: 'flip', 49.0: 'rows' };
  const CHAP = [
    { pk: 'leaf', set: 'field', n: '01', name: 'FIELD', sub: 'grow · pick', seed: 11 },
    { pk: 'gold', set: 'mill', n: '02', name: 'MILL', sub: 'gin · card · spin', seed: 23 },
    { pk: 'madder', set: 'loom', n: '03', name: 'LOOM', sub: 'weave · dye', seed: 37 },
  ];
  const STEPS = [
    { t0: 11.5, name: 'GROW', pk: 'leaf' }, { t0: 16.5, name: 'PICK', pk: 'leaf' }, { t0: 21.5, name: 'GIN', pk: 'gold' },
    { t0: 24.5, name: 'CARD', pk: 'gold' }, { t0: 29.0, name: 'SPIN', pk: 'teal' }, { t0: 36.0, name: 'WEAVE', pk: 'madder' }, { t0: 43.0, name: 'DYE', pk: 'indigo' },
  ];
  // push-in levels of the prologue: [start, end] of each push
  const PUSH = [[3.1, 4.0], [5.0, 5.9], [6.9, 7.8]];
  // weave: shuttle pass end times (on beats; double time from 40)
  const PASSES = [36.5, 37.5, 38.5, 39.5, 40.0, 40.5, 41.0, 41.5, 42.0, 42.5];

  // ───────── sound / cue events (film seconds) ─────────
  const EV = [
    { t: 0.0, type: 'open' }, { t: 0.0, type: 'title' }, { t: 2.5, type: 'target' },
    ...PUSH.map(([a]) => ({ t: a, type: 'push' })), ...PUSH.map(([, b]) => ({ t: b, type: 'land' })),
    { t: 8.5, type: 'seed' }, { t: 9.5, type: 'quarter' }, { t: 9.5, type: 'chapter' },
    { t: 11.5, type: 'rows' }, { t: 12.0, type: 'land_soft' }, { t: 12.5, type: 'sprout' }, { t: 13.0, type: 'leaf' }, { t: 13.5, type: 'leaf' },
    { t: 14.0, type: 'bud' }, { t: 15.5, type: 'burst' }, { t: 15.75, type: 'burst_s' }, { t: 16.0, type: 'burst_s' },
    { t: 16.5, type: 'slide' }, ...[17.0, 17.5, 18.0, 18.5].map((t) => ({ t, type: 'pick' })),
    { t: 19.5, type: 'cols' }, { t: 19.5, type: 'chapter' },
    { t: 21.5, type: 'rows' }, { t: 22.0, type: 'hopper' }, { t: 22.5, type: 'hopper' }, ...[22.5, 23.0, 23.5, 24.0].map((t) => ({ t, type: 'seeddrop' })),
    { t: 24.5, type: 'slide' }, ...[25.0, 25.5, 26.0, 26.5, 27.0, 27.5, 28.0, 28.5].map((t) => ({ t, type: 'brush' })),
    { t: 29.0, type: 'quarter' }, ...[29.0, 31.0, 33.0].map((t) => ({ t, type: 'whirr' })),
    { t: 34.0, type: 'cols' }, { t: 34.0, type: 'chapter' },
    { t: 36.0, type: 'rows' }, ...PASSES.map((t) => ({ t, type: 'shuttle' })), ...PASSES.map((t) => ({ t: t + 0.12, type: 'beat_reed' })),
    { t: 43.0, type: 'flipT' }, { t: 43.5, type: 'drop' }, { t: 44.0, type: 'splash' }, { t: 44.5, type: 'rise' },
    { t: 46.0, type: 'drip' }, { t: 46.5, type: 'drip' }, ...[47.0, 47.25, 47.5].map((t) => ({ t, type: 'swatch' })),
    { t: 49.0, type: 'rows' }, { t: 49.0, type: 'pull' }, ...[51.0, 51.25, 51.5, 51.75, 52.0, 52.25, 52.5].map((t, i) => ({ t, type: 'tile', i })),
    { t: 53.0, type: 'collapse' }, { t: 54.0, type: 'shirt_pop' }, { t: 55.0, type: 'end' },
  ];

  // ───────── helpers ─────────
  const rowDrift = (t, seed, sp = 26, amp = 22) => (j) => (j % 2 ? 1 : -1) * t * sp + Math.sin(j * 1.7 + seed) * amp;
  const bandBuf = G.canvas();
  function bg(ctx, pk, seed, set, lt, o = {}) {
    const P = PAL[pk];
    ctx.fillStyle = P.t[2]; ctx.fillRect(0, 0, W, H);
    G.drawPattern(ctx, G.pattern(pk, seed, { spread: o.spread ?? 0.42, density: o.density ?? 0.42, set }), o.offs || rowDrift(lt, seed, o.sp ?? 26));
  }
  function stageDisc(ctx, col, lt, x = ST.x, y = ST.y, r = ST.r) {
    G.disc(ctx, x, y, r, col);
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
    const sx = x - r * 1.6 + E.o3(inv(0.1, 2.6, lt)) * r * 3.2;
    const g = ctx.createLinearGradient(sx - r * 0.5, y - r, sx + r * 0.5, y + r);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.09)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    ctx.restore();
  }
  const clipDisc = (ctx, r = ST.r) => { ctx.beginPath(); ctx.arc(ST.x, ST.y, r, 0, Math.PI * 2); ctx.clip(); };
  // the stage and its pictogram arrive as horizontal bands sliding into register from alternating sides
  function assemble(ctx, lt, draw, d0 = 0, dur = 0.45) {
    const asm = inv(d0, d0 + dur, lt);
    if (asm >= 1) { draw(ctx); return; }
    if (asm <= 0) return;
    const b = bandBuf.getContext('2d'); b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, W, H);
    draw(b);
    const bh = 54;
    for (let j = 0; j * bh < H; j++) {
      const d = (j % 2 ? 1 : -1) * (90 + 160 * G.hash(j + 5)) * (1 - E.oExp(clamp(asm * 1.25 - (j % 5) * 0.04)));
      ctx.drawImage(bandBuf, 0, j * bh, W, bh, d, j * bh, W, bh);
    }
  }
  const pad2 = (n) => String(n).padStart(2, '0');
  function chip(ctx, x, y, text, fg, bg, p, px = 20) {
    if (p <= 0) return 0;
    ctx.save(); ctx.font = F.mono(px); ctx.letterSpacing = '3px'; ctx.textAlign = 'left';
    const tw = ctx.measureText(text).width + 30, h = Math.round(px * 2);
    ctx.fillStyle = bg; ctx.fillRect(x, y, tw * p, h);
    ctx.beginPath(); ctx.rect(x, y, tw * p, h); ctx.clip();
    ctx.fillStyle = fg; ctx.fillText(text, x + 15, y + px * 1.36);
    ctx.restore(); return tw;
  }
  // Title block: meta line, 1–2 title lines (mask slide-up), a heavy sub line, tag chip. y = first title baseline.
  function textBlock(ctx, lt, x, y, o) {
    const k = o.k || 1, d0 = o.d0 || 0, fg = o.fg;
    const lines = Array.isArray(o.title) ? o.title : [o.title];
    let px = o.px;
    ctx.save(); ctx.font = F.en(900, px); ctx.letterSpacing = -0.02 * px + 'px';
    const wmax = Math.max(...lines.map((l) => ctx.measureText(l).width)); ctx.restore();
    const maxW = o.maxW || 740;
    if (wmax > maxW) px = Math.floor(px * maxW / wmax);
    const lh = o.lh || px * 0.92;
    if (o.meta) G.typeText(ctx, o.meta, x + 4, y - px * 0.74 - 34, F.mono(22), rgba(fg, 0.75), inv(d0, d0 + 0.35 * k, lt), { ls: '3px' });
    lines.forEach((ln, i) => G.maskText(ctx, ln, x - px * 0.03, y + i * lh, F.en(900, px), fg, inv(d0 + 0.08 * i * k, d0 + (0.5 + 0.08 * i) * k, lt), { ls: -0.02 * px + 'px' }));
    let yy = y + (lines.length - 1) * lh;
    if (o.sub) { yy += (o.spx || 58) + 26; G.maskText(ctx, o.sub, x, yy, F.en(800, o.spx || 58), fg, inv(d0 + 0.16 * k, d0 + 0.66 * k, lt), { ls: '0px' }); }
    if (o.tag) chip(ctx, x, yy + 34, o.tag, o.tagFg, o.tagBg || fg, E.oExp(inv(d0 + 0.25 * k, d0 + 0.6 * k, lt)));
    return px;
  }

  // ───────── 1 · one shirt (0–3) ─────────
  function shirtLevel(ctx) {                          // level A of the push: the shirt on its disc (drawn inside the disc)
    ctx.fillStyle = PAL.night.t[3]; ctx.fillRect(ST.x - ST.r, ST.y - ST.r, ST.r * 2, ST.r * 2);
    G.shirt(ctx, ST.x, ST.y - 10, 175, CREAM, LINT2);
  }
  const TARGET_A = [ST.x + 40, ST.y + 60];
  function shirt(ctx, t) {
    const lt = t, P = PAL.night;
    bg(ctx, 'night', 5, 'loom', lt);
    assemble(ctx, lt, (c) => { stageDisc(c, P.t[3], lt); c.save(); clipDisc(c); shirtLevel(c); c.restore(); }, 0.0, 0.45);
    textBlock(ctx, lt, TX, 470, { title: ['ONE', 'SHIRT'], px: 230, fg: P.fg, meta: 'A COTTON T-SHIRT', d0: 0.05 });
    // the target cell on the chest: a gold square that ticks in on 2.5
    const p = E.oExp(inv(2.5, 2.8, t));
    if (p > 0) {
      const s = 70 * (1.6 - 0.6 * p);
      ctx.strokeStyle = rgba(PAL.night.accent, p); ctx.lineWidth = 6; ctx.strokeRect(TARGET_A[0] - s / 2, TARGET_A[1] - s / 2, s, s);
    }
  }

  // ───────── 2 · push in: fabric → yarn → fibre → seed (3–9.5) ─────────
  function fabricLevel(ctx) {                         // level B: a plain weave, one weft-over cell at the disc centre
    const k = 70, bw = 56, R = ST.r + k;
    ctx.fillStyle = PAL.night.t[1]; ctx.fillRect(ST.x - R, ST.y - R, R * 2, R * 2);
    const n = Math.ceil(R / k) + 1;
    for (let i = -n; i <= n; i++) G.rrect(ctx, ST.x + i * k - bw / 2, ST.y - R, bw, R * 2, bw / 2, CREAM);       // warp
    for (let j = -n; j <= n; j++) G.rrect(ctx, ST.x - R, ST.y + j * k - bw / 2, R * 2, bw, bw / 2, LINT2);       // weft
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) if ((((i + j) % 2) + 2) % 2 === 1)                 // warp over
      G.rrect(ctx, ST.x + i * k - bw / 2, ST.y + j * k - bw / 2 - 8, bw, bw + 16, bw / 2, CREAM);
  }
  function yarnLevel(ctx, t) {                        // level C: one yarn, twisted plies scrolling
    const R = ST.r + 20;
    ctx.fillStyle = PAL.night.t[2]; ctx.fillRect(ST.x - R, ST.y - R, R * 2, R * 2);
    G.strand(ctx, ST.x - R - 200, ST.y - 300, ST.x + R + 200, ST.y - 300, 180, PAL.night.t[3], PAL.night.t[4], t * 0.6);
    G.strand(ctx, ST.x - R - 200, ST.y + 300, ST.x + R + 200, ST.y + 300, 180, PAL.night.t[3], PAL.night.t[4], -t * 0.6);
    G.strand(ctx, ST.x - R - 200, ST.y, ST.x + R + 200, ST.y, 240, CREAM, LINT2, t * 0.8, 1.1);
  }
  function fibreLevel(ctx, t) {                       // level D: loose fibres that gather back onto a seed
    const R = ST.r + 20;
    ctx.fillStyle = PAL.night.t[1]; ctx.fillRect(ST.x - R, ST.y - R, R * 2, R * 2);
    const m = E.io3(inv(8.3, 9.1, t)), N = 16;
    for (let f = 0; f < N; f++) {
      const r = G.rng(f * 31 + 7), y0 = ST.y + (f - (N - 1) / 2) * 42 + (r() - 0.5) * 20, ph = r() * 6, amp = 10 + r() * 14;
      const ang = (f / N) * Math.PI * 2 + 0.2, col = f === 9 ? PAL.night.accent : f % 3 ? CREAM : LINT2;
      ctx.strokeStyle = col; ctx.lineWidth = f === 9 ? 13 : 10; ctx.lineCap = 'round'; ctx.beginPath();
      for (let u = 0; u <= 1.0001; u += 0.05) {
        const hx = ST.x - R * 1.05 + u * R * 2.1, hy = y0 + Math.sin(u * 7 + ph + t * 1.4) * amp;
        const rr = 50 + u * 230, rx = ST.x + Math.cos(ang + Math.sin(u * 3 + ph) * 0.12) * rr, ry = ST.y + Math.sin(ang + Math.sin(u * 3 + ph) * 0.12) * rr;
        const x = lerp(hx, rx, m), y = lerp(hy, ry, m);
        u ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
    const sp = E.oBack(inv(8.5, 8.85, t), 1.4);
    if (sp > 0) G.seed(ctx, ST.x, ST.y + 8, 52 * sp, SEED, -0.5);
  }
  const LEVELS = [(c) => shirtLevel(c), (c) => fabricLevel(c), (c, t) => yarnLevel(c, t), (c, t) => fibreLevel(c, t)];
  const TARGETS = [[TARGET_A, 70], [[ST.x, ST.y], 70], [[ST.x, ST.y], 90]];
  // draw level B inside a cell of level A, pushing until the cell fills the disc
  function pushInto(ctx, t, e, a, b) {
    const [tg, cell] = TARGETS[a], D = ST.r * 2;
    const s = Math.pow(D / cell, e), cx = lerp(tg[0], ST.x, e), cy = lerp(tg[1], ST.y, e);
    ctx.save(); clipDisc(ctx);
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-tg[0], -tg[1]); LEVELS[a](ctx, t); ctx.restore();
    const half = (cell * s) / 2;
    ctx.beginPath(); ctx.roundRect(cx - half, cy - half, half * 2, half * 2, 12 * (1 - e)); ctx.clip();
    const k = (cell * s) / D;
    ctx.translate(cx, cy); ctx.scale(k, k); ctx.translate(-ST.x, -ST.y); LEVELS[b](ctx, t);
    ctx.restore();
    if (e < 0.98) { const hh = half; ctx.strokeStyle = rgba(PAL.night.accent, 1 - e); ctx.lineWidth = 6; ctx.strokeRect(cx - hh, cy - hh, hh * 2, hh * 2); }
  }
  const LABELS = [{ t: 3.4, w: 'FABRIC', x: '×20' }, { t: 5.3, w: 'YARN', x: '×200' }, { t: 6.6, w: 'FIBRE', x: '×2000' }];
  function push(ctx, t) {
    const lt = t - 3, P = PAL.night;
    bg(ctx, 'night', 5, 'loom', t);
    stageDisc(ctx, P.t[3], t);
    let lvl = 0;
    for (let i = 0; i < PUSH.length; i++) if (t >= PUSH[i][1]) lvl = i + 1;
    const cur = PUSH.findIndex(([a, b]) => t >= a && t < b);
    if (cur >= 0) pushInto(ctx, t, E.ioExp(inv(PUSH[cur][0], PUSH[cur][1], t)), cur, cur + 1);
    else { ctx.save(); clipDisc(ctx); LEVELS[lvl](ctx, t); ctx.restore(); }
    // the list builds: FABRIC / YARN / FIBRE, each with its magnification
    LABELS.forEach((L, i) => {
      const y = 330 + i * 190, p = inv(L.t, L.t + 0.5, t);
      G.maskText(ctx, L.w, TX - 6, y, F.en(900, 168), P.fg, p, { ls: '-3px' });
      chip(ctx, TX, y + 22, L.x, P.t[1], P.accent, E.oExp(inv(L.t + 0.2, L.t + 0.5, t)), 20);
      if (i < 2) G.hair(ctx, TX, y + 84, 560, rgba(P.fg, 0.25), E.oExp(inv(L.t + 0.4, L.t + 0.9, t)));
    });
  }

  // ───────── chapter cards ─────────
  function chap(ctx, t, i) {
    const c = CHAP[i], P = PAL[c.pk], lt = t - [9.5, 19.5, 34.0][i];
    const beats = Math.floor(lt / 0.5);
    ctx.fillStyle = P.t[2]; ctx.fillRect(0, 0, W, H);
    G.drawPattern(ctx, G.pattern(c.pk, c.seed, { spread: 1, density: 0.6, set: c.set }), (j) => (j % 2 ? 1 : -1) * (beats * CELL / 4 + E.oExp(inv(0, 0.2, lt % 0.5)) * CELL / 4) + j * 37);
    const blk = P.fg === CREAM ? P.t[0] : G.INK, fg = P.fg === CREAM ? CREAM : PAL.gold.t[4];
    const bw = E.ioExp(inv(0, 0.3, lt)) * 900;
    ctx.fillStyle = blk; ctx.fillRect(0, 360, bw, 1080 - 360 - 230);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 360, bw, 490); ctx.clip();
    textBlock(ctx, lt, TX, 640, { title: c.name, px: 250, fg, meta: 'CHAPTER ' + c.n, sub: c.sub, spx: 52, d0: 0.0, k: 0.6 });
    ctx.restore();
  }

  // ───────── 01 · grow (11.5–16.5) ─────────
  function plant(ctx, x, yb, h, P, g, leaves, bolls) {       // g = growth 0..1 of the stem
    if (g <= 0) return;
    const top = yb - h * g;
    G.seg(ctx, [x, yb], [x, top], 16, P.t[0]);
    leaves.forEach(([u, side, L, p]) => { if (p > 0 && g > u) G.leaf(ctx, x, yb - h * u, L * p, side < 0 ? Math.PI + 0.55 : -0.55, P.t[1], P.t[0]); });
    bolls.forEach(([bx, by, s, o, sc]) => { if (sc > 0) G.boll(ctx, bx, by, s * sc, o, P.t[0], LINT); });
    return top;
  }
  function grow(ctx, t) {
    const lt = t - 11.5, P = PAL.leaf;
    bg(ctx, 'leaf', 13, 'field', lt);
    const soil = ST.y + 170;
    assemble(ctx, lt, (c) => {
      stageDisc(c, P.t[3], lt);
      c.save(); clipDisc(c); c.fillStyle = P.t[0]; c.fillRect(ST.x - ST.r, soil, ST.r * 2, ST.r);
      for (let i = 0; i < 9; i++) G.disc(c, ST.x - 300 + i * 75, soil + 60 + (i % 2) * 40, 9, P.t[1]);
      c.restore();
    }, 0.0, 0.4);
    if (lt >= 0.4) {
      ctx.save(); clipDisc(ctx);
      // the seed falls and lands on 12.0
      const fall = inv(11.5, 12.0, t);
      if (t < 12.6) G.seed(ctx, ST.x, lerp(ST.y - 380, soil - 4, fall * fall), 26, SEED, -0.5);
      const g = E.o3(inv(12.5, 14.0, t)), h = 330;
      const lp = (a) => E.oExp(inv(a, a + 0.35, t));
      const bud = E.oExp(inv(14.0, 14.35, t)), burst = (a) => (t < a ? 0 : E.oBack(inv(a, a + 0.3, t), 1.6));
      plant(ctx, ST.x, soil, h, P, g,
        [[0.3, -1, 120, lp(13.0)], [0.3, 1, 120, lp(13.0)], [0.6, -1, 100, lp(13.5)], [0.6, 1, 100, lp(13.5)]],
        [[ST.x, soil - h - 30, 62, burst(15.5), bud], [ST.x - 110, soil - h * 0.62 - 20, 40, burst(15.75), bud], [ST.x + 110, soil - h * 0.62 - 20, 40, burst(16.0), bud]]);
      if (g > 0) { G.seg(ctx, [ST.x, soil - h * 0.55], [ST.x - 110, soil - h * 0.62], 10, P.t[0]); G.seg(ctx, [ST.x, soil - h * 0.55], [ST.x + 110, soil - h * 0.62], 10, P.t[0]); }
      ctx.restore();
    }
    textBlock(ctx, lt, TX, 470, { title: 'GROW', px: 240, fg: P.fg, meta: 'STEP 01 / 07', sub: 'seed to boll', tag: '≈ 5 MONTHS', tagFg: P.t[0], d0: 0.5 });
  }

  // ───────── 02 · pick (16.5–19.5) ─────────
  const PICKS = [[17.0, -1], [17.5, 1], [18.0, 0], [18.5, -1]];
  function pick(ctx, t) {
    const lt = t - 16.5, P = PAL.leaf;
    bg(ctx, 'leaf', 13, 'field', t - 11.5);
    stageDisc(ctx, P.t[3], lt);
    ctx.save(); clipDisc(ctx);
    const soil = ST.y + 110;
    ctx.fillStyle = P.t[0]; ctx.fillRect(ST.x - ST.r, soil, ST.r * 2, ST.r);
    const xs = [ST.x - 210, ST.x, ST.x + 210];
    xs.forEach((x, k) => {
      plant(ctx, x, soil, 200, P, 1, [[0.35, -1, 70, 1], [0.35, 1, 70, 1]], []);
      for (let b = 0; b < 3; b++) {
        const bx = x + (b - 1) * 55, by = soil - 200 - 10 + Math.abs(b - 1) * 40;
        const pk = PICKS.find(([tt, px]) => px === k - 1 && b === 1);
        const gone = pk && t >= pk[0];
        G.boll(ctx, bx, by, 34, gone ? 0.0001 : 1, P.t[0], LINT);
        if (gone) G.disc(ctx, bx, by, 12, P.t[0]);
      }
    });
    // picked bolls arc into the basket, landing on the beat
    const bk = [ST.x, ST.y + 200];
    PICKS.forEach(([tt, k]) => {
      const p = inv(tt - 0.45, tt, t);
      if (p <= 0 || p >= 1) return;
      const sx = xs[k + 1], sy = soil - 210, x = lerp(sx, bk[0], p), y = lerp(sy, bk[1] - 30, p) - Math.sin(p * Math.PI) * 140;
      for (const [dx, dy] of [[-12, 4], [12, 4], [0, -10]]) G.disc(ctx, x + dx, y + dy, 16, LINT);
    });
    const n = PICKS.filter(([tt]) => t >= tt).length;
    for (let i = 0; i < n; i++) for (const [dx, dy] of [[-40, 0], [0, -14], [40, 0]]) G.disc(ctx, bk[0] + dx + (i % 2) * 18 - 9, bk[1] - 10 + dy - i * 9, 26, LINT);
    G.basket(ctx, bk[0], bk[1], 130, G.INK, P.t[1]);
    ctx.restore();
    textBlock(ctx, lt, TX, 470, { title: 'PICK', px: 240, fg: P.fg, meta: 'STEP 02 / 07', sub: 'by hand or machine', d0: 0.3, k: 0.8 });
  }

  // ───────── 03 · gin (21.5–24.5) ─────────
  function gin(ctx, t) {
    const lt = t - 21.5, P = PAL.gold, ink = P.fg;
    bg(ctx, 'gold', 29, 'mill', lt);
    assemble(ctx, lt, (c) => stageDisc(c, P.t[4], lt), 0, 0.35);
    ctx.save(); clipDisc(ctx);
    const r1 = [ST.x - 70, ST.y - 10], r2 = [ST.x + 100, ST.y - 30];
    // hopper with seed cotton dropping in
    G.poly(ctx, [[ST.x - 230, ST.y - 250], [ST.x + 90, ST.y - 250], [ST.x + 10, ST.y - 110], [ST.x - 150, ST.y - 110]], P.t[0]);
    for (const td of [22.0, 22.5]) {
      const p = inv(td - 0.5, td, t), y = p < 1 ? lerp(ST.y - 420, ST.y - 200, p * p) : ST.y - 200;
      if (t > td + 0.5) continue;
      for (const [dx, dy] of [[-14, 0], [14, 0], [0, -14]]) G.disc(ctx, ST.x - 70 + dx, y + dy, 18, LINT);
      G.disc(ctx, ST.x - 70, y - 3, 6, SEED);
    }
    // rollers: saw roller pulls the lint, brush roller sweeps it off
    G.drum(ctx, r1[0], r1[1], 96, 28, ink, ink, t * 4, 0.2);
    G.disc(ctx, r1[0], r1[1], 30, P.t[3]);
    G.drum(ctx, r2[0], r2[1], 70, 18, P.t[0], P.t[0], -t * 6, 0.22);
    G.disc(ctx, r2[0], r2[1], 22, P.t[3]);
    // lint on the saw teeth and out to the right
    ctx.strokeStyle = LINT; ctx.lineWidth = 34; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(r1[0], r1[1], 118, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    const out = E.o3(inv(22.2, 24.4, t));
    if (out > 0) {
      ctx.lineWidth = 46; ctx.beginPath(); ctx.moveTo(r2[0] + 60, r2[1] + 10);
      for (let u = 0; u <= 1; u += 0.05) ctx.lineTo(r2[0] + 60 + u * 320 * out, r2[1] + 10 + Math.sin(u * 9 - t * 6) * 10 * u);
      ctx.stroke();
    }
    // seeds fall through the ribs onto a pile, one per beat
    const drops = [22.5, 23.0, 23.5, 24.0];
    drops.forEach((td, i) => {
      const p = inv(td - 0.35, td, t);
      for (let k = 0; k < 3; k++) {
        const x = r1[0] - 40 + k * 30 + i * 8, y0 = r1[1] + 110;
        if (p > 0 && p < 1) G.seed(ctx, x, lerp(y0, ST.y + 250 - i * 10, p * p), 13, SEED, 0.4 * k);
      }
    });
    const nPile = drops.filter((d) => t >= d).length;
    for (let i = 0; i < nPile * 5; i++) { const r = G.rng(i * 13 + 1); G.seed(ctx, r1[0] - 60 + r() * 130, ST.y + 262 - Math.floor(i / 5) * 18 - r() * 10, 13, SEED, r() * 3); }
    G.rrect(ctx, ST.x - 330, ST.y + 268, 660, 120, 0, P.t[0]);
    ctx.restore();
    textBlock(ctx, lt, TX, 470, { title: 'GIN', px: 240, fg: ink, meta: 'STEP 03 / 07', sub: 'fibre off the seed', d0: 0.3, k: 0.8 });
  }

  // ───────── 04 · card (24.5–29) ─────────
  function card(ctx, t) {
    const lt = t - 24.5, P = PAL.gold, ink = P.fg;
    bg(ctx, 'gold', 29, 'mill', t - 21.5);
    stageDisc(ctx, P.t[4], lt);
    ctx.save(); clipDisc(ctx);
    const pan = lerp(50, -50, E.io(inv(24.5, 29, t)));            // the lateral track
    ctx.translate(pan, 0);
    const D = [ST.x - 20, ST.y - 30], tk = [ST.x - 240, ST.y + 80], df = [ST.x + 200, ST.y + 70];
    // tangled tufts come in from the left, one per beat
    for (let i = 0; i < 12; i++) {
      const ta = 24.5 + i * 0.5, p = inv(ta - 1.6, ta, t);
      if (p <= 0 || p >= 1) continue;
      const r = G.rng(i * 17 + 3), x = lerp(ST.x - 560, tk[0] - 30, E.io(p)), y = tk[1] + 60 + (r() - 0.5) * 30;
      ctx.strokeStyle = LINT; ctx.lineWidth = 9; ctx.lineCap = 'round';
      for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(x + (r() - 0.5) * 50, y + (r() - 0.5) * 40, 12 + r() * 16, r() * 6, r() * 6 + 3 + r() * 2); ctx.stroke(); }
    }
    G.drum(ctx, tk[0], tk[1], 58, 16, P.t[0], P.t[0], -t * 5, 0.2);
    G.drum(ctx, D[0], D[1], 175, 64, ink, ink, t * 2.2, 0.08);
    // a cream film of fibre on the big drum
    ctx.strokeStyle = rgba(LINT, 0.95); ctx.lineWidth = 16;
    ctx.beginPath(); ctx.arc(D[0], D[1], 192, Math.PI * 0.55, Math.PI * 0.05 + Math.PI * 2, false); ctx.stroke();
    G.disc(ctx, D[0], D[1], 50, P.t[3]); G.drum(ctx, D[0], D[1], 26, 6, P.t[0], P.t[0], t * 2.2, 0.4);
    G.drum(ctx, df[0], df[1], 72, 22, P.t[0], P.t[0], -t * 3.5, 0.18);
    // the straight sliver comes out to the right: lengthwise lines scroll
    const sl = [df[0] + 70, df[1] + 40], len = 460;
    ctx.save(); ctx.beginPath(); ctx.roundRect(sl[0], sl[1] - 32, len, 64, 32); ctx.fillStyle = LINT; ctx.fill(); ctx.clip();
    for (let k = 0; k < 5; k++) for (let u = -1; u < 6; u++) {
      const x = sl[0] + ((u * 110 + t * 180 + k * 40) % 660) - 110;
      G.seg(ctx, [x, sl[1] - 22 + k * 11], [x + 70, sl[1] - 22 + k * 11], 3, LINT2);
    }
    ctx.restore();
    ctx.restore();
    textBlock(ctx, lt, TX, 470, { title: 'CARD', px: 240, fg: ink, meta: 'STEP 04 / 07', sub: 'combed into sliver', d0: 0.4 });
  }

  // ───────── 05 · spin (29–34) ─────────
  function spin(ctx, t) {
    const lt = t - 29, P = PAL.teal;
    bg(ctx, 'teal', 41, 'mill', lt, { sp: 12 });                 // a slower drift
    stageDisc(ctx, P.t[3], lt);
    ctx.save(); clipDisc(ctx);
    const drift = Math.sin(lt * 0.6) * 12;
    ctx.translate(drift, 0);
    // drafting rollers along a diagonal: the sliver gets thinner at each pair
    const pairs = [[ST.x - 260, ST.y - 230], [ST.x - 150, ST.y - 140], [ST.x - 40, ST.y - 50]];
    const th = [56, 32, 16];
    G.strand(ctx, ST.x - 460, ST.y - 390, pairs[0][0], pairs[0][1], th[0], LINT, LINT2, 0, 3);
    for (let i = 0; i < 2; i++) G.strand(ctx, pairs[i][0], pairs[i][1], pairs[i + 1][0], pairs[i + 1][1], th[i + 1], LINT, LINT2, 0, 3);
    pairs.forEach(([x, y], i) => {
      for (const s of [-1, 1]) G.drum(ctx, x + s * 30, y - s * 30, 26, 10, P.t[0], P.t[0], s * t * (4 + i * 2), 0.22);
    });
    // yarn from the last pair down to the bobbin, twisting fast
    const bob = [ST.x + 110, ST.y + 60];
    G.strand(ctx, pairs[2][0] + 10, pairs[2][1] + 10, bob[0], bob[1] - 150, 14, CREAM, P.t[1], t * 14, 0.8);
    // bobbin: spindle + wound yarn growing in diameter
    const fill = E.o3(inv(29.2, 33.8, t)), bw = lerp(56, 150, fill);
    G.rrect(ctx, bob[0] - 20, bob[1] - 210, 40, 420, 20, P.t[0]);
    ctx.save(); ctx.translate(bob[0], bob[1]); ctx.rotate(Math.PI / 2);
    G.strand(ctx, -140, 0, 140, 0, bw, CREAM, P.t[1], t * 10, 0.6);
    ctx.restore();
    // ring traveller circling the bobbin
    const a = t * 18;
    G.disc(ctx, bob[0] + Math.cos(a) * (bw / 2 + 26), bob[1] + 150 + Math.sin(a) * 10, 9, G.INK);
    G.rrect(ctx, bob[0] - 120, bob[1] + 148, 240, 10, 5, P.t[0]);
    ctx.restore();
    textBlock(ctx, lt, TX, 470, { title: 'SPIN', px: 240, fg: P.fg, meta: 'STEP 05 / 07', sub: 'draw thin, twist tight', d0: 0.4 });
  }

  // ───────── 06 · weave (36–43) ─────────
  function weave(ctx, t) {
    const lt = t - 36, P = PAL.madder;
    bg(ctx, 'madder', 43, 'loom', lt);
    stageDisc(ctx, P.t[3], lt);
    ctx.save(); clipDisc(ctx);
    const z = lerp(1, 1.28, E.io(inv(36, 43, t)));               // the push into the loom
    ctx.translate(ST.x, ST.y + 40); ctx.scale(z, z); ctx.translate(-ST.x, -ST.y - 40);
    const done = PASSES.filter((p) => t >= p).length, cur = PASSES.find((p) => t < p);
    const NW = 15, x0 = ST.x - 245, dx = 35, beamY = ST.y - 290, fell0 = ST.y + 250, rh = 16, rows = 2 + done * 3;
    const fell = fell0 - rows * rh;
    // cloth below the fell: plain weave rows
    for (let r = 0; r < rows; r++) {
      const y = fell0 - (r + 1) * rh;
      G.rrect(ctx, x0 - 18, y + 2, NW * dx + 2, rh - 4, (rh - 4) / 2, r % 2 ? LINT2 : CREAM);
      for (let i = 0; i < NW; i++) if ((i + r) % 2) G.rrect(ctx, x0 + i * dx - 6, y - 1, 12, rh + 2, 6, CREAM);
    }
    // warp from the beam to the fell; the shed opens: odd threads up, even down, swapping on every pass
    const shedP = (done % 2) ? 1 : -1, shedOpen = cur ? Math.sin(Math.PI * clamp(1 - (cur - t) / 0.5)) : 0;
    const hy = ST.y - 120;
    for (let i = 0; i < NW; i++) {
      const x = x0 + i * dx, off = (i % 2 ? 1 : -1) * shedP * 18 * (0.4 + 0.6 * shedOpen);
      ctx.strokeStyle = CREAM; ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, beamY); ctx.lineTo(x, hy + off); ctx.lineTo(x, fell); ctx.stroke();
    }
    G.seg(ctx, [x0 - 50, beamY], [x0 + NW * dx + 15, beamY], 34, P.t[0]);
    // heddle frames
    G.seg(ctx, [x0 - 40, hy - 16 * shedP], [x0 + NW * dx + 5, hy - 16 * shedP], 10, P.t[0]);
    G.seg(ctx, [x0 - 40, hy + 16 * shedP], [x0 + NW * dx + 5, hy + 16 * shedP], 10, P.t[1]);
    // reed (beater) thumps to the fell just after each pass
    const last = PASSES.filter((p) => t >= p).pop() || -9, bt = t - last;
    const beatY = lerp(fell - 70, fell - 8, bt < 0.12 ? 0 : bt < 0.2 ? E.o3((bt - 0.12) / 0.08) : 1 - E.io3(clamp((bt - 0.2) / 0.25)));
    G.seg(ctx, [x0 - 40, beatY], [x0 + NW * dx + 5, beatY], 14, P.t[0]);
    // shuttle travels across the open shed, landing on the beat
    if (cur) {
      const i = PASSES.indexOf(cur), dur = i > 0 ? Math.min(0.45, cur - PASSES[i - 1] - 0.05) : 0.45, p = E.ioExp(inv(cur - dur, cur, t));
      const dir = i % 2 ? -1 : 1, xa = dir > 0 ? x0 - 140 : x0 + NW * dx + 120, xb = dir > 0 ? x0 + NW * dx + 120 : x0 - 140, sx = lerp(xa, xb, p), sy = fell - 40;
      G.rrect(ctx, sx - 70, sy - 18, 140, 36, 18, G.INK); G.rrect(ctx, sx - 40, sy - 10, 80, 20, 10, PAL.gold.t[2]);
      if (p > 0) G.seg(ctx, [xa + dir * 70, sy], [sx, sy], 6, LINT2);
    }
    ctx.restore();
    textBlock(ctx, lt, TX, 470, { title: 'WEAVE', px: 240, fg: P.fg, meta: 'STEP 06 / 07', sub: 'warp × weft', tag: 'OVER · UNDER · AGAIN', tagFg: P.t[0], d0: 0.4 });
  }

  // ───────── 07 · dye (43–49) ─────────
  function clothRect(ctx, x, y, w, h, col, line) {
    G.rrect(ctx, x - w / 2, y, w, h, 10, col);
    ctx.save(); ctx.beginPath(); ctx.rect(x - w / 2, y, w, h); ctx.clip();
    for (let r = 0; r < h / 16; r++) for (let i = 0; i < w / 16; i++) if ((i + r) % 2) G.rrect(ctx, x - w / 2 + i * 16 + 3, y + r * 16 + 3, 10, 10, 3, line);
    ctx.restore();
  }
  function dye(ctx, t) {
    const lt = t - 43, P = PAL.indigo;
    bg(ctx, 'indigo', 47, 'loom', lt);
    stageDisc(ctx, P.t[3], lt);
    ctx.save(); clipDisc(ctx);
    const vatY = ST.y + 120, surf = vatY + 10;
    // the cloth: hangs, drops on 43.5 → 44.0, rises out dyed from 44.5
    const down = inv(43.5, 44.0, t), up = E.io3(inv(44.5, 45.6, t));
    const yHang = ST.y - 250, yIn = surf + 40;
    const y = t < 44.5 ? lerp(yHang, yIn, down * down) : lerp(yIn, yHang + 20, up);
    const dyed = t >= 44.5;
    G.seg(ctx, [ST.x - 170, y - 8], [ST.x + 170, y - 8], 14, G.INK);
    ctx.save(); if (!dyed) { ctx.beginPath(); ctx.rect(0, 0, W, surf); ctx.clip(); }
    clothRect(ctx, ST.x, y, 280, 230, dyed ? P.t[0] : CREAM, dyed ? P.t[1] : LINT2);
    ctx.restore();
    // vat
    ctx.fillStyle = P.t[1]; ctx.beginPath(); ctx.ellipse(ST.x, surf, 250, 26 + (t > 44 && t < 45 ? Math.sin((t - 44) * 30) * 6 * (45 - t) : 0), 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = G.INK; ctx.beginPath(); ctx.moveTo(ST.x - 270, surf); ctx.lineTo(ST.x + 270, surf); ctx.lineTo(ST.x + 230, ST.y + 330); ctx.lineTo(ST.x - 230, ST.y + 330); ctx.closePath(); ctx.fill();
    G.seg(ctx, [ST.x - 285, surf], [ST.x + 285, surf], 18, G.INK);
    // splash on 44.0
    const sp = inv(44.0, 44.7, t);
    if (sp > 0 && sp < 1) for (let k = 0; k < 9; k++) {
      const a = Math.PI * (0.15 + 0.7 * (k / 8)), v = 300 + (k % 3) * 80;
      G.drop(ctx, ST.x + Math.cos(a) * v * sp * -1, surf - Math.sin(a) * v * sp + 500 * sp * sp, 12 * (1 - sp * 0.5), P.t[4]);
    }
    // drips from the dyed cloth
    for (const td of [46.0, 46.5]) {
      const p = inv(td - 0.3, td + 0.25, t);
      if (p > 0 && p < 1) G.drop(ctx, ST.x - 60 + (td - 46) * 240, yHang + 20 + 230 + 10 + p * p * (surf - yHang - 250), 10, P.t[0]);
    }
    // finished swatches
    const sw = [P.t[0], PAL.madder.t[2], PAL.leaf.t[2]];
    sw.forEach((c, i) => { const p = E.oExp(inv(47.0 + i * 0.25, 47.3 + i * 0.25, t)); if (p > 0) clothRect(ctx, ST.x + 225 + (1 - p) * 120, ST.y - 190 + i * 84, 64, 64, c, G.mix(c, CREAM, 0.25)); });
    ctx.restore();
    textBlock(ctx, lt, TX, 470, { title: 'DYE', px: 240, fg: P.fg, meta: 'STEP 07 / 07', sub: 'washed and finished', d0: 0.5 });
  }

  // ───────── finale: the wall of seven, collapsing into the shirt (49–55) ─────────
  const TW = 360, TH = 300, GAP = 30;
  const tilePos = (i) => {
    const row = i < 4 ? 0 : 1, col = i < 4 ? i : i - 4, n = row ? 3 : 4, w = n * TW + (n - 1) * GAP;
    return [(W - w) / 2 + col * (TW + GAP), 190 + row * (TH + GAP)];
  };
  function tileIcon(ctx, i, cx, cy, P) {
    const d = P.t[0], l = LINT;
    if (i === 0) { G.seg(ctx, [cx, cy + 70], [cx, cy - 30], 10, d); G.leaf(ctx, cx, cy + 20, 60, Math.PI + 0.5, d); G.leaf(ctx, cx, cy + 20, 60, -0.5, d); G.boll(ctx, cx, cy - 50, 34, 0.0, d, l); }
    else if (i === 1) { G.boll(ctx, cx, cy - 30, 40, 1, d, l); G.basket(ctx, cx, cy + 40, 60, d, P.t[3]); }
    else if (i === 2) { G.drum(ctx, cx - 35, cy, 48, 16, P.fg, P.fg, 0, 0.2); G.drum(ctx, cx + 45, cy - 10, 34, 12, d, d, 0, 0.2); for (let k = 0; k < 3; k++) G.seed(ctx, cx - 50 + k * 22, cy + 75, 9, SEED); }
    else if (i === 3) { G.drum(ctx, cx - 20, cy, 62, 30, P.fg, P.fg, 0, 0.1); G.rrect(ctx, cx + 20, cy + 40, 80, 24, 12, l); }
    else if (i === 4) { G.rrect(ctx, cx - 8, cy - 90, 16, 180, 8, d); ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.PI / 2); G.strand(ctx, -60, 0, 60, 0, 70, l, P.t[1], 0, 0.6); ctx.restore(); }
    else if (i === 5) { for (let k = 0; k < 7; k++) G.seg(ctx, [cx - 66 + k * 22, cy - 80], [cx - 66 + k * 22, cy + 70], 6, l); for (let r = 0; r < 4; r++) G.seg(ctx, [cx - 80, cy + 20 + r * 16], [cx + 80, cy + 20 + r * 16], 8, r % 2 ? LINT2 : l); G.seg(ctx, [cx - 85, cy - 80], [cx + 85, cy - 80], 14, d); }
    else { clothRect(ctx, cx, cy - 70, 110, 80, P.t[0], P.t[1]); G.poly(ctx, [[cx - 85, cy + 20], [cx + 85, cy + 20], [cx + 70, cy + 85], [cx - 70, cy + 85]], G.INK); }
  }
  function drawTile(ctx, i, x, y) {
    const s = STEPS[i], P = PAL[s.pk];
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, TW, TH); ctx.clip();
    G.rrect(ctx, x, y, TW, TH, 0, P.t[2]);
    G.disc(ctx, x + TW * 0.66, y + TH * 0.52, 118, P.fg === CREAM ? P.t[3] : P.t[4]);
    tileIcon(ctx, i, x + TW * 0.66, y + TH * 0.52, P);
    ctx.save(); ctx.font = F.mono(20); ctx.letterSpacing = '3px'; ctx.fillStyle = rgba(P.fg, 0.8); ctx.fillText(pad2(i + 1), x + 24, y + 44);
    ctx.font = F.en(900, 46); ctx.letterSpacing = '-1px'; ctx.fillStyle = P.fg; ctx.fillText(s.name, x + 22, y + TH - 28); ctx.restore();
    ctx.restore();
  }
  function endStage(ctx, lt, pop = 1) {
    const P = PAL.night;
    stageDisc(ctx, P.t[4], lt);
    if (pop > 0) { ctx.save(); ctx.translate(ST.x, ST.y); ctx.scale(pop, pop); ctx.translate(-ST.x, -ST.y); G.shirt(ctx, ST.x, ST.y - 10, 175, PAL.indigo.t[4], PAL.indigo.t[2]); ctx.restore(); }
  }
  function wall(ctx, t) {
    const lt = t - 49;
    bg(ctx, 'night', 61, 'loom', t);
    // the pull back: start inside tile 07, end on the whole wall
    const [x7, y7] = tilePos(6), c7 = [x7 + TW / 2, y7 + TH / 2];
    const e = E.ioExp(inv(49.0, 50.8, t)), z = Math.pow(W / TW * 1.05, 1 - e);
    const fx = lerp(c7[0], W / 2, e), fy = lerp(c7[1], 190 + (2 * TH + GAP) / 2, e);
    const col = E.io3(inv(53.0, 54.0, t));
    if (t < 54.05) {
      ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-fx, -fy);
      for (let i = 0; i < 7; i++) {
        let [x, y] = tilePos(i);
        const ci = clamp(col * 1.3 - i * 0.045);                   // tiles collapse to one point, staggered
        const show = i === 6 || t >= 51.0 + i * 0.25 - 0.0001 || e > 0.98 && t >= 51 + i * 0.25;
        const pin = i === 6 ? 1 : E.oExp(inv(51.0 + i * 0.25, 51.25 + i * 0.25, t));
        if (!(i === 6 || pin > 0)) continue;
        const k = (1 - ci) * (i === 6 ? 1 : 0.7 + 0.3 * pin);
        const cx = lerp(x + TW / 2, ST.x, E.io3(ci)), cy = lerp(y + TH / 2, ST.y, E.io3(ci));
        if (k <= 0.01) continue;
        ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k); ctx.translate(-TW / 2, -TH / 2); drawTile(ctx, i, 0, 0); ctx.restore();
      }
      ctx.restore();
    }
    if (t >= 53.6) {
      const pop = t < 54.0 ? 0 : E.oBack(inv(54.0, 54.35, t), 1.5);
      const dp = E.oExp(inv(53.6, 54.0, t));
      ctx.save(); ctx.translate(ST.x, ST.y); ctx.scale(dp, dp); ctx.translate(-ST.x, -ST.y); endStage(ctx, lt, pop); ctx.restore();
    }
  }

  // ───────── end card (55–60) ─────────
  function endCard(ctx, t) {
    const lt = t - 55, P = PAL.night;
    // rows stop one by one
    const offs = (j) => { const stop = 55.6 + j * 0.45; const tt = Math.min(t, stop) + Math.max(0, 1 - Math.exp(-(t - stop) * 3)) * 0.3; return (j % 2 ? 1 : -1) * tt * 26 + Math.sin(j * 1.7 + 61) * 22; };
    bg(ctx, 'night', 61, 'loom', t, { offs });
    endStage(ctx, 6, 1);
    textBlock(ctx, lt, TX, 420, { title: ['FIBRE', 'TO FABRIC'], px: 180, fg: P.fg, meta: 'SEVEN STEPS · ONE SEED', sub: 'the story of a cotton shirt', spx: 50, d0: 0.25 });
  }

  // ───────── HUD + captions ─────────
  function palAt(t) {
    if (t < 9.5) return PAL.night;
    if (t < 19.5) return PAL.leaf;
    if (t < 29) return PAL.gold;
    if (t < 34) return PAL.teal;
    if (t < 43) return PAL.madder;
    if (t < 49) return PAL.indigo;
    return PAL.night;
  }
  const CHS = [[0, 'PROLOGUE'], [9.5, 'CH.01   FIELD'], [19.5, 'CH.02   MILL'], [34.0, 'CH.03   LOOM'], [49.0, 'FINALE']];
  function stepAt(t) { let s = -1; STEPS.forEach((x, i) => { if (t >= x.t0) s = i; }); return t >= 49 ? 7 : s; }
  function hud(ctx, t, P) {
    if (t >= 55) { if (t > 57.5) return; ctx.save(); ctx.globalAlpha = 1 - E.io(inv(55, 57.5, t)); }
    else ctx.save();
    const fg = P.fg, ch = CHS.filter((c) => c[0] <= t).pop(), st = stepAt(t);
    ctx.font = F.mono(17); ctx.letterSpacing = '3px'; ctx.fillStyle = rgba(fg, 0.8); ctx.textAlign = 'left';
    ctx.fillText('FIBRE → FABRIC', 64, 70);
    const sc = t < PUSH[0][1] ? '×1' : t < PUSH[1][1] ? '×20' : t < PUSH[2][1] ? '×200' : '×2000';
    ctx.fillText(t < 9.5 ? 'COTTON   ' + sc : 'COTTON', 64, 96);
    ctx.textAlign = 'right';
    ctx.fillText(ch[1], W - 64, 70);
    ctx.fillText(st >= 0 && st < 7 ? 'STEP ' + pad2(st + 1) + ' / 07' : st === 7 ? 'ALL 07' : 'SEED → SHIRT', W - 64, 96);
    const x0 = 64, x1 = W - 64, y = H - 50;
    for (let i = 0; i < 7; i++) {
      const x = lerp(x0, x1, i / 6);
      const now = i === st, done = st === 7 || i < st;
      const tickOut = t >= 55 ? 1 - E.oExp(inv(55.3 + i * 0.25, 55.6 + i * 0.25, t)) : 1;
      ctx.fillStyle = rgba(fg, (now ? 1 : done ? 0.75 : 0.28) * tickOut);
      ctx.fillRect(Math.round(x) - (now ? 2 : 1), y - (now ? 14 : 6), now ? 4 : 2, now ? 20 : 12);
    }
    ctx.restore();
  }
  function subtitles(ctx, t, P) {
    const c = (window.CUES || []).find((q) => t >= q.t0 - 0.01 && t < q.t1);
    if (!c) return;
    const lt = t - c.t0, out = c.t1 - t;
    const band = P.fg === CREAM ? P.t[0] : G.INK;
    ctx.save();
    ctx.font = F.en(700, 36); ctx.letterSpacing = '0px';
    const we = ctx.measureText(c.en).width;
    const bw = we + 64, x = 64, y = 880, bh = 84;
    const p = E.oExp(inv(0, 0.22, lt)) * E.oExp(inv(0, 0.2, out));
    ctx.fillStyle = band; ctx.fillRect(x, y, bw * p, bh);
    ctx.beginPath(); ctx.rect(x, y, bw * p, bh); ctx.clip();
    G.maskText(ctx, c.en, x + 32, y + 54, F.en(700, 36), CREAM, inv(0.04, 0.3, lt), { ls: '0px' });
    ctx.restore();
  }

  // ───────── transitions + frame ─────────
  const TA = 0.12, TB = 0.26;
  const bufA = G.canvas(), bufB = G.canvas(), bufSub = G.canvas();
  function shotIdx(t) { for (let i = SHOTS.length - 1; i >= 0; i--) if (t >= SHOTS[i].t0) return i; return 0; }
  function drawShot(ctx, s, t) {
    ctx.save();
    switch (s.kind) {
      case 'shirt': shirt(ctx, t); break;
      case 'push': push(ctx, t); break;
      case 'chap': chap(ctx, t, s.i); break;
      case 'grow': grow(ctx, t); break;
      case 'pick': pick(ctx, t); break;
      case 'gin': gin(ctx, t); break;
      case 'card': card(ctx, t); break;
      case 'spin': spin(ctx, t); break;
      case 'weave': weave(ctx, t); break;
      case 'dye': dye(ctx, t); break;
      case 'wall': wall(ctx, t); break;
      case 'end': endCard(ctx, t); break;
    }
    ctx.restore();
  }
  function composite(ctx, type, p, A, B) {
    const S = CELL;
    if (type === 'rows') {
      ctx.drawImage(A, 0, 0);
      for (let j = 0; j < 6; j++) {
        const pj = E.ioExp(clamp(p * 1.5 - j * 0.1)), dir = j % 2 ? 1 : -1;
        ctx.drawImage(A, 0, j * S, W, S, dir * W * 0.25 * pj, j * S, W, S);
        ctx.drawImage(B, 0, j * S, W, S, -dir * W * (1 - pj), j * S, W, S);
      }
    } else if (type === 'cols') {
      const cw = 240; ctx.drawImage(A, 0, 0);
      for (let i = 0; i < 8; i++) {
        const pj = E.ioExp(clamp(p * 1.5 - i * 0.07)), dir = i % 2 ? 1 : -1;
        ctx.drawImage(B, i * cw, 0, cw, H, i * cw, -dir * H * (1 - pj), cw, H);
      }
    } else if (type === 'slide') {
      const pj = E.ioExp(p);
      ctx.drawImage(A, -W * 0.3 * pj, 0); ctx.drawImage(B, W * (1 - pj), 0);
      ctx.fillStyle = `rgba(0,0,0,${0.15 * (1 - Math.abs(pj - 0.5) * 2)})`; ctx.fillRect(W * (1 - pj) - 8, 0, 8, H);
    } else if (type === 'quarter') {
      ctx.drawImage(A, 0, 0);
      ctx.save(); ctx.beginPath();
      for (let j = 0; j < 6; j++) for (let i = 0; i < 11; i++) {
        const d = (i + j) * 0.035, r = S * 1.42 * E.o3(clamp((p - d) / 0.55));
        if (r <= 0) continue;
        const corner = (i + j) % 4, cx = i * S + (corner === 1 || corner === 2 ? S : 0), cy = j * S + (corner >= 2 ? S : 0);
        ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, 0, Math.PI * 2);
      }
      ctx.clip(); ctx.drawImage(B, 0, 0); ctx.restore();
    } else if (type === 'flip') {
      const cols = 11, rows = 6;
      ctx.drawImage(B, 0, 0); ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(0, 0, W, H);
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const d = ((i * 0.6 + j) / (cols * 0.6 + rows)) * 0.5, pc = clamp((p - d) / 0.5);
        const src = pc < 0.5 ? A : B, sx = Math.abs(Math.cos(pc * Math.PI)), x = i * S, y = j * S, w = S * sx;
        ctx.drawImage(src, x, y, S, S, x + (S - w) / 2, y, Math.max(1, w), S);
        if (pc > 0 && pc < 1) { ctx.fillStyle = `rgba(0,0,0,${0.3 * (1 - sx)})`; ctx.fillRect(x + (S - w) / 2, y, w, S); }
      }
    }
  }
  const TLEN = { flip: [0.1, 0.6] };
  const buffers = () => { const ca = bufA.getContext('2d'), cb = bufB.getContext('2d'); ca.setTransform(1, 0, 0, 1, 0, 0); cb.setTransform(1, 0, 0, 1, 0, 0); return [ca, cb]; };
  function frame(ctx, t) {
    const i = shotIdx(t), s = SHOTS[i], nx = SHOTS[i + 1];
    const len = (b) => TLEN[TRANS[b.t0]] || [TA, TB];
    let tr = null;
    if (nx && TRANS[nx.t0] && t >= nx.t0 - len(nx)[0]) tr = [s, nx];
    else if (i > 0 && TRANS[s.t0] && t < s.t0 + len(s)[1]) tr = [SHOTS[i - 1], s];
    if (tr) {
      const [ca, cb] = buffers();
      const [a, b] = tr, [ta, tb] = len(b), p = clamp((t - (b.t0 - ta)) / (ta + tb));
      drawShot(ca, a, Math.min(t, b.t0 - 0.001)); drawShot(cb, b, Math.max(t, b.t0));
      composite(ctx, TRANS[b.t0], p, bufA, bufB);
    } else drawShot(ctx, s, t);
    const P = palAt(t);
    hud(ctx, t, P);
    if (!NOCAP) subtitles(ctx, t, P);
  }
  // motion blur only where things move fast: transitions, pushes, shuttle passes, splash, wall moves
  const FAST = [
    ...Object.keys(TRANS).map((k) => [+k - 0.15, +k + 0.62]),
    ...PUSH.map(([a, b]) => [a, b]), ...PASSES.map((p) => [p - 0.45, p + 0.05]),
    [15.45, 16.35], [43.45, 44.7], [49.0, 50.85], [52.95, 54.4],
  ];
  const isFast = (t) => FAST.some(([a, b]) => t >= a && t < b);

  // ───────── page contract ─────────
  const Q = new URLSearchParams(location.search);
  const A = +(Q.get('a') ?? 0), B = +(Q.get('b') ?? FULL), NOCAP = Q.get('nocap') === '1';
  const ctxMain = document.getElementById('c').getContext('2d');
  window.DUR = B - A;
  window.EV = EV.filter((e) => e.t >= A && e.t < B).map((e) => ({ ...e, t: +(e.t - A).toFixed(4) }));
  window.SHOTS = SHOTS;
  window.render = (lt) => {
    const t = A + lt, ctx = ctxMain;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (!isFast(t)) { frame(ctx, t); return; }
    const N = 5, shutter = 0.45 / 24, sc = bufSub.getContext('2d'), i0 = shotIdx(t);
    for (let k = 0; k < N; k++) {
      sc.setTransform(1, 0, 0, 1, 0, 0);
      let ts = t - shutter / 2 + (shutter * k) / (N - 1);
      if (shotIdx(ts) !== i0) ts = t;
      frame(sc, ts);
      ctx.globalAlpha = 1 / (k + 1); ctx.drawImage(bufSub, 0, 0);
    }
    ctx.globalAlpha = 1;
  };
  // every text on screen that must be read, for readcheck
  window.TEXTS = (lt) => {
    const t = A + lt, s = SHOTS[shotIdx(t)], out = [];
    const add = (id, text, x0, y0, x1, y1, pass) => out.push(pass ? { id, text, x0, y0, x1, y1, pass: true } : { id, text, x0, y0, x1, y1 });
    const inShot = (a, b) => t >= a && t < b;
    if (inShot(0.6, 2.88)) add('t0', 'ONE SHIRT', 120, 250, 900, 700);
    LABELS.forEach((L, i) => { if (inShot(L.t + 0.5, 9.38)) add('p' + i, L.w + ' ' + L.x, 120, 180 + i * 190, 900, 380 + i * 190); });
    if (s.kind === 'chap' && t - s.t0 > 0.45 && t < s.t1 - 0.12) add('c' + s.i, CHAP[s.i].name + ' ' + CHAP[s.i].sub, 120, 420, 900, 760);
    const stepTitle = { grow: 1.1, pick: 0.75, gin: 0.75, card: 1.0, spin: 1.0, weave: 1.0, dye: 1.2 };
    if (stepTitle[s.kind] != null && t - s.t0 > stepTitle[s.kind] && t < s.t1 - 0.12) add(s.kind, s.kind.toUpperCase(), 120, 250, 900, 620);
    if (s.kind === 'wall' && inShot(52.4, 52.95)) STEPS.forEach((x, i) => { const [tx, ty] = tilePos(i); add('w' + i, x.name, tx, ty, tx + TW, ty + TH, true); });   // a recap of names already read
    if (s.kind === 'end' && t > 55.95) add('e', 'FIBRE TO FABRIC the story of a cotton shirt', 120, 230, 1000, 720);
    return out;
  };
})();
