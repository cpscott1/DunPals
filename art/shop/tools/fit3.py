import numpy as np,base64,json,cv2,sys
from tr import load,NAMES
import capmesh
# band centre (x,y,z), half width, tilt: fractions of body height, on the walking model
FIT={'hana':(0,.856,-.010,.116,-15),'kai':(0,.836,-.012,.110,-14),'leo':(0,.847,-.010,.112,-14),'maya':(.004,.838,-.012,.113,-11),'sora':(0,.846,-.014,.115,-17),'zuri':(0,.884,-.018,.115,-14)}
SNUG={'cap':.98,'bean':.925,'buck':.925}
def frame(n,kind='cap'):
    x,y,z,r,a=FIT[n];r*=SNUG[kind];a+=3*(kind=='buck');a=np.radians(a);R=np.array([[1,0,0],[0,np.cos(a),-np.sin(a)],[0,np.sin(a),np.cos(a)]]);return np.array([x,y,z]),r,R
def gear(n,t):
    """vertices that belong to sewn-on headwear"""
    c=t['col'].reshape(-1,1,3).astype(np.uint8);h,s,v=cv2.cvtColor(c,cv2.COLOR_RGB2HSV)[:,0].astype(int).T;p=t['n']
    if n=='hana':m=(h>32)&(h<98)&(s>22)&(v>60)&(p[:,1]>.755)
    elif n=='kai':m=(((h>85)&(h<120)&(s>45))|((s<60)&(v>140)))&(p[:,1]>.735)&(p[:,2]<.04)
    elif n=='maya':m=(s<115)&(v>125)&(h<34)&(p[:,1]>.80)
    elif n=='sora':m=(s<62)&(v>22)&(v<92)&(p[:,1]>.80)&(p[:,2]<.02)
    else:return np.zeros(len(p),bool)
    # let close neighbours vote, so shaded folds and pins go with the rest
    from scipy.spatial import cKDTree
    i=np.where(p[:,1]>.72)[0];_,k=cKDTree(p[i]).query(p[i],k=9);vote=m[i][k].mean(1);out=np.zeros(len(p),bool);out[i]=(vote>.5)|(m[i]&(vote>.3))
    if n in('hana','maya'):out&=~((p[:,2]>.05)&(p[:,1]<.83))
    return out
def step(x,a,b):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def softmin(a,b,k=.05):
    h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
