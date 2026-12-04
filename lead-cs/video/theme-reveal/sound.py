"""
LEAD CS 13.0 — THE RISE OF A LEGACY · original soundtrack + sound design.
Fully synthesized (no samples, no licensing issues), timed to reveal.html.

  python3 sound.py   → out/soundtrack.wav   (50 s, 44.1 kHz stereo)

Score: uplifting/epic, D minor (i–VI–III–VII) building to a D major finale.
Egyptian colour from phrygian / hijaz plucked melodies and frame-drum rhythms.
"""
import os
import wave
import numpy as np

SR = 44100
DUR = 50.0
N = int(SR * DUR)
rng = np.random.default_rng(13)
HERE = os.path.dirname(os.path.abspath(__file__))

# ── buses ─────────────────────────────────────────────
dry = np.zeros((2, N))
send = np.zeros((2, N))  # → reverb


def tt(d):
    return np.arange(int(d * SR)) / SR


def add(sig, t0, gain=1.0, pan=0.0, rev=0.0, bus=None):
    """Mix a mono (or stereo 2×n) signal at time t0."""
    i = int(t0 * SR)
    if i >= N:
        return
    if sig.ndim == 1:
        lg, rg = np.sqrt(0.5 * (1 - pan)), np.sqrt(0.5 * (1 + pan))
        sig = np.vstack([sig * lg, sig * rg])
    j = min(N, i + sig.shape[1])
    if i < 0:
        sig = sig[:, -i:]
        i = 0
    seg = sig[:, : j - i] * gain
    dry[:, i:j] += seg
    if rev:
        send[:, i:j] += seg * rev


def fft_filter(x, lo=None, hi=None, order=2):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    H = np.ones_like(f)
    if hi:
        H /= np.sqrt(1 + (f / hi) ** (2 * order))
    if lo:
        H *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1e-3)) ** (2 * order))
    return np.fft.irfft(X * H, len(x))


NOTE = {'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8, 'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11}


def hz(n):
    name, octv = n[:-1], int(n[-1])
    return 440.0 * 2 ** ((NOTE[name] + 12 * (octv + 1) - 69) / 12)


def env(n, a=0.01, r=0.1, curve=1.0):
    e = np.ones(n)
    na, nr = max(1, int(a * SR)), max(1, int(r * SR))
    e[:na] = np.linspace(0, 1, na) ** curve
    e[-nr:] *= np.linspace(1, 0, nr) ** 1.5
    return e


def saw(f, t, detune=0.0):
    ph = (f * 2 ** (detune / 12)) * t
    return 2 * (ph % 1) - 1


# ── instruments ───────────────────────────────────────
def pad(notes, dur, a=1.2, r=1.5, cutoff=1400, voices=3):
    t = tt(dur + r)
    s = np.zeros_like(t)
    for n in notes:
        f = hz(n)
        for v in range(voices):
            s += saw(f, t, (v - (voices - 1) / 2) * 0.09) * 0.5
            s += np.sin(2 * np.pi * f * t + v) * 0.3
    s = fft_filter(s, hi=cutoff, order=2)
    return s * env(len(t), a, r) / (len(notes) * voices)


def choir(notes, dur, a=0.9, r=1.6):
    t = tt(dur + r)
    s = np.zeros_like(t)
    for n in notes:
        f = hz(n)
        vib = 1 + 0.004 * np.sin(2 * np.pi * 5.2 * t)
        ph = 2 * np.pi * np.cumsum(f * vib) / SR
        s += np.sin(ph) + 0.45 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph) + 0.12 * saw(f, t, 0.05)
    s = fft_filter(s, lo=180, hi=1700, order=2)
    return s * env(len(t), a, r) / len(notes)


def pluck(n, dur=0.8, bright=1.0):
    f = hz(n)
    t = tt(dur + 0.6)
    s = np.zeros_like(t)
    for k in range(1, 12):
        s += (1 / k) * np.exp(-t * (2.2 + k * 1.6 / bright)) * np.sin(2 * np.pi * k * f * t * (1 + 0.0008 * k))
    s *= env(len(t), 0.002, 0.25)
    return s * 0.55


def brass(n, dur, a=0.06, r=0.5):
    f = hz(n)
    t = tt(dur + r)
    vib = 1 + 0.005 * np.sin(2 * np.pi * 5.5 * t) * np.clip(t / 0.4, 0, 1)
    ph = np.cumsum(f * vib) / SR
    s = (2 * (ph % 1) - 1) + (2 * ((ph * 1.003) % 1) - 1) + 0.6 * np.sin(2 * np.pi * ph)
    s = fft_filter(s, hi=2600, order=2)
    return s * env(len(t), a, r) * 0.35


