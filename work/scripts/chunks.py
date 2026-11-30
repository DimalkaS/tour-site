import json, numpy as np, soundfile as sf
from faster_whisper import WhisperModel
a,sr=sf.read("work/audio16k.wav",dtype="float32")
hop=int(sr*0.02); n=len(a)//hop
rms=np.sqrt(np.mean(a[:n*hop].reshape(n,hop)**2,axis=1)); db=20*np.log10(rms+1e-9)
floor=np.percentile(db,10); thr=floor+12
print("floor",floor,"thr",thr)
sp=db>thr
# close gaps <0.35s, drop blips <0.15s
segs=[];i=0
while i<n:
    if sp[i]:
        j=i
        while j<n and sp[j]: j+=1
        segs.append([i,j]); i=j
    else: i+=1
m=[]
for s in segs:
    if m and (s[0]-m[-1][1])*0.02<0.6: m[-1][1]=s[1]
    else: m.append(s)
m=[s for s in m if (s[1]-s[0])*0.02>0.25]
np.save("work/rms_db.npy",db)
model=WhisperModel("medium",device="cpu",compute_type="int8",cpu_threads=4)
res=[]
for s,e in m:
    t0=max(0,s*0.02-0.15); t1=min(len(a)/sr,e*0.02+0.15)
    seg,_=model.transcribe(a[int(t0*sr):int(t1*sr)],language="en",word_timestamps=True,beam_size=5,condition_on_previous_text=False,vad_filter=False)
    words=[dict(word=w.word,start=round(t0+w.start,3),end=round(t0+w.end,3),p=round(w.probability,3)) for x in seg for w in x.words]
    txt="".join(w["word"] for w in words).strip()
    res.append(dict(start=round(t0,2),end=round(t1,2),text=txt,words=words))
    print(f"[{t0:7.2f}-{t1:7.2f}] {txt}",flush=True)
json.dump(res,open("work/chunks.json","w"),indent=1)
