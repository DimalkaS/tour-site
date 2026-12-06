"""Original score + sound design for the LEAD CS 13.0 theme reveal.
Everything is synthesised here (no samples). Cue times match src/scenes.js.
usage: python3 tools/score.py out/score.wav
"""
import sys, numpy as np, wave

SR = 48000
DUR = 90.0
N = int(SR * DUR)
rng = np.random.default_rng(13)
music = np.zeros((2, N))   # music bus (gets cut at the freeze)
sfx = np.zeros((2, N))     # sound design bus
send = np.zeros((2, N))    # reverb send


def midi(m): return 440.0 * 2 ** ((m - 69) / 12.0)


def tt(n): return np.arange(n) / SR


def place(bus, sig, t0, gain=1.0, pan=0.0, rev=0.25):
    i0 = int(t0 * SR)
    if i0 >= N: return
    if i0 < 0: sig = sig[-i0:]; i0 = 0
    n = min(len(sig), N - i0)
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    s = sig[:n] * gain
    bus[0, i0:i0 + n] += s * l * 1.414
    bus[1, i0:i0 + n] += s * r * 1.414
    if rev:
        send[0, i0:i0 + n] += s * l * rev
        send[1, i0:i0 + n] += s * r * rev


def adsr(n, a, d, s, r, sustain=0.8):
    a, d, r = int(a * SR), int(d * SR), int(r * SR)
    e = np.full(n, sustain)
    a = min(a, n); e[:a] = np.linspace(0, 1, a, endpoint=False) if a else e[:a]
    dd = min(d, max(0, n - a)); e[a:a + dd] = np.linspace(1, sustain, dd, endpoint=False) if dd else e[a:a + dd]
    if r and r < n: e[n - r:] *= np.linspace(1, 0, r) ** 1.5
    return e


def spec(x, fn):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= fn(f); return np.fft.irfft(X, len(x))


def lp(x, fc, order=2): return spec(x, lambda f: 1 / np.sqrt(1 + (f / fc) ** (2 * order)))
def hp(x, fc, order=2): return spec(x, lambda f: 1 / np.sqrt(1 + (fc / np.maximum(f, 1e-3)) ** (2 * order)))
def bp(x, lo, hi): return hp(lp(x, hi), lo)
def noise(n): return rng.standard_normal(n)


# ---------------------------------------------------------------- instruments
def strings(m, dur, amp=0.1, att=1.5, rel=2.0, bright=2600, vib=0.004):
    n = int((dur + rel) * SR); t = tt(n); f0 = midi(m); out = np.zeros(n)
    for v in range(5):
        det = 1 + (v - 2) * 0.0025; ph0 = rng.random() * 6.28
        fm = f0 * det * (1 + vib * np.sin(2 * np.pi * (5 + v * 0.3) * t + v))
        ph = 2 * np.pi * np.cumsum(fm) / SR + ph0
        for h in range(1, 14):
            if f0 * h > 9000: break
            out += np.sin(h * ph) * (1 / h) * np.exp(-f0 * h / bright)
    return out / 6 * adsr(n, att, 0.5, 0.85, rel) * amp


def brass(m, dur, amp=0.12, att=0.08, rel=0.8, swell=False):
    n = int((dur + rel) * SR); t = tt(n); f0 = midi(m)
    env = adsr(n, att if not swell else dur * 0.7, 0.3, 0.75, rel)
    bright = 1.5 + 7 * env
    ph = 2 * np.pi * np.cumsum(f0 * (1 + 0.003 * np.sin(2 * np.pi * 5.2 * t))) / SR
    out = np.zeros(n)
    for h in range(1, 16):
        if f0 * h > 8000: break
        out += np.sin(h * ph) * np.exp(-h / bright) / h ** 0.6
    for v in (0.997, 1.003):
        ph2 = 2 * np.pi * np.cumsum(f0 * v * np.ones(n)) / SR
        for h in range(1, 8): out += 0.5 * np.sin(h * ph2) * np.exp(-h / bright) / h ** 0.6
    return np.tanh(out * 0.6) * env * amp