def doum(gain=1.0):
    t = tt(0.7)
    f = 52 + 70 * np.exp(-t * 28)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6.5)
    s += fft_filter(rng.standard_normal(len(t)), hi=900) * np.exp(-t * 60) * 0.25
    return s * gain


def tek(gain=1.0):
    t = tt(0.14)
    s = fft_filter(rng.standard_normal(len(t)), lo=2500, hi=9000) * np.exp(-t * 55)
    s += np.sin(2 * np.pi * 520 * t) * np.exp(-t * 70) * 0.4
    return s * gain * 0.6


def taiko(gain=1.0):
    t = tt(1.6)
    f = 38 + 55 * np.exp(-t * 16)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.2)
    s += fft_filter(rng.standard_normal(len(t)), hi=500) * np.exp(-t * 14) * 0.5
    return s * gain


def impact(gain=1.0, length=3.0):
    t = tt(length)
    f = 26 + 50 * np.exp(-t * 6)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.6) * 1.2
    s += fft_filter(rng.standard_normal(len(t)), hi=380) * np.exp(-t * 5) * 0.9
    s += fft_filter(rng.standard_normal(len(t)), lo=1800) * np.exp(-t * 30) * 0.5
    return s * gain


def whoosh(d=0.9, gain=1.0, rising=True):
    n = int(d * SR)
    x = rng.standard_normal(n)
    lo, hi = fft_filter(x, lo=200, hi=900), fft_filter(x, lo=1500, hi=6000)
    k = np.linspace(0, 1, n)
    mix = k if rising else 1 - k
    shape = np.sin(np.pi * k) ** 2 if not rising else k ** 2.2 * (1 - np.clip((k - 0.92) / 0.08, 0, 1))
    s = (lo * (1 - mix) + hi * mix) * shape
    pan = np.linspace(-0.8, 0.8, n)
    return np.vstack([s * np.sqrt(0.5 * (1 - pan)), s * np.sqrt(0.5 * (1 + pan))]) * gain


def shimmer(d=1.2, gain=1.0, base=('D6', 'E6', 'F#6', 'A6', 'B6', 'D7', 'E7', 'F#7')):
    out = np.zeros(int((d + 1.0) * SR))
    for _ in range(int(d * 22)):
        n = base[rng.integers(len(base))]
        t0 = rng.uniform(0, d)
        t = tt(0.9)
        p = np.sin(2 * np.pi * hz(n) * t) * np.exp(-t * 6) * rng.uniform(0.4, 1)
        i = int(t0 * SR)
        out[i:i + len(p)] += p[: len(out) - i]
    return out * gain * 0.18


def rumble(d, gain=1.0):
    t = tt(d)
    s = fft_filter(rng.standard_normal(len(t)), hi=140, order=3) * (1 + 0.6 * np.sin(2 * np.pi * 7 * t) * rng.uniform(0.5, 1))
    s += fft_filter(rng.standard_normal(len(t)), lo=300, hi=1200) * 0.15 * (0.5 + 0.5 * np.sin(2 * np.pi * 13 * t))
    return s * env(len(t), 0.15, 0.3) * gain


def noise_bed(d, lo, hi, gust=0.3):
    t = tt(d)
    s = fft_filter(rng.standard_normal(len(t)), lo=lo, hi=hi)
    g = 1 + gust * np.sin(2 * np.pi * 0.37 * t) + gust * 0.6 * np.sin(2 * np.pi * 0.83 * t + 1)
    return s * g


