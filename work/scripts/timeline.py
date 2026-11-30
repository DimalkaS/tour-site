"""Shared timeline: EDL + cleaned word timings (snapped to audio onsets), keyword times, captions, SFX cues."""
import json, re, numpy as np, soundfile as sf

E = json.load(open("work/edl.json"))
FPS = E["fps"]; TOTAL = E["total"]; NFRAMES = E["frames"]
LINES = E["lines"]
WIPE = 0.6  # thread-wipe length, centred on every line boundary

# ---- word clean-up: merge "-shirt"/"-free" tokens, fix known mishearings ----
FIX = {(3, 0): "A", (7, 1): "skilled"}


def _clean(L):
    ws = []
    for w in L["words"]:
        if ws and w["w"].startswith("-"):
            ws[-1]["w"] += w["w"]; ws[-1]["e"] = w["e"]
        else:
            ws.append(dict(w))
    for (n, i), txt in FIX.items():
        if L["n"] == n:
            ws[i]["w"] = re.sub(r"^[A-Za-z]+", txt, ws[i]["w"])
    if L["n"] == 4 and ws[0]["w"].lower() == "the":          # "Then the yarn…" — whisper drops "Then"
        m = (ws[0]["s"] + ws[0]["e"]) / 2
        ws = [dict(w="Then", s=ws[0]["s"], e=m), dict(w="the", s=m, e=ws[0]["e"])] + ws[1:]
    return ws


# ---- snap word starts to real onsets in the cut voice track ----
_v, _sr = sf.read("work/voice_raw.wav", dtype="float32")
_hop = int(_sr * 0.01)
_n = len(_v) // _hop
_db = 20 * np.log10(np.sqrt(np.mean(_v[:_n * _hop].reshape(_n, _hop) ** 2, axis=1)) + 1e-9)
_thr = np.percentile(_db, 15) + 12
_on = [i * 0.01 for i in range(3, _n) if _db[i] > _thr and (_db[i - 3:i] <= _thr).all()]


def _snap(t, lim=0.15):
    c = [o for o in _on if abs(o - t) <= lim]
    return min(c, key=lambda o: abs(o - t)) if c else t


for L in LINES:
    ws = _clean(L)
    for w in ws: w["w"] = re.sub(r"^t-shirt", "T-shirt", w["w"])
    first = L["pieces"][0]["out_start"] + 0.10
    for i, w in enumerate(ws):
        w["s"] = max(_snap(w["s"]), first if i == 0 else ws[i - 1]["s"] + 0.08)
        w["e"] = max(w["e"], w["s"] + 0.12)
    for i in range(len(ws) - 1):
        ws[i]["e"] = min(ws[i]["e"], ws[i + 1]["s"])
    L["W"] = ws
    L["t0"] = L["out_start"]; L["t1"] = L["out_end"]; L["dur"] = L["t1"] - L["t0"]


def norm(s):
    return re.sub(r"[^a-z0-9]", "", s.lower())


def W(n, word, occ=0):
    """Start time of the occ-th word in line n whose normalised text starts with `word`."""
    hits = [w for w in LINES[n - 1]["W"] if norm(w["w"]).startswith(norm(word))]
    return hits[occ]["s"]


def line_at(t):
    for L in LINES:
        if t < L["t1"]:
            return L
    return LINES[-1]


BOUNDS = [L["t1"] for L in LINES[:-1]]          # cut points hidden by wipes

# ---- keyword times for zoom punches ----
PUNCH = [W(1, "plant"), W(2, "plastic"), W(4, "knitting"), W(6, "hundred"), W(8, "follow")]

# ---- captions: ≤3 words per group, break after punctuation; hidden where on-screen titles repeat the words ----
NO_CAPTION_LINES = {1, 8}
CAPS = []
for L in LINES:
    if L["n"] in NO_CAPTION_LINES:
        continue
    g = []
    for w in L["W"]:
        g.append(w)
        if len(g) == 3 or re.search(r"[.,!?]$", w["w"]):
            CAPS.append(g); g = []
    if g:
        CAPS.append(g)
for i, g in enumerate(CAPS):
    nxt = CAPS[i + 1][0]["s"] if i + 1 < len(CAPS) else g[-1]["e"] + 0.4
    g_end = min(nxt, g[-1]["e"] + 0.45)
    for w in g:
        w["txt"] = re.sub(r"[.,]$", "", w["w"])
    CAPS[i] = dict(words=g, s=g[0]["s"], e=g_end)


def caption_at(t):
    for c in CAPS:
        if c["s"] <= t < c["e"]:
            return c
    return None
