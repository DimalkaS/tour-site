"""FIBRE TO FABRIC — picture-locked score, foley and voice → out/mix.wav (48 kHz stereo, 60 s).
Everything is synthesised here (numpy/scipy) plus physically modelled plucks (core/audio/pluck.py): no samples.
Events come from events.json (exported from the page's window.EV), voice starts from voice/vo.json.
120 BPM, beat 0.5 s, bar 2 s, D major: D – Bm – G – A, one chord per bar."""
import json, os, sys
import numpy as np, soundfile as sf, soxr
HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB', '/root/lemo-opuscar')
sys.path.insert(0, LIB)
from core.audio.sfx import SR, add, limit, compress, noise, bp, lp, hp, env_exp, t_, whoosh, pop, thump, click, clack, crash, ding, brown
from core.audio import pluck as PL

DUR = 60.0
N = int(DUR * SR)
rng = np.random.default_rng(7)
mus = np.zeros((N, 2)); fol = np.zeros((N, 2)); vox = np.zeros((N, 2))
ev = json.load(open(f'{HERE}/events.json'))['ev']
B = 0.5                                   # one beat
def hz(m): return 440.0 * 2 ** ((m - 69) / 12)

# ───────── synth voices ─────────
def marimba(m, v=.6, d=.5):
    t = t_(d); f = hz(m)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t / .32) + .35 * np.sin(2 * np.pi * f * 3.98 * t) * np.exp(-t / .06) + .12 * np.sin(2 * np.pi * f * 9.9 * t) * np.exp(-t / .015)
    return x * v * np.minimum(1, t / .002)
def kick(v=1.):
    d = .42; t = t_(d); f = 46 + 90 * np.exp(-t / .045)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .16) + .3 * hp(noise(d), 2000) * np.exp(-t / .004)
    return x * v
def frame_drum(v=1., f=95):
    d = .5; t = t_(d)
    x = np.sin(2 * np.pi * (f + 25 * np.exp(-t / .03)) * t) * np.exp(-t / .2) + .5 * bp(noise(d), 120, 700) * np.exp(-t / .05)
    return x * v
def clap(v=1.):
    d = .25; t = t_(d); e = np.zeros_like(t)
    for k, o in enumerate([0, .011, .023]): e += (t >= o) * np.exp(-np.maximum(t - o, 0) / (.008 if k < 2 else .06))
    return bp(noise(d), 900, 3500) * e * v
def hat(v=1., d=.05):
    t = t_(d); return hp(noise(d), 7000) * np.exp(-t / (d / 3)) * v
def rim(v=1.):
    d = .08; t = t_(d); return (np.sin(2 * np.pi * 1650 * t) * .6 + bp(noise(d), 1500, 5000)) * np.exp(-t / .012) * v
def bass(m, d, v=.7):
    t = t_(d); f = hz(m)
    x = np.sin(2 * np.pi * f * t) + .45 * np.sin(4 * np.pi * f * t) + .22 * np.sin(6 * np.pi * f * t)
    return lp(x, 900) * np.minimum(1, t / .006) * np.exp(-t / (d * 1.4)) * np.minimum(1, (d - t) / .02 + 0.0).clip(0, 1) * v
def pad(ms, d, v=.25, att=.6):
    t = t_(d); x = np.zeros_like(t)
    for m in ms:
        for det in (-.07, .07):
            ph = 2 * np.pi * hz(m + det) * t
            x += np.sin(ph) + .4 * np.sin(2 * ph) + .2 * np.sin(3 * ph)
    x = lp(x, 1400)
    e = np.minimum(1, t / att) * np.minimum(1, (d - t) / .6).clip(0, 1)
    return x * e * v / len(ms)
def drone(d, v=.2):
    t = t_(d)
    x = np.sin(2 * np.pi * hz(38) * t) + .5 * np.sin(2 * np.pi * hz(45) * t) + .3 * lp(np.sign(np.sin(2 * np.pi * hz(50) * t)), 500)
    return x * np.minimum(1, t / 1.5) * np.minimum(1, (d - t) / 1.0).clip(0, 1) * v
def riser(d, v=.3):
    t = t_(d); f = 300 * 2 ** (t / d * 3)
    x = bp(noise(d), 800, 6000) * (t / d) ** 2 + .3 * np.sin(2 * np.pi * np.cumsum(f) / SR) * (t / d) ** 3
    return x * v
def pk(preset, m, v=.6, d=1.5, **kw): return PL.pluck(preset, m, d, vel=v, **kw)