def choir(m, dur, amp=0.08, att=2.0, rel=2.5):
    n = int((dur + rel) * SR); t = tt(n); f0 = midi(m); out = np.zeros(n)
    formants = [(700, 1.0, 110), (1220, 0.5, 130), (2600, 0.25, 180)]
    for v in range(4):
        ph = 2 * np.pi * np.cumsum(f0 * (1 + (v - 1.5) * 0.004) * (1 + 0.005 * np.sin(2 * np.pi * (4.8 + v * 0.4) * t))) / SR
        for h in range(1, 30):
            fh = f0 * h
            if fh > 6000: break
            g = sum(a * np.exp(-((fh - fc) / bw) ** 2 / 2) for fc, a, bw in formants) + 0.15 / h
            out += np.sin(h * ph + v) * g
    out += 0.05 * bp(noise(n), 500, 3000)
    return out / 5 * adsr(n, att, 0.5, 0.9, rel) * amp


def ney(notes, amp=0.07):
    """notes: list of (t, midi, dur) relative; continuous breathy flute with portamento"""
    end = max(a + d for a, m, d in notes) + 0.6; n = int(end * SR); t = tt(n)
    f = np.zeros(n); a = np.zeros(n)
    for (t0, m, d) in notes:
        i0, i1 = int(t0 * SR), int((t0 + d) * SR)
        f[i0:i1] = midi(m)
        seg = np.ones(i1 - i0); k = min(len(seg), int(0.12 * SR)); seg[:k] = np.linspace(0.2, 1, k); k2 = min(len(seg), int(0.25 * SR)); seg[-k2:] *= np.linspace(1, 0.35, k2)
        a[i0:i1] = np.maximum(a[i0:i1], seg)
    # fill gaps of f with previous values for glide
    last = midi(notes[0][1])
    for i in range(n):
        if f[i] == 0: f[i] = last
        else: last = f[i]
    f = lp(f, 9) + 0  # portamento smoothing
    vib = 1 + 0.006 * np.sin(2 * np.pi * 5.3 * t) * np.clip(t / 0.6, 0, 1)
    a = lp(a, 18)
    ph = 2 * np.pi * np.cumsum(f * vib) / SR
    tone = np.sin(ph) + 0.18 * np.sin(2 * ph) + 0.06 * np.sin(3 * ph)
    breath = bp(noise(n), 900, 6000) * 0.12 + np.sin(ph) * bp(noise(n), 50, 400) * 0.35
    return (tone + breath) * a * amp


def pluck(m, amp=0.09, dec=1.4):
    n = int((dec + 0.3) * SR); t = tt(n); f0 = midi(m); out = np.zeros(n)
    for h in range(1, 18):
        fh = f0 * h * (1 + 0.0007 * h * h)
        if fh > 9000: break
        out += np.sin(2 * np.pi * fh * t) * np.exp(-t * (1.5 + h * 1.2) / dec) / h ** 0.9 * (1 + 0.6 * np.sin(h * 2.1))
    att = bp(noise(int(0.015 * SR)), 1500, 7000) * np.linspace(1, 0, int(0.015 * SR))
    out[:len(att)] += att * 0.5
    return out * amp


def doum(amp=0.5, f1=95, f2=52, dec=0.45):
    n = int((dec + 0.2) * SR); t = tt(n)
    f = f2 + (f1 - f2) * np.exp(-t * 28); ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-t / dec * 3) + lp(noise(n), 300) * np.exp(-t * 40) * 0.3
    return np.tanh(s * 1.4) * amp


def tek(amp=0.25):
    n = int(0.18 * SR); t = tt(n)
    return (bp(noise(n), 1800, 6500) * np.exp(-t * 55) + 0.5 * np.sin(2 * np.pi * 420 * t) * np.exp(-t * 40)) * amp


def taiko(amp=0.9, dec=1.1):
    n = int((dec + 0.5) * SR); t = tt(n)
    f = 48 + 60 * np.exp(-t * 20); ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-t * 3 / dec) + lp(noise(n), 900) * np.exp(-t * 25) * 0.5
    return np.tanh(s * 1.6) * amp