# ══════════════════ SCORE ══════════════════
BEAT = 0.6  # 100 BPM
CH = {
    'Dm': ['D3', 'A3', 'D4', 'F4'], 'Bb': ['Bb2', 'F3', 'Bb3', 'D4'], 'F': ['F3', 'A3', 'C4', 'F4'],
    'C': ['C3', 'G3', 'C4', 'E4'], 'A': ['A2', 'E3', 'A3', 'C#4'], 'D': ['D3', 'F#3', 'A3', 'D4', 'F#4'],
    'Asus': ['A2', 'E3', 'A3', 'D4'],
}
ROOT = {'Dm': 'D2', 'Bb': 'Bb1', 'F': 'F2', 'C': 'C2', 'A': 'A1', 'D': 'D2', 'Asus': 'A1'}
PROG = [
    (8.0, 10.4, 'Dm'), (10.4, 12.8, 'Bb'), (12.8, 15.2, 'F'), (15.2, 16.0, 'C'),
    (16.0, 18.4, 'Dm'), (18.4, 20.8, 'Bb'), (20.8, 23.2, 'F'), (23.2, 24.0, 'C'),
    (24.0, 26.4, 'Bb'), (26.4, 28.8, 'C'), (28.8, 31.2, 'Dm'), (31.2, 33.0, 'A'),
    (33.0, 35.4, 'Bb'), (35.4, 37.8, 'C'), (37.8, 39.85, 'Asus'),
    (40.0, 42.4, 'D'), (42.4, 44.0, 'Bb'), (44.0, 45.3, 'C'), (45.3, 50.0, 'D'),
]

# intro drone: open fifth, desert wind
add(pad(['D2', 'A2', 'D3', 'A3'], 7.6, a=2.5, r=1.2, cutoff=700), 0.2, 0.55, rev=0.35)
add(noise_bed(10, 120, 700, 0.5) * env(int(10 * SR), 2.0, 2.5), 0.0, 0.05, rev=0.2)

# chord pads + choir (choir joins from scene 3)
for s, e, c in PROG:
    big = s >= 40
    add(pad(CH[c], e - s, a=0.35 if s > 8 else 1.0, r=0.6, cutoff=1900 if big else 1500), s, 0.42 if big else 0.32, rev=0.3)
    if s >= 16:
        add(choir(CH[c][1:], e - s, a=0.6, r=0.9), s, 0.28 if not big else 0.4, rev=0.45)
    # bass: sustained + 8th pulse
    bt = tt(e - s + 0.3)
    bass = (np.sin(2 * np.pi * hz(ROOT[c]) * bt) + 0.35 * saw(hz(ROOT[c]), bt)) * env(len(bt), 0.03, 0.3)
    add(fft_filter(bass, hi=320), s, 0.42 if big else 0.32)
    if 8 <= s < 39.8:
        x = s
        while x < e - 0.05:
            nt = tt(0.26)
            pl = saw(hz(ROOT[c]) * 2, nt) * np.exp(-nt * 9)
            add(fft_filter(pl, hi=700), x, 0.16 if s < 24 else 0.24)
            x += BEAT / 2

# string ostinato (16ths) — builds through the story
osti = np.zeros(N)
for s, e, c in PROG:
    if not (8 <= s < 39.85):
        continue
    notes = CH[c]
    pat = [notes[1], notes[2], notes[-1], notes[2]]
    level = 0.22 if s < 16 else 0.32 if s < 24 else 0.45 if s < 33 else 0.55
    x, k = s, 0
    while x < min(e, 39.85) - 0.02:
        f = hz(pat[k % 4]) * 2
        t = tt(0.17)
        note = (saw(f, t) + saw(f, t, 0.08)) * np.exp(-t * 14) * level
        i = int(x * SR)
        osti[i:i + len(t)] += note[: N - i]
        x += BEAT / 4
        k += 1
cres = np.ones(N)
i0, i1 = int(36.5 * SR), int(39.85 * SR)
cres[i0:i1] = np.linspace(1, 1.8, i1 - i0)
osti = fft_filter(osti * cres, lo=150, hi=3200)
add(np.vstack([osti * 0.62, osti * 0.78]), 0, 0.55, rev=0.25)

# ── melodies ──
intro = [('A4', 1.5, .3), ('G4', 1.8, .3), ('F#4', 2.1, .3), ('Eb4', 2.4, .3), ('D4', 2.7, 1.3),
         ('A4', 4.2, .3), ('Bb4', 4.5, .3), ('A4', 4.8, .3), ('G4', 5.1, .3), ('F#4', 5.4, .3), ('G4', 5.7, .3), ('A4', 6.0, 1.6)]
for n, t0, d in intro:
    add(pluck(n, d + 0.4), t0, 0.5, pan=-0.2, rev=0.45)
sc2 = [('D5', 8.6, .3), ('Eb5', 8.9, .3), ('F5', 9.2, .3), ('Eb5', 9.5, .3), ('D5', 9.8, .7),
       ('A4', 11.0, .3), ('Bb4', 11.3, .3), ('C5', 11.6, .3), ('Bb4', 11.9, .3), ('A4', 12.2, .7),
       ('C5', 13.4, .3), ('D5', 13.7, .3), ('Eb5', 14.0, .3), ('D5', 14.3, .3), ('C5', 14.6, .8)]
