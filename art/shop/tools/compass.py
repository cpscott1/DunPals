"""Hana's hat compass, rebuilt: round brass case, cream dial, real needle and ring."""
import numpy as np,cv2
from capmesh import B
import heal
pi=np.pi;R=.0250;TILT=.8;LIFT=-.13;C=np.array([-.0049,.0015]);LOOP=np.array([.0137,.0330])
SW=dict(gold=(226,164,58),light=(238,194,100),deep=(150,104,48),cream=(250,238,208),ink=(74,48,36),red=(214,72,52),star=(222,186,120),glow=(255,252,240))
def build(uvof,zs):
    b=B();
    def lathe(rows,n=44):
        a=np.linspace(0,2*pi,n+1)
        for (r0,z0,k),(r1,z1,_) in zip(rows,rows[1:]):
            P=np.array([[(r*np.cos(q),r*np.sin(q),z) for q in a] for r,z in((r0,z0),(r1,z1))]);b.grid(P,np.broadcast_to(uvof[k],P.shape[:2]+(2,)).copy(),flip=False)
    def smooth(rows,k,n=44):
        a=np.linspace(0,2*pi,n+1);P=np.array([[(r*np.cos(q),r*np.sin(q),z) for q in a] for r,z in rows]);b.grid(P,np.broadcast_to(uvof[k],P.shape[:2]+(2,)).copy())
    smooth([(.97,-1.0),(1.01,.26)],'deep');smooth([(1.01,.26),(1.055,.30),(1.07,.38),(1.05,.47)],'gold');smooth([(1.05,.47),(.99,.545),(.92,.56),(.865,.53)],'light');smooth([(.865,.53),(.83,.47),(.825,.40)],'deep')
    smooth([(.835,.415),(.45,.435),(.001,.44)],'cream',36)
    def plate(poly,z,k,h=.02):
        poly=np.asarray(poly,float);m=len(poly);c=poly.mean(0);V=np.vstack([np.c_[poly,np.full(m,z-h)],np.c_[c+(poly-c)*.97,np.full(m,z)],[[*c,z+.002]]]);f=[]
        ar=np.sum(poly[:,0]*np.roll(poly[:,1],-1)-np.roll(poly[:,0],-1)*poly[:,1])
        for i in range(m):
            j=(i+1)%m;g=[(i,j,m+j),(i,m+j,m+i),(m+i,m+j,2*m)];f+=g if ar>0 else [q[::-1] for q in g]
        b.add(V,np.broadcast_to(uvof[k],(len(V),2)),f)
    rot=lambda p,a:[(x*np.cos(a)-y*np.sin(a),x*np.sin(a)+y*np.cos(a)) for x,y in p]
    for i in range(8):                                              # hour marks
        w,l=(.042,.17) if i%2==0 else (.026,.10);plate(rot([(-w,.77-l),(w,.77-l),(w,.77),(-w,.77)],i*pi/4),.452,'ink')
    for i in range(4):                                              # two-tone star behind the needle
        plate(rot([(0,0),(.115,.115),(0,.52)],i*pi/2),.454,'star');plate(rot([(0,0),(0,.52),(-.115,.115)],i*pi/2),.454,'deep')
    a=-.62;plate(rot([(-.115,0),(.115,0),(0,.63)],a),.515,'red',.03);plate(rot([(-.115,0),(0,-.63),(.115,0)],a),.515,'ink',.03)
    smooth([(.13,.50),(.12,.555),(.07,.585),(.001,.595)],'light',16)
    t=np.linspace(pi*.62,pi*.88,9);plate([(.745*np.cos(q),.745*np.sin(q)) for q in t]+[(.66*np.cos(q),.66*np.sin(q)) for q in t[::-1]],.60-.13,'glow',.008) if 0 else None
    # stem, knob and ring at the top
    n0=len(b.v);b.tube(np.array([(0,y,zs(0,y)*c+.14*(1-c)+.10) for y,c in((.92,.35),(1.05,.8),(1.17,1.))]),.17,uvof['gold'],n=14);b.tube(np.array([(0,y,zs(0,y)+.10) for y in(1.12,1.18,1.25)]),.115,uvof['light'],n=14)
    q=np.linspace(0,2*pi,29);X,Y=.27*np.sin(q),1.49-.27*np.cos(q);b.tube(np.stack([X,Y,zs(X,Y)+.075],1),.062,uvof['gold'],n=9)
    v,n,uv,f=b.done()
    return v,n,uv,f
