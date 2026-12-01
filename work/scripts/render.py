"""From Fibre to Fashion — scene renderer.
usage:  python3 render.py stills t1 t2 ...      -> work/check/still_<t>.png
        python3 render.py scene N               -> work/scenes/sNN_cap.mp4 + sNN_nocap.mp4
"""
import sys, json, math, subprocess, os
import numpy as np, cv2, skia
sys.path.insert(0, os.path.dirname(__file__))
import timeline as T
import matte as MT
import look as LK
GRADE = os.environ.get('GRADE', '1') == '1'
DENOISE = 'hqdn3d=2.5:2:4:3' if GRADE else 'null'

W_, H_ = 1080, 1920
FPS = T.FPS
FACE = json.load(open("work/face.json"))

# ---------------- palette / fonts ----------------
def C(h, a=255):
    h = h.lstrip("#"); return skia.Color(int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), int(a))
PINK, ORANGE, PURPLE, YELLOW, CREAM, SHADOW, NAVY = "#FF3D7F", "#FF7A1A", "#8B5CF6", "#FFD23F", "#FFF6E6", "#121028", "#1B1740"
TF_TITLE = skia.Typeface.MakeFromFile("work/fonts/Montserrat-Black.ttf")
TF_LABEL = skia.Typeface.MakeFromFile("work/fonts/Poppins-Bold.ttf")
_fonts = {}
def font(kind, size):
    k = (kind, round(size, 1))
    if k not in _fonts:
        f = skia.Font(TF_TITLE if kind == "t" else TF_LABEL, size); f.setSubpixel(True); f.setEdging(skia.Font.Edging.kAntiAlias)
        _fonts[k] = f
    return _fonts[k]

# ---------------- easing ----------------
def cl(x, a=0.0, b=1.0): return max(a, min(b, x))
def prog(t, t0, d): return cl((t - t0) / d)
def e_out(p): return 1 - (1 - p) ** 3
def e_inout(p): return 4 * p ** 3 if p < .5 else 1 - (-2 * p + 2) ** 3 / 2
def e_back(p, s=1.9):
    p -= 1; return p * p * ((s + 1) * p + s) + 1
def lerp(a, b, p): return a + (b - a) * p

def paint(col, a=None, stroke=0, blur=0, shader=None, cap_round=False):
    p = skia.Paint(AntiAlias=True)
    p.setColor(col if a is None else skia.ColorSetA(col, int(cl(a) * 255)))
    if stroke:
        p.setStyle(skia.Paint.kStroke_Style); p.setStrokeWidth(stroke)
        if cap_round: p.setStrokeCap(skia.Paint.kRound_Cap); p.setStrokeJoin(skia.Paint.kRound_Join)
    if blur: p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, blur))
    if shader is not None: p.setShader(shader)
    return p

def text_w(s, f): return f.measureText(s)

def draw_text(c, s, x, y, f, col, alpha=1.0, align="c", shadow=6, stroke=0):
    if alpha <= 0: return
    w = text_w(s, f); x0 = x - w / 2 if align == "c" else (x - w if align == "r" else x)
    if shadow: c.drawString(s, x0 + shadow, y + shadow, f, paint(C(SHADOW), alpha * .9))
    if stroke: c.drawString(s, x0, y, f, paint(C(SHADOW), alpha, stroke=stroke))
    c.drawString(s, x0, y, f, paint(col, alpha))

def rise_text(c, s, x, y, f, col, t, t0, align="c", shadow=6, stagger=.035, dur=.38, lift=70):
    """Letters rise one by one with overshoot."""
    w = text_w(s, f); cx = x - w / 2 if align == "c" else x
    for i, ch in enumerate(s):
        p = prog(t, t0 + i * stagger, dur)
        if p > 0:
            dy = (1 - e_back(p, 2.2)) * lift
            draw_text(c, ch, cx, y + dy, f, col, alpha=cl(p * 2.5), align="l", shadow=shadow)
        cx += text_w(ch, f)
    return w

class Boxes(list):
    def add(self, l, t, r, b): self.append(skia.Rect(l, t, r, b))

# ---------------- reusable widgets ----------------
def pill(c, boxes, x, y, label, col, t, t0, size=48, sub=None, sub_col=CREAM, sub_size=34, align="c"):
    p = prog(t, t0, .42)
    if p <= 0: return
    s = e_back(p, 2.4)
    f = font("l", size); w = text_w(label, f) + size * 1.3; h = size * 1.55
    x0 = x - w / 2 if align == "c" else (x - w if align == "r" else x)
    cxp, cyp = x0 + w / 2, y
    c.save(); c.translate(cxp, cyp); c.scale(s, s); c.translate(-cxp, -cyp)
    r = skia.Rect(x0, y - h / 2, x0 + w, y + h / 2)
    c.drawRoundRect(r.makeOffset(7, 7), h / 2, h / 2, paint(C(SHADOW), .85 * cl(p * 3)))
    c.drawRoundRect(r, h / 2, h / 2, paint(C(col), cl(p * 3)))
    c.drawRoundRect(r, h / 2, h / 2, paint(C("#FFFFFF"), .55 * cl(p * 3), stroke=3))
    draw_text(c, label, cxp, y + size * .36, f, C("#FFFFFF"), cl(p * 3), shadow=3)
    c.restore()
    boxes.add(x0 - 10, y - h / 2 - 10, x0 + w + 10, y + h / 2 + 10)
    if sub:
        ps = prog(t, t0 + .15, .3)
        fs = font("l", sub_size)
        for k, ln in enumerate(sub.split("\n")):
            yy = y + h / 2 + sub_size * 1.15 + k * sub_size * 1.15 + (1 - e_out(ps)) * 20
            draw_text(c, ln, cxp, yy, fs, C(sub_col), ps, shadow=3)
        boxes.add(x0, y + h / 2, x0 + w, y + h / 2 + sub_size * 1.3 * (sub.count("\n") + 1) + 10)

