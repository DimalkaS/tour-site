import json, subprocess, os
from PIL import Image, ImageDraw, ImageFont
E=json.load(open("work/take_pieces.json")); os.makedirs("work/check/f",exist_ok=True)
fnt=ImageFont.truetype("work/fonts/Poppins-Bold.ttf",20)
rows=[]
for n,pieces in E.items():
    ims=[]
    for k,(s,e) in enumerate(pieces):
        for t,tag in [(s+0.05,"in"),((s+e)/2,"mid"),(e-0.05,"out")]:
            f=f"work/check/f/{n}_{k}_{tag}.jpg"
            if not os.path.exists(f):
                subprocess.run(["ffmpeg","-v","error","-y","-ss",f"{t:.2f}","-i","raw/host.mp4","-frames:v","1","-vf","scale=216:384",f])
            im=Image.open(f).convert("RGB"); d=ImageDraw.Draw(im)
            d.rectangle([0,0,216,26],fill=(0,0,0)); d.text((4,0),f"L{n} p{k} {tag} {t:.1f}",font=fnt,fill=(255,220,0))
            ims.append(im)
    rows.append(ims)
W=max(len(r) for r in rows)*216
for half,rr in [("a",rows[:4]),("b",rows[4:])]:
    sheet=Image.new("RGB",(W,384*len(rr)),(30,30,30))
    for y,r in enumerate(rr):
        for x,im in enumerate(r): sheet.paste(im,(x*216,y*384))
    sheet.save(f"work/check/cuts_{half}.jpg",quality=85)
print("ok")