def boom(amp=1.0, dec=3.0, f1=80, f2=28):
    n = int((dec + 0.5) * SR); t = tt(n)
    f = f2 + (f1 - f2) * np.exp(-t * 6); ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-t * 2.4 / dec) * 1.2 + lp(noise(n), 700) * np.exp(-t * 9) * 0.7 + lp(noise(n), 150) * np.exp(-t * 2.5) * 0.4
    return np.tanh(s * 1.8) * amp


def metal(f0=160, amp=0.35, dec=3.5):
    n = int(dec * SR); t = tt(n); out = np.zeros(n)
    for k, (r, a) in enumerate([(1, 1), (2.76, 0.6), (5.40, 0.4), (8.93, 0.25), (13.34, 0.15), (1.5, 0.3)]):
        out += a * np.sin(2 * np.pi * f0 * r * t + k) * np.exp(-t * (1 + k * 0.9) * 3 / dec)
    out += bp(noise(n), 2000, 8000) * np.exp(-t * 60) * 0.4
    return out * amp


def stone_hit(amp=0.6):
    n = int(1.6 * SR); t = tt(n)
    return (lp(noise(n), 1400) * np.exp(-t * 7) + np.sin(2 * np.pi * (60 + 40 * np.exp(-t * 15)) * t) * np.exp(-t * 4)) * amp


def whoosh(dur, amp=0.4, f_lo=300, f_hi=3000, rise=True):
    n = int(dur * SR); t = tt(n); x = t / dur
    env = np.sin(np.pi * x) ** 1.5 if not rise else x ** 2.2 * (1 - np.clip((x - 0.92) / 0.08, 0, 1))
    fc = f_lo + (f_hi - f_lo) * (x if rise else np.sin(np.pi * x))
    car = np.sin(2 * np.pi * np.cumsum(fc) / SR)
    s = lp(noise(n), 500) * car * 2 + lp(noise(n), 250) * 0.6
    return s * env * amp


def riser(dur, amp=0.25, m0=38, m1=74):
    n = int(dur * SR); t = tt(n); x = t / dur
    f = midi(m0) * (midi(m1) / midi(m0)) ** (x ** 1.6)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = (np.sin(ph) + 0.4 * np.sin(2 * ph + 0.3) + 0.3 * np.sin(1.5 * ph)) * 0.5 + hp(noise(n), 2500) * 0.25 * x
    return s * x ** 2 * amp


def sparkles(dur, density=30, amp=0.05, lo=2200, hi=7000, seed=0):
    r = np.random.default_rng(seed); n = int(dur * SR); out = np.zeros(n)
    for _ in range(int(density * dur)):
        i0 = r.integers(0, n); f = r.uniform(lo, hi); L = int(SR * r.uniform(0.08, 0.5)); t = tt(L)
        s = np.sin(2 * np.pi * f * t) * np.exp(-t * r.uniform(8, 25)); e = min(L, n - i0); out[i0:i0 + e] += s[:e] * r.uniform(0.3, 1)
    return out * amp


def chime(m, amp=0.15, dec=3.0):
    n = int(dec * SR); t = tt(n); f0 = midi(m); out = np.zeros(n)
    for r_, a in [(1, 1), (2.0, 0.5), (3.01, 0.3), (4.17, 0.2), (5.43, 0.1)]:
        out += a * np.sin(2 * np.pi * f0 * r_ * t) * np.exp(-t * (1 + r_) / dec)
    return out * amp


def crackle(dur, amp=0.2, rate=40, roar=0.3, seed=1):
    r = np.random.default_rng(seed); n = int(dur * SR); out = lp(noise(n), 350) * roar * (0.8 + 0.2 * np.sin(2 * np.pi * 0.7 * tt(n)))
    clicks = np.zeros(n); idx = r.integers(0, n, int(rate * dur)); clicks[idx] = r.uniform(-1, 1, len(idx)) * r.uniform(0.2, 1, len(idx)) ** 2
    out += bp(clicks, 1200, 9000) * 6
    return out * amp


def step(amp=0.25):
    n = int(0.35 * SR); t = tt(n)
    return (lp(noise(n), 500) * np.exp(-t * 30) + bp(noise(n), 1500, 5000) * np.exp(-t * 18) * 0.25 + np.sin(2 * np.pi * 70 * t) * np.exp(-t * 25) * 0.5) * amp