def fit(t,badge='badge.npz'):
    z=np.load(badge);o,M=z['o'],z['R'];t=dict(t);p=t['n'].copy();N=t['N'].copy();f=t['idx'];im=t['im'].copy();h,w=im.shape[:2];Q=(p-o)@M
    hs=cv2.cvtColor(im,cv2.COLOR_RGB2HSV).astype(int);Hh,Ss,Vv=hs[...,0],hs[...,1],hs[...,2]
    near=(abs(Q[:,2])<.034)&(np.hypot(Q[:,0]-C[0],Q[:,1]-C[1])<.075);c=t['col'].astype(np.uint8).reshape(-1,1,3);ch=cv2.cvtColor(c,cv2.COLOR_RGB2HSV)[:,0].astype(int)
    rad=np.hypot(Q[:,0]-C[0],Q[:,1]-C[1]);rl=np.hypot(Q[:,0]-LOOP[0],Q[:,1]-LOOP[1])
    d=LOOP-C;L=np.linalg.norm(d);u=d/L;s=(Q[:,:2]-C)@u;off=abs((Q[:,:2]-C)@[-u[1],u[0]])
    case=near&(rad<.0262)&(Q[:,2]>-.02);loop=near&~case&((rl<.0122)|((s>.02)&(s<L)&(off<.0065)))
    from scipy.spatial import cKDTree
    T=f[loop[f].any(1)];nb=np.unique(T);nb=nb[~loop[nb]&~case[nb]&near[nb]];nb=nb[(ch[nb,0]>35)&(ch[nb,0]<100)&(Q[nb,2]<.004)];A=np.c_[np.ones(len(nb)),Q[nb,:2]];k,*_=np.linalg.lstsq(A,Q[nb,2],rcond=None);surf=lambda q:np.c_[np.ones(len(q)),q[:,:2]]@k;print('rim',len(nb),'fit error',np.abs(A@k-Q[nb,2]).max(),k);bump=loop
    print('case',case.sum(),'loop',loop.sum(),'flattened',bump.sum())
    T=f[case[f].any(1)];cb=np.unique(T);cb=cb[near[cb]&~loop[cb]&(ch[cb,0]>35)&(ch[cb,0]<100)&(ch[cb,1]>20)&(rad[cb]<.05)];A=np.c_[np.ones(len(cb)),Q[cb,:2]-C];kc=np.linalg.lstsq(A,Q[cb,2],rcond=None)[0]
    for _ in range(4):e=abs(A@kc-Q[cb,2]);m=e<max(.002,np.percentile(e,75));kc=np.linalg.lstsq(A[m],Q[cb,2][m],rcond=None)[0]
    print('hat under compass',len(cb),kc,'err',e.max());hs_=lambda q:kc[0]+(q[:,:2]-C)@kc[1:]
    nh=np.r_[-kc[1:],1.];nh/=np.linalg.norm(nh);nc=nh*TILT+np.r_[0,0,1.]*(1-TILT);nc/=np.linalg.norm(nc);ex=np.r_[1.,0,0]-nc[0]*nc;ex/=np.linalg.norm(ex);F=np.stack([ex,np.cross(nc,ex),nc],1);zc=kc[0]+LIFT*R
    k2=np.minimum(1,.0243/np.maximum(rad,1e-9));q=Q.copy();q[case,:2]=C+(Q[case,:2]-C)*k2[case,None];q[case,2]=np.minimum(q[case,2],hs_(q[case])+.0012);q[bump,2]=surf(Q[bump])-.0007
    nz=np.r_[0,0,1.];g=np.c_[np.full(len(Q),-k[1]),np.full(len(Q),-k[2]),np.ones(len(Q))];g/=np.linalg.norm(g,axis=1,keepdims=True);N[loop]=g[loop]@M.T
    p=q@M.T+o
    # brass that bled onto the cloth goes back to green, keeping the weave
    fc=np.array([[.6,.2,.2],[.2,.6,.2],[.2,.2,.6],[.34,.33,.33]]);z4=np.einsum('sk,tkd->tsd',fc,t['uv'][f])%1;h4=hs[(z4[...,1]*h).astype(int)%h,(z4[...,0]*w).astype(int)%w];gr=((h4[...,0]>40)&(h4[...,0]<100)&(h4[...,1]>20)&(h4[...,2]>75)).mean(1)
    tri=np.where(near[f].all(1)&~case[f].all(1)&((gr>.45)|loop[f].any(1)))[0];X,_=heal.texpos(t,tri,h,w,.9);on=~np.isnan(X[...,0]);cl=on&(Hh>40)&(Hh<100);tone=np.median(im[cl],0);bad=on&((Hh<42)|(Hh>110)|(Ss<22))&(Ss+0*Vv>-1)
    bad=cv2.dilate(bad.astype(np.uint8),np.ones((5,5)))>0;a=cv2.GaussianBlur((bad&on).astype(np.float32),(0,0),1.2)[...,None]*on[...,None];a=np.clip(a*1.6,0,1)
    lum=im.astype(np.float32).mean(2);lo=cv2.GaussianBlur(lum,(0,0),5);det=np.clip(lum/np.maximum(lo,1),.86,1.14)[...,None];rng=np.random.default_rng(2).normal(1,.035,(h,w,1));im=np.clip(im*(1-a)+tone*det*rng*a,0,255).astype(np.uint8)
    # colour swatches sit where the old, now hidden dial was painted
    ft=np.where(case[f].all(1))[0];X,_=heal.texpos(t,ft,h,w,-.6 if 0 else 0);on=~np.isnan(X[...,0]);oth=np.setdiff1d(np.arange(len(f)),ft);Y,_=heal.texpos(t,oth,h,w,2);on&=np.isnan(Y[...,0])
    sz=max(7,int(round(7*w/1536)));I=cv2.integral(on.astype(np.uint8));uvof={};y=0;free=on.copy()
    for name,col in SW.items():
        I=cv2.integral(free.astype(np.uint8));S=I[sz:,sz:]-I[:-sz,sz:]-I[sz:,:-sz]+I[:-sz,:-sz];yy,xx=np.unravel_index(S.argmax(),S.shape);assert S.max()==sz*sz,(name,S.max(),sz*sz)
        im[yy:yy+sz,xx:xx+sz]=col;free[yy:yy+sz,xx:xx+sz]=False;uvof[name]=np.array([(xx+sz/2)/w,(yy+sz/2)/h])
    S0=np.stack([[u[1],-u[0]],u],1)
    def zs(x,y):
        x,y=np.broadcast_arrays(np.asarray(x,float),np.asarray(y,float));q2=(np.stack([x,y],-1)*R)@S0.T+C;H3=np.c_[q2.reshape(-1,2),(k[0]+q2.reshape(-1,2)@k[1:3])]-np.r_[C,zc];return (H3@F)[:,2].reshape(x.shape)/R
    v,n,uv,g=build(uvof,zs);S=np.stack([[u[1],-u[0]],u],1)    # local up = towards the ring
    P=np.c_[(v[:,:2]*R)@S.T,v[:,2]*R]@F.T+np.r_[C,zc];Nn=np.c_[n[:,:2]@S.T,n[:,2]]@F.T;P=P@M.T+o;Nn=Nn@M.T
    i=np.where(case)[0];J=np.tile(t['j'][i[0]],(len(P),1));W=np.tile(t['w'][i[0]],(len(P),1));k0=len(p)
    t['n']=np.vstack([p,P]);t['N']=np.vstack([N,Nn]).astype(np.float32);t['uv']=np.vstack([t['uv'],uv]).astype(np.float32);t['idx']=np.vstack([f,g+k0]).astype(np.uint32);t['j']=np.vstack([t['j'],J]).astype(t['j'].dtype);t['w']=np.vstack([t['w'],W]).astype(np.float32);t['im']=im
    fn=np.cross(P[g[:,1]]-P[g[:,0]],P[g[:,2]]-P[g[:,0]]);print('compass triangles',len(g),'facing out',((fn*Nn[g[:,0]]).sum(1)>0).mean());return t
