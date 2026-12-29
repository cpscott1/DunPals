"""A small 3D fire and smoke simulator: buoyancy, swirl and a pressure solve. usage: gas.py fire|blast|smoke"""
import numpy as np,sys,time
from scipy.fft import dctn,idctn
from scipy.ndimage import map_coordinates as M,gaussian_filter as G
kind=sys.argv[1];rng=np.random.default_rng(5)
Z,Y,X=(176,60,88) if kind=='fire' else (112,88,112)
zz,yy,xx=np.meshgrid(np.arange(Z),np.arange(Y),np.arange(X),indexing='ij');zz,yy,xx=[a.astype('f4') for a in (zz,yy,xx)]
lam=sum(np.cos(np.pi*np.arange(n)/n).reshape([-1 if i==k else 1 for i in range(3)])*2-2 for k,n in enumerate((Z,Y,X)));lam[0,0,0]=1
from scipy.ndimage import minimum_filter as MN,maximum_filter as MX
def adv(f,v,dt,sharp=True):
    c=[zz-dt*v[0],yy-dt*v[1],xx-dt*v[2]];a=M(f,c,order=1,mode='nearest')
    if not sharp:return a.astype('f4')
    b=M(a,[zz+dt*v[0],yy+dt*v[1],xx+dt*v[2]],order=1,mode='nearest');n=[np.rint(q) for q in c]
    return np.clip(a+.5*(f-b),M(MN(f,3),n,order=0,mode='nearest'),M(MX(f,3),n,order=0,mode='nearest')).astype('f4')
def grad(p):return np.stack(np.gradient(p))
def back(a,i):
    b=np.zeros_like(a);k=[slice(None)]*3;q=k[:];k[i]=slice(1,None);q[i]=slice(None,-1);b[tuple(k)]=a[tuple(q)];return b
def project(v,div0=0):
    # v[i] lives on the far face of each cell, so the pressure solve is exact and no checkerboard can grow
    v=v.copy()
    for i in range(3):k=[slice(None)]*3;k[i]=-1;v[i][tuple(k)]=0
    d=sum(v[i]-back(v[i],i) for i in range(3))-div0;d=d-d.mean()
    p=idctn(dctn(d,type=2,workers=2)/lam,type=2,workers=2).astype('f4')
    for i in range(3):
        k=[slice(None)]*3;q=k[:];k[i]=slice(None,-1);q[i]=slice(1,None);v[i][tuple(k)]-=p[tuple(q)]-p[tuple(k)]
    return v
def mid(v):return np.stack([.5*(v[i]+back(v[i],i)) for i in range(3)])
def carry(v):
    c=mid(v);out=[]
    for i in range(3):
        w=c.copy();k=[slice(None)]*3;q=k[:];k[i]=slice(None,-1);q[i]=slice(1,None)
        for n in range(3):a=c[n].copy();a[tuple(k)]=.5*(c[n][tuple(k)]+c[n][tuple(q)]);w[n]=a
        out.append(adv(v[i],w,1.,False))
    return np.stack(out)
def swirl(v,e):
    g=[[np.gradient(v[i],axis=j) for j in range(3)] for i in range(3)];w=np.stack([g[2][1]-g[1][2],g[0][2]-g[2][0],g[1][0]-g[0][1]]);m=G(np.sqrt((w**2).sum(0)),1.2);n=grad(m);n/=np.sqrt((n**2).sum(0))+1e-5
    return e*np.stack([n[1]*w[2]-n[2]*w[1],n[2]*w[0]-n[0]*w[2],n[0]*w[1]-n[1]*w[0]])
v=np.zeros((3,Z,Y,X),'f4');fuel=np.zeros((Z,Y,X),'f4');smoke=fuel.copy();cy,cx=Y/2-.5,X/2-.5;frames=[];t0=time.time()
if kind=='fire':
    steps,skip,every=236,140,4;R=17
    ns=G(rng.standard_normal((400,Y,X)).astype('f4'),(4,6,6),mode='wrap');ns/=ns.std()
    r=np.hypot((yy-cy)*1.1,xx-cx)
    for s in range(steps):
        src=np.clip((R*(1+.22*ns[(s*2)%400])-r)/4,0,1)*(abs(zz-12)<6);fuel=np.maximum(fuel,src);v[2]+=src*ns[(s*3)%400]*.16;v[1]+=src*ns[(s*3+90)%400]*.16
        v[0]+=.17*np.clip(fuel*1.5,0,1)**.8;v+=swirl(mid(v),.10)*.6
        v[0][:3]=0;v=project(v);v*=.992
        fuel=np.clip(adv(fuel,mid(v),1.0)-.0092-.009*(1-fuel)*(fuel>0),0,1);v=carry(v)
        if s>=skip and (s-skip)%every==0:frames.append(fuel.copy())
else:
    q=np.stack([G(rng.standard_normal((Z,Y,X)).astype('f4'),6) for _ in range(3)]);q/=q.std()
    c=(Z*.44,cy,cx);d=np.stack([zz-c[0],yy-c[1],xx-c[2]]);r=np.sqrt((d**2).sum(0))+1e-3;lump=G(rng.standard_normal((Z,Y,X)).astype('f4'),3.4);lump/=lump.std()
    ball=np.clip((13*(1+.34*lump)-r)/3,0,1);fuel=ball.copy();smoke=ball.copy();push=np.exp(-(r/17)**2)
    jets=G(rng.standard_normal((Z,Y,X)).astype('f4'),3.2);jets/=jets.std()
    v=(d/r*np.clip(r/8,0,1)*push*5.2*(1+.45*jets)+q*push*1.5).astype('f4');keep={2,4,6,8,11,14,17,21,25,30,36,42,49,57,66,76}
    for s in range(77):
        grow=.80*np.exp(-s/4.2)*np.clip(smoke*2,0,1)*(1+.75*jets);v[0]+=.055*np.clip(fuel,0,1)+.012*np.clip(smoke,0,1);v+=swirl(mid(v),.42)*.6;v=project(v,grow);v*=.95
        fuel=np.clip(adv(fuel,mid(v),1.)-(.021 if kind=='blast' else .0),0,2);smoke=adv(smoke,mid(v),1.);smoke=np.clip(smoke*(1-.010)-.0035*(s>22),0,2);v=carry(v)
        if s in keep:frames.append(np.stack([fuel,smoke]))
np.save(kind+'.npy',np.array(frames).astype('f2'));print(kind,len(frames),round(time.time()-t0),'s',np.abs(v).max())