def drone(dur, ms, amp=0.12, att=3, rel=3):
    n = int(dur * SR); t = tt(n); out = np.zeros(n)
    for m in ms:
        f = midi(m)
        for d in (0.998, 1.0, 1.0025):
            ph = 2 * np.pi * f * d * t + rng.random() * 6
            out += (np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.15 * np.sin(3 * ph)) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.07 * t + m))
    return out / (3 * len(ms)) * adsr(n, att, 1, 1, rel) * amp


# ---------------------------------------------------------------- SCENE 1 — the mystery
n_w = N
wind = bp(noise(N), 180, 1100) * (0.55 + 0.45 * lp(np.abs(noise(N)), 0.4) / 0.8)
wind2 = bp(noise(N), 600, 2600) * 0.35 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.09 * tt(N) + 1))
wenv = np.interp(tt(N), [0, 0.6, 3.5, 9.6, 10.2, 16, 18.4, 18.9, 61, 61.3, 64.6, 66, 67.8, 69, 80, 86, 88, 90],
                 [0, 0, 0.16, 0.2, 0.14, 0.12, 0.06, 0.012, 0.012, 0.0, 0.0, 0.0, 0.05, 0.12, 0.08, 0.03, 0.02, 0])
sfx[0] += (wind + wind2) * wenv
sfx[1] += (np.roll(wind, 2400) + np.roll(wind2, 1700)) * wenv
place(sfx, drone(8.0, [26, 33], amp=0.5, att=4, rel=1.2), 2.0, rev=0.2)
place(sfx, lp(noise(int(5 * SR)), 70) * adsr(int(5 * SR), 3.5, 0.5, 1, 0.8) * 0.7, 5.0, rev=0.1)
for t0 in (1.2, 4.1, 7.15):  # text appearances — distant low swells
    place(sfx, strings(26, 1.6, amp=0.22, att=0.9, rel=1.6, bright=400), t0, rev=0.5)
    place(sfx, chime(86, amp=0.025, dec=2.5), t0 + 0.3, pan=0.3, rev=0.8)
place(sfx, stone_hit(0.7), 9.64, rev=0.6); place(sfx, metal(122, 0.28, 4.5), 9.64, pan=-0.1, rev=0.8); place(sfx, boom(0.65, 3.0), 9.64, rev=0.4)

# ---------------------------------------------------------------- SCENE 2 — the entrance
place(music, drone(13.0, [26, 33, 38], amp=0.4, att=2.5, rel=2.0), 10.0, rev=0.3)
place(music, strings(38, 8.5, amp=0.16, att=3, rel=3, bright=900), 10.6, pan=-0.3, rev=0.5)
place(music, strings(45, 8.0, amp=0.12, att=3, rel=3, bright=900), 11.4, pan=0.3, rev=0.5)
place(music, strings(51, 6.2, amp=0.08, att=2.5, rel=3, bright=1200), 14.2, pan=0.1, rev=0.6)   # Eb — tension
place(music, strings(46, 5.0, amp=0.08, att=2.5, rel=3, bright=1200), 16.2, pan=-0.2, rev=0.6)
place(sfx, whoosh(2.4, 0.35, 120, 900, rise=True), 16.3, rev=0.4)
place(sfx, lp(noise(int(2.6 * SR)), 260) * adsr(int(2.6 * SR), 1.5, 0.3, 1, 0.6) * 0.35, 16.2, rev=0.3)  # stone grind
for k in range(6): place(sfx, step(0.16), 18.85 + k * 0.62 + (k % 2) * 0.03, pan=(-0.15 if k % 2 else 0.15), rev=1.0)
place(sfx, crackle(2.6, 0.06, rate=25, roar=0.2, seed=4), 20.0, rev=0.7)
place(music, strings(26, 3.5, amp=0.25, att=1.2, rel=2.5, bright=500), 20.2, rev=0.5)
place(sfx, boom(0.35, 2.5, 60, 26), 22.3, rev=0.6)