for n, t0, d in sc2:
    add(pluck(n, d + 0.4), t0, 0.45, pan=0.25, rev=0.4)
theme = [('A4', 16.0, .3), ('D5', 16.3, .3), ('E5', 16.6, .3), ('F5', 16.9, 1.4),
         ('F5', 18.4, .3), ('G5', 18.7, .3), ('F5', 19.0, .3), ('D5', 19.3, 1.4),
         ('C5', 20.8, .3), ('D5', 21.1, .3), ('F5', 21.4, .3), ('A5', 21.7, 1.4),
         ('G5', 23.2, .3), ('E5', 23.5, .5),
         ('F5', 24.6, 1.2), ('G5', 25.8, .6), ('E5', 26.4, 1.8), ('F5', 28.8, .6), ('A5', 29.4, 1.2), ('D6', 30.6, .6), ('C#6', 31.2, 1.7),
         ('D5', 33.0, 2.3), ('E5', 35.4, 2.3)]
for n, t0, d in theme:
    add(brass(n, d), t0, 0.55, rev=0.35)
    add(pluck(n, d + 0.3), t0, 0.3, pan=-0.3, rev=0.3)
finale = [('A5', 40.0, 1.2), ('F#5', 41.2, .6), ('A5', 41.8, .6), ('D6', 42.4, 1.6), ('E6', 44.0, .6), ('G6', 44.6, .7), ('F#6', 45.3, 4.0)]
for n, t0, d in finale:
    add(brass(n, d, r=0.9), t0, 0.62, rev=0.4)
    add(choir([n], d, a=0.15, r=1.2), t0, 0.35, rev=0.5)

# ── percussion ──
def maqsum(s, e, g=1.0):
    x = s
    while x < e - 0.01:
        for pos, kind in [(0, 'D'), (1, 'T'), (3, 'T'), (4, 'D'), (6, 'T')]:
            tp = x + pos * BEAT / 2
            if tp < e:
                add(doum(0.9 * g) if kind == 'D' else tek(0.8 * g), tp, 0.55, pan=0.15 if kind == 'T' else 0, rev=0.12)
        x += BEAT * 4

maqsum(8.0, 15.9, 0.8)
maqsum(16.0, 23.9, 1.0)
maqsum(24.0, 32.4, 1.15)
maqsum(33.0, 37.4, 1.0)
for x in np.arange(16.0, 24.0, BEAT * 2):
    add(taiko(0.8), x, 0.6, rev=0.15)
for x in np.arange(24.0, 32.4, BEAT):
    add(taiko(0.9), x, 0.55, rev=0.15)
for x in np.arange(32.4, 33.0, BEAT / 4):
    add(taiko(0.75), x, 0.5, pan=rng.uniform(-.4, .4), rev=0.15)
for x in np.arange(33.0, 37.4, BEAT * 2):
    add(taiko(1.0), x, 0.6, rev=0.15)
# accelerating drum roll into the drop
x, gap = 37.4, 0.3
while x < 39.82:
    add(taiko(0.35 + 0.65 * (x - 37.4) / 2.4), x, 0.5, pan=rng.uniform(-.3, .3), rev=0.12)
    add(tek(0.4 + 0.6 * (x - 37.4) / 2.4), x + 0.01, 0.4)
    x += gap
    gap = max(0.045, gap * 0.9)
# finale drums
for x in [41.0, 41.2, 41.4, 41.6, 41.8]:
    add(taiko(1.0), x, 0.6, rev=0.2)  # five pyramid layers
for x in np.arange(42.4, 45.2, BEAT):
    add(taiko(0.7), x, 0.45, rev=0.15)
for x in np.arange(42.4, 45.2, BEAT / 2):
    add(tek(0.5), x + BEAT / 4, 0.4, pan=0.2)

# ── sound design (synced to picture) ──
add(shimmer(0.8, 0.7), 0.55, 1.0, rev=0.6)                      # the star appears
add(whoosh(0.9, 0.5, rising=False), 1.2, 0.6, rev=0.3)          # star → sun
add(impact(0.35, 2.5), 2.1, 0.6, rev=0.4)                       # horizon draws
for P, st, n in [(0, 3.0, 10), (1, 3.35, 7), (2, 3.5, 7)]:      # pyramid layers
    for i in range(n):
        add(doum(0.25) + 0, st + i * 0.11, 0.35, pan=(P - 1) * 0.5, rev=0.2)
