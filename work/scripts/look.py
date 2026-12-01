"""Colour grade for the host (applied to the cut-out subject only; graphics/backdrop keep exact brand colours).

Pipeline (float RGB 0-255):
  1. shot match   per-take luma gain toward the median skin level (clamped ±7%)
  2. white bal.   gentle warm shift for richer skin
  3. tone curve   lifted face mids + S-curve contrast, soft black/white points
  4. split tone   shadows -> cool purple-teal (matches backdrop), highlights -> warm
  5. vibrance     saturation boost, weaker on already-saturated and skin-hue pixels
  6. clarity      large-radius local contrast
Then, after compositing: light wrap (backdrop colour bleeds onto the subject's edges).
"""
import json, numpy as np, cv2

_S = json.load(open("work/grade_stats.json"))
_skinY = {int(k): float(np.dot(v["skin"], [.299, .587, .114])) for k, v in _S.items()}
_target = float(np.median(list(_skinY.values())))
def take_gain(idx):
    return float(np.clip(_target / _skinY[int(idx)], .93, 1.07))

# tone curve as a 256-entry LUT (monotone cubic through control points)
_x = np.float32([0, 24, 60, 110, 150, 200, 235, 255])
_y = np.float32([6, 22, 62, 124, 166, 210, 238, 250])
def _pchip(x, y, xs):
    h = np.diff(x); d = np.diff(y) / h
    m = np.zeros_like(y); m[1:-1] = np.where(d[:-1] * d[1:] > 0, 2 / (1 / d[:-1] + 1 / d[1:]), 0); m[0], m[-1] = d[0], d[-1]
    i = np.clip(np.searchsorted(x, xs) - 1, 0, len(h) - 1); t = (xs - x[i]) / h[i]
    h00, h10, h01, h11 = 2*t**3-3*t**2+1, t**3-2*t**2+t, -2*t**3+3*t**2, t**3-t**2
    return h00 * y[i] + h10 * h[i] * m[i] + h01 * y[i + 1] + h11 * h[i] * m[i + 1]
CURVE = _pchip(_x, _y, np.arange(256, dtype=np.float32)).astype(np.float32)

def look(F, gain=1.0):
    x = F.astype(np.float32) * gain
    x *= np.float32([1.03, 1.0, .955])                                     # warm WB
    Y = x @ np.float32([.299, .587, .114])
    Yc = np.interp(np.clip(Y, 0, 255), np.arange(256), CURVE).astype(np.float32)
    ratio = (Yc + 1) / (Y + 1)
    x = x * ratio[..., None]                                                # tone curve on luma, keeps hue
    sh = np.clip(1 - Yc / 110, 0, 1)[..., None]; hi = np.clip((Yc - 150) / 105, 0, 1)[..., None]
    x += sh * np.float32([-3, -1, 9]) + hi * np.float32([7, 3, -5])         # split tone
    Y2 = (x @ np.float32([.299, .587, .114]))[..., None]
    chroma = x - Y2
    sat = np.sqrt((chroma ** 2).sum(-1, keepdims=True)) / (Y2 + 20)
    hsv_h = cv2.cvtColor(np.clip(x, 0, 255).astype(np.uint8), cv2.COLOR_RGB2HSV)[..., 0].astype(np.float32)
    skin = (np.clip(1 - np.abs(hsv_h - 12) / 14, 0, 1))[..., None]          # orange-red hues
    boost = 1 + (.30 * (1 - np.clip(sat / .9, 0, 1))) * (1 - .7 * skin)    # vibrance, skin-protected
    x = Y2 + chroma * boost
    blur = cv2.GaussianBlur(x, (0, 0), 14)
    x = x + (x - blur) * .22                                                # clarity
    return np.clip(x, 0, 255)

def light_wrap(out, a, bg, amount=.38):
    """Blend blurred backdrop light onto the inner edge of the subject."""
    a2 = a[..., 0] if a.ndim == 3 else a
    small = lambda im, s: cv2.resize(cv2.GaussianBlur(cv2.resize(im, (270, 480), interpolation=cv2.INTER_AREA), (0, 0), s), (1080, 1920))
    bgb = small(bg.astype(np.float32), 4)
    inner = a2 * (1 - small(a2, 3))                                         # band just inside the edge
    w = np.clip(inner * 2.2, 0, 1)[..., None] * amount
    return out * (1 - w) + np.maximum(out, bgb) * w