# ---------------------------------------------------------------- SCENE 3 — the walls come alive
place(music, drone(16.0, [26, 33], amp=0.35, att=1.0, rel=2.0), 22.3, rev=0.3)
for k in range(3): place(music, doum(0.22, 70, 45, 0.6), 22.6 + k * 0.85, rev=0.5)     # heartbeat
place(sfx, whoosh(0.7, 0.6, 200, 2500, rise=True), 24.35, rev=0.4)
place(sfx, lp(noise(int(1.4 * SR)), 900) * np.exp(-tt(int(1.4 * SR)) * 3.5) * 0.55, 25.0, rev=0.5)   # ignition "fwoom"
place(sfx, crackle(13.3, 0.13, rate=45, roar=0.35, seed=7), 25.0, rev=0.4)
place(sfx, chime(74, 0.07, 3.5), 26.95, pan=0.2, rev=0.9); place(sfx, chime(81, 0.05, 3.0), 27.25, pan=-0.2, rev=0.9)
place(sfx, sparkles(3.4, 26, 0.04, seed=3), 28.3, rev=0.8)
place(sfx, riser(2.1, 0.12, 50, 74), 28.35, rev=0.8)
place(sfx, step(0.45), 30.95, rev=0.6); place(sfx, doum(0.4, 90, 48, 0.6), 30.95, rev=0.4)
place(music, strings(38, 7.5, amp=0.14, att=2.0, rel=2.5, bright=1400), 28.4, rev=0.5)
place(music, strings(45, 7.5, amp=0.10, att=2.0, rel=2.5, bright=1400), 28.4, pan=0.3, rev=0.5)
place(music, strings(54, 5.0, amp=0.07, att=2.0, rel=2.5, bright=1800), 30.4, pan=-0.3, rev=0.6)
place(music, strings(51, 3.4, amp=0.07, att=1.5, rel=2.0, bright=1800), 34.6, pan=-0.3, rev=0.6)
# frame drum fades in (maqsum, 100 bpm -> eighth = 0.3s)
E8 = 0.3
MAQ = [('D', 0), ('T', 1), ('T', 3), ('D', 4), ('T', 6)]
def maqsum(bus, t0, bars, gain=1.0, rev=0.25):
    for b in range(bars):
        for kind, e in MAQ:
            tt0 = t0 + b * 8 * E8 + e * E8
            if kind == 'D': place(bus, doum(0.42), tt0, gain, pan=-0.05, rev=rev)
            else: place(bus, tek(0.2), tt0, gain, pan=0.2, rev=rev)
        for e in (2, 5, 7): place(bus, tek(0.08), t0 + b * 8 * E8 + e * E8, gain, pan=-0.3, rev=rev)
maqsum(music, 28.4, 2, 0.35); maqsum(music, 33.2, 2, 0.6)
# ney melody (D Phrygian dominant)
mel = [(0, 62, 0.9), (0.95, 63, 0.4), (1.4, 66, 0.9), (2.4, 67, 0.5), (2.95, 69, 1.4), (4.6, 70, 0.45), (5.1, 69, 0.45), (5.6, 67, 0.45), (6.1, 66, 1.0), (7.3, 63, 0.5), (7.85, 62, 1.6)]
place(music, ney(mel, 0.085), 29.2, pan=0.15, rev=0.6)
# oud ostinato
oud = [50, 51, 50, 45, 50, 51, 54, 51]
for k in range(16): place(music, pluck(oud[k % 8], 0.07), 31.2 + k * E8 * 1.0, pan=-0.35, rev=0.35)
for k in range(5): place(sfx, step(0.22), 31.4 + k * 1.07, pan=0.1, rev=0.6)
place(sfx, whoosh(0.95, 0.5, 300, 2600, rise=False), 35.4, rev=0.5)
place(sfx, step(0.5), 36.35, rev=0.5); place(music, taiko(0.45), 36.35, rev=0.4)
place(music, riser(1.6, 0.14, 45, 69), 36.6, rev=0.6)

# ---------------------------------------------------------------- SCENE 4 — the ancient world unfolds
T4 = 38.25
maqsum(music, T4, 9, 1.0)
for b in range(9):  # taiko accents + cello ostinato
    bt = T4 + b * 8 * E8
    place(music, taiko(0.55), bt, rev=0.3)
    if b >= 4: place(music, taiko(0.3, 0.6), bt + 4 * E8, rev=0.3)
    seq = [38, 38, 39, 38, 36, 38, 33, 38]
    for e in range(8): place(music, pluck(seq[e], 0.11, 0.6) + 0.0, bt + e * E8, pan=-0.1, rev=0.2)