add(whoosh(1.0, 0.9), 7.1, 0.8)                                 # dive into the sun
add(impact(1.0), 8.0, 0.9, rev=0.35)
add(whoosh(0.9, 0.6, rising=False), 8.1, 0.5)                   # columns slide in
add(rumble(1.0, 0.6), 8.2, 0.6)
add(shimmer(0.9, 0.6, ('D5', 'Eb5', 'G5', 'A5', 'D6')), 8.7, 1.0, rev=0.5)  # cobra rises
add(whoosh(0.8, 0.5), 9.9, 0.5)
add(shimmer(1.0, 0.6), 10.0, 1.0, rev=0.5)                      # anubis outline draws
add(shimmer(0.6, 1.0, ('A6', 'D7', 'E7')), 12.3, 1.0, rev=0.6)  # eyes ignite
add(whoosh(0.6, 0.7), 12.85, 0.6)
add(impact(0.8, 2.5), 13.65, 0.8, rev=0.4)                      # staff raised
add(rumble(0.7, 1.0), 15.3, 0.8)                                # temple doors close
add(impact(1.1), 15.95, 0.9, rev=0.45)
add(rumble(0.8, 0.7), 16.15, 0.7)                               # doors open
add(shimmer(1.1, 0.8), 17.0, 1.0, rev=0.6)                      # wings unfold
add(whoosh(1.4, 0.6, rising=False), 18.2, 0.6, rev=0.3)         # feathers fly
add(whoosh(1.0, 0.6), 19.0, 0.6)                                # scarab ascends
add(impact(0.7, 2.0), 20.0, 0.7, rev=0.4)                       # winged sun appears
add(whoosh(0.7, 0.6, rising=False), 22.3, 0.4)                  # arms raise
add(whoosh(0.7, 0.9), 23.25, 0.8)                               # iris close
add(impact(0.9), 23.95, 0.85, rev=0.35)
import sys
SCENE4 = sys.argv[1] if len(sys.argv) > 1 else 'trials'
if SCENE4 == 'stairs':
    add(whoosh(0.6, 0.6, rising=False), 24.1, 0.5)                  # stairs build
    add(rumble(0.8, 1.0), 25.25, 0.8)                               # stone gate grinds open
    add(noise_bed(2.2, 500, 3500, 0.6) * env(int(2.2 * SR), 0.3, 0.5), 26.1, 0.22, pan=0.3)  # sandstorm
    add(shimmer(0.6, 0.6), 28.3, 1.0, rev=0.5)                      # obelisks gleam
    add(whoosh(0.8, 0.8), 29.6, 0.6)                                # transformation
    add(shimmer(1.0, 1.0), 30.35, 1.0, rev=0.6)                     # crown forms
    add(impact(0.7, 2.5), 31.15, 0.8, rev=0.45)
else:  # v2 · THE TRIALS
    add(whoosh(0.6, 0.5, rising=False), 24.1, 0.4)              # iris opens on the desert
    add(noise_bed(1.9, 350, 3200, 0.8) * env(int(1.9 * SR), 0.35, 0.45), 24.95, 0.34, pan=0.4)  # sandstorm howls
    add(whoosh(1.2, 0.7, rising=False), 25.1, 0.4, rev=0.2)
    add(impact(0.6, 2.0), 26.68, 0.7, rev=0.4)                  # storm breaks
    add(shimmer(0.7, 0.9), 26.7, 1.0, rev=0.6)                  # reward: golden collar
    add(rumble(0.7, 1.1), 26.9, 0.8)                            # the serpent rises
    hs = int(0.7 * SR)
    add(fft_filter(rng.standard_normal(hs), lo=3500, hi=9500) * env(hs, 0.08, 0.4), 27.3, 0.35, pan=0.5)  # hiss
    add(whoosh(0.4, 0.7), 27.3, 0.5)                            # ankh raised
    add(shimmer(0.4, 0.8, ('A6', 'D7', 'F#7')), 27.45, 1.0, rev=0.5)
    add(impact(1.2, 2.5), 27.78, 0.9, rev=0.45)                 # beam of light strikes
    add(rumble(0.7, 0.9), 27.9, 0.7)                            # serpent sinks into the sand
    add(shimmer(0.7, 0.9), 28.05, 1.0, rev=0.6)                 # reward: gold kilt + headdress
    add(rumble(0.8, 1.2), 28.3, 0.85)                           # the great gate rises
    add(impact(0.6, 2.0), 28.98, 0.7, rev=0.4)
    add(whoosh(0.9, 0.7), 28.4, 0.4)                            # charge toward the gate
    add(impact(1.1, 2.5), 29.45, 0.9, rev=0.45)                 # doors burst open
    add(whoosh(0.6, 1.0), 29.45, 0.8, rev=0.3)                  # light floods out
    add(impact(1.3, 3.0), 30.05, 1.0, rev=0.55)                 # transformation
    add(shimmer(1.4, 1.0), 30.1, 1.0, rev=0.7)
    add(shimmer(0.8, 1.0), 30.5, 1.0, rev=0.6)                  # crown forms
    add(impact(0.7, 2.5), 31.2, 0.8, rev=0.45)
