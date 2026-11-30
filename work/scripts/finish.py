"""Concat scene files (-c copy), mux AAC 192k audio, write captions.srt."""
import sys, os, re, subprocess
sys.path.insert(0, os.path.dirname(__file__))
import timeline as T
os.makedirs("final", exist_ok=True)
for tag, out in [("cap", "final/Fibre_to_Fashion_FINAL.mp4"), ("nocap", "final/Fibre_to_Fashion_noCaptions.mp4")]:
    lst = f"work/scenes/list_{tag}.txt"
    open(lst, "w").write("".join(f"file 's{n:02d}_{tag}.mp4'\n" for n in range(1, 9)))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", f"work/scenes/joined_{tag}.mp4"], check=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"work/scenes/joined_{tag}.mp4", "-i", "work/mix.wav",
                    "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
                    "-shortest", "-movflags", "+faststart", out], check=True)
    print("wrote", out)
# SRT for every line (≤3 words per cue, same grouping as burned captions)
def ts(t):
    ms = int(round(t * 1000)); return f"{ms//3600000:02d}:{ms//60000%60:02d}:{ms//1000%60:02d},{ms%1000:03d}"
cues = []
for L in T.LINES:
    g = []
    for w in L["W"]:
        g.append(w)
        if len(g) == 3 or re.search(r"[.,!?]$", w["w"]): cues.append(g); g = []
    if g: cues.append(g)
with open("final/captions.srt", "w") as f:
    for i, g in enumerate(cues):
        s = g[0]["s"]; e = min(g[-1]["e"] + .35, cues[i + 1][0]["s"] if i + 1 < len(cues) else T.TOTAL)
        f.write(f"{i+1}\n{ts(s)} --> {ts(e)}\n{' '.join(re.sub(r'[.,]$', '', w['w']) for w in g)}\n\n")
print("srt cues", len(cues))
