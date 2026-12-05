"""
LEAD CS 13.0 — trailer-cut soundtrack (43.5 s), synced to comp.html's edit.
Reuses the instruments defined in sound.py.   python3 trailer_sound.py → out/trailer.wav
"""
import os, wave
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE, 'sound.py')).read().split('# ══════════════════ SCORE')[0])

DUR = 43.5
N = int(SR * DUR)
dry = np.zeros((2, N))
send = np.zeros((2, N))
rng = np.random.default_rng(31)
B = 0.5  # 120 BPM

def glitch(d=0.18):
    n = int(d * SR)
    x = rng.standard_normal(n // 64 + 1).repeat(64)[:n]
    x = np.sign(x) * (np.abs(x) > 0.4)
    return fft_filter(x, lo=300, hi=7000) * env(n, 0.002, 0.03)

# ── cold open ──
add(pad(['D2', 'A2', 'D3'], 3.6, a=1.5, r=0.6, cutoff=500), 0.0, 0.5, rev=0.3)
add(whoosh(0.9, 0.7), 0.15, 0.5)
for c in [1.0, 1.5, 2.0]:
    add(impact(0.55, 1.4), c, 0.7, rev=0.45)
    add(shimmer(0.25, 0.8, ('A6', 'D7')), c, 1.0, rev=0.5)
add(impact(0.9, 2.5), 2.15, 0.8, rev=0.5)                      # title: THE RISE OF A LEGACY
add(choir(['D4', 'A4', 'D5'], 1.6, a=0.3, r=1.0), 2.2, 0.45, rev=0.6)
add(shimmer(0.9, 0.9), 2.65, 1.0, rev=0.6)
rt = tt(0.6); add(fft_filter(rng.standard_normal(len(rt)), lo=1500, hi=9000) * (rt / rt[-1]) ** 3, 3.4, 0.45)

# ── score: 120 BPM, D minor → D major ──
CH = {'Dm': ['D3', 'A3', 'D4', 'F4'], 'Bb': ['Bb2', 'F3', 'Bb3', 'D4'], 'F': ['F3', 'A3', 'C4', 'F4'], 'C': ['C3', 'G3', 'C4', 'E4'],
      'Asus': ['A2', 'E3', 'A3', 'D4'], 'D': ['D3', 'F#3', 'A3', 'D4', 'F#4']}
ROOT = {'Dm': 'D2', 'Bb': 'Bb1', 'F': 'F2', 'C': 'C2', 'Asus': 'A1', 'D': 'D2'}
PROG = [(4, 6, 'Dm'), (6, 8, 'Bb'), (8, 10, 'F'), (10, 12, 'C'), (12, 14, 'Dm'), (14, 16, 'Bb'), (16, 18, 'F'), (18, 20, 'C'),
        (20, 22, 'Dm'), (22, 24, 'Bb'), (24, 26, 'F'), (26, 28, 'C'), (28, 30, 'Bb'), (30, 31.5, 'C'), (31.5, 32.4, 'Asus'),
        (32.5, 34.5, 'D'), (34.5, 36.0, 'Bb'), (36.0, 37.7, 'C'), (37.7, 43.5, 'D')]
osti = np.zeros(N)
for s, e, c in PROG:
    big = s >= 32.5
    add(pad(CH[c], e - s, a=0.25, r=0.5, cutoff=2000 if big else 1500), s, 0.42 if big else 0.3, rev=0.3)
    if s >= 12:
        add(choir(CH[c][1:], e - s, a=0.4, r=0.8), s, 0.4 if big else 0.26, rev=0.45)
    bt = tt(e - s + 0.3)
    bass = (np.sin(2 * np.pi * hz(ROOT[c]) * bt) + 0.35 * saw(hz(ROOT[c]), bt)) * env(len(bt), 0.02, 0.3)
    add(fft_filter(bass, hi=300), s, 0.42)
    if s < 32.4:
        x = s
        while x < e - 0.02:
            nt = tt(0.2)
            add(fft_filter(saw(hz(ROOT[c]) * 2, nt) * np.exp(-nt * 11), hi=700), x, 0.2 if s < 20 else 0.28)
            x += B / 2
        pat = [CH[c][1], CH[c][2], CH[c][-1], CH[c][2]]
        lvl = 0.2 if s < 9 else 0.32 if s < 20 else 0.45
        x, k = s, 0
        while x < min(e, 32.4) - 0.01:
            f = hz(pat[k % 4]) * 2
            t = tt(0.13)
            note = (saw(f, t) + saw(f, t, 0.08)) * np.exp(-t * 16) * lvl
            i = int(x * SR); osti[i:i + len(t)] += note[: N - i]
            x += B / 4; k += 1
cres = np.ones(N); i0, i1 = int(28 * SR), int(32.4 * SR); cres[i0:i1] = np.linspace(1, 1.9, i1 - i0)
osti = fft_filter(osti * cres, lo=150, hi=3400)
add(np.vstack([osti * 0.62, osti * 0.78]), 0, 0.55, rev=0.25)

def theme(t0, brass_on, octave=0):
    up = lambda n: n[:-1] + str(int(n[-1]) + octave)
    seq = [('A4', 0, .25), ('D5', .25, .25), ('E5', .5, .25), ('F5', .75, 1.1), ('F5', 2.0, .25), ('G5', 2.25, .25), ('F5', 2.5, .25), ('D5', 2.75, 1.1),
           ('C5', 4.0, .25), ('D5', 4.25, .25), ('F5', 4.5, .25), ('A5', 4.75, 1.1), ('G5', 6.0, .25), ('E5', 6.25, 1.4)]
    for n, o, d in seq:
        add(pluck(up(n), d + 0.3), t0 + o, 0.42, pan=-0.25, rev=0.35)
        if brass_on:
            add(brass(up(n), d), t0 + o, 0.5, rev=0.35)
theme(4.0, False); theme(12.0, True); theme(20.0, True)
for n, o, d in [('D5', 28.0, 1.9), ('E5', 30.0, 1.4), ('E5', 31.5, 0.85)]:
    add(brass(n, d), o, 0.5, rev=0.35)
for n, o, d in [('A5', 32.5, 1.0), ('F#5', 33.5, .5), ('A5', 34.0, .5), ('D6', 34.5, 1.4), ('E6', 36.0, .55), ('G6', 36.6, .9), ('F#6', 37.7, 4.2)]:
    add(brass(n, d, r=0.9), o, 0.62, rev=0.4)
    add(choir([n], d, a=0.12, r=1.2), o, 0.35, rev=0.5)

# ── drums ──
def groove(s, e, g):
    x = s
    while x < e - 0.01:
        for pos, kind in [(0, 'D'), (1, 'T'), (3, 'T'), (4, 'D'), (6, 'T')]:
            tp = x + pos * B / 2
            if tp < e:
                add(doum(0.9 * g) if kind == 'D' else tek(0.8 * g), tp, 0.5, pan=0.15 if kind == 'T' else 0, rev=0.1)
        x += B * 4
groove(4.0, 9.0, 0.7); groove(9.0, 20.0, 0.95); groove(20.0, 28.0, 1.15); groove(28.0, 30.5, 1.1)
for x in np.arange(9.0, 20.0, B * 2): add(taiko(0.8), x, 0.55, rev=0.15)
for x in np.arange(20.0, 30.5, B): add(taiko(0.9), x, 0.55, rev=0.15)
x, gap = 30.5, 0.25
while x < 32.38:
    k = (x - 30.5) / 1.9
    add(taiko(0.4 + 0.6 * k), x, 0.5, pan=rng.uniform(-.3, .3), rev=0.12); add(tek(0.4 + 0.6 * k), x + 0.01, 0.4)
    x += gap; gap = max(0.04, gap * 0.88)
add(fft_filter(rng.standard_normal(int(1.4 * SR)), lo=4500) * np.linspace(0, 1, int(1.4 * SR)) ** 3, 31.0, 0.45)
rt = tt(2.0); rf = 100 * (2 ** (rt * 2.3))
add((np.sin(2 * np.pi * np.cumsum(rf) / SR) * 0.5 + fft_filter(rng.standard_normal(len(rt)), lo=1200, hi=9000) * 0.6) * (rt / rt[-1]) ** 2, 30.4, 0.5, rev=0.3)
for x in np.arange(32.5, 37.6, B * 2): add(taiko(0.9), x, 0.55, rev=0.2)
for x in np.arange(32.5, 37.6, B / 2): add(tek(0.45), x + B / 4, 0.35, pan=0.2)

# ── transitions, title slams, impacts (output timeline from comp.html) ──
FLASH = [4.0, 9.0, 14.0, 20.0, 28.0, 32.5]
ZOOM = [5.0, 11.0, 16.5, 24.0, 30.5]
WHIP = [10.0, 16.0, 21.0, 29.5]
GLITCH = [11.5, 22.0]
for c in FLASH:
    add(whoosh(0.55, 0.8), c - 0.55, 0.55)
    add(impact(1.2 if c in (4.0, 32.5) else 0.85, 3.0), c, 0.9 if c in (4.0, 32.5) else 0.7, rev=0.45)
for c in ZOOM:
    add(whoosh(0.35, 0.8), c - 0.33, 0.6); add(taiko(1.0), c, 0.6, rev=0.2)
for c in WHIP:
    add(whoosh(0.25, 0.9), c - 0.22, 0.65, rev=0.15)
for c in GLITCH:
    add(glitch(0.2), c, 0.5, pan=0.3); add(impact(0.6, 1.5), c, 0.6, rev=0.3)
TITLES = [6.2, 11.55, 17.65, 25.15, 28.25, 39.2]
for c in TITLES:
    add(impact(0.75, 2.2), c + 0.3, 0.7, rev=0.45)
    add(shimmer(0.7, 0.9), c + 0.5, 1.0, rev=0.6)
for c, g in [(12.69, 1.0), (13.96, 1.0), (23.125, 1.3), (25.0, 0.9), (37.7, 1.4)]:
    add(impact(g, 3.5), c, 0.85, rev=0.5)
add(shimmer(1.3, 1.0), 37.7, 1.0, rev=0.7)
add(rumble(0.6, 0.9), 23.5, 0.6)  # gate rises
add(noise_bed(1.4, 350, 3200, 0.8) * env(int(1.4 * SR), 0.25, 0.4), 20.0, 0.28, pan=0.4)  # sandstorm

# ── master ──
mix = dry
n = int(2.6 * SR); tir = np.arange(n) / SR
size = 1 << int(np.ceil(np.log2(N + n)))
wet = np.zeros_like(send)
for ch in range(2):
    ir = fft_filter(rng.standard_normal(n) * np.exp(-tir * 2.6), hi=5000); ir[: int(0.012 * SR)] = 0; ir /= np.sqrt(np.sum(ir ** 2))
    wet[ch] = np.fft.irfft(np.fft.rfft(send[ch], size) * np.fft.rfft(ir, size), size)[:N]
mix = dry + wet * 0.9
mix[:, -int(1.0 * SR):] *= np.linspace(1, 0, int(1.0 * SR)) ** 1.5
mix /= np.max(np.abs(mix)) + 1e-9
mix = np.tanh(mix * 1.7) / np.tanh(1.7) * 0.93
pcm = (np.clip(mix.T, -1, 1) * 32767).astype(np.int16)
with wave.open(os.path.join(HERE, 'out', 'trailer.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('trailer soundtrack written', pcm.shape)
