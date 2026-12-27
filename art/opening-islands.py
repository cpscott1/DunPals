from rig import *
with game(width=1600,height=900) as g:
    begin(g,'maya');g.ev(HIDE);g.ev(CAM)
    g.ev("window.GY=0;window.LS=lab.showHuman;0")
    g.ev("lab.showHuman=()=>0;env.time=2;env.weather=1;view=(dt)=>{const A=2.4,P=.27;V0(dt);Object.assign(cam,{x:0,z:0,c:C(A),s:S(A),up:C(P),down:S(P),dist:26,focus:4.6});unit=height*.11*.5};0")
    g.tick(30);g.ev("ctx.fillText=()=>0;ctx.fillRect=()=>0;render();0");g.page.screenshot(path='key.png');print(g.errors)
from PIL import Image
im=Image.open('key.png').convert('RGB').resize((1200,675),Image.LANCZOS)
for q in (62,52,44):
    im.save(f'key{q}.webp',quality=q,method=6);print(q,os.path.getsize(f'key{q}.webp'))
