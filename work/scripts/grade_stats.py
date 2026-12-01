import json, subprocess, numpy as np
E=json.load(open("work/edl.json")); F=json.load(open("work/face.json")); out={}
for L in E["lines"]:
    for p in L["pieces"]:
        k=p["frames"]//2; t=p["src_in"]+k/30
        raw=subprocess.run(["ffmpeg","-v","error","-ss",f"{t:.3f}","-i","raw/host.mp4","-frames:v","1","-f","rawvideo","-pix_fmt","rgb24","-"],capture_output=True).stdout
        img=np.frombuffer(raw,np.uint8).reshape(1920,1080,3).astype(np.float32)
        f=F[str(p["idx"])]; x,y,s=f["x"][k],f["y"][k],f["s"][k]
        patch=img[int(y-s*.05):int(y+s*.2),int(x-s*.22):int(x+s*.22)].reshape(-1,3)
        Y=img@np.float32([.299,.587,.114])
        out[p["idx"]]=dict(skin=patch.mean(0).round(1).tolist(),p2=float(np.percentile(Y,2)),p50=float(np.percentile(Y,50)),p98=float(np.percentile(Y,98)))
        print(p["idx"],"line",L["n"],"skin RGB",patch.mean(0).round(0),"luma p2/p50/p98",round(out[p['idx']]['p2']),round(out[p['idx']]['p50']),round(out[p['idx']]['p98']))
json.dump(out,open("work/grade_stats.json","w"),indent=1)
