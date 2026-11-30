"""Haar-cascade face track over every used piece -> smoothed face centre per output frame (1080x1920 coords)."""
import json, subprocess, numpy as np, cv2
E=json.load(open("work/edl.json")); FPS=E["fps"]
cc=cv2.CascadeClassifier(cv2.data.haarcascades+"haarcascade_frontalface_default.xml")
w,h=270,480; out={}
for L in E["lines"]:
    for p in L["pieces"]:
        n=p["frames"]
        raw=subprocess.run(["ffmpeg","-v","error","-ss",f"{p['src_in']:.4f}","-i","raw/host.mp4","-frames:v",str(n),
            "-vf",f"fps={FPS},scale={w}:{h}","-f","rawvideo","-pix_fmt","gray","-"],capture_output=True).stdout
        fr=np.frombuffer(raw,np.uint8).reshape(-1,h,w)
        xs=np.full(n,np.nan); ys=np.full(n,np.nan); ss=np.full(n,np.nan)
        for i in range(0,len(fr),2):
            f=cc.detectMultiScale(fr[i],1.1,5,minSize=(40,40))
            if len(f):
                x,y,fw,fh=max(f,key=lambda r:r[2]*r[3]); xs[i]=(x+fw/2)*4; ys[i]=(y+fh/2)*4; ss[i]=fw*4
        idx=np.arange(n); ok=~np.isnan(xs)
        if ok.sum()==0: xs[:]=540; ys[:]=560; ss[:]=230; ok[:]=True
        X=np.interp(idx,idx[ok],xs[ok]); Y=np.interp(idx,idx[ok],ys[ok]); S=np.interp(idx,idx[ok],ss[ok])
        k=np.exp(-0.5*(np.arange(-15,16)/6.0)**2); k/=k.sum()   # ~0.5s gaussian smoothing
        sm=lambda a: np.convolve(np.pad(a,15,mode="edge"),k,mode="valid")
        out[p["idx"]]=dict(x=sm(X).round(1).tolist(),y=sm(Y).round(1).tolist(),s=sm(S).round(1).tolist())
        print(p["idx"],n,f"detected {ok.mean():.0%}",f"x {np.mean(X):.0f} y {np.mean(Y):.0f} size {np.mean(S):.0f}",flush=True)
json.dump(out,open("work/face.json","w"))
