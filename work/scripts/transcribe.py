import json, sys
from faster_whisper import WhisperModel
m = WhisperModel("medium", device="cpu", compute_type="int8", cpu_threads=4)
import soundfile as sf; a,_=sf.read("work/audio16k.wav",dtype="float32")
segs, info = m.transcribe(a, language="en", word_timestamps=True, beam_size=5,
    vad_filter=False, condition_on_previous_text=False,
    initial_prompt="Um, uh, sorry, wait, again. This T-shirt was once a plant. Fibre, yarn, polyester, knitting.")
out=[]; lines=[]
for s in segs:
    w=[dict(word=x.word, start=round(x.start,3), end=round(x.end,3), p=round(x.probability,3)) for x in s.words]
    out.append(dict(start=round(s.start,3), end=round(s.end,3), text=s.text.strip(), words=w))
    lines.append(f"[{s.start:7.2f} - {s.end:7.2f}] {s.text.strip()}"); print(lines[-1], flush=True)
json.dump(out, open("work/transcript.json","w"), indent=1)
open("work/transcript.txt","w").write("\n".join(lines)+"\n")