TALL={'cap':1.0,'bean':1.0,'buck':.60}
def tuck(n,t,kind='cap'):
    """one smooth bend of space, so neighbouring strands move together and nothing tears"""
    o,r,R=frame(n,kind);p=t['n'];q=(p-o)/r@R;d=np.linalg.norm(q*[1,0,1/1.06],axis=1);y=q[:,1]
    head=(t['j'][np.arange(len(p)),t['w'].argmax(1)]==3)&(p[:,1]>.7);q2=q.copy()
    w=np.zeros(len(p));tail=np.zeros(len(p),bool)
    if n=='maya':   # her high ponytail goes inside the hat. A low one takes its place, see lowtail
        tail=head&(((q[:,2]<-.30)&(d>.93))|((q[:,2]<.15)&(d>1.22))|((q[:,2]<-.5)&(y>-.2)))
        hs=cv2.cvtColor(t['col'].reshape(-1,1,3).astype(np.uint8),cv2.COLOR_RGB2HSV)[:,0].astype(int)
        coral=head&((hs[:,0]<8)|(hs[:,0]>174))&(hs[:,1]>135)&(hs[:,2]>140)&(q[:,2]<.38)&(d>.80)&(y>-1.5)
        from scipy.spatial import cKDTree
        near=cKDTree(q[coral]).query(q)[0]<.10;skin=(hs[:,0]>4)&(hs[:,0]<16)&(hs[:,1]>70)&(hs[:,1]<175)&(hs[:,2]>120)&~coral
        tail|=head&(hs[:,2]<88)&(q[:,2]<-.12)&(d>.62)
        tail|=coral|(near&head&~skin&(q[:,2]<.30)&(d>.92))
    f=step(q2[:,2]/np.maximum(d,1e-6),.05,.80)            # 0 at the sides and back, 1 in front
    h=TALL[kind];up=np.maximum(y,0);Y=np.where(y>0,h*.98*np.tanh(up*.9/h),y)
    tt=np.arcsin(np.clip(Y/(h*1.06),0,1))/(np.pi/2);roof=.90*np.cos(tt*np.pi/2)**(.86 if kind!='buck' else .35)
    dn=np.maximum(-y,0);wall=.90+(2.6*(1-f)+.95*f)*dn+.8*dn*dn
    lim=np.where(y>0,roof,wall);D=softmin(d,lim)
    if kind=='bean':D=np.where(y>-.16,np.minimum(D,.90),D)
    # a fringe lies under the brim
    # long loose tips of a fringe stay inside the edge of the hat
    near=step(y,-.78,-.50)*step(q2[:,2]/np.maximum(d,1e-6),-.25,.15);D=D*(1-near)+softmin(D,1.04,.08)*near
    k=np.where(d>1e-6,D/np.maximum(d,1e-6),1);x=q2[:,0]*k;z=q2[:,2]*k
    if kind=='cap':under=capmesh.brim_under(x,z)-.075;fr=step(D,.89,.97)
    elif kind=='buck':under=.17-capmesh.BD*np.clip((D-1)/capmesh.BW,0,1.25)**.92-.09;fr=step(D,.91,.98)
    else:under=0;fr=0*f
    Y=Y*(1-fr)+np.minimum(Y,under)*fr
    D=D*(1-w)+d*w;Y=Y*(1-w)+y*w
    g=gear(n,t)&head
    if n!='sora':D=np.where(g,np.minimum(d,.78),D);Y=np.where(g,np.clip(Y,.10*h,.55*h),Y)
    D=np.where(tail,np.minimum(d,.55),D);Y=np.where(tail,.12*h+.35*h*np.clip((y+1.6)/3.6,0,1),Y)
    k=np.where(d>1e-6,D/np.maximum(d,1e-6),1);out=np.stack([q2[:,0]*k,Y,q2[:,2]*k],1);out=np.where(head[:,None],out,q)
    return (out@R.T*r+o)*t['H']+t['org'],q
def hat(n,t,mesh,kind='cap'):
    o,r,R=frame(n,kind);v,nn,uv,f=mesh
    if n=='maya':
        from capmesh import lowtail
        v2,n2,u2,f2=lowtail(SNUG[kind]);f=np.vstack([f,f2+len(v)]);v=np.vstack([v,v2]);nn=np.vstack([nn,n2]);uv=np.vstack([uv,u2])
    if n in('kai','hana'):   # dark backing inside the head, so no daylight shows between two locks behind his ear
        A,Bb=np.meshgrid(np.linspace(0,np.pi,13),np.linspace(0,2*np.pi,25),indexing='ij');u=np.stack([np.sin(A)*np.cos(Bb),np.cos(A),np.sin(A)*np.sin(Bb)],-1).reshape(-1,3)
        g=[(i*25+j,i*25+j+1,i*25+j+26) for i in range(12) for j in range(24)]+[(i*25+j,i*25+j+26,i*25+j+25) for i in range(12) for j in range(24)]
        g=np.array(g);g=np.vstack([g,g[:,::-1]]);f=np.vstack([f,g+len(v)]);v=np.vstack([v,u*([.72,.42,.52] if n=='kai' else [.70,.60,.52])+([0,-.12,-.24] if n=='kai' else [0,.02,-.26])]);nn=np.vstack([nn,u]);uv=np.vstack([uv,np.broadcast_to([830/1024,850/1024],(len(u),2))])
    P=(v@R.T*r+o)*t['H']+t['org'];return P,nn@R.T,uv,f

