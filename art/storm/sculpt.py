"""Sculpt the underside of a storm as heaped billows on spiral arms. Output: hang (metres the cloud hangs down)."""
import numpy as np
from scipy.ndimage import gaussian_filter as G, map_coordinates as M
rng=np.random.default_rng(7);HALF=7.0;N=1400;px=2*HALF/N
ax=(np.arange(N)+.5)*px-HALF;X,Y=np.meshgrid(ax,ax);r=np.hypot(X,Y);th=np.arctan2(Y,X)
arm=.5+.5*np.cos(2*(th+2.6*np.log(r+.55)));arm=arm**.8
eye=1/(1+np.exp(-(r-.62)/.13))
def soft(s):
    n=G(rng.standard_normal((N,N)),s/px,mode='wrap');return n/n.std()
base=(.06+.46*arm+.05*soft(.7))*eye+.10*np.exp(-((r-.95)/.28)**2)
h=base.copy()
def heap(h,R,count,sink,jit):
    src=h.copy()
    x=rng.uniform(-HALF,HALF,count*3);y=rng.uniform(-HALF,HALF,count*3);rr=np.hypot(x,y)
    ang=np.arctan2(y,x);a=.5+.5*np.cos(2*(ang+2.6*np.log(rr+.55)))
    keep=(rng.random(count*3)<(.08+.92*a**1.5))&(rr>.62+R*.55);x=x[keep][:count];y=y[keep][:count]
    for cx,cy in zip(x,y):
        q=R*rng.uniform(1-jit,1+jit);i0,i1=[int(np.clip((c+HALF)/px,0,N)) for c in (cx-q,cx+q)];j0,j1=[int(np.clip((c+HALF)/px,0,N)) for c in (cy-q,cy+q)]
        if i1-i0<2 or j1-j0<2:continue
        sx=X[j0:j1,i0:i1]-cx;sy=Y[j0:j1,i0:i1]-cy;d2=q*q-sx*sx-sy*sy;ok=d2>0
        c=src[min(N-1,int((cy+HALF)/px)),min(N-1,int((cx+HALF)/px))]
        top=c-q*sink+np.sqrt(np.maximum(d2,0));w=h[j0:j1,i0:i1];k=.10*q
        t=np.clip((top-w)/k,-1,1);m=np.where(top>w,top,w)+k*.25*(1-np.abs(t))**2*ok
        w[ok]=np.maximum(w,m)[ok]
    return h
for R,n,s,j in ((1.05,70,.70,.25),(.62,300,.66,.35),(.36,1100,.64,.4),(.19,3000,.66,.45)):
    h=heap(h,R,n,s,j);print(R,h.min(),h.max(),flush=True)

def fbm(s0,o):
    out=0;amp=1
    for i in range(o):out=out+amp*soft(s0/2**i);amp*=.55
    return out/np.sqrt(sum(.55**(2*i) for i in range(o)))
wx,wy=fbm(.22,4)*.045,fbm(.22,4)*.045
h=M(h,[np.clip((Y+wy+HALF)/px-.5,0,N-1),np.clip((X+wx+HALF)/px-.5,0,N-1)],order=1)
big=G(h,.10/px);puff=1-np.abs(fbm(.085,4))*.8;h=h+.040*puff*np.clip(big*2.2,0,1)+.012*fbm(.05,3)*np.clip(big*2,0,1)
h=h+.055*np.clip(fbm(.34,5)+.6,0,3)*eye;h-=.03;h=np.maximum(h,0);h=G(h,.012/px);np.save('hang.npy',h.astype('f4'))
gx,gy=np.gradient(h,px);from PIL import Image
im=np.clip(.55-.35*(gx*.7+gy*.7)/np.sqrt(1+gx**2+gy**2)+.5*(h-G(h,.15/px))*2,0,1);Image.fromarray((im*255).astype('u1')).resize((1100,1100)).save('sculpt.jpg')