prog = [([50, 54, 57], 38.25), ([51, 55, 58], 43.05), ([48, 51, 55], 47.85), ([50, 54, 57], 52.65), ([51, 55, 58], 57.45)]
for notes, t0 in prog:
    for i, m in enumerate(notes): place(music, strings(m, 4.6, amp=0.075, att=0.8, rel=1.2, bright=2400), t0, pan=(i - 1) * 0.4, rev=0.4)
    place(music, strings(notes[0] - 12, 4.6, amp=0.11, att=0.6, rel=1.2, bright=1200), t0, rev=0.3)
for t0 in (43.5, 48.0, 52.5, 56.5):  # zone reveals: brass swell + glyph chime
    for m in (38, 45, 50): place(music, brass(m, 1.6, 0.09, swell=True), t0 - 1.2, rev=0.45)
    place(sfx, chime(81, 0.06, 2.5), t0 - 0.6, pan=0.4, rev=0.9); place(sfx, sparkles(1.2, 30, 0.035, seed=int(t0)), t0 - 0.2, pan=0.4, rev=0.8)
place(music, boom(0.35, 3.0), 52.5, rev=0.5)
for m in (50, 57, 62): place(music, brass(m, 3.4, 0.07, att=1.2), 52.5, rev=0.5)
mel2 = [(0, 69, 0.6), (0.6, 70, 0.3), (0.9, 69, 0.3), (1.2, 67, 0.6), (1.8, 66, 0.6), (2.4, 67, 1.2), (3.9, 63, 0.3), (4.2, 66, 0.3), (4.5, 67, 0.6), (5.1, 69, 1.5),
        (7.2, 74, 0.6), (7.8, 75, 0.3), (8.1, 74, 0.3), (8.4, 72, 0.6), (9.0, 70, 0.6), (9.6, 69, 1.6)]
place(music, ney(mel2, 0.08), 40.6, pan=0.2, rev=0.55)
place(music, ney([(a, m - 12 if i % 5 == 0 else m, d) for i, (a, m, d) in enumerate(mel2)], 0.07), 50.2, pan=-0.2, rev=0.55)
# procession: march — extra taiko on every beat, brass heraldry
for k in range(int((61.3 - 56.5) / 0.6)): place(music, taiko(0.28, 0.5), 56.5 + k * 0.6, rev=0.3)
for i, (m, a, d) in enumerate([(62, 0, 0.6), (69, 0.6, 0.6), (70, 1.2, 0.3), (69, 1.5, 0.3), (67, 1.8, 1.2)]):
    place(music, brass(m - 12, d, 0.08), 57.45 + a, rev=0.4); place(music, brass(m - 5, d, 0.05), 57.45 + a, rev=0.4)
place(sfx, whoosh(3.0, 0.08, 400, 1200, rise=False), 57.0, pan=-0.5, rev=0.3)   # banners in the wind
place(music, riser(2.2, 0.12, 50, 62), 59.1, rev=0.5)

# ---------------------------------------------------------------- SCENE 5 — everything stops
gate = np.ones(N); i_f = int(61.3 * SR); gate[i_f:] = 0; gate[i_f - 480:i_f] = np.linspace(1, 0, 480)
music *= gate
send *= np.where(np.arange(N) < i_f, 1.0, 0.0)   # tail rings out from what was already sent
place(sfx, drone(2.3, [26], amp=0.22, att=0.05, rel=1.2), 61.3, rev=0.4)
place(sfx, crackle(0.4, 0.3, rate=120, roar=0.2, seed=9), 62.35, rev=0.6)
puff = lp(noise(int(0.7 * SR)), 700) * np.exp(-tt(int(0.7 * SR)) * 6) * 0.45
place(sfx, puff, 63.08, rev=0.7)
# the pull-back
place(sfx, boom(1.15, 4.0, 90, 25), 64.6, rev=0.5); place(sfx, metal(98, 0.25, 3.0), 64.6, rev=0.7)
place(sfx, whoosh(3.35, 0.55, 150, 3200, rise=True), 64.7, rev=0.3)
place(sfx, riser(3.3, 0.18, 33, 69), 64.7, rev=0.4)
place(sfx, lp(noise(int(3.4 * SR)), 120) * np.linspace(0.2, 0.8, int(3.4 * SR)) * 0.5, 64.6, rev=0.1)

