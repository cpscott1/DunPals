import numpy as np,cv2,base64
from tr import load
import sys
def raster(p,uv,f,N,im,box,S=1000,shade=False,wire=None):
    x0,x1,y0,y1=box;sc=S/(x1-x0);H=int((y1-y0)*sc);Z=np.full((H,S),-9.);O=np.full((H,S,3),230,np.uint8);h,w=im.shape[:2]
    P=np.stack([(p[:,0]-x0)*sc,(y1-p[:,1])*sc],1)
    for k,t in enumerate(f):
        a,b,c=P[t];mn=np.floor(np.minimum(np.minimum(a,b),c)).astype(int);mx=np.ceil(np.maximum(np.maximum(a,b),c)).astype(int)
        if mx[0]<0 or mx[1]<0 or mn[0]>=S or mn[1]>=H:continue
        d=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
        if d>=0:continue   # back faces
        X,Y=np.meshgrid(np.arange(max(mn[0],0),min(mx[0]+1,S)),np.arange(max(mn[1],0),min(mx[1]+1,H)))
        if not X.size:continue
        u=((X-a[0])*(c[1]-a[1])-(Y-a[1])*(c[0]-a[0]))/d;v=((b[0]-a[0])*(Y-a[1])-(b[1]-a[1])*(X-a[0]))/d;q=1-u-v;m=(u>=-1e-6)&(v>=-1e-6)&(q>=-1e-6)
        z=q*p[t[0],2]+u*p[t[1],2]+v*p[t[2],2];m&=z>Z[Y,X]
        if not m.any():continue
        Z[Y[m],X[m]]=z[m];T=q[m][:,None]*uv[t[0]]+u[m][:,None]*uv[t[1]]+v[m][:,None]*uv[t[2]]
        if shade:
            n=q[m][:,None]*N[t[0]]+u[m][:,None]*N[t[1]]+v[m][:,None]*N[t[2]];n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9;O[Y[m],X[m]]=np.clip((n*.5+.5)*255,0,255)
        else:O[Y[m],X[m]]=im[(T[:,1]%1*h).astype(int)%h,(T[:,0]%1*w).astype(int)%w]
        if wire is not None and wire:
            e=np.minimum(np.minimum(u,v),q)[m];g=e*np.sqrt(abs(d))<1.2;O[Y[m][g],X[m][g]]=(0,120,255)
    return O
if __name__=='__main__':
    n=sys.argv[1];t=load(n);N=np.frombuffer(base64.b64decode(t['o']['mesh'][1]),np.float32).reshape(-1,3);B=(-.1,.1,.72,.9)
    A=[raster(t['n'],t['uv'],t['idx'],N,t['im'],B,1000),raster(t['n'],t['uv'],t['idx'],N,t['im'],B,1000,wire=True),raster(t['n'],t['uv'],t['idx'],N,t['im'],B,1000,shade=True)]
    cv2.imwrite(sys.argv[2],np.hstack(A)[...,::-1])
