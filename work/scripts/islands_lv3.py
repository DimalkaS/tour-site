# Transcribe every speech island with large-v3 (verbatim-leaning prompt) to map all attempts.
import json, numpy as np, soundfile as sf
from faster_whisper import WhisperModel
a,sr=sf.read("work/audio16k.wav",dtype="float32")
db=np.load("work/rms_db.npy"); THR=-50.7; F=0.02
sp=db>THR; isl=[];i=0
while i<len(sp):
    if sp[i]:
        j=i
        while j<len(sp) and sp[j]: j+=1
        isl.append([i*F,j*F]); i=j
    else: i+=1
grp=[]
for s,e in isl:
    if grp and s-grp[-1][1]<0.7: grp[-1][1]=e
    else: grp.append([s,e])
grp=[g for g in grp if g[1]-g[0]>0.2]
m=WhisperModel("large-v3",device="cpu",compute_type="int8",cpu_threads=4)
P="Umm, uh, so, I mean, like... hmm. This T-shirt, uh, this T-shirt."
res=[]
for s,e in grp:
    t0=max(0,s-0.3); t1=min(len(a)/sr,e+0.3)
    x=np.concatenate([np.zeros(sr//2,np.float32),a[int(t0*sr):int(t1*sr)],np.zeros(sr//2,np.float32)])
    seg,_=m.transcribe(x,language="en",beam_size=5,word_timestamps=True,initial_prompt=P,condition_on_previous_text=False,temperature=0)
    ws=[dict(w=w.word.strip(),s=round(t0+w.start-0.5,2),e=round(t0+w.end-0.5,2),p=round(w.probability,2)) for q in seg for w in q.words]
    txt=" ".join(w["w"] for w in ws)
    res.append(dict(start=round(s,2),end=round(e,2),text=txt,words=ws))
    print(f"[{s:7.2f}-{e:7.2f}] {txt}",flush=True)
json.dump(res,open("work/islands_lv3.json","w"),indent=1)