# ---------------------------------------------------------------- SCENE 6 — the Pharaoh
T6 = 68.0
place(sfx, boom(1.0, 3.5), T6, rev=0.5)
for m in (38, 45, 50, 54, 57): place(music, brass(m, 2.6, 0.085, att=0.05), T6, pan=(m - 47) / 20, rev=0.5)
place(music, bp(noise(int(3 * SR)), 3000, 12000) * np.exp(-tt(int(3 * SR)) * 1.3) * 0.12, T6, rev=0.6)  # cymbal wash
for i, m in enumerate([50, 57, 62, 66]): place(music, choir(m, 11.5, 0.05 + 0.01 * i, att=3.0, rel=1.5), T6 + 0.3, pan=(i - 1.5) * 0.3, rev=0.6)
for notes, t0 in [([38, 45, 50], 68.0), ([39, 46, 51], 72.8), ([38, 45, 50], 77.6)]:
    for m in notes: place(music, strings(m, 4.8, amp=0.09, att=0.4, rel=1.0, bright=2600), t0, rev=0.4)
# 16th ostinato
for k in range(int((80.0 - 68.6) / 0.15)):
    tk = 68.6 + k * 0.15; m = [62, 57, 62, 63][k % 4]
    place(music, pluck(m, 0.04 + 0.04 * (tk - 68.6) / 11.4, 0.35), tk, pan=0.35, rev=0.25)
for b in range(int((80.0 - 68.6) / 2.4) + 1):
    bt = 68.6 + b * 2.4
    for e, a in [(0, 0.75), (3, 0.45), (4, 0.6), (6, 0.45)]:
        if bt + e * 0.3 < 80.0: place(music, taiko(a * (0.7 + 0.3 * (bt - 68) / 12)), bt + e * 0.3, rev=0.3)
    for kind, e in MAQ:
        if bt + e * 0.3 < 80.0: place(music, (doum(0.3) if kind == 'D' else tek(0.16)), bt + e * 0.3, rev=0.2)
hero = [(0, 50, 1.2), (1.2, 57, 0.6), (1.8, 58, 0.6), (2.4, 57, 1.2), (3.6, 55, 0.6), (4.2, 54, 0.6), (4.8, 55, 2.4), (7.2, 57, 1.2), (8.4, 62, 1.2), (9.6, 63, 0.6), (10.2, 62, 1.6)]
for a, m, d in hero:
    place(music, brass(m - 12, d, 0.085, att=0.06), 68.6 + a, pan=-0.15, rev=0.45); place(music, brass(m, d, 0.06, att=0.06), 68.6 + a, pan=0.15, rev=0.45)
place(music, riser(4.0, 0.2, 38, 74), 76.0, rev=0.5)
place(sfx, whoosh(1.4, 0.18, 300, 2200, rise=False), 76.0, rev=0.5)

# ---------------------------------------------------------------- SCENE 7 — the symbol of power
T7 = 80.0
place(sfx, boom(1.0, 4.0), T7, rev=0.6); place(music, taiko(0.9, 1.4), T7, rev=0.5)
for m in (38, 45, 50, 57): place(music, brass(m, 3.5, 0.08, att=0.05, rel=1.5), T7, rev=0.6)
for i, m in enumerate([50, 57, 62, 69]): place(music, choir(m, 5.8, 0.07, att=1.2, rel=1.0), 80.4, pan=(i - 1.5) * 0.35, rev=0.7)
place(music, strings(74, 4.0, amp=0.05, att=1.5, rel=1.0, bright=4000), 81.0, rev=0.8)
place(sfx, sparkles(2.2, 45, 0.05, seed=11), 81.0, rev=0.9)
for k, m in enumerate([74, 77, 81, 86]): place(sfx, chime(m, 0.06, 2.5), 81.1 + k * 0.5, pan=(k - 1.5) * 0.4, rev=0.9)
place(music, riser(1.2, 0.2, 50, 74), 83.0, rev=0.5)
place(sfx, boom(1.05, 3.5, 85, 26), 84.2, rev=0.6); place(sfx, metal(140, 0.3, 4.0), 84.2, rev=0.8)
for m in (38, 45, 50, 54, 57): place(music, brass(m, 1.5, 0.09, att=0.03, rel=1.5), 84.2, rev=0.6)
place(music, bp(noise(int(3 * SR)), 3000, 12000) * np.exp(-tt(int(3 * SR)) * 1.1) * 0.14, 84.2, rev=0.6)
place(sfx, sparkles(2.0, 90, 0.05, seed=12), 84.25, rev=0.8)
place(sfx, whoosh(1.8, 0.22, 400, 2500, rise=False), 84.3, pan=-0.3, rev=0.5)