add(whoosh(0.8, 1.0), 32.45, 0.8)                               # light-wipe
add(impact(0.9), 33.2, 0.8, rev=0.35)
add(shimmer(0.8, 0.7), 33.9, 1.0, rev=0.6)                      # symbols appear
# riser + reverse cymbal into the logo
rt = tt(2.45)
rf = 90 * (2 ** (rt * 2.2))
riser = (np.sin(2 * np.pi * np.cumsum(rf) / SR) * 0.5 + fft_filter(rng.standard_normal(len(rt)), lo=1200, hi=9000) * 0.6) * (rt / rt[-1]) ** 2
add(riser, 37.4, 0.5, rev=0.3)
add(fft_filter(rng.standard_normal(int(1.65 * SR)), lo=4500) * np.linspace(0, 1, int(1.65 * SR)) ** 3, 38.2, 0.45)
add(impact(1.6, 4.0), 40.0, 1.0, rev=0.5)                       # THE DROP
add(whoosh(0.8, 0.6), 40.2, 0.4)                                # line draws
add(shimmer(0.5, 0.9), 42.0, 1.0, rev=0.6)                      # capstone
add(whoosh(0.7, 0.8), 42.45, 0.6)                               # pyramid becomes A
add(whoosh(0.6, 0.6, rising=False), 42.85, 0.6)                 # letters slide
add(impact(0.7, 2.0), 43.25, 0.7, rev=0.4)
for i in range(7):
    add(tek(0.5), 43.5 + i * 0.07, 0.4, pan=-0.3 + i * 0.1)     # CS 13.0
add(whoosh(0.9, 0.7, rising=False), 44.1, 0.6, rev=0.3)         # wings extend
add(shimmer(0.5, 1.0, ('A6', 'D7')), 44.8, 1.0, rev=0.6)        # ankh
add(impact(1.3, 4.5), 45.3, 1.0, rev=0.55)                      # final hit
add(shimmer(1.3, 1.0), 45.3, 1.0, rev=0.7)                      # light sweep

# ── reverb (FFT convolution) ──
def reverb(sig, seconds=2.6):
    n = int(seconds * SR)
    t = np.arange(n) / SR
    out = np.zeros_like(sig)
    size = 1 << int(np.ceil(np.log2(sig.shape[1] + n)))
    for ch in range(2):
        ir = rng.standard_normal(n) * np.exp(-t * 2.6)
        ir = fft_filter(ir, hi=5000)
        ir[: int(0.012 * SR)] = 0
        ir /= np.sqrt(np.sum(ir ** 2))
        out[ch] = np.fft.irfft(np.fft.rfft(sig[ch], size) * np.fft.rfft(ir, size), size)[: sig.shape[1]]
    return out

mix = dry + reverb(send) * 0.9
# gentle fades + master
fade = np.ones(N)
fade[: int(0.3 * SR)] = np.linspace(0, 1, int(0.3 * SR))
fo = int(1.4 * SR)
fade[-fo:] = np.linspace(1, 0, fo) ** 1.5
mix *= fade
mix /= np.max(np.abs(mix)) + 1e-9
mix = np.tanh(mix * 1.6) / np.tanh(1.6)
mix *= 0.93

os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
pcm = (np.clip(mix.T, -1, 1) * 32767).astype(np.int16)
with wave.open(os.path.join(HERE, 'out', 'soundtrack.wav'), 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print('soundtrack written', pcm.shape, 'scene4 =', SCENE4)
