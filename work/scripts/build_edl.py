"""Build EDL: frame-quantised source pieces -> output timeline, voice track, per-line word timings."""
import json, numpy as np, soundfile as sf
FPS=30
P=json.load(open("work/take_pieces.json"))
# silent holds after line-ending keywords (frames checked: host composed, no speech)
TAIL={"1":9.35,"3":63.95,"7":345.35,"8":361.40}
for k,v in TAIL.items(): P[k][-1][1]=v
SPOKEN={1:"This T-shirt was once a plant.",
2:"Everything starts as fibres. Strands thinner than your hair, cotton from plants, wool from sheep, and the polyester from the plastic.",
3:"A thousand of fibres are cleaned, combed and twisted into yarns. More twist, more strength.",
4:"Then the yarn becomes fabrics. Weaving crosses the threads over and under, like your jeans. Knitting loops them together like this T-shirt.",
5:"It's washed, dyed and cleaned to feel soft, wrinkle-free and stretchy.",
6:"Designers make the fabric on the computer, and the machines cut through a hundred layers at once.",
7:"Then skilled hands sew every seam, on lines making a thousand garments per day.",
8:"From a plant to your wardrobe. Follow for more textile secrets."}
a48,sr=sf.read("work/audio48k.wav",dtype="float32")
lines=[];t=0;fr=0;voice=[];piece_idx=0
for n in map(str,range(1,9)):
    L=dict(n=int(n),out_start=fr/FPS,pieces=[])
    for s,e in P[n]:
        fi,fo=round(s*FPS),round(e*FPS); nf=fo-fi
        L["pieces"].append(dict(src_in=fi/FPS,src_out=fo/FPS,frames=nf,out_start=fr/FPS,out_frame=fr,idx=piece_idx))
        seg=a48[int(fi/FPS*sr):int(fi/FPS*sr)+int(nf/FPS*sr)].copy()
        f=int(0.010*sr); ramp=np.linspace(0,1,f,dtype=np.float32); seg[:f]*=ramp; seg[-f:]*=ramp[::-1]
        voice.append(seg); fr+=nf; piece_idx+=1
    L["out_end"]=fr/FPS; L["frames"]=fr-round(L["out_start"]*FPS); L["spoken"]=SPOKEN[int(n)]
    lines.append(L)
v=np.concatenate(voice); sf.write("work/voice_raw.wav",v,sr)
print("total",fr/FPS,"s",fr,"frames")
# word timings on output timeline (large-v3, prompted with the spoken text so spelling is right)
from faster_whisper import WhisperModel
m=WhisperModel("large-v3",device="cpu",compute_type="int8",cpu_threads=4)
a16,_=sf.read("work/audio16k.wav",dtype="float32")
for L in lines:
    x=np.concatenate([a16[int(p["src_in"]*16000):int(p["src_in"]*16000)+int(p["frames"]/FPS*16000)] for p in L["pieces"]])
    pad=np.zeros(8000,np.float32)
    seg,_=m.transcribe(np.concatenate([pad,x,pad]),language="en",beam_size=5,word_timestamps=True,initial_prompt=L["spoken"],condition_on_previous_text=False,temperature=0)
    L["words"]=[dict(w=w.word.strip(),s=round(L["out_start"]+w.start-0.5,3),e=round(L["out_start"]+w.end-0.5,3)) for q in seg for w in q.words]
    print(L["n"],round(L["out_start"],2),round(L["out_end"],2)," ".join(f"{w['w']}@{w['s']:.2f}" for w in L["words"]),flush=True)
json.dump(dict(fps=FPS,total=fr/FPS,frames=fr,lines=lines),open("work/edl.json","w"),indent=1)