CH = [(50, [62, 66, 69]), (47, [59, 62, 66]), (43, [59, 62, 67]), (45, [61, 64, 69])]    # D, Bm, G, A
def chord_at(t): return CH[int(t // 2) % 4]
ARP = [0, 1, 2, 1, 2, 3, 2, 1]                     # eighth-note marimba pattern over chord tones (+octave)

# ───────── score ─────────
# prologue: drone, a mallet tick on every beat; the kick enters with the seed (8.5)
add(mus, drone(9.8), 0.0, .9)
for k in range(17):
    t = k * B; root, tones = chord_at(t)
    add(mus, marimba(tones[k % 3] + 12, .35 if k % 2 else .5), t, .55, .3 * ((k % 2) * 2 - 1))
for t in (3.1, 5.0, 6.9): add(mus, pad([62, 69, 74], 1.9, .2, .3), t, .6)
# main groove 8.5 → 43, with section states
def section(t):
    if t < 19.5: return 'field'
    if t < 34.0: return 'mill'
    return 'loom'
t = 8.5
while t < 43.0 - 1e-6:
    st = section(t); b = int(round(t / B)); root, tones = chord_at(t); inbar = b % 4
    if inbar in (0, 2) or (st == 'loom' and inbar == 3 and b % 8 == 7): add(mus, kick(), t, .9)
    if st == 'field':
        if inbar in (1, 3): add(mus, frame_drum(.7, 110), t, .55, -.2)
        if inbar == 3: add(mus, frame_drum(.5, 140), t + B / 2, .4, .2)
    else:
        if inbar in (1, 3): add(mus, clap(), t, .45, .1)
        add(mus, rim(.6), t + B / 2, .3, -.3)
        if st == 'loom': add(mus, frame_drum(.6, 100), t + B * .75, .35, .25)
    # hats: eighths, sixteenths in the fast runs (pick, gin; double-time weave from 40)
    fast = (16.5 <= t < 24.5) or (40.0 <= t < 43.0)
    for k in range(4 if fast else 2):
        add(mus, hat(.5 if k % 2 else .7), t + k * B / (4 if fast else 2), .22, .35)
    # marimba ostinato (eighths)
    for k in range(2):
        e = (b * 2 + k) % 8; m = tones[ARP[e] % 3] + (12 if ARP[e] == 3 else 0) + 12
        add(mus, marimba(m, .45), t + k * B / 2, .42 if st == 'field' else .3, -.25)
    # synth bass from the mill on: root on the beat, octave on the off-beat
    if st != 'field':
        add(mus, bass(root - 12, .42), t, .55)
        if inbar in (1, 3): add(mus, bass(root, .2, .5), t + B / 2, .45)
    # loom: a plucked chord on every bar
    if st == 'loom' and inbar == 0:
        for j, m in enumerate(tones): add(mus, pk('harp', m + 12, .55, 2.0), t + j * .03, .5, -.3 + j * .3)
    t += B
# the turn: 43.0 – 44.0 only one ticking sound, then the crash on the vat hit
for tt in (43.0, 43.5): add(mus, click(1.4, .5), tt, .25)
add(mus, crash(1.0), 44.0, .55)
# dye 44 → 49: pad, marimba sparse, kick returns on 45
add(mus, pad([62, 66, 69, 74], 5.2, .3, 1.0), 44.0, .85)
for k in range(10):
    t = 44.0 + k * B; root, tones = chord_at(t)
    add(mus, marimba(tones[k % 3] + 24, .4), t, .3, .4)
    if t >= 45 and k % 2 == 0: add(mus, kick(.8), t, .6)
add(mus, bass(50 - 12, 4.5, .6), 44.0, .45)
# finale 49 → 55: groove back, riser into the collapse, stab chord + crash at 54
for k in range(8):
    t = 49 + k * B
    if k % 2 == 0: add(mus, kick(), t, .8)
    add(mus, hat(.6), t + B / 2, .2, .3)
for k, t in enumerate([51.0, 51.25, 51.5, 51.75, 52.0, 52.25, 52.5]): add(mus, marimba([62, 66, 69, 74, 78, 81, 86][k], .6), t, .5, -.4 + k * .13)
add(mus, riser(1.0), 53.0, .55)
for j, m in enumerate([50, 62, 66, 69, 74]): add(mus, pk('harp', m, .8, 3.0), 54.0 + j * .02, .55)
add(mus, crash(.8), 54.0, .4)
add(mus, kick(1.1), 54.0, .9)
add(mus, pad([50, 62, 66, 69, 74], 6.2, .35, .4), 54.0, .9)
for k in range(9): add(mus, click(1.2, .4), 55.0 + k * B, .18)                    # a single tick to the end
add(mus, marimba(74 + 12, .5, 1.5), 58.5, .4)

# ───────── foley from the picture's events ─────────
def splash():
    d = .9; t = t_(d); return bp(noise(d), 300, 5000) * np.exp(-t / .18) + .6 * lp(noise(d), 600) * np.exp(-t / .05)
def drip(): d = .2; t = t_(d); return np.sin(2 * np.pi * (900 + 1400 * t / d) * t) * np.exp(-t / .03)
def brush(): d = .3; t = t_(d); return bp(noise(d), 2500, 9000) * np.exp(-t / .08) * np.minimum(1, t / .02)
def whirr(d=2.0):
    t = t_(d); return (np.sin(2 * np.pi * 180 * t + 3 * np.sin(2 * np.pi * 30 * t)) * .4 + bp(noise(d), 400, 1500) * .5) * np.minimum(1, t / .3) * np.minimum(1, (d - t) / .4).clip(0, 1)
def tok(): d = .15; t = t_(d); return (np.sin(2 * np.pi * 620 * t) + .5 * np.sin(2 * np.pi * 1240 * t)) * np.exp(-t / .025)
def cloth(): d = .35; t = t_(d); return bp(noise(d), 1200, 6000) * np.sin(np.pi * t / d) ** 2
FX = {
    'open': (lambda: whoosh(.4, .6), .3), 'title': (lambda: thump(.6, 80), .45), 'target': (lambda: click(1.8, .8), .35),
    'push': (lambda: whoosh(.9, 1), .4), 'land': (lambda: ding(.5), .14), 'seed': (lambda: pop(1), .5),
    'quarter': (lambda: whoosh(.3, .7), .3), 'rows': (lambda: whoosh(.35, .7), .3), 'cols': (lambda: whoosh(.35, .7), .3),
    'slide': (lambda: whoosh(.3, .8), .3), 'flipT': (lambda: clack(1.2, .6), .3), 'chapter': (lambda: thump(.8, 70), .5),
    'land_soft': (lambda: thump(.5, 120), .4), 'sprout': (lambda: pop(.6), .3), 'leaf': (lambda: cloth(), .25),
    'bud': (lambda: pop(.5), .25), 'burst': (lambda: pk('koto', 81, .8, 1.2), .5), 'burst_s': (lambda: pk('koto', 86, .6, 1.0), .35),
    'pick': (lambda: thump(.5, 160), .4), 'hopper': (lambda: cloth(), .35), 'seeddrop': (lambda: clack(1.6, .5), .3),
    'brush': (lambda: brush(), .3), 'whirr': (lambda: whirr(2.0), .22), 'shuttle': (lambda: tok(), .45), 'beat_reed': (lambda: thump(.6, 90), .35),
    'drop': (lambda: whoosh(.45, .7), .35), 'splash': (lambda: splash(), .7), 'rise': (lambda: cloth(), .3), 'drip': (lambda: drip(), .3),
    'swatch': (lambda: click(1.4, .7), .3), 'pull': (lambda: whoosh(1.6, .9), .35), 'tile': (lambda: click(1.6, .6), .3),
    'collapse': (lambda: whoosh(1.0, 1), .45), 'shirt_pop': (lambda: pop(1), .5), 'end': (lambda: thump(.5, 70), .3),
}
for e in ev:
    f = FX.get(e['type'])
    if f: add(fol, f[0](), e['t'], f[1], float(rng.uniform(-.3, .3)))
# beds: room tone in the prologue, wind in the field, machine hum in the mill and loom, water room in the dye
def bed(a, b, lo, hi, g):
    d = b - a; x = bp(brown(d) if lo < 200 else noise(d), lo, hi); x = x / (np.abs(x).max() + 1e-9)
    tt = t_(len(x) / SR); x *= np.minimum(1, tt / .5) * np.minimum(1, (d - tt) / .5).clip(0, 1)
    add(fol, x, a, g)
bed(0, 9.5, 2000, 7000, .04); bed(9.5, 19.6, 300, 1800, .06); bed(19.5, 43.0, 60, 400, .09); bed(43.0, 49.0, 400, 3000, .05)

# ───────── voice ─────────
vo = json.load(open(f'{HERE}/voice/vo.json'))
for v in vo:
    x, sr = sf.read(f'{HERE}/out/voice/{v["id"]}.wav', dtype='float32')
    if x.ndim > 1: x = x.mean(1)
    x = soxr.resample(x, sr, SR)
    x = compress(x / (np.abs(x).max() + 1e-9) * .9, thr=.3, ratio=3.0)
    add(vox, x, v['t'], 1.0)

# duck the music under the voice and dip 300 Hz–4 kHz there
venv = np.abs(vox[:, 0])
from scipy.ndimage import maximum_filter1d, uniform_filter1d
venv = uniform_filter1d(maximum_filter1d(venv, int(.15 * SR)), int(.12 * SR))
duck = (venv / (venv.max() + 1e-9)).clip(0, 1)
for c in range(2):
    mid = bp(mus[:, c], 300, 4000)
    mus[:, c] = (mus[:, c] - .4 * mid * duck) * (1 - .35 * duck)

def rms(x): return np.sqrt(np.mean(x[np.abs(x) > 1e-4] ** 2)) if np.any(np.abs(x) > 1e-4) else 1e-9
music_bed = mus + fol
g_v = (rms(music_bed) * 10 ** (10 / 20)) / rms(vox)            # voice ~10 dB over the music
out = music_bed + vox * g_v
for c in range(2): out[:, c] = limit(compress(out[:, c], thr=.5, ratio=2.0), .95)
out /= np.abs(out).max() + 1e-9
os.makedirs(f'{HERE}/out', exist_ok=True)
sf.write(f'{HERE}/out/mix.wav', (out * .9).astype(np.float32), SR)
# low-end check: 20–120 Hz relative to the rest
lo_ = rms(lp(out[:, 0], 120)); hi_ = rms(hp(out[:, 0], 120))
print(f'mix.wav written · voice gain {g_v:.2f} · low/rest {20 * np.log10(lo_ / hi_):.1f} dB')
