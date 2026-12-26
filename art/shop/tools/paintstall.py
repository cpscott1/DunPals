import numpy as np,cv2,io,sys,json,struct
from PIL import Image
from glbview import glb,views,sheet
p,n,t,f,imb,mt=glb('model.glb');im=np.array(Image.open(io.BytesIO(imb)).convert('RGB'));h,w=im.shape[:2];print(im.shape,len(f))
# where every texel sits on the stall
P=np.full((h,w,3),np.nan,np.float32);Nn=np.zeros((h,w,3),np.float32);uv=t%1*[w,h]
for tri in f:
    a,b,c=uv[tri];d=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
    if abs(d)<1e-6:continue
    lo=np.maximum(np.floor(np.minimum(np.minimum(a,b),c)).astype(int)-2,0);hi=np.minimum(np.ceil(np.maximum(np.maximum(a,b),c)).astype(int)+2,[w-1,h-1])
    X,Y=np.meshgrid(np.arange(lo[0],hi[0]+1)+.5,np.arange(lo[1],hi[1]+1)+.5);u=((X-a[0])*(c[1]-a[1])-(Y-a[1])*(c[0]-a[0]))/d;v=((b[0]-a[0])*(Y-a[1])-(b[1]-a[1])*(X-a[0]))/d;e=1.6/np.sqrt(abs(d))
    m=(u>-e)&(v>-e)&(u+v<1+e);y=(Y[m]-.5).astype(int);x=(X[m]-.5).astype(int);P[y,x]=p[tri[0]]+u[m][:,None]*(p[tri[1]]-p[tri[0]])+v[m][:,None]*(p[tri[2]]-p[tri[0]]);Nn[y,x]=n[tri].mean(0)
on=~np.isnan(P[...,0]);np.savez_compressed('texpos.npz',P=P,N=Nn)
x,y,z=[np.nan_to_num(P[...,k],nan=9) for k in range(3)];q=cv2.cvtColor(im,cv2.COLOR_RGB2HSV).astype(int);H,S,V=q[...,0],q[...,1],q[...,2];out=im.astype(np.float32)
rng=np.random.default_rng(4);noise=cv2.GaussianBlur(rng.normal(0,1,(h,w)).astype(np.float32),(0,0),2.2);noise/=noise.std();L=out.mean(2)
def lay(mask,col,r=.8):
    a=cv2.GaussianBlur(mask.astype(np.float32),(0,0),r)[...,None]*on[...,None]
    out[:]=out*(1-a)+col*a
# 1. back roof: teal shingle boards like the front
pink=((H<14)|(H>165))&(S>70)&(V>120);roof=on&(z<.02)&(y>.18)&(pink|((S<90)&(V>120)))&(abs(x)<.40)&(Nn[...,1]>.15);roof=cv2.morphologyEx(roof.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((15,15)))>0;roof&=on&(z<.02)&(y>.18)&(abs(x)<.405)&(Nn[...,1]>.1)&~(cv2.dilate(((H>5)&(H<22)&(V<118)&(S>80)).astype(np.uint8),np.ones((3,3)))>0)
print('roof texels',roof.sum(),'z',z[roof].min(),z[roof].max())
row=(-z)*22;k=np.floor(row);fr=row-k;tone=1+.10*np.sin(k*12.9898)*1+.05*noise;edge=1-.55*np.exp(-(fr/.075)**2)+.16*np.exp(-((fr-.14)/.06)**2);seam=(x*9+np.where(k%2>0,.5,0)+.13*np.sin(k*7));sf=np.abs(seam-np.round(seam));edge*=1-.30*np.exp(-(sf/.022)**2)
teal=np.array([26,104,108],np.float32)*(tone*edge)[...,None];lay(roof,teal,.9)
# 2. teal and pale leftovers on the wooden walls and ledge
tl=(H>62)&(H<112)&(S>38);walls=on&(z<.30)&(y<.19)&~((abs(x)>.385)&(y>-.27)&(z>.18)&(abs(Nn[...,2])>.6)&(np.abs(Nn[...,1])<.5));bad=cv2.dilate((tl&walls).astype(np.uint8),np.ones((11,11)))>0;bad&=walls
wood=on&walls&~bad&(H>5)&(H<20)&(V>40)&(V<140);w0=np.median(im[wood],0);print('ledge texels',bad.sum(),'wood',w0)
grain=1+.10*noise+.07*np.sin((x+z)*260+3*np.sin(y*30));lay(bad,w0*1.12*grain[...,None],1.2)
# 3. lantern glass glows
cx=np.minimum(np.hypot(x-.427,z-.36),np.hypot(x+.427,z-.36));lamp=on&(abs(x)>.36)&(abs(x)<.50)&(y>-.02)&(y<.13)&(z>.22)&(V>120)&(H>12)&(H<40)&(S<190)
print('lamp texels',lamp.sum(), (x[lamp].min(),x[lamp].max(),y[lamp].min(),y[lamp].max(),z[lamp].min(),z[lamp].max()) if lamp.any() else '')
g=np.clip(L/np.median(L[lamp]),.6,1.25);lay(lamp,np.stack([np.full_like(g,255),176*g+14,58*g+6],-1).clip(0,255),.7)
u8=np.clip(out,0,255).astype(np.uint8);Image.fromarray(u8).save('stall_tex.png')
open('stall_paint.npy','wb').close() if 0 else None
b=io.BytesIO();Image.fromarray(u8).save(b,'JPEG',quality=94);M=(p,n,t,f,b.getvalue(),'image/jpeg')
sheet(views(M,[(0,12),(40,15),(90,10),(135,25),(180,10),(200,45),(-40,15),(8,-20)]),4,'v.jpg')
