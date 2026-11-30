import json, numpy as np, soundfile as sf, sys
db=np.load("work/rms_db.npy"); THR=-50.7; F=0.02
# proposed raw pieces per line (source seconds), before padding/pause-removal
TAKES={
 1:[(6.84,8.52)],
 2:[(21.28,30.34)],
 3:[(56.52,60.44),(61.18,63.12)],
 4:[(70.02,72.36),(118.20,120.70),(124.52,125.30),(143.66,146.38)],
 5:[(192.48,199.24)],
 6:[(286.46,288.74),(305.10,310.06)],
 7:[(333.12,335.62),(340.48,344.68)],
 8:[(355.54,357.52),(359.14,360.62)],
}
def quiet(t): 
    i=int(t/F); return db[max(0,i-1):i+2].max()<THR
def snap(t,direction,lim=0.15):
    # move outward until local RMS is below threshold (never clip a word)
    s=t
    while not quiet(s) and abs(s-t)<lim: s+=direction*F
    return round(s,2)
def split_pauses(s,e,maxgap=0.4,keep=0.20):
    sp=(db>THR).copy()
    k=0
    while k<len(sp):
        if sp[k]:
            j=k
            while j<len(sp) and sp[j]: j+=1
            if (j-k)*F<0.15: sp[k:j]=False
            k=j
        else: k+=1
    i0,i1=int(s/F),int(e/F); pieces=[];cur=s;i=i0
    while i<i1:
        if not sp[i]:
            j=i
            while j<i1 and not sp[j]: j+=1
            if (j-i)*F>maxgap and i>i0 and j<i1:
                pieces.append((cur,i*F+keep/2)); cur=j*F-keep/2
            i=j
        else: i+=1
    pieces.append((cur,e)); return pieces
def build(n):
    out=[]
    for k,(s,e) in enumerate(TAKES[n]):
        s=snap(s-0.12,-1); e=snap(e+0.20,+1)
        out+= [(round(a,2),round(b,2)) for a,b in split_pauses(s,e)]
    return out
if __name__=="__main__":
    edl={n:build(n) for n in TAKES}
    json.dump(edl,open("work/take_pieces.json","w"),indent=1)
    a,sr=sf.read("work/audio16k.wav",dtype="float32")
    from faster_whisper import WhisperModel
    m=WhisperModel("large-v3",device="cpu",compute_type="int8",cpu_threads=4)
    for n,p in edl.items():
        x=np.concatenate([a[int(s*sr):int(e*sr)] for s,e in p])
        x=np.concatenate([np.zeros(sr//2,np.float32),x,np.zeros(sr//2,np.float32)])
        seg,_=m.transcribe(x,language="en",beam_size=5,condition_on_previous_text=False,temperature=0,initial_prompt="Umm, uh, so, I mean, like... hmm.")
        dur=sum(e-s for s,e in p)
        print(n, f"{dur:.2f}s", p, "|", " ".join(s.text.strip() for s in seg), flush=True)