def slam(c, boxes, s, x, y, size, col, t, t0, sub=None, sub_size=44, ring=True, shake=True):
    """Scale 220% -> 100% landing exactly at t0, then shake + expanding ring."""
    p = prog(t, t0 - .16, .16)
    if p <= 0: return
    sc = lerp(2.2, 1.0, e_out(p)) if p < 1 else 1.0
    a = cl(p * 2)
    dt = t - t0
    ox = oy = 0
    if shake and dt > 0:
        k = math.exp(-dt * 9) * 16
        ox, oy = k * math.sin(dt * 71), k * math.cos(dt * 57)
    f = font("t", size)
    if ring and dt > 0:
        rp = prog(t, t0, .55)
        if rp < 1:
            c.drawCircle(x, y - size * .35, lerp(size * .5, min(size * 1.9, 300), e_out(rp)), paint(C(col), 1 - rp, stroke=lerp(22, 2, rp)))
    c.save(); c.translate(x + ox, y + oy - size * .35); c.scale(sc, sc); c.translate(-x, -(y - size * .35))
    draw_text(c, s, x, y, f, C(col), a, shadow=max(6, size // 18))
    c.restore()
    w = text_w(s, f); boxes.add(x - w / 2 - 20, y - size * .8, x + w / 2 + 20, y + size * .25)
    if sub:
        ps = prog(t, t0 + .12, .3)
        draw_text(c, sub, x, y + sub_size * 1.5 + (1 - e_out(ps)) * 18, font("l", sub_size), C(CREAM), ps, shadow=4)
        boxes.add(x - w / 2, y, x + w / 2, y + sub_size * 1.9)

def glow_dot(c, x, y, r, col):
    c.drawCircle(x, y, r * 3.2, paint(C(col), .35, blur=r * 1.6))
    c.drawCircle(x, y, r * 1.4, paint(C(col), .9, blur=r * .5))
    c.drawCircle(x, y, r * .7, paint(C("#FFFFFF")))

# ---------------- global layers ----------------
def vignette(c):
    c.drawRect(skia.Rect(0, 0, W_, 560), paint(C("#000000"), shader=skia.GradientShader.MakeLinear(
        [(0, 0), (0, 560)], [C(NAVY, 225), C(NAVY, 150), C(NAVY, 0)], [0, .55, 1])))
    c.drawRect(skia.Rect(0, 1080, W_, H_), paint(C("#000000"), shader=skia.GradientShader.MakeLinear(
        [(0, 1080), (0, H_)], [C(NAVY, 0), C(NAVY, 170), C(NAVY, 235)], [0, .35, 1])))

STEP_COLS = [PINK, ORANGE, PURPLE, YELLOW, PINK, ORANGE]
def progress_bar(c, t):
    L2, L7 = T.LINES[1], T.LINES[6]
    a = prog(t, L2["t0"] - .1, .4)
    if a <= 0: return
    x0, x1, y, h, gap = 40, W_ - 40, 46, 14, 12
    sw = (x1 - x0 - gap * 5) / 6
    for i in range(6):
        L = T.LINES[i + 1]; xs = x0 + i * (sw + gap)
        r = skia.Rect(xs, y, xs + sw, y + h)
        c.drawRoundRect(r.makeOffset(3, 3), h / 2, h / 2, paint(C(SHADOW), .6 * a))
        c.drawRoundRect(r, h / 2, h / 2, paint(C("#FFFFFF"), .28 * a))
        f = prog(t, L["t0"], L["dur"])
        if f > 0:
            c.drawRoundRect(skia.Rect(xs, y, xs + max(h, sw * f), y + h), h / 2, h / 2, paint(C(STEP_COLS[i]), a))

BADGES = {2: ("01", "FIBRE", "where it all begins"), 3: ("02", "SPINNING", "fibre into yarn"),
          4: ("03", "FABRIC", "weave or knit"), 5: ("04", "COLOUR", "wash · dye · finish"),
          6: ("05", "CUTTING", "pattern to pieces"), 7: ("06", "SEWING", "seam by seam")}
def badge(c, L, t):
    if L["n"] not in BADGES: return
    num, title, sub = BADGES[L["n"]]; t0 = L["t0"] + .22
    p = prog(t, t0, .4)
    if p <= 0: return
    cx, cy, r = 112, 168, 60
    s = e_back(p, 2.6)
    c.drawCircle(cx + 6, cy + 6, r * s, paint(C(SHADOW), .85))
    c.drawCircle(cx, cy, r * s, paint(C(PINK)))
    c.drawCircle(cx, cy, r * s, paint(C("#FFFFFF"), .6, stroke=4))
    if p > .3:
        c.save(); c.translate(cx, cy); c.scale(s, s); c.translate(-cx, -cy)
        draw_text(c, num, cx, cy + 19, font("t", 52), C("#FFFFFF"), cl((p - .3) * 3), shadow=3)
        c.restore()
    rise_text(c, title, 200, 200, font("t", 96), C("#FFFFFF"), t, t0 + .12, align="l", shadow=7)
    pw = prog(t, t0 + .5, .45)
    if pw > 0:
        f = font("l", 42); w = text_w(sub, f)
        c.save(); c.clipRect(skia.Rect(196, 210, 196 + (w + 20) * e_out(pw), 290))
        draw_text(c, sub, 204, 262, f, C(YELLOW), shadow=4, align="l")
        c.restore()
        c.drawRect(skia.Rect(204, 278, 204 + w * e_out(pw), 284), paint(C(YELLOW), .9))

def thread_wipe(c, t):
    """Three diagonal bands (pink/orange/purple) with white leading edges; full cover exactly at each cut."""
    for b in T.BOUNDS:
        u = (t - (b - T.WIPE / 2)) / T.WIPE
        if not (0 <= u <= 1): continue
        ang = math.radians(-22)
        ca, sa = math.cos(ang), math.sin(ang)
        proj = [x * ca - y * sa for x, y in [(0, 0), (W_, 0), (0, H_), (W_, H_)]]
        lo, hi = min(proj), max(proj); ext = hi - lo; L = ext * 1.9
        p = lerp(lo - L - 40, hi + 40, u)
        # draw in rotated frame: rotate canvas so bands are vertical strips along the rotated x axis
        c.save(); c.rotate(-math.degrees(ang))
        cols = [PURPLE, ORANGE, PINK]  # trailing -> leading
        bw = L / 3
        for i, col in enumerate(cols):
            x0 = p + i * bw
            c.drawRect(skia.Rect(x0, -3000, x0 + bw + 2, 5000), paint(C(col)))
            c.drawRect(skia.Rect(x0 + bw - 16, -3000, x0 + bw + 2, 5000), paint(C("#FFFFFF")))
            # thin thread lines inside each band
            for k in range(3):
                xx = x0 + bw * (.25 + .25 * k)
                c.drawRect(skia.Rect(xx, -3000, xx + 3, 5000), paint(C("#FFFFFF"), .22))
        c.restore()

# ---------------- line-specific graphics ----------------
RZ = (905, 790)   # right-zone anchor (beside the face)

def cotton_boll(c, cx, cy, R, t, appear):
    p = prog(t, appear, .5)
    if p <= 0: return
    s = e_back(p, 2.2) * R
    ang = t * .7
    rng = np.random.RandomState(7)
    lobes = []
    for k in range(5):
        th = k * 2 * math.pi / 5
        for j in range(6):
            v = np.array([math.cos(th) * .62, -.15 + rng.uniform(-.35, .45), math.sin(th) * .62]) + rng.normal(0, .17, 3)
            lobes.append((v, .30 + rng.uniform(0, .12)))
    lobes.append((np.array([0, -.25, 0]), .5))
    ca, sa = math.cos(ang), math.sin(ang); tilt = .35; ct, st = math.cos(tilt), math.sin(tilt)
    # bracts (dark leaves) behind
    c.save(); c.translate(cx, cy + s * .55)
    for k in range(5):
        a = ang * 57.3 * .4 + k * 72
        c.save(); c.rotate(a)
        pth = skia.Path(); pth.moveTo(0, 0); pth.cubicTo(s * .35, -s * .1, s * .55, s * .1, s * .78, s * .02)
        pth.cubicTo(s * .5, s * .28, s * .2, s * .2, 0, 0)
        c.drawPath(pth, paint(C("#5A3A22"))); c.drawPath(pth, paint(C("#2E1C10"), stroke=3))
        c.restore()
    c.drawRect(skia.Rect(-7, 0, 7, s * .7), paint(C("#4A2E18")))
    c.restore()
    pts = []
    for v, r in lobes:
        x, y, z = v
        x, z = x * ca + z * sa, -x * sa + z * ca
        y, z = y * ct - z * st, y * st + z * ct
        pts.append((z, x, y, r))
    pts.sort()
    for z, x, y, r in pts:
        px, py, pr = cx + x * s, cy + y * s, r * s * (1 + z * .12)
        shade = int(lerp(150, 255, cl((z + 1) / 2)))
        sh = skia.GradientShader.MakeRadial((px - pr * .35, py - pr * .4), pr * 1.35,
                                            [C(CREAM), skia.Color(shade, shade - 8, shade - 22), skia.Color(120, 110, 105)], [0, .6, 1])
        c.drawCircle(px, py, pr, paint(C(CREAM), shader=sh))

def fibre_strands(c, t, t_on, box):
    p = prog(t, t_on, .6)
    if p <= 0: return
    x0, y0, x1, y1 = box
    cols = [CREAM, PINK, ORANGE, PURPLE, YELLOW, CREAM, PINK]
    for i in range(14):
        col = cols[i % len(cols)]
        path = skia.Path()
        base = y0 + (i + .5) * (y1 - y0) / 14
        n = 26
        for k in range(n + 1):
            u = k / n
            x = x0 + (x1 - x0) * u
            y = base + 28 * math.sin(u * 5.5 + t * 2.4 + i * .7) + 14 * math.sin(u * 11 - t * 3.1 + i)
            path.moveTo(x, y) if k == 0 else path.lineTo(x, y)
        c.save(); c.clipRect(skia.Rect(x0, y0 - 60, x0 + (x1 - x0) * e_out(p), y1 + 60))
        c.drawPath(path, paint(C(SHADOW), .5 * p, stroke=6, cap_round=True))
        c.drawPath(path, paint(C(col), .9 * p, stroke=3.2, cap_round=True))
        c.restore()

def yarn_cone(c, cx, cy, t, appear, col=PINK, col2="#C21F5B"):
    p = prog(t, appear, .5)
    if p <= 0: return
    s = e_back(p, 2.0)
    c.save(); c.translate(cx, cy); c.scale(s, s)
    Ht, rt, rb = 300, 48, 118
    top, bot = -Ht / 2, Ht / 2
    c.drawOval(skia.Rect(-rb - 6, bot - 14, rb + 6, bot + 40), paint(C("#000000"), .35, blur=10))
    body = skia.Path(); body.moveTo(-rt, top); body.lineTo(rt, top); body.lineTo(rb, bot)
    body.arcTo(skia.Rect(-rb, bot - 26, rb, bot + 26), 0, 180, False); body.close()
    sh = skia.GradientShader.MakeLinear([(-rb, 0), (rb, 0)], [C(col2), C(col), C("#FFB3CC"), C(col), C(col2)], [0, .3, .45, .62, 1])
    c.drawPath(body, paint(C(col), shader=sh))
    # helical wraps rotating
    c.save(); c.clipPath(body, doAntiAlias=True)
    ph = t * 3.0
    for k in range(-14, 15):
        path = skia.Path(); first = True
        for j in range(0, 41):
            v = j / 40; y = lerp(top, bot, v); r = lerp(rt, rb, v)
            a = ph + k * .45 + v * 4.0
            if math.cos(a) < 0: first = True; continue
            x = r * math.sin(a); yy = y + 10 * math.cos(a) * v
            if first: path.moveTo(x, yy); first = False
            else: path.lineTo(x, yy)
        c.drawPath(path, paint(C("#FFFFFF"), .22, stroke=2.2))
    c.restore()
    c.drawOval(skia.Rect(-rt, top - 12, rt, top + 12), paint(C("#E8D9BE")))
    c.drawOval(skia.Rect(-rt * .45, top - 6, rt * .45, top + 6), paint(C("#8B7355")))
    c.drawPath(body, paint(C(SHADOW), .5, stroke=3))
    c.restore()
    # thread unwinding off the side
    pu = prog(t, appear + .4, 1.2)
    if pu > 0:
        sx, sy = cx + rb * .55 * s, cy + 40 * s
        path = skia.Path(); path.moveTo(sx, sy)
        n = 30
        for k in range(1, n + 1):
            u = k / n * pu
            x = sx - u * 330 + 12 * math.sin(u * 14 - t * 6)
            y = sy - u * 300 - 60 * math.sin(u * 3.0)
            path.lineTo(x, y)
        c.drawPath(path, paint(C(SHADOW), .5, stroke=7, cap_round=True))
        c.drawPath(path, paint(C(col), stroke=4, cap_round=True))

def twist_ribbon(c, t, t_on, y, x0=90, x1=990):
    p = prog(t, t_on, .8)
    if p <= 0: return
    xe = lerp(x0, x1, e_out(p))
    for ph, col in [(0, ORANGE), (math.pi, CREAM)]:
        pts = []
        for k in range(120):
            u = k / 119; x = lerp(x0, x1, u)
            if x > xe: break
            a = u * 9 * math.pi * (1 + .4 * u) - t * 4 + ph
            pts.append((x, y + 34 * math.sin(a), math.cos(a)))
        for back in (True, False):  # draw back halves first for a 3D twist
            for i in range(len(pts) - 1):
                if (pts[i][2] < 0) == back:
                    c.drawLine(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1],
                               paint(C(col), .55 if back else 1, stroke=12 if not back else 9, cap_round=True))

def weave_face(cv, sz, t, t_start, t_end):
    cv.clear(C(NAVY))
    n = 8; cell = sz / n; tw = cell * .62
    rows_done = (t - t_start) / max(.1, (t_end - t_start)) * n
    warp_col = [CREAM, PURPLE]
    def warp(ci, y0, y1):
        x = (ci + .5) * cell
        cv.drawRect(skia.Rect(x - tw / 2, y0, x + tw / 2, y1), paint(C(warp_col[ci % 2])))
        cv.drawRect(skia.Rect(x - tw / 2, y0, x - tw / 2 + 4, y1), paint(C("#000000"), .25))
    for ci in range(n): warp(ci, 0, sz)
    for r in range(n):
        f = cl(rows_done - r)
        if f <= 0: break
        y = (r + .5) * cell
        xe = sz * e_out(f)
        cv.save(); cv.clipRect(skia.Rect(0, 0, xe, sz))
        cv.drawRect(skia.Rect(0, y - tw / 2, sz, y + tw / 2), paint(C(ORANGE if r % 2 == 0 else PINK)))
        cv.drawRect(skia.Rect(0, y + tw / 2 - 4, sz, y + tw / 2), paint(C("#000000"), .25))
        for ci in range(n):
            if (r + ci) % 2 == 1:   # warp passes over the weft here
                warp(ci, y - tw / 2 - 2, y + tw / 2 + 2)
        cv.restore()
        if f < 1:
            glow_dot(cv, xe, y, 9, YELLOW)
    cv.drawRect(skia.Rect(4, 4, sz - 4, sz - 4), paint(C("#FFFFFF"), .8, stroke=8))

def knit_face(cv, sz, t):
    cv.clear(C(NAVY))
    cols, rows = 6, 7
    cw, rh = sz / cols, sz / (rows - .3)
    for r in range(rows):
        for ci in range(cols):
            x = (ci + .5) * cw; y = r * rh * .92 + 12 + 3 * math.sin(t * 3 + ci + r)
            col = C(PINK if r % 3 else YELLOW)
            for sgn in (-1, 1):
                pth = skia.Path(); pth.moveTo(x + sgn * cw * .42, y)
                pth.cubicTo(x + sgn * cw * .45, y + rh * .5, x + sgn * cw * .12, y + rh * .8, x, y + rh * 1.02)
                cv.drawPath(pth, paint(C(SHADOW), stroke=cw * .30, cap_round=True))
                cv.drawPath(pth, paint(col, stroke=cw * .22, cap_round=True))
                cv.drawPath(pth, paint(C("#FFFFFF"), .35, stroke=cw * .06, cap_round=True))
    cv.drawRect(skia.Rect(4, 4, sz - 4, sz - 4), paint(C("#FFFFFF"), .8, stroke=8))

_card_surf = {}
def card3d(c, cx, cy, sz, t, appear, t_flip, front_fn, back_fn):
    p = prog(t, appear, .5)
    if p <= 0: return
    s = e_back(p, 1.8)
    if sz not in _card_surf: _card_surf[sz] = (skia.Surface(sz, sz), skia.Surface(sz, sz))
    fs, bs = _card_surf[sz]
    front_fn(fs.getCanvas(), sz); back_fn(bs.getCanvas(), sz)
    flip = math.pi * e_inout(prog(t, t_flip, .65))
    th = flip + .26 * math.sin(t * 1.6)        # gentle tilt + 180° flip
    ph = .18 + .06 * math.sin(t * 1.1)
    hw = sz / 2 * s; focal = 1500
    corners = [(-hw, -hw), (hw, -hw), (hw, hw), (-hw, hw)]
    out = []
    for x, y in corners:
        X, Z = x * math.cos(th), x * math.sin(th)
        Y, Z = y * math.cos(ph) - Z * math.sin(ph), y * math.sin(ph) + Z * math.cos(ph)
        k = focal / (focal + Z); out.append(skia.Point(cx + X * k, cy + Y * k))
    back = math.cos(th) < 0
    img = (bs if back else fs).makeImageSnapshot()
    src = [skia.Point(0, 0), skia.Point(sz, 0), skia.Point(sz, sz), skia.Point(0, sz)]
    if back: src = [src[1], src[0], src[3], src[2]]
    m = skia.Matrix(); m.setPolyToPoly(src, out)
    sh = skia.Path(); sh.addPoly([skia.Point(q.x() + 18, q.y() + 22) for q in out], True)
    c.drawPath(sh, paint(C("#000000"), .45, blur=14))
    c.save(); c.concat(m); c.drawImage(img, 0, 0); c.restore()

def swatch(c, x, y, w, h, col, t, t_fill, appear):
    p = prog(t, appear, .4)
    if p <= 0: return
    s = e_back(p, 2.0)
    c.save(); c.translate(x + w / 2, y + h / 2); c.scale(s, s); c.translate(-(x + w / 2), -(y + h / 2))
    r = skia.Rect(x, y, x + w, y + h); rad = 30
    c.drawRoundRect(r.makeOffset(8, 8), rad, rad, paint(C(SHADOW), .85))
    c.drawRoundRect(r, rad, rad, paint(C(CREAM)))
    lvl = e_out(prog(t, t_fill, 1.3)) * .86
    if lvl > 0:
        clip = skia.Path(); clip.addRoundRect(r, rad, rad)
        c.save(); c.clipPath(clip, doAntiAlias=True)
        top = y + h * (1 - lvl)
        for layer, (amp, spd, a) in enumerate([(14, 4.2, .55), (10, -3.1, 1.0)]):
            pth = skia.Path(); pth.moveTo(x, y + h)
            for k in range(41):
                xx = x + w * k / 40
                pth.lineTo(xx, top + layer * 8 + amp * math.sin(k / 40 * 2 * math.pi * 1.3 + t * spd + layer))
            pth.lineTo(x + w, y + h); pth.close()
            sh = skia.GradientShader.MakeLinear([(0, top), (0, y + h)], [skia.ColorSetA(C(col), int(255 * a)), C(SHADOW, int(255 * a))], [0, 1.6])
            c.drawPath(pth, paint(C(col), shader=sh))
        c.restore()
    c.drawRoundRect(r, rad, rad, paint(C("#FFFFFF"), .9, stroke=5))
    c.restore()

def tshirt_path(cx, cy, s):
    pts = [(-.18, -.5), (-.5, -.36), (-.62, -.08), (-.42, .0), (-.36, -.12), (-.36, .5), (.36, .5), (.36, -.12), (.42, 0), (.62, -.08), (.5, -.36), (.18, -.5)]
    p = skia.Path(); p.moveTo(cx + pts[0][0] * s, cy + pts[0][1] * s)
    for x, y in pts[1:]: p.lineTo(cx + x * s, cy + y * s)
    p.quadTo(cx, cy - .32 * s, cx + pts[0][0] * s, cy + pts[0][1] * s)
    return p

def cutting_stack(c, t, appear, t_trace0, t_trace1, t_lift, cx=540, cy=1640):
    p = prog(t, appear, .5)
    if p <= 0: return
    nl = 12; dx, dy = 0, -9
    cols = [CREAM, "#FFD0E0", "#E2D6FF", "#FFE0C7"]
    def quad(i):
        ox, oy = cx + dx * i, cy + dy * i
        return [skia.Point(ox - 300, oy), skia.Point(ox + 80, oy - 120), skia.Point(ox + 330, oy - 40), skia.Point(ox - 50, oy + 80)]
    for i in range(nl):
        pi = cl(p * nl * 1.4 - i)
        if pi <= 0: break
        off = (1 - e_out(pi)) * -160
        q = [skia.Point(a.x(), a.y() + off) for a in quad(i)]
        path = skia.Path(); path.addPoly(q, True)
        side = skia.Path(); side.addPoly([q[3], q[2], skia.Point(q[2].x(), q[2].y() + 9), skia.Point(q[3].x(), q[3].y() + 9)], True)
        c.drawPath(side, paint(C(SHADOW)))
        c.drawPath(path, paint(C(cols[i % 4])))
        c.drawPath(path, paint(C(SHADOW), .5, stroke=2))
    top = quad(nl - 1)
    # map unit square onto the top layer for the pattern
    m = skia.Matrix(); m.setPolyToPoly([skia.Point(0, 0), skia.Point(1, 0), skia.Point(1, 1), skia.Point(0, 1)],
                                       [top[0], top[1], top[2], top[3]])
    shirt = tshirt_path(.5, .52, .78); shirt.transform(m)
    meas = skia.PathMeasure(shirt, False); Ltot = meas.getLength()
    tp = prog(t, t_trace0, t_trace1 - t_trace0)
    lift = e_out(prog(t, t_lift, .6))
    if tp > 0 and lift < 1:
        dash = paint(C(SHADOW), .8, stroke=4); dash.setPathEffect(skia.DashPathEffect.Make([16, 12], -t * 40))
        c.drawPath(shirt, dash)
    if tp > 0:
        seg = skia.Path(); meas.getSegment(0, Ltot * e_inout(tp), seg, True)
        if lift <= 0:
            c.drawPath(seg, paint(C(PINK), .6, stroke=12, blur=6))
            c.drawPath(seg, paint(C(PINK), stroke=5))
        if tp < 1:
            pos, _ = meas.getPosTan(Ltot * e_inout(tp))
            glow_dot(c, pos.x(), pos.y(), 9, PINK)
    if lift > 0:
        c.save(); c.translate(0, -60 * lift); c.rotate(-6 * lift, cx, cy - 60)
        c.drawPath(shirt, paint(C("#000000"), .35 * lift, blur=12))
        c.drawPath(shirt, paint(C(PINK)))
        c.drawPath(shirt, paint(C("#FFFFFF"), stroke=4))
        c.restore()

def sewing(c, t, appear, t_sew, t_end, box=(110, 1360, 610, 1800)):
    p = prog(t, appear, .5)
    if p <= 0: return
    x0, y0, x1, y1 = box; mid = (x0 + x1) / 2
    sl = (1 - e_out(p)) * 140
    for side, col in [(-1, PURPLE), (1, ORANGE)]:
        xa, xb = (x0 - sl, mid - 6 - sl * .2) if side < 0 else (mid + 6 + sl * .2, x1 + sl)
        r = skia.Rect(xa, y0, xb, y1)
        c.drawRoundRect(r.makeOffset(8, 8), 18, 18, paint(C(SHADOW), .8))
        c.drawRoundRect(r, 18, 18, paint(C(col)))
        for k in range(6):  # fabric texture
            yy = y0 + 30 + k * (y1 - y0 - 60) / 5
            c.drawLine(xa + 18, yy, xb - 18, yy, paint(C("#FFFFFF"), .12, stroke=3))
    sp = prog(t, t_sew, max(.5, t_end - t_sew))
    n = 14; step = (y1 - y0 - 40) / n
    k_done = sp * n
    for k in range(int(k_done)):
        yy = y0 + 20 + k * step
        c.drawLine(mid - 22, yy, mid + 22, yy + step * .55, paint(C(SHADOW), stroke=9, cap_round=True))
        c.drawLine(mid - 22, yy, mid + 22, yy + step * .55, paint(C(YELLOW), stroke=5, cap_round=True))
    if 0 < sp < 1:
        ny = y0 + 20 + k_done * step
        bob = 26 * abs(math.sin(t * 14))
        c.drawLine(mid + 4, ny - 200 - bob, mid + 4, ny + 10 - bob, paint(C(SHADOW), stroke=14, cap_round=True))
        c.drawLine(mid, ny - 200 - bob, mid, ny + 6 - bob, paint(C("#D9DDE8"), stroke=8, cap_round=True))
        c.drawOval(skia.Rect(mid - 3, ny - 190 - bob, mid + 3, ny - 168 - bob), paint(C(SHADOW)))
        th = skia.Path(); th.moveTo(mid, ny - 180 - bob); th.quadTo(mid + 90, ny - 230, mid + 150, ny - 330)
        c.drawPath(th, paint(C(YELLOW), stroke=3))

def counter(c, boxes, t, t0, t1, x, y):
    p = prog(t, t0, .25)
    if p <= 0: return
    v = int(5000 * e_out(prog(t, t0, max(.3, t1 - t0))))
    s = f"{v:,}" + ("+" if v >= 5000 else "")
    sc = e_back(p, 2.2)
    if v >= 5000:
        q = prog(t, t1, .3); sc *= 1 + .18 * math.sin(math.pi * q)
    f = font("t", 104)
    c.save(); c.translate(x, y - 40); c.scale(sc, sc); c.translate(-x, -(y - 40))
    draw_text(c, s, x, y, f, C(YELLOW), cl(p * 2), shadow=8)
    c.restore()
    draw_text(c, "garments a day", x, y + 62, font("l", 40), C(CREAM), prog(t, t0 + .2, .3), shadow=4)
    boxes.add(x - 230, y - 90, x + 230, y + 80)

# ---------------- per-line scene graphics ----------------
def graphics(c, L, t, boxes):
    n = L["n"]; t0 = L["t0"]; Wd = T.W
    if n == 1:
        cotton_boll(c, RZ[0], RZ[1] - 20, 120, t, t0 + .25)
        rise_text(c, "THIS T-SHIRT", 540, 300, font("t", 104), C("#FFFFFF"), t, Wd(1, "this") - .05)
        rise_text(c, "WAS ONCE A", 540, 420, font("t", 84), C(CREAM), t, Wd(1, "was") - .05)
        slam(c, boxes, "PLANT", 540, 1560, 230, YELLOW, t, Wd(1, "plant"))
    elif n == 2:
        fibre_strands(c, t, t0 + .45, (735, 600, 1070, 1020))
        y = 1470
        pill(c, boxes, 205, y, "COTTON", PINK, t, Wd(2, "cotton"), sub="plants")
        pill(c, boxes, 505, y, "WOOL", ORANGE, t, Wd(2, "wool"), sub="sheep")
        pill(c, boxes, 830, y, "POLYESTER", PURPLE, t, Wd(2, "polyester"), sub="plastic!")
    elif n == 3:
        yarn_cone(c, RZ[0], RZ[1] + 10, t, t0 + .4)
        twist_ribbon(c, t, Wd(3, "twisted") - .1, 1690)
        pill(c, boxes, 540, 1480, "TWIST = STRENGTH", ORANGE, t, Wd(3, "strength"), size=54)
    elif n == 4:
        tw0 = Wd(4, "weaving"); tw1 = Wd(4, "under") + .5
        card3d(c, 540, 1585, 380, t, t0 + .35, Wd(4, "knitting"),
               lambda cv, sz: weave_face(cv, sz, t, tw0, tw1), lambda cv, sz: knit_face(cv, sz, t))
        pill(c, boxes, 1050, 640, "WEAVING", PURPLE, t, tw0, size=44, sub="over & under\n(jeans)", sub_size=38, align="r")
        pill(c, boxes, 1050, 880, "KNITTING", PINK, t, Wd(4, "knitting"), size=44, sub="loops\n(T-shirts)", sub_size=38, align="r")
    elif n == 5:
        xs, w, h, y = [110, 400, 690], 280, 250, 1330
        cols = [PINK, ORANGE, PURPLE]
        fills = [Wd(5, "washed"), Wd(5, "dyed"), Wd(5, "cleaned")]
        for i in range(3):
            swatch(c, xs[i], y, w, h, cols[i], t, fills[i], t0 + .3 + i * .1)
        pill(c, boxes, xs[0] + w / 2, 1670, "SOFT", PINK, t, Wd(5, "soft"), size=44)
        pill(c, boxes, xs[1] + w / 2, 1770, "WRINKLE-FREE", ORANGE, t, Wd(5, "wrinkle"), size=44)
        pill(c, boxes, xs[2] + w / 2, 1670, "STRETCHY", PURPLE, t, Wd(5, "stretchy"), size=44)
    elif n == 6:
        cutting_stack(c, t, t0 + .3, Wd(6, "designers") + .25, Wd(6, "cut") - .05, Wd(6, "cut"), cy=1795)
        slam(c, boxes, "100+ LAYERS", 540, 1395, 112, YELLOW, t, Wd(6, "hundred"), sub="cut at once", sub_size=40)
    elif n == 7:
        sewing(c, t, t0 + .3, Wd(7, "sew"), L["t1"] - .35, box=(70, 1360, 560, 1800))
        counter(c, boxes, t, Wd(7, "thousand"), Wd(7, "day"), 815, 1520)
    elif n == 8:
        labels = [("FIBRE", PINK), ("YARN", ORANGE), ("FABRIC", PURPLE), ("FASHION", YELLOW)]
        f = font("l", 40); ws = [text_w(s, f) + 52 for s, _ in labels]
        gap = 46; tot = sum(ws) + gap * 3; x = 540 - tot / 2; y = 1360
        for i, ((s, col), w) in enumerate(zip(labels, ws)):
            ta = t0 + .25 + i * .2
            pill(c, boxes, x + w / 2, y, s, col, t, ta, size=40)
            if i < 3 and t > ta + .1:
                draw_text(c, ">", x + w + gap / 2, y + 15, font("t", 42), C(CREAM), prog(t, ta + .1, .2), shadow=3)
            x += w + gap
        rise_text(c, "FROM A PLANT", 540, 300, font("t", 92), C("#FFFFFF"), t, Wd(8, "from"))
        rise_text(c, "TO YOUR WARDROBE", 540, 410, font("t", 80), C(YELLOW), t, Wd(8, "to"), stagger=.025)
        slam(c, boxes, "FOLLOW", 540, 1640, 180, PINK, t, Wd(8, "follow"), sub="for more textile secrets", sub_size=46)

def captions(c, t, boxes):
    cap = T.caption_at(t)
    if not cap: return
    f = font("l", 64); sp = text_w(" ", f)
    ws = [text_w(w["txt"], f) for w in cap["words"]]
    tot = sum(ws) + sp * (len(ws) - 1)
    for y in (1235,):
        r = skia.Rect(540 - tot / 2 - 20, y - 62, 540 + tot / 2 + 20, y + 22)
        if not any(skia.Rect.Intersects(r, b) for b in boxes): break
    else:
        return
    a = prog(t, cap["s"], .12)
    x = 540 - tot / 2
    for w, wd in zip(cap["words"], ws):
        cur = w["s"] <= t < (w["e"] + .05) or (t >= w["s"] and w is cap["words"][-1])
        col = C(YELLOW) if cur else C("#FFFFFF")
        c.drawString(w["txt"], x, y, f, paint(C(SHADOW), a, stroke=14))
        c.drawString(w["txt"], x + 4, y + 5, f, paint(C(SHADOW), a))
        c.drawString(w["txt"], x, y, f, paint(col, a))
        x += wd + sp

# ---------------- footage ----------------
def zoom_at(L, piece, t):
    base = 1.0 if piece["idx"] % 2 == 0 else 1.12
    push = 1 + .06 * prog(t, L["t0"], L["dur"])
    punch = 1.0
    for k in T.PUNCH:
        if k <= t < k + .35: punch = 1 + .08 * (1 - e_out((t - k) / .35))
    return base * push * punch

def grade(x):
    """Same look as ffmpeg eq=contrast=1.06:saturation=1.12."""
    x = x.astype(np.float32); Y = x @ np.float32([.299, .587, .114])
    Yc = (Y - 128) * 1.06 + 128
    return np.clip(Yc[..., None] + (x - Y[..., None]) * 1.12, 0, 255)

# ---- designed backdrop (replaces the wall) ----
_bh, _bw = 480, 270
_yy, _xx = np.mgrid[0:_bh, 0:_bw].astype(np.float32)
_g = (_yy / _bh)[..., None]
_BASE = (np.float32([20, 17, 46]) * (1 - _g) + np.float32([52, 26, 98]) * _g)
_TEX = None
def _texture():
    global _TEX
    if _TEX is None:   # faint woven-thread diagonal texture, full res
        yy, xx = np.mgrid[0:H_, 0:W_].astype(np.float32)
        a = (np.sin((xx + yy * .6) * .055) > .96) | (np.sin((xx - yy * .6) * .055) > .96)
        _TEX = cv2.GaussianBlur(a.astype(np.float32), (0, 0), 1.0) * 6
    return _TEX
BLOBS = [((255, 61, 127), .22, .30, .30, .21, .13), ((139, 92, 246), .80, .62, .34, .17, .11),
         ((255, 122, 26), .70, .18, .22, .13, .19), ((255, 61, 127), .25, .85, .28, .19, .15)]
def backdrop(t):
    img = _BASE.copy()
    for col, cx, cy, r, sx, sy in BLOBS:
        x = (cx + .08 * math.sin(t * sx * 2.4 + cx * 7)) * _bw
        y = (cy + .06 * math.cos(t * sy * 2.4 + cy * 5)) * _bh
        rr = r * _bw * (1 + .08 * math.sin(t * .9 + cx * 3))
        w = np.exp(-((_xx - x) ** 2 + (_yy - y) ** 2) / (2 * rr * rr))[..., None] * .42
        img = img * (1 - w) + np.float32(col) * w
    big = cv2.resize(img, (W_, H_), interpolation=cv2.INTER_CUBIC)
    return big + _texture()[..., None]

_prev_a = {}
def compose(img, L, piece, k, t):
    fd = FACE[str(piece["idx"])]; k = min(k, len(fd["x"]) - 1)
    fx, fy, fs = fd["x"][k], fd["y"][k], fd["s"][k]
    # background removal (MODNet + plate refine), light temporal smoothing within a piece
    a = MT.modnet(img)
    key = piece["idx"]
    if key in _prev_a and _prev_a[key][0] == k - 1: a = .72 * a + .28 * _prev_a[key][1]
    _prev_a[key] = (k, a)
    F, a = MT.refine(img, a, face=(fx, fy, fs))
    z = zoom_at(L, piece, t)
    M = np.float32([[z, 0, fx - z * fx], [0, z, fy - z * fy]])
    Fw = cv2.warpAffine(F, M, (W_, H_), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    aw = cv2.warpAffine(a, M, (W_, H_), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)[..., None]
    bg = backdrop(t)
    sh = cv2.resize(cv2.GaussianBlur(cv2.resize(aw[..., 0], (_bw, _bh)), (0, 0), 6), (W_, H_))
    sh = np.roll(np.roll(sh, 26, axis=0), 18, axis=1)[..., None]
    bg = bg * (1 - .45 * sh)                                          # soft drop shadow behind the host
    if GRADE:
        out = LK.look(Fw, LK.take_gain(piece["idx"])) * aw + bg * (1 - aw)
        out = LK.light_wrap(out, aw, bg)
    else:
        out = grade(Fw) * aw + bg * (1 - aw)
    rgba = np.empty((H_, W_, 4), np.uint8); rgba[..., :3] = np.clip(out, 0, 255); rgba[..., 3] = 255
    surf = skia.Surface(rgba, colorType=skia.kRGBA_8888_ColorType, alphaType=skia.kPremul_AlphaType)
    c = surf.getCanvas(); boxes = Boxes()
    vignette(c)
    graphics(c, L, t, boxes)
    progress_bar(c, t)
    badge(c, L, t)
    surf.flushAndSubmit() if hasattr(surf, "flushAndSubmit") else None
    base = rgba.copy()
    # no-caption version
    s2 = skia.Surface(base, colorType=skia.kRGBA_8888_ColorType, alphaType=skia.kPremul_AlphaType)
    thread_wipe(s2.getCanvas(), t)
    # caption version
    captions(c, t, boxes); thread_wipe(c, t)
    return rgba, base

def piece_frames(p):
    cmd = ["ffmpeg", "-v", "error", "-ss", f"{p['src_in']:.4f}", "-i", "raw/host.mp4", "-frames:v", str(p["frames"]),
           "-vf", f"fps={FPS},{DENOISE}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]
    pr = subprocess.Popen(cmd, stdout=subprocess.PIPE)
    for _ in range(p["frames"]):
        b = pr.stdout.read(W_ * H_ * 3)
        if len(b) < W_ * H_ * 3: break
        yield np.frombuffer(b, np.uint8).reshape(H_, W_, 3)
    pr.stdout.close(); pr.wait()

def encoder(path):
    return subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{W_}x{H_}", "-r", str(FPS),
                             "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
                             "-r", str(FPS), "-movflags", "+faststart", path], stdin=subprocess.PIPE)

def render_scene(n):
    L = T.LINES[n - 1]; os.makedirs("work/scenes", exist_ok=True)
    ea, eb = encoder(f"work/scenes/s{n:02d}_cap.mp4"), encoder(f"work/scenes/s{n:02d}_nocap.mp4")
    for p in L["pieces"]:
        last = None
        frames = piece_frames(p)
        for k in range(p["frames"]):
            img = next(frames, None)
            img = last if img is None else img
            last = img
            t = (p["out_frame"] + k) / FPS
            a, b = compose(img, L, p, k, t)
            ea.stdin.write(a.tobytes()); eb.stdin.write(b.tobytes())
    for e in (ea, eb): e.stdin.close(); e.wait()
    print("scene", n, "done", flush=True)

def still(t):
    L = T.line_at(t)
    p = [q for q in L["pieces"] if q["out_start"] <= t + 1e-6][-1]
    k = int(round((t - p["out_start"]) * FPS))
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{p['src_in'] + k / FPS:.4f}", "-i", "raw/host.mp4", "-frames:v", "1",
                          "-vf", DENOISE, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    img = np.frombuffer(raw, np.uint8).reshape(H_, W_, 3)
    a, _ = compose(img, L, p, k, t)
    os.makedirs("work/check", exist_ok=True)
    cv2.imwrite(f"work/check/still_{t:.2f}{os.environ.get('TAG', '')}.png", cv2.cvtColor(a, cv2.COLOR_RGBA2BGR))

if __name__ == "__main__":
    if sys.argv[1] == "stills":
        for s in sys.argv[2:]: still(float(s))
    else:
        render_scene(int(sys.argv[2]))