# ---------------------------------------------------------------- SCENE 8 — the logo
place(sfx, riser(1.5, 0.22, 45, 81), 86.05, rev=0.5)
rc = bp(noise(int(1.5 * SR)), 2500, 11000) * np.linspace(0, 1, int(1.5 * SR)) ** 3 * 0.18   # reverse cymbal
place(music, rc, 86.05, rev=0.4)
place(sfx, sparkles(1.6, 70, 0.04, seed=13), 86.0, rev=0.8)
TL = 87.55
place(sfx, boom(1.2, 4.0, 85, 24), TL, rev=0.6); place(music, taiko(1.0, 1.6), TL, rev=0.5)
for m in (26, 38, 45, 50, 54, 57, 62): place(music, brass(m, 2.2, 0.075, att=0.03, rel=1.8), TL, rev=0.6)
for i, m in enumerate([50, 57, 62, 66, 69]): place(music, choir(m, 2.2, 0.06, att=0.2, rel=1.6), TL, pan=(i - 2) * 0.3, rev=0.8)
for m in (38, 50, 57, 62): place(music, strings(m, 2.2, amp=0.08, att=0.05, rel=1.8, bright=3000), TL, rev=0.6)
place(music, bp(noise(int(2.5 * SR)), 3000, 12000) * np.exp(-tt(int(2.5 * SR)) * 1.4) * 0.15, TL, rev=0.6)
for k, m in enumerate([86, 90, 93, 98]): place(sfx, chime(m, 0.05, 2.0), 88.5 + k * 0.09, pan=-0.5 + k * 0.33, rev=0.9)
place(sfx, sparkles(1.4, 40, 0.04, lo=4000, hi=9000, seed=14), 88.5, rev=0.9)
place(sfx, boom(0.5, 2.0, 60, 24), 88.55, rev=0.6)

# ---------------------------------------------------------------- mix
def reverb_ir(sec=3.2, seed=0):
    r = np.random.default_rng(seed); n = int(sec * SR); t = tt(n)
    ir = r.standard_normal(n) * np.exp(-t * 6.9 / sec); ir = lp(ir, 5000); ir[: int(0.012 * SR)] *= np.linspace(0, 1, int(0.012 * SR)); return ir / np.sqrt(np.sum(ir ** 2))

def fconv(x, h):
    L = len(x) + len(h); nfft = 1 << (L - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(x, nfft) * np.fft.rfft(h, nfft), nfft)[: len(x)]

wet = np.stack([fconv(send[0], reverb_ir(3.4, 1)), fconv(send[1], reverb_ir(3.4, 2))]) * 0.9
mix = music * 0.95 + sfx + wet
mix = np.stack([hp(mix[0], 25), hp(mix[1], 25)])
fade = np.ones(N); fade[: int(0.6 * SR)] = np.linspace(0, 1, int(0.6 * SR)) ** 2; i0 = int(89.3 * SR); fade[i0:] = np.linspace(1, 0, N - i0) ** 2
mix *= fade
pk = np.max(np.abs(mix)); mix = mix / pk * 1.35
mix = np.tanh(mix) / np.tanh(1.35) * 0.93   # gentle limiter
out = sys.argv[1] if len(sys.argv) > 1 else 'score.wav'
pcm = (np.clip(mix.T, -1, 1) * 32767).astype('<i2')
with wave.open(out, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('wrote', out, 'peak before norm', round(float(pk), 3))
