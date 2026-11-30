"""Voice: 80 Hz high-pass + two-pass loudnorm to -14 LUFS (10 ms fades already at every cut).
SFX (generated): whoosh per wipe, low hit per slam, pops per pill/badge — mixed ~10 dB under the voice."""
import sys, os, json, subprocess, re, numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(__file__))
import timeline as T
W = T.W
SR = 48000
rng = np.random.default_rng(3)

def run(cmd): return subprocess.run(cmd, capture_output=True, text=True)

# ---- voice ----
af = "highpass=f=80,loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json"
m = run(["ffmpeg", "-hide_banner", "-i", "work/voice_raw.wav", "-af", af, "-f", "null", "-"])
js = json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", m.stderr, re.S).group(0))
af2 = ("highpass=f=80,loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={input_i}:measured_TP={input_tp}:"
       "measured_LRA={input_lra}:measured_thresh={input_thresh}:offset={target_offset}:linear=true").format(**js)
run(["ffmpeg", "-y", "-v", "error", "-i", "work/voice_raw.wav", "-af", af2, "-ar", str(SR), "work/voice_norm.wav"])
v, _ = sf.read("work/voice_norm.wav", dtype="float32")
N = int(round(T.TOTAL * SR)); v = np.pad(v, (0, max(0, N - len(v))))[:N]

# ---- generators ----
def bandnoise(n, f_lo, f_hi):
    x = rng.standard_normal(n); X = np.fft.rfft(x); f = np.fft.rfftfreq(n, 1 / SR)
    X[(f < f_lo) | (f > f_hi)] = 0; y = np.fft.irfft(X, n); return y / (np.abs(y).max() + 1e-9)

def whoosh(d=0.6):
    n = int(d * SR); t = np.linspace(0, 1, n)
    out = np.zeros(n); seg = 12
    for k in range(seg):                      # swept band: low -> high -> low, peak at the cut (middle)
        a, b = k * n // seg, (k + 1) * n // seg
        c = 1 - abs((k + .5) / seg - .5) * 2
        out[a:b] = bandnoise(n, 250 + 2600 * c, 900 + 5200 * c)[a:b]
    env = np.exp(-((t - .5) / .2) ** 2); return out * env

def hit(d=0.55):
    n = int(d * SR); t = np.arange(n) / SR
    f = 95 * np.exp(-t * 6) + 42
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7)
    click = bandnoise(n, 1500, 7000) * np.exp(-t * 60) * .5
    sub = np.sin(2 * np.pi * 50 * t) * np.exp(-t * 5) * .6
    y = body + click + sub; return y / np.abs(y).max()

def pop(d=0.09, f0=650):
    n = int(d * SR); t = np.arange(n) / SR
    f = f0 * (1 + 1.2 * t / d)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 45) * np.minimum(1, t * 2000)
    return y / np.abs(y).max()

# ---- cue list (same timings the graphics use) ----
cues = []
for b in T.BOUNDS: cues.append((b - .3, "whoosh"))
for k in [W(1, "plant"), W(6, "hundred"), W(8, "follow")]: cues.append((k - .02, "hit"))
cues.append((W(7, "day"), "hit_small"))
L = {l["n"]: l["t0"] for l in T.LINES}
pops = [L[1] + .25, W(2, "cotton"), W(2, "wool"), W(2, "polyester"), L[3] + .4, W(3, "strength"),
        L[4] + .35, W(4, "weaving"), W(4, "knitting"), L[5] + .3, W(5, "soft"), W(5, "wrinkle"), W(5, "stretchy"),
        L[6] + .3, L[7] + .3, W(7, "thousand")] + [L[8] + .25 + i * .2 for i in range(4)]
pops += [L[n] + .22 for n in range(2, 8)]   # step badges
for i, p in enumerate(sorted(pops)): cues.append((p, "pop%d" % (i % 3)))

# levels: SFX peaks set relative to voice speech RMS (≈10 dB under)
act = v[np.abs(v) > 0.02]; vrms = np.sqrt(np.mean(act ** 2))
def place(buf, x, t, rms_db_under):
    g = vrms * 10 ** (-rms_db_under / 20) / (np.sqrt(np.mean(x[np.abs(x) > .05] ** 2)) + 1e-9)
    a = int(t * SR); b = min(len(buf), a + len(x))
    if a < 0: x = x[-a:]; a = 0
    buf[a:b] += x[:b - a] * g

sfx = np.zeros(N)
gen = {"whoosh": (whoosh(), 10), "hit": (hit(), 9), "hit_small": (hit(.35), 13),
       "pop0": (pop(f0=620), 12), "pop1": (pop(f0=760), 12), "pop2": (pop(f0=900), 12)}
for t, k in cues:
    x, under = gen[k]; place(sfx, x, t, under)
mix = v + sfx
sf.write("work/mix_pre.wav", mix.astype(np.float32), SR, subtype="FLOAT")
# brickwall-limit peaks, then set integrated loudness of the final mix to -14 LUFS
run(["ffmpeg", "-y", "-v", "error", "-i", "work/mix_pre.wav", "-af", "alimiter=limit=0.5:attack=3:release=60:level=false", "-c:a", "pcm_f32le", "work/mix_lim.wav"])
r = run(["ffmpeg", "-hide_banner", "-i", "work/mix_lim.wav", "-af", "ebur128", "-f", "null", "-"])
cur = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r.stderr)[-1])
mix, _ = sf.read("work/mix_lim.wav", dtype="float32"); mix = mix * 10 ** ((-14 - cur) / 20)
sf.write("work/mix.wav", mix.astype(np.float32), SR)
sf.write("work/sfx.wav", sfx.astype(np.float32), SR)
print("cues", len(cues), "voice speech rms dBFS %.1f" % (20 * np.log10(vrms)), "mix peak", round(float(np.abs(mix).max()), 3))
r = run(["ffmpeg", "-hide_banner", "-i", "work/mix.wav", "-af", "ebur128", "-f", "null", "-"])
print("mix", re.findall(r"I:\s+(-?[\d.]+) LUFS", r.stderr)[-1], "LUFS")
r = run(["ffmpeg", "-hide_banner", "-i", "work/voice_norm.wav", "-af", "ebur128", "-f", "null", "-"])
print("voice", re.findall(r"I:\s+(-?[\d.]+) LUFS", r.stderr)[-1], "LUFS")