HAIR={'hana':(58,38,48),'kai':(36,24,21),'maya':(40,26,24),'sora':(27,29,40)}
def repaint(n,t):
    """old headwear texels take the hair colour, keeping their light and dark"""
    im=t['im'].copy()
    if n not in HAIR:return im
    h,w=im.shape[:2];g=gear(n,t);f=t['idx'][g[t['idx']].any(1)];m=np.zeros((h,w),np.uint8);P=(t['uv']%1*[w,h])
    for a in f:cv2.fillConvexPoly(m,np.int32(np.round(P[a])),1)
    m=cv2.dilate(m,np.ones((13,13) if n in('maya','hana') else (5,5)))
    # never touch clothes that sit beside the old hat in the texture
    other=np.zeros((h,w),np.uint8);low=t['idx'][(t['n'][t['idx'],1]<.72).any(1)]
    for q in low:cv2.fillConvexPoly(other,np.int32(np.round(P[q])),1)
    m[other>0]=0;hs=cv2.cvtColor(im,cv2.COLOR_RGB2HSV).astype(int);H,S,V=hs[...,0],hs[...,1],hs[...,2]
    c={'hana':~((H>138)&(V<125))&~((H<16)&(V>150)&(S>50)),'kai':((H>80)&(H<125)&(S>30))|((S<110)&(V>70))|(V>120)&~((H<16)&(S>95)),'maya':(S<125)&(V>85)&(H<40),'sora':S<70}[n]
    back={'hana':(-.040,.772),'kai':(-.040,.775)}.get(n)      # pale flecks that were painted into the hair under the old brim
    if back:
        ct=t['n'][t['idx']].mean(1);z=np.zeros((h,w),np.uint8);sel=(abs(ct[:,0])<(.100 if n=='hana' else .088))&(ct[:,2]<back[0])&(ct[:,1]>back[1])&(ct[:,1]<.9)
        for q in t['idx'][sel]:cv2.fillConvexPoly(z,np.int32(np.round(P[q])),1)
        z=(z>0)&((V>84)|((H>28)&(H<100)&(V>45)))&(other==0);c=(c&(m>0))|z;m=np.where(z,1,m).astype(np.uint8)
    c=cv2.dilate((c&(m>0)).astype(np.uint8),np.ones((3,3)))&m;L=im.mean(2);k=L/max(1,np.median(L[c>0])) if c.any() else L
    k=np.clip(.45+.55*k,.55,1.35)[...,None];a=cv2.GaussianBlur(c.astype(np.float32),(3,3),0)[...,None]
    return np.clip(im*(1-a)+np.array(HAIR[n])*k*a,0,255).astype(np.uint8)

def trim(n,t,pos):
    """skin-coloured slivers that got stretched between the head and folded-away headwear are dropped"""
    f=t['idx'].copy();a,b=t['v'],pos;E=lambda v:np.stack([np.linalg.norm(v[f[:,i]]-v[f[:,(i+1)%3]],axis=1) for i in range(3)],1)
    e0,e1=E(a),E(b);long=(e1/np.maximum(e0,1e-6)).max(1)>1.9;c=t['uv'][f].mean(1)%1;h,w=t['im'].shape[:2];col=t['im'][(c[:,1]*h).astype(int).clip(0,h-1),(c[:,0]*w).astype(int).clip(0,w-1)]
    pts=np.max(t['col'][f].reshape(len(f),3,3).max(2),1);skin=(col.max(1)>95)|(pts>120)
    y=t['n'][f][:,:,1].min(1);bad=long&skin&(y>.74)&(n in('maya','kai'));tri=pos[f[bad]];f[bad]=0
    # hand the pieces back as hair, so nothing opens up behind them
    P=tri.reshape(-1,3);N=np.repeat(np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]),3,0);N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12
    U=np.tile([[800/1024,820/1024],[860/1024,840/1024],[820/1024,900/1024]],(len(tri),1));return f,(P,N,U,np.arange(len(P)).reshape(-1,3))
