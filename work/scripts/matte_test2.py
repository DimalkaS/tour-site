import sys, os, numpy as np, cv2, subprocess
sys.path.insert(0, "work/scripts"); import matte
bg=np.zeros((1920,1080,3),np.float32); g=np.linspace(0,1,1920)[:,None]
bg[...,0]=27+40*g; bg[...,1]=23+10*g; bg[...,2]=64+50*g
out=[]
for t in [8.0,25.0,59.0,145.0,309.0,357.0,22.0,62.0,342.0,119.0]:
    raw=subprocess.run(["ffmpeg","-v","error","-ss",str(t),"-i","raw/host.mp4","-frames:v","1","-f","rawvideo","-pix_fmt","rgb24","-"],capture_output=True).stdout
    img=np.frombuffer(raw,np.uint8).reshape(1920,1080,3)
    g=cv2.cvtColor(img,cv2.COLOR_RGB2GRAY); cc=cv2.CascadeClassifier(cv2.data.haarcascades+'haarcascade_frontalface_default.xml')
    f=cc.detectMultiScale(cv2.resize(g,(270,480)),1.1,5,minSize=(40,40)); x,y,w,h=max(f,key=lambda r:r[2]*r[3])*4
    F,a=matte.refine(img,matte.modnet(img),face=(x+w/2,y+h/2,w))
    comp=(F*a[...,None]+bg*(1-a[...,None])).astype(np.uint8)
    out.append(cv2.resize(comp,(360,640)))
    if t==25.0: cv2.imwrite("work/check/matte_crop2.png",cv2.cvtColor(comp[450:1150,250:850],cv2.COLOR_RGB2BGR))
    if t==59.0: cv2.imwrite("work/check/matte_crop3.png",cv2.cvtColor(comp[1300:1920,0:700],cv2.COLOR_RGB2BGR))
cv2.imwrite("work/check/matte_test2.jpg",cv2.cvtColor(np.vstack([np.hstack(out[:5]),np.hstack(out[5:])]),cv2.COLOR_RGB2BGR))
