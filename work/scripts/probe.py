import sys, json, soundfile as sf
from faster_whisper import WhisperModel
a,sr=sf.read("work/audio16k.wav",dtype="float32")
m=WhisperModel("medium",device="cpu",compute_type="int8",cpu_threads=4)
P="This T-shirt was once a plant. Everything starts as fibre, strands thinner than your hair. Cotton from plants, wool from sheep, polyester from plastic. Fibres are cleaned, combed and twisted into yarn. More twist, more strength. Yarn becomes fabric. Weaving crosses threads over and under, like your jeans. Knitting loops them together, like this T-shirt. Washed, dyed, soft, stretchy, wrinkle-free. Designers make the pattern on a computer, machines cut a hundred layers at once. Skilled hands sew every seam, garments a day. From a plant to your wardrobe. Follow for more textile secrets. Um, uh."
out={}
for arg in sys.argv[1:]:
    t0,t1=map(float,arg.split("-"))
    seg,_=m.transcribe(a[int(t0*sr):int(t1*sr)],language="en",word_timestamps=True,beam_size=5,initial_prompt=P,condition_on_previous_text=False)
    ws=[(w.word.strip(),round(t0+w.start,2),round(t0+w.end,2),round(w.probability,2)) for s in seg for w in s.words]
    out[arg]=ws
    print(f"== {arg}: "+" ".join(f"{w}@{s:.2f}-{e:.2f}" for w,s,e,p in ws),flush=True)
json.dump(out,open("work/probe_%s.json"%sys.argv[1],"w"))
