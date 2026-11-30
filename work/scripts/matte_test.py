import onnxruntime as ort, numpy as np, cv2, subprocess, glob, time
M=glob.glob("/root/.cache/huggingface/hub/models--Xenova--modnet/snapshots/*/onnx/model.onnx")[0]
s=ort.InferenceSession(M,providers=["CPUExecutionProvider"])
print([(i.name,i.shape) for i in s.get_inputs()],[(o.name,o.shape) for o in s.get_outputs()])
def frame(t):
    raw=subprocess.run(["ffmpeg","-v","error","-ss",str(t),"-i","raw/host.mp4","-frames:v","1","-f","rawvideo","-pix_fmt","rgb24","-"],capture_output=True).stdout
    return np.frombuffer(raw,np.uint8).reshape(1920,1080,3)
def matte(img,h=896,w=512):
    x=cv2.resize(img,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)/127.5-1
    a=s.run(None,{s.get_inputs()[0].name:x.transpose(2,0,1)[None]})[0][0,0]
    return cv2.resize(a,(1080,1920),interpolation=cv2.INTER_LINEAR)
bg=np.zeros((1920,1080,3),np.float32); g=np.linspace(0,1,1920)[:,None]
bg[...,0]=(27+40*g); bg[...,1]=(23+10*g); bg[...,2]=(64+50*g)
out=[]
for t in [8.0,25.0,59.0,145.0,309.0,357.0]:
    img=frame(t); t0=time.time(); a=matte(img); dt=time.time()-t0
    comp=(img*a[...,None]+bg*(1-a[...,None])).astype(np.uint8)
    out.append(cv2.resize(comp,(360,640))); print(t,f"{dt:.2f}s")
    if t==25.0: cv2.imwrite("work/check/matte_crop.png",cv2.cvtColor(comp[450:1150,250:850],cv2.COLOR_RGB2BGR))
cv2.imwrite("work/check/matte_test.jpg",cv2.cvtColor(np.hstack(out),cv2.COLOR_RGB2BGR))
