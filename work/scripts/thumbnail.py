"""YouTube Shorts cover, 1080x1920: graded cut-out host + hook headline + cotton boll."""
import sys, os, math, subprocess, numpy as np, cv2, skia
sys.path.insert(0, os.path.dirname(__file__))
import render as R, matte as MT, look as LK
SRC_T = float(sys.argv[1]) if len(sys.argv) > 1 else 360.3
W, H = 1080, 1920
raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(SRC_T), "-i", "raw/host.mp4", "-frames:v", "1", "-vf", "hqdn3d=2.5:2:4:3",
                      "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
img = np.frombuffer(raw, np.uint8).reshape(H, W, 3)
g = cv2.cvtColor(img, cv2.COLOR_RGB2GRAY)
cc = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
f = cc.detectMultiScale(cv2.resize(g, (270, 480)), 1.1, 5, minSize=(40, 40)); x, y, w, h = max(f, key=lambda r: r[2] * r[3]) * 4
fx, fy, fs = x + w / 2, y + h / 2, w
F, a = MT.refine(img, MT.modnet(img), face=(fx, fy, fs))
F = LK.look(F, 1.0)
# place host: scale 1.18, face centred horizontally at y≈1080 (leaves the top for the headline)
s = 1.18; tx, ty = 540 - fx * s, 1080 - fy * s
M = np.float32([[s, 0, tx], [0, s, ty]])
Fw = cv2.warpAffine(F, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
aw = cv2.warpAffine(a, M, (W, H), flags=cv2.INTER_LINEAR, borderValue=0)[..., None]
bg = R.backdrop(3.0)
glow = cv2.GaussianBlur(aw[..., 0], (0, 0), 40)[..., None]                       # rim glow behind host
bg = bg * (1 - .5 * glow) + np.float32([255, 61, 127]) * .5 * glow
out = Fw * aw + bg * (1 - aw)
out = LK.light_wrap(out, aw, bg, amount=.45)
rgba = np.empty((H, W, 4), np.uint8); rgba[..., :3] = np.clip(out, 0, 255); rgba[..., 3] = 255
surf = skia.Surface(rgba, colorType=skia.kRGBA_8888_ColorType, alphaType=skia.kPremul_AlphaType); c = surf.getCanvas()
# darken bottom a touch so the tag pill reads
c.drawRect(skia.Rect(0, 1500, W, H), R.paint(R.C("#000000"), shader=skia.GradientShader.MakeLinear(
    [(0, 1500), (0, H)], [R.C(R.NAVY, 0), R.C(R.NAVY, 230)])))
c.drawRect(skia.Rect(0, 0, W, 760), R.paint(R.C("#000000"), shader=skia.GradientShader.MakeLinear(
    [(0, 0), (0, 760)], [R.C(R.NAVY, 235), R.C(R.NAVY, 0)])))
T_END = 99  # draw everything fully settled
R.draw_text(c, "THIS T-SHIRT", 540, 250, R.font("t", 132), R.C("#FFFFFF"), shadow=10)
R.draw_text(c, "WAS ONCE A", 540, 385, R.font("t", 112), R.C(R.CREAM), shadow=9)
c.save(); c.rotate(-4, 540, 560)
R.draw_text(c, "PLANT", 540, 640, R.font("t", 270), R.C(R.YELLOW), shadow=14)
c.restore()
R.cotton_boll(c, 855, 905, 138, T_END, 0)
# curved arrow from the shirt to the boll
p = skia.Path(); p.moveTo(170, 1440); p.cubicTo(40, 1150, 120, 760, 660, 760)
ap = R.paint(R.C(R.PINK), stroke=16, cap_round=True); ap.setPathEffect(skia.DashPathEffect.Make([34, 22], 0))
c.drawPath(p, R.paint(R.C(R.SHADOW), .8, stroke=24, cap_round=True)); c.drawPath(p, ap)
# small leaf on the arrow end instead of a hard arrowhead
head = skia.Path(); head.addPoly([skia.Point(712, 765), skia.Point(648, 728), skia.Point(652, 800)], True)
c.drawPath(head.makeOffset(5, 5) if hasattr(head, "makeOffset") else head, R.paint(R.C(R.SHADOW), .8))
c.drawPath(head, R.paint(R.C(R.PINK)))
bx = R.Boxes()
R.pill(c, bx, 540, 1745, "FROM FIBRE TO FASHION", R.PINK, T_END, 0, size=60)
os.makedirs("final", exist_ok=True)
cv2.imwrite("final/thumbnail_shorts.jpg", cv2.cvtColor(rgba, cv2.COLOR_RGBA2BGR), [cv2.IMWRITE_JPEG_QUALITY, 95])
cv2.imwrite("final/thumbnail_shorts.png", cv2.cvtColor(rgba, cv2.COLOR_RGBA2BGR))
print("ok")
