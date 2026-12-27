"""Clean accessories for the six trainers: one brass compass design (Hana's), Sora's star pin, Zuri's cuffs and earrings."""
from kitview import *
from comp import comps,connected_components
sys.path.insert(0,'/home/claude/build/w-talk/art/shop/tools')
from capmesh import B as Sheet
from scipy.spatial import cKDTree
from scipy.interpolate import RBFInterpolator
pi=np.pi
SW=dict(gold=(226,164,58),light=(238,194,100),deep=(150,104,48),cream=(250,238,208),ink=(74,48,36),red=(214,72,52),star=(222,186,120),hi=(250,220,140),teal=(44,164,176),teal2=(120,214,216),teal3=(24,112,130),leather=(84,48,34),canvas=(236,214,184),cord=(176,128,78),brass=(204,156,80),brasshi=(240,206,134),brasslo=(132,92,44))
CELLW=32
def swatches(P):
    """small flat colour squares in the lower half of the shared parts picture (384 wide)"""
    P=P.copy();P[192:]=0
    for i,(k,c) in enumerate(SW.items()):x,y=(i%12)*CELLW,192+(i//12)*CELLW;P[y:y+CELLW,x:x+CELLW]=np.array(c)/255
    return P
UV={k:np.array([((i%12)+.5)*CELLW/384,(192+(i//12+.5)*CELLW)/384]) for i,k in enumerate(SW)}
def compass(ring=True,back=-1.,n=26,lay=.10,zs=None):
    """unit compass: x right, y towards the ring, z out of the dial"""
    b=Sheet()
    def smooth(rows,k,n=n):
        a=np.linspace(0,2*pi,n+1);P=np.array([[(r*np.cos(q),r*np.sin(q),z) for q in a] for r,z in rows]);b.grid(P,np.broadcast_to(UV[k],P.shape[:2]+(2,)).copy())
    if back>-1:smooth([(.001,back-.07),(.80,back-.06),(.97,back)],'gold')
    smooth([(.97,back),(1.01,.26)],'gold');smooth([(1.01,.26),(1.055,.30),(1.07,.38),(1.05,.47)],'gold');smooth([(1.05,.47),(.99,.545),(.92,.56),(.865,.53)],'light');smooth([(.865,.53),(.825,.40)],'deep');smooth([(.835,.415),(.001,.44)],'cream',22)
    def plate(poly,z,k,h=.02):
        poly=np.asarray(poly,float);m=len(poly);c=poly.mean(0);V=np.vstack([np.c_[poly,np.full(m,z)],[[*c,z+.002]]]);ar=np.sum(poly[:,0]*np.roll(poly[:,1],-1)-np.roll(poly[:,0],-1)*poly[:,1]);f=[(i,(i+1)%m,m) if ar>0 else ((i+1)%m,i,m) for i in range(m)];b.add(V,np.broadcast_to(UV[k],(len(V),2)),f)
    rot=lambda p,a:[(x*np.cos(a)-y*np.sin(a),x*np.sin(a)+y*np.cos(a)) for x,y in p]
    for i in range(8):w,l=(.042,.17) if i%2==0 else (.026,.10);plate(rot([(-w,.77-l),(w,.77-l),(w,.77),(-w,.77)],i*pi/4),.452,'ink')
    for i in range(4):plate(rot([(0,0),(.115,.115),(0,.52)],i*pi/2),.454,'star');plate(rot([(0,0),(0,.52),(-.115,.115)],i*pi/2),.454,'deep')
    a=-.62;plate(rot([(-.115,0),(.115,0),(0,.63)],a),.485,'red');plate(rot([(-.115,0),(0,-.63),(.115,0)],a),.485,'ink');smooth([(.13,.49),(.12,.555),(.001,.59)],'light',12)
    if ring:
        z=(lambda y,c=1.:lay) if zs is None else (lambda y,c=1.:float(zs(0.,y))*c+.10*(1-c)+.13)
        b.tube(np.array([(0,y,z(y,c)) for y,c in((.92,.35),(1.05,.8),(1.17,1.))]),.17,UV['gold'],n=10);b.tube(np.array([(0,y,z(y)) for y in(1.12,1.25)]),.115,UV['light'],n=10)
    v,N,u,f=b.done()
    if ring:h=torus([0,1.49,0],[1,0,0],[0,1,0],.27,.062,off=(lambda x,y:lay if zs is None else float(zs(x,1.49+y))+.075));f=np.vstack([f,h[3]+len(v)]);v,N,u=np.vstack([v,h[0]]),np.vstack([N,h[1]]),np.vstack([u,h[2]])
    z=np.linalg.norm(N,axis=1)<.5;N=np.array(N,float);N[z]=np.where(v[z,2:]>.2,[0,0,1.],[0,0,-1.])
    return v,N,u,f
def torus(c,ax,up,r,a,k='gold',n=20,m=7,sx=1.,off=None):
    """a clean round ring: ax and up span its plane"""
    ax,up=np.array(ax,float),np.array(up,float);out=np.cross(ax,up);q=np.linspace(0,2*pi,n+1);h=np.linspace(0,2*pi,m+1);V=[];M=[]
    for i,x in enumerate(q):
        d=np.cos(x)*ax+np.sin(x)*up*sx;e=np.cos(x)*sx*ax+np.sin(x)*up;e/=np.linalg.norm(e);b=np.array(c)+d*r+(0 if off is None else off(np.cos(x)*r,np.sin(x)*r*sx))*out
        for y in h:m_=np.cos(y)*e+np.sin(y)*out;V.append(b+a*m_);M.append(m_)
    V,M=np.array(V),np.array(M);f=kit.fix(V,M,kit.grid_faces(n+1,m+1,False,False));return V,M,np.tile(UV[k],(len(V),1)),f
def tube(P,a,k='gold',m=8):b=Sheet();b.tube(np.array(P,float),a,UV[k],n=m);return b.done()
def place(g,o,F,R):v,N,u,f=g;return (v*R)@F.T+o,N@F.T,u,f
def frame(nz,up=(0,1,0)):nz=np.array(nz,float);nz/=np.linalg.norm(nz);ey=np.array(up,float);ey-=ey@nz*nz;ey/=np.linalg.norm(ey);return np.stack([np.cross(ey,nz),ey,nz],1)
def starpin(n=5,ro=1.,ri=.46,h=.34,rim=.10):
    """a puffed five point star with crisp folds"""
    a=np.arange(2*n)*pi/n;r=np.where(np.arange(2*n)%2==0,ro,ri);P=np.stack([r*np.sin(a),r*np.cos(a)],1);b=Sheet();v=[];N=[];u=[];f=[]
    def tri(A,B_,C,k):
        A,B_,C=map(np.array,(A,B_,C));m=np.cross(B_-A,C-A);m=m/np.linalg.norm(m);c=(A+B_+C)/3
        if m@(c-np.array([0,0,-.5]))<0:B_,C=C,B_;m=-m
        i=len(v);v.extend([A,B_,C]);N.extend([m]*3);u.extend([UV[k]]*3);f.append((i,i+1,i+2))
    for i in range(2*n):
        p,q=P[i],P[(i+1)%(2*n)];tri((0,0,h),(*p,rim),(*q,rim),'light' if i%2==0 else 'gold');A,B2,C,D=(*p,rim),(*q,rim),(*(p*.97),-.5),(*(q*.97),-.5);tri(A,B2,C,'gold');tri(B2,D,C,'gold')
    return np.array(v),np.array(N),np.array(u),np.array(f)
# where each piece sits: middle of the old one, reach, new size
SPOT=dict(kaiStride=dict(at=(.0480,.6290),r=.0215,R=.0178),leoStride=dict(at=(.0590,.6310),r=.0215,R=.0186),mayaStride=dict(at=(.0575,.8680),r=.0200,R=.0180),soraStride=dict(at=(.0570,.3990),r=.0225,R=.0186),zuriStride=dict(at=(.0790,.4460),r=.0290,R=.0245))
def tricol(t):
    im=t['im'];h,w=im.shape[:2];W=np.array([[.6,.2,.2],[.2,.6,.2],[.2,.2,.6],[.34,.33,.33],[.45,.45,.1],[.1,.45,.45],[.45,.1,.45]]);u=np.einsum('sk,tkd->tsd',W,t['uv'][t['idx']])%1;return im[(u[...,1]*h).astype(int)%h,(u[...,0]*w).astype(int)%w].astype(int)

DIAL=dict(kaiStride=([.0483,.6297,.0524],[.16,.30,.92]),leoStride=([.0594,.6306,.0600],[.36,.24,.89]),mayaStride=([.0580,.8690,.0985],[.765,.331,.527]),soraStride=([.0571,.3985,.0808],[.05,.0,1.]),zuriStride=([.0800,.4455,.0735],[.18,.16,.95]))
def cloth(n,c):
    r,g,b=c.T.astype(int);v=c.max(1).astype(int);return {'kaiStride':(v>185)&(r-b<45),'leoStride':(r-b>90)&(r>150),'mayaStride':(v>190)&(r-b<75)&(r-b>18),'soraStar':(v<92),'soraStride':(abs(r-b)<24)&(v>60)&(v<140),'zuriStride':(b>r+12)}[n]
def lift(p,F,o):return (p-o)@F
def welded(p):_,a,i=np.unique(np.round(p,5),axis=0,return_index=True,return_inverse=True);return i.ravel()
HANG=('soraStride','zuriStride')
def under(Q,ok,g):
    b=np.where(ok&~g)[0];T=cKDTree(Q[b,:2]);d,i=T.query(Q[g,:2],k=6);W=1/(d+.05)**2;z=np.sort(Q[b,2][i],1);return (Q[b,2][i]*W).sum(1)/W.sum(1)
def vcol(t):
    """colour of the paint round every point"""
    w=welded(t['n']);C=tricol(t).mean(1);K=w.max()+1;a=np.zeros((K,3));c=np.zeros(K)
    for k in range(3):np.add.at(a,w[t['idx'][:,k]],C);np.add.at(c,w[t['idx'][:,k]],1)
    return (a/c[:,None])[w]
def seat(n,t):
    """how the cloth lies under the compass, and where the new one sits on it"""
    c0,nz=DIAL[n];R=SPOT[n]['R'];F=frame(nz);o=np.array(c0)-F[:,2]*.43*R;p=t['n'];hang=n in HANG
    for it in range(1 if hang else 3):
        Q=lift(p,F,o)/R;rad=np.hypot(Q[:,0],Q[:,1]);ok=cloth(n,vcol(t))&(t['N']@F[:,2]>.15);ring=ok&(rad>1.35)&(rad<(3.2 if hang else 2.7))&(abs(Q[:,2])<(4 if hang else 1.8));A=lambda q:np.stack([np.ones(len(q)),q[:,0],q[:,1],q[:,0]**2,q[:,0]*q[:,1],q[:,1]**2],1);W=np.ones(ring.sum())
        for _ in range(12):k=np.linalg.lstsq(np.vstack([A(Q[ring])*W[:,None],np.diag([0,.02,.02,.4,.4,.4])]),np.r_[Q[ring,2]*W,np.zeros(6)],rcond=None)[0];e=abs(A(Q[ring])@k-Q[ring,2]);W=1/(1+(e/.12)**2)
        if hang or it==2:break
        m=F@np.array([-k[1],-k[2],1.]);m/=np.linalg.norm(m);nn=.9*m+.1*F[:,2];o=o+F[:,2]*R*(k[0]-.10);F=frame(nn)
    if hang:o=o+F[:,2]*R*(.24 if n=='soraStride' else .18);k=k.copy();k[0]-=(.24 if n=='soraStride' else .18)
    print(n,'cloth points',ring.sum(),'fit',np.median(e).round(3),'cloth height at middle',k[0].round(2),'normal',F[:,2].round(2));return k,F,o,R,A
def shrink(n,t):
    """push the old compass inside the new one, and lay its painted leftovers flat on the cloth"""
    k,F,o,R,A=seat(n,t);t['cloth']=(k,F,o,R,A);p=t['n'].copy();Q=lift(p,F,o)/R;rad=np.hypot(Q[:,0],Q[:,1]);c=vcol(t);ok=cloth(n,c);S=A(Q)@k;w=welded(p);hang=n in HANG;flat=np.zeros(len(p),bool)
    if hang:g=(rad<1.45)&(Q[:,2]>S+.22)&(Q[:,2]<2)&~(ok&(Q[:,2]<S+.5))
    else:
        g=(rad<np.where(ok&(n=='mayaStride'),.80,1.18))&(Q[:,2]>-1.2)&(Q[:,2]<1.5);g|=(~ok)&(rad<1.6)&(Q[:,2]>-1.)&(Q[:,2]<1.5)&(n=='mayaStride')&(c.max(1)>85)&(c[:,0]-c[:,1]<60);flat=(~g)&(abs(Q[:,0])<.62)&(Q[:,1]>.9)&(Q[:,1]<2.05)&(Q[:,2]>S+.02)&(Q[:,2]<S+.9)&(n!='mayaStride')
    if n=='zuriStride':g|=(~ok)&(abs(Q[:,0])<.55)&(Q[:,1]<-.95)&(Q[:,1]>-2.3)&(Q[:,2]>S-.2)
    g=np.bincount(w,g)[w]>0;flat=(np.bincount(w,flat)[w]>0)&~g;q=Q.copy();s=np.minimum(1,(.50 if hang else .84)/np.maximum(rad,1e-6));q[g,:2]*=s[g,None];q[g,2]=(np.minimum(S[g],-.30)-.06) if hang else np.minimum(q[g,2],.12);q[flat,2]=S[flat]-.02;low=ok&hang&(rad<1.6)&(Q[:,2]>S+.04)&(Q[:,2]<S+1.2)&~g;q[low,2]=S[low]-.03;p=q*R@F.T+o;t['tucked']=t.get('tucked',np.zeros(len(p),bool))|g
    if n=='soraStride':   # the old links are laid flat into his trousers, new ones hang in front
        P0=t['n'];met=(c[:,0]-c[:,2]>18)&(c.max(1)>95)&(abs(P0[:,0]-.0545)<.0150)&(P0[:,1]>.4150)&(P0[:,1]<.4535)&(P0[:,2]>.060)&~g;met=np.bincount(w,met)[w]>0;q=lift(P0,F,o)/R;fr=ok&(t['N']@F[:,2]>.2)&(abs(q[:,2])<3)&(rad<5);q[met,2]=under(q,fr,met)-.06;p[met]=(q*R@F.T+o)[met];t['gone']=met;print('   links gone',met.sum())
    if n=='zuriStride':
        P0=t['n'];gone=(~ok)&(c[:,0]-c[:,2]>25)&(P0[:,0]>.050)&(P0[:,0]<.098)&(P0[:,1]>.465)&(P0[:,1]<.5015)&(P0[:,2]>.045)&(c.max(1)>120)&~g;gone=np.bincount(w,gone)[w]>0;q=lift(P0,F,o)/R;fr=ok&(t['N']@F[:,2]>.2)&(abs(q[:,2])<3)&(rad<5);q[gone,2]=under(q,fr,gone)-.06;p[gone]=(q*R@F.T+o)[gone];t['gone']=gone;print('   cord points',gone.sum(),P0[gone].min(0).round(3),P0[gone].max(0).round(3))
    print('   inside',g.sum(),'flattened',flat.sum());t['n']=p;return t
def chain(o,F,R):
    """Sora's belt ring and the small link down to the compass"""
    c1=np.array([.0545,.4452,.0815]);top=o+F@np.array([0,1.76*R,.34*R]);c2=(c1+[0,-.0098,0]+top)/2;r2=np.linalg.norm(c1+[0,-.0098,0]-top)/2+.0022;q=np.linspace(0,2*pi,60)[:,None];X,Y,Z=np.eye(3)
    G=[torus(c1,X,Y,.0100,.00155,n=22),torus(c2,Z,Y,r2*.8,.00125,'light',n=14,m=6,sx=1.25)];L=[c1+np.cos(q)*X*.0100+np.sin(q)*Y*.0100,c2+np.cos(q)*Z*r2*.8+np.sin(q)*Y*r2];return G,L
def wash(n,t,p0,reach=2.1):
    """old brass paint on the cloth takes the colour of the cloth next to it"""
    from face2 import texel
    k,F,o,R,A=t['cloth'];hang=n in HANG;f=t['idx'];Q=lift(p0,F,o)/R;m=Q[f];near=(np.hypot(m[:,:,0],m[:,:,1]).min(1)<reach+(1.6 if hang else 0))&(abs(m[:,:,2]).min(1)<2.4)&(hang|~t['tucked'][f].all(1));cm=tricol(t).mean(1);near|=hang&t['tucked'][f].any(1);near&=~((n=='mayaStride')&(cm[:,0]-cm[:,2]>64)&(cm.max(1)>150));h,w=t['im'].shape[:2];M,T=texel(dict(t,n=p0),np.where(near)[0],h,w);on=T>=0;X=lift(np.nan_to_num(M),F,o)/R;rad=np.hypot(X[...,0],X[...,1]);im=t['im'];ok=cloth(n,im.reshape(-1,3)).reshape(h,w);S=(A(X.reshape(-1,3))@k).reshape(rad.shape);z=(rad<(1.62 if n in('leoStride','mayaStride') else 1.75 if n=='kaiStride' else 1.32))|((abs(X[...,0])<.75)&(X[...,1]>.8)&(X[...,1]<2.15)&(n!='mayaStride'));z=z&(abs(X[...,2]-S)<(.40 if hang else 2.))&((not hang)|(rad<(1.95 if n=='soraStride' else 1.32)));z|=(t.get('gone',np.zeros(len(p0),bool))[f].any(1)&(p0[f][:,:,1].max(1)<(.5030 if n=='zuriStride' else 9)))[np.maximum(T,0)]
    z|=hang&t['tucked'][f].any(1)[np.maximum(T,0)]
    if n=='zuriStride':z|=(abs(X[...,0])<1.5)&(X[...,1]>.8)&(X[...,1]<2.5)&(np.nan_to_num(M[...,1])<.501)&(abs(X[...,2]-S)<.6)
    hairy=(n=='mayaStride')&((im.max(2)<78)|((im[...,0].astype(int)-im[...,2]>66)&(im.max(2)>150)));z&=~(hairy&~t['tucked'][f].any(1)[np.maximum(T,0)]);bad=on&z&((~ok)|t['tucked'][f].any(1)[np.maximum(T,0)]);bad=cv2.dilate(bad.astype(np.uint8),np.ones((5,5))).astype(bool)&on&z
    good=on&ok&~cv2.dilate((on&~ok).astype(np.uint8),np.ones((5,5))).astype(bool)&~bad&(rad>1.05);gy,gx=np.where(good);by,bx=np.where(bad);d,i=cKDTree(M[gy,gx]).query(M[by,bx],k=24);col=im[gy,gx].astype(float);W=1/(d+.0015);av=(col[i]*W[...,None]).sum(1)/W.sum(1)[:,None];L=im.astype(np.float32).mean(2);det=L/np.maximum(cv2.GaussianBlur(L,(0,0),4),1);r=np.random.default_rng(1).integers(0,len(gy),len(by));tex=np.clip(det[gy[r],gx[r]],.95,1.05)[:,None];o_=im.copy();o_[by,bx]=(av*tex).clip(0,255).astype(np.uint8);t['im']=o_
    if n=='mayaStride':
        vc=vcol(dict(t,n=p0,im=im)).max(1)<95;hair=on&(vc[f].any(1)&t['tucked'][f].any(1)&(p0[f][:,:,1].mean(1)>.872)&(p0[f][:,:,1].min(1)>.862))[np.maximum(T,0)];dark=on&(im.max(2)<62);print('   to hair',fill(t,M,hair,dark&~hair))
    print('   washed',len(by),'from',len(gy));return t
def tab():
    """leather loop that carries Sora's belt ring, with a brass stud"""
    P=np.array([[.0545,.4445,.0800],[.0545,.4475,.0850],[.0545,.4560,.0868],[.0545,.4660,.0862],[.0545,.4715,.0800]]);b=Sheet();T=np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True);X=np.array([1.,0,0]);O=np.cross(X,T);O*=np.sign(O[:,2:]+1e-9);w,h=.0088,.0016;sec=[(-1,-1),(-1,.55),(-.86,1),(.86,1),(1,.55),(1,-1)]
    G=np.array([[p+X*w*a+o*h*c for a,c in sec] for p,o in zip(P,O)]);b.grid(G,np.broadcast_to(UV['leather'],G.shape[:2]+(2,)).copy());v,N,u,f=b.done()
    c=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);out=(v[f].mean(1)-[.0545,.456,.078]);flip=((c*out).sum(1)<0).mean()>.5
    if flip:f=f[:,::-1];N=-N
    s=Sheet();a=np.linspace(0,2*pi,13);G=np.array([[(r*np.cos(q),r*np.sin(q),z) for q in a] for r,z in((.0030,0),(.0029,.0009),(.0018,.0016),(.00001,.0018))]);s.grid(G,np.broadcast_to(UV['light'],G.shape[:2]+(2,)).copy());v2,N2,u2,f2=s.done();return np.vstack([v,v2+[.0545,.4585,.0882]]),np.vstack([N,N2]),np.vstack([u,u2]),np.vstack([f,f2+len(v)])
STAR=dict(c=[.0640,.9085,.0860],n=[.52,.36,.78],R=.0178)
CUFF=[([-.1186,.9079,-.0156],[-.94,.06,.20]),([-.0889,.9308,.0420],[-.62,.20,.72]),([-.0637,.9696,.0399],[-.50,.72,.46]),([.0650,.9695,.0403],[.50,.72,.46]),([.0850,.9035,.0540],[.62,.05,.75]),([.1084,.9067,-.0903],[.80,.05,-.55]),([.1170,.9063,-.0183],[.95,.08,.16])]
CR,CL=.0180,.0245
def cuff(c,nz,lift_=.0):
    """a smooth ribbed brass cuff that wraps over a braid"""
    F=frame(nz);a=np.linspace(-1.22,1.22,13);X=np.array([-1,-.96,-.80,-.70,-.30,-.22,.22,.30,.70,.80,.96,1.])*CL/2;H=np.array([-.0022,.0004,.0008,0,0,.0006,.0006,0,0,.0008,.0004,-.0022]);rows=[]
    for x,h in zip(X,H):r=CR+h;rows.append([(x,r*np.sin(t),r*np.cos(t)*.62-.0042+lift_) for t in a])
    b=Sheet();G=np.array(rows)@F.T+c;U=np.zeros(G.shape[:2]+(2,));hi=['brass','brasshi','brasshi','brasslo','brasslo','brass','brass','brasslo','brasslo','brasshi','brasshi','brass']
    for i,k in enumerate(hi):U[i]=UV[k]
    b.grid(G,U);v,N,u,f=b.done();c_=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])
    if (c_@F[:,2]).sum()<0:f=f[:,::-1];N=-N
    return v,N,u,f
EAR=[np.array([s*.0790,.7825,.0101]) for s in(-1,1)]
def earring(c):
    """a round turquoise bead in a brass cap, on a small hook"""
    b=Sheet();a=np.linspace(0,2*pi,19)
    def ring(rows,k):G=np.array([[(r*np.cos(q),y,-r*np.sin(q)) for q in a] for r,y in rows]);b.grid(G,np.broadcast_to(UV[k],G.shape[:2]+(2,)).copy())
    R=.0112;t=np.linspace(-pi/2+.02,pi/2-.45,10);ring([(R*np.cos(x),R*np.sin(x)) for x in t],'teal');ring([(.0066,.0092),(.0062,.0108),(.0036,.0122),(.0012,.0128)],'gold');ring([(.0002,-.0124),(.0014,-.0118),(.0015,-.0108)],'gold');v,N,u,f=b.done();c_=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])
    if ((c_*v[f].mean(1)).sum(1)>0).mean()<.5:f=f[:,::-1];N=-N
    return v+c,N,u,f
def texels(t,p0,tri):
    from face2 import texel
    h,w=t['im'].shape[:2];M,T=texel(dict(t,n=p0),tri,h,w);return M,T,T>=0
def fill(t,M,bad,good,near=16,flat=False):
    im=t['im'];gy,gx=np.where(good);by,bx=np.where(bad);d,i=cKDTree(M[gy,gx]).query(M[by,bx],k=near);c=im[gy,gx].astype(float);W=1/(d+.0012);av=(c[i]*W[...,None]).sum(1)/W.sum(1)[:,None];r=np.random.default_rng(3).integers(0,len(gy),len(by));L=im.astype(np.float32).mean(2);det=L/np.maximum(cv2.GaussianBlur(L,(0,0),3),1);k=1 if flat else np.clip(det[gy[r],gx[r]],.88,1.12)[:,None];o=im.copy();o[by,bx]=(av*k).clip(0,255).astype(np.uint8);t['im']=o;return len(by)
def star_off(t):
    c=vcol(t);old=(abs(t['n'][:,0]-.0645)<.022)&(abs(t['n'][:,1]-.908)<.022)&(t['n'][:,2]>.05)&(c[:,0]-c[:,2]>30)&(c.max(1)>110);STAR['c']=t['n'][old].mean(0);print('old star middle',STAR['c'].round(4),old.sum());q_=t['n'][old]-STAR['c'];_,_,vt=np.linalg.svd(q_);nz_=vt[2]*np.sign(vt[2][2]);print('old star faces',nz_.round(2));STAR['n']=nz_;F=frame(STAR['n']);o=np.array(STAR['c']);p0=t['n'].copy();Q=(p0-o)@F;c=vcol(t);w=welded(p0);rad=np.hypot(Q[:,0],Q[:,1]);dark=c.max(1)<88;near=(rad<.030)&(abs(Q[:,2])<.02);ring=near&dark&(rad>.016);A=lambda q:np.stack([np.ones(len(q)),q[:,0]*40,q[:,1]*40,(q[:,0]*40)**2,q[:,0]*q[:,1]*1600,(q[:,1]*40)**2],1);W=np.ones(ring.sum())
    for _ in range(12):k=np.linalg.lstsq(np.vstack([A(Q[ring])*W[:,None],1e-3*np.eye(6)]),np.r_[Q[ring,2]*W,np.zeros(6)],rcond=None)[0];e=abs(A(Q[ring])@k-Q[ring,2]);W=1/(1+(e/.0012)**2)
    S=A(Q)@k;g=near&(rad<.0265)&((~dark)|(Q[:,2]>S+.0012));g=np.bincount(w,g)[w]>0;q=Q.copy();q[g,2]=np.minimum(q[g,2],S[g]-.0006);t['n']=q@F.T+o;print('star: knit points',ring.sum(),'fit',np.median(e).round(5),'flattened',g.sum(),'knit at middle',k[0].round(4),'slope',(k[1:3]*40).round(2))
    m=F[:,2]+.5*(F@np.array([-k[1]*40,-k[2]*40,1.]));t['star']=(o+F[:,2]*(k[0]+.0038),frame(m));f=t['idx'];tri=np.where((near[f].any(1))&(rad[f].min(1)<.028))[0];M,T,on=texels(t,p0,tri);v=t['im'].max(2);bad=cv2.dilate((on&((v>92)|(t['im'][...,0].astype(int)-t['im'][...,2]>16))).astype(np.uint8),np.ones((5,5))).astype(bool)&on;print('   knit repainted',fill(t,M,bad,on&~bad))
def zuri_off(t):
    p0=t['n'].copy();p=p0.copy();f=t['idx'];w=welded(p0);c=vcol(t);r,g_,b=c.T
    # old cuffs sink under the new ones
    for o,nz in CUFF:
        F=frame(nz);Q=(p-o)@F;near=(abs(Q[:,0])<CL/2+.004)&(abs(Q[:,1])<CR+.003)&(abs(Q[:,2])<.02);top=np.sqrt(np.clip(1-(Q[:,1]/(CR+.0035))**2,0,1))*CR*.62-.0042-.0022;q=Q.copy();q[near,2]=np.minimum(Q[near,2],top[near]);n0=(near&(q[:,2]<Q[:,2]-1e-6)).sum();p[near]=(q@F.T+o)[near];print('cuff',np.round(o,3),'near',near.sum(),'sunk',n0)
    for o in EAR:
        d=np.linalg.norm(p0-o,axis=1);g=((b>r+20)&(d<.017))|((d<.0265)&(p0[:,1]>o[1]+.006)&(p0[:,1]<.8035)&(r-b>35)&(r-g_<66)&(r>95)&(abs(p0[:,0]-o[0])<.009));g=np.bincount(w,g)[w]>0;v=p0[g]-o;v*=np.minimum(1,.0085/np.maximum(np.linalg.norm(v,axis=1,keepdims=True),1e-9));p[g]=o+v;t['tucked']=t.get('tucked',np.zeros(len(p),bool))|g;print('earring points inside',g.sum())
    t['n']=p;tri=np.where((p0[f][:,:,1].min(1)>.865)&(~((c[f][:,:,0]-c[f][:,:,1]).mean(1)>72)))[0];M,T,on=texels(t,p0,tri);im=t['im'].astype(int);R_,G_,B_=im[...,0],im[...,1],im[...,2];gold=on&(R_-B_>32)&(R_>88)&(R_-G_<66)&(G_-B_>12);nearc=np.zeros(on.shape,bool)
    for o,nz in CUFF:nearc|=np.linalg.norm(np.nan_to_num(M,nan=9)-np.array(o),axis=-1)<.036
    bad=cv2.dilate((gold&nearc).astype(np.uint8),np.ones((5,5))).astype(bool)&on&~((R_-G_>48)&(R_>120));good=on&(im.max(2)<82)&(R_>=B_)&~bad;print('   hair repainted',fill(t,M,bad,good))
    tri=np.where((abs(p0[f][:,:,0]).min(1)>.055)&(p0[f][:,:,1].max(1)<.83)&(p0[f][:,:,1].min(1)>.77))[0];M,T,on=texels(t,p0,tri);im=t['im'].astype(int);R_,G_,B_=im[...,0],im[...,1],im[...,2];X=np.nan_to_num(M,nan=9);nb=np.zeros(on.shape,bool)
    for o in EAR:nb|=(np.hypot(X[...,0]-o[0],X[...,2]-o[2])<.0085)&(X[...,1]>o[1]+.004)&(X[...,1]<.808)
    bad=cv2.dilate((on&nb&(im.max(2)>70)&(R_-G_<62)).astype(np.uint8),np.ones((5,5))).astype(bool)&on&nb&~((R_-G_>44)&(R_>130)&(R_-B_>60)&(X[...,1]>.803));print('   braid ends',fill(t,M,bad,on&(im.max(2)<66)&~bad))
def visor(t):
    """plain canvas, one clean seam where the peak joins, one hem at each edge"""
    p=t['n'];f=t['idx'];w=welded(p);C=tricol(t);v=C.max(2);can=((v>140)&(C[...,0]-C[...,2]>12)&(C[...,0]-C[...,2]<78)&(C[...,0]-C[...,1]<42)).mean(1);m=p[f].mean(1);sel=(can>.55)&(m[:,1]>.80)&(m[:,1]<.915)&(m[:,2]>-.075);tk=t.get('tucked',np.zeros(len(p),bool))
    # keep the one big connected patch, and take in specks inside it
    F=w[f];from_=np.where(sel)[0];E={}
    for k in from_:
        for a,b in((0,1),(1,2),(2,0)):E.setdefault(tuple(sorted((F[k,a],F[k,b]))),[]).append(k)
    import scipy.sparse as sp;pr=np.array([(x[0],y) for x in E.values() for y in x[1:]]);lab=connected_components(sp.coo_matrix((np.ones(len(pr)),(pr[:,0],pr[:,1])),(len(f),)*2),False)[1];big=np.bincount(lab[from_]).argmax();sel&=lab==big
    cm=C.mean(1);skin=(cm[:,0]-cm[:,2]>62)&(cm[:,0]<225);dark=cm.max(1)<105;sel&=~skin;allE={}
    for k in np.where((m[:,1]>.78)&(m[:,1]<.93))[0]:
        for a,b in((0,1),(1,2),(2,0)):allE.setdefault(tuple(sorted((F[k,a],F[k,b]))),[]).append(k)
    for _ in range(3):
        cnt=np.zeros(len(f),int)
        for e,ks in allE.items():
            if len(ks)==2:cnt[ks[0]]+=sel[ks[1]];cnt[ks[1]]+=sel[ks[0]]
        sel|=(cnt>=2)&(m[:,1]>.80)&~(skin|dark)
    fn=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]);fn/=np.linalg.norm(fn,axis=1,keepdims=True)+1e-15;pw=np.zeros((w.max()+1,3));pw[w]=p;crease=[];hem=[]
    for e,ks in allE.items():
        if len(ks)!=2:continue
        a,b=ks;A,B2=pw[e[0]],pw[e[1]]
        if sel[a]!=sel[b]:
            o_=b if sel[a] else a
            if cm[o_].max()<115 and (A[1]+B2[1])/2>.868-.62*max(0,.085-(A[2]+B2[2])/2) and not(tk[f[a]].any() or tk[f[b]].any()):hem.append((A,B2))
        elif sel[a] and sel[b] and not(tk[f[a]].any() or tk[f[b]].any()):
            lo,hi_=sorted((fn[a][1],fn[b][1]));z_=(A[2]+B2[2])/2
            if lo>-.05 and lo<.52 and hi_>.52 and hi_-lo>.12 and z_>.055 and .845<(A[1]+B2[1])/2<.885:crease.append((A,B2))
    crease=[c_ for c_ in crease if .8655-.12*max(0,abs((c_[0][0]+c_[1][0])/2)-.005)<(c_[0][1]+c_[1][1])/2<.8765 and abs(c_[0][0])<.05 and c_[0][2]>.07]
    print('visor triangles',sel.sum(),'seam',len(crease),'hem',len(hem));pts=lambda L:np.vstack([np.linspace(a,b,max(2,int(np.linalg.norm(b-a)/.0004)+2)) for a,b in L])
    M,T,on=texels(t,p,np.where(sel)[0]);by,bx=np.where(on);X=M[by,bx];im=t['im'];c=im[by,bx].astype(float);good=(c.max(1)>170)&(c[:,0]-c[:,2]<70);base=np.median(c[good],0);lum=c.mean(1)/base.mean();rng=np.random.default_rng(6)
    G=cKDTree(X[good][::9]);d,i=G.query(X,k=24);soft=lum[good][::9][i].mean(1);k=np.clip(1+(soft-1)*.35,.90,1.05)*rng.normal(1,.018,len(X));dc,ic=cKDTree(pts(crease)).query(X) if crease else (np.full(len(X),9),0);dh,_=cKDTree(pts(hem)).query(X);th=np.arctan2(X[:,0],X[:,2]+.03)*.12
    sm=lambda a,b,x:np.clip((x-a)/(b-a),0,1);line=(1-sm(.0003,.0010,dc))*.16+(1-sm(.0010,.0050,dc))*.05;steep=fn[T[by,bx]][:,1]<.52;dash=np.mod(th,.0050)<.0034;k=k*(1-line)
    o=im.copy();o[by,bx]=(base*k[:,None]).clip(0,255).astype(np.uint8);t['im']=o
def flecks(t):
    p=t['n'];f=t['idx'];C=tricol(t).mean(1);m=p[f].mean(1);tri=np.where((C.max(1)<112)&(m[:,1]>.845)&(m[:,1]<.95)&(m[:,2]>-.09))[0];print('flecks',recolor(t,tri,lambda X,c:(c.max(2)>92)&(c[...,0]-c[...,1]<48),lambda X,c:c.max(2)<60,5))
def ribbon(t):
    """Maya's coral ribbon: one clean colour, no hair paint on it"""
    p=t['n'];f=t['idx'];C=tricol(t).mean(1);m=p[f].mean(1);cor=(C[:,0]>140)&(C[:,0]-C[:,1]>62)&(C[:,0]-C[:,2]>55)&(C[:,1]<128)&(m[:,1]>.76)&(m[:,2]<.075)&((m[:,1]>.86)|(m[:,2]<.0));M,T,on=texels(t,p,np.where(cor)[0]);im=t['im'].astype(int);r,g,b=im[...,0],im[...,1],im[...,2];good=on&(r>195)&(r-g>75)&(g<135);bad=on&~good&((r<188)|(r-g<62));bad=cv2.dilate(bad.astype(np.uint8),np.ones((3,3))).astype(bool)&on;print('ribbon pieces',cor.sum(),'texels',fill(t,M,bad,good&~bad))
def recolor(t,tri,bad_,good_,grow=3,flat=False):
    """bad_ and good_ look at (place, paint)"""
    M,T,on=texels(t,t['n'],tri);X=np.nan_to_num(M,nan=9);c=t['im'].astype(int);b=on&bad_(X,c);b=cv2.dilate(b.astype(np.uint8),np.ones((grow,grow))).astype(bool)&on;return fill(t,M,b,on&good_(X,c)&~b,flat=flat)
def kai_paint(t):
    p=t['n'];f=t['idx'];m=p[f].mean(1);W=lambda c:(c.max(2)>205)&(c[...,0]-c[...,2]<40);B=lambda c:c[...,2]>c[...,0]+22
    back=np.where((m[:,2]<.01)&(abs(m[:,0])<.075)&(m[:,1]>.53)&(m[:,1]<.66))[0]
    a=recolor(t,back,lambda X,c:(X[...,1]>.6165-.9*X[...,0])&(X[...,1]>.6025)&(X[...,1]<.637)&(X[...,0]>-.008)&(X[...,0]<.036)&(~W(c))&(c[...,2]>c[...,0]-22),lambda X,c:W(c)&(X[...,1]>.60),5,True)
    b=recolor(t,back,lambda X,c:(X[...,1]<.5705-.8*X[...,0])&(X[...,1]>.549)&(X[...,1]<.575)&(X[...,0]>-.037)&(X[...,0]<.030)&~(B(c)&(c[...,2]>125)),lambda X,c:B(c)&(c[...,2]>125)&(X[...,1]<.585),5,True)
    ct,st=np.cos(2.0),np.sin(2.0);cap=np.where((m[:,1]>.79)&(m[:,1]<.92)&(m[:,2]<.055))[0];tx=lambda X,a:turn(X.reshape(-1,3),a).reshape(X.shape);edge=lambda y:np.interp(y,[.845,.86,.88,.90,.907],[-.057,-.051,-.040,-.0305,-.026])
    e=recolor(t,cap,lambda X,c:(lambda q:(q[...,2]>0)&(q[...,0]>edge(X[...,1])+.0030)&(q[...,0]<.034)&(X[...,1]>np.interp(q[...,0],[-.018,.005,.02,.04],[.8175,.8145,.809,.803]))&(c[...,2]>c[...,0]+1)&(c.max(2)>70))(tx(X,2.0)),lambda X,c:W(c),5,True)
    g=recolor(t,cap,lambda X,c:(lambda q:(q[...,2]>0)&(q[...,0]>np.interp(X[...,1],[.815,.86,.90],[-.0545,-.0735,-.072])+.004)&(q[...,0]<.0)&(X[...,1]>.812)&(c.max(2)>85)&(q[...,0]<np.interp(X[...,1],[.832,.856,.90],[-.030,-.018,-.045])))(tx(X,-2.0)),lambda X,c:(c[...,2]>c[...,0]+75)&(c[...,2]>148),1,True);print('kai: shirt',a,b,'cap',e,g)
def sleeves(t):
    p=t['n'];f=t['idx'];m=p[f].mean(1);tri=np.where((abs(m[:,0])>.085)&(m[:,1]>.59)&(m[:,1]<.65))[0];tx=lambda X,a:turn(X.reshape(-1,3),a).reshape(X.shape)
    for a,xs,ys in((1.57,[-.047,-.038,-.010,.020,.028],[.613,.624,.6335,.625,.611]),(-1.57,[-.028,-.018,.010,.035,.047],[.611,.624,.6365,.626,.613])):
        E=lambda X:(lambda q:(X[...,1]-CUR(q[...,0]),(q[...,2]>.08)&(q[...,0]>xs[0]+.002)&(q[...,0]<xs[-1]-.002)))(tx(X,a))
        from scipy.interpolate import PchipInterpolator;Pc=PchipInterpolator(xs,ys);xx=np.linspace(xs[0],xs[-1],200);yy=np.convolve(np.pad(Pc(xx),20,'edge'),np.hanning(41)/np.hanning(41).sum(),'valid');CUR=lambda v:np.interp(v,xx,yy)
        cream=lambda X,c:(c[...,0]-c[...,1]<20)&(c.max(2)>190);coral=lambda X,c:(c[...,0]-c[...,1]>95)&(c[...,1]<126)
        print('sleeve',recolor(t,tri,lambda X,c:E(X)[1]&(E(X)[0]<0)&((E(X)[0]>-.0045)|((X[...,1]>.605)&(c[...,0]-c[...,1]>22))),cream,1,True),recolor(t,tri,lambda X,c:E(X)[1]&(E(X)[0]>=0)&(E(X)[0]<.006),coral,1,True))
def pieces(n,t):
    """new parts, each with the kind of thing it follows: (geometry, name)"""
    L=[]
    if n in DIAL:
        k,F,o,R,A=t['cloth'];hang=n in HANG;lay=.34;zs=None if hang else (lambda x,y:(A(np.array([[x,y,0.]]))@k)[0]);L.append((place(compass(n!='mayaStride',-.24 if hang else -1.,zs=zs,lay=lay),o,F,R),'compass'))
        if n=='soraStride':L+=[(g,'compass') for g in chain(o,F,R)[0]]+[(tab(),'compass')]
    if n=='soraStride':o,F=t['star'];a=.10;Z=np.array([[np.cos(a),-np.sin(a),0],[np.sin(a),np.cos(a),0],[0,0,1.]]);L.append((place(starpin(),o,F@Z,STAR['R']),'star'))
    if n=='zuriStride':
        k,F,o,R,A=t['cloth'];top=o+F@np.array([0,1.66*R,.34*R]);L+=[(tube([[x,.512,z-.004],[x,.506,z],(np.array([x,.506,z])*.45+top*.55)+[0,0,.0008],top],.0019,'cord',7),'compass') for x,z in((.0630,.0690),(.0790,.0660))]
        L+=[(cuff(np.array(o),nz),'cuff') for o,nz in CUFF]+[(earring(o),'earring') for o in EAR]
    return L
def dress(n):
    t=load2(n);p0=t['n'].copy()
    if n in DIAL:t=shrink(n,t);t=wash(n,t,p0)
    if n=='soraStride':star_off(t)
    if n=='mayaStride':visor(t);ribbon(t);sleeves(t);flecks(t)
    if n=='kaiStride':kai_paint(t)
    if n=='zuriStride':zuri_off(t)
    return t
def bones(t,p0,J,W,q,rigid):
    """how a new part moves: with the old piece it replaces"""
    k=cKDTree(p0).query(q if not rigid else q.mean(0)[None],k=1 if not rigid else 12)[1]
    if not rigid:return J[k],W[k]
    k=k.ravel();a={}
    for j,w in zip(J[k].ravel(),W[k].ravel()):a[j]=a.get(j,0)+w
    b=sorted(a.items(),key=lambda x:-x[1])[:4];b+=[(b[0][0],0.)]*(4-len(b));w=np.array([x[1] for x in b],np.float32);return np.tile(np.array([x[0] for x in b],J.dtype),(len(q),1)),np.tile(w/w.sum(),(len(q),1))
def whole(t,n):
    im=t['im'];w=im.shape[1];pic=cv2.resize((swatches(kit.kitpic())*255).astype(np.uint8),(w,w),interpolation=cv2.INTER_NEAREST);V=[t['n']];N=[t['N']];U=[t['uv']*[1,.5]];F=[t['idx']];k=len(t['n'])
    for (v,m,u,f),_ in pieces(n,t):V.append(v);N.append(m);U.append(u*[1,.5]+[0,.5]);F.append(f+k);k+=len(v)
    return dict(n=np.vstack(V),N=np.vstack(N),uv=np.vstack(U),idx=np.vstack(F),im=np.vstack([im,pic]))
def look(t,L,S=560):
    out=[]
    for a,x,h in L:
        c=turn(np.array([x]),a)[0];q=turn(t['n'],a);N=turn(t['N'],a);B=(c[0]-h,c[0]+h,c[1]-h,c[1]+h);O=raster(q,t['uv'],t['idx'],N,t['im'],B,S).astype(float);s=raster(q,t['uv'],t['idx'],N,t['im'],B,S,shade=True).astype(float)/255*2-1;out.append(cv2.resize((O*(.72+.42*np.clip(s@np.array([.35,.55,.76]),0,1))[...,None]).clip(0,255).astype(np.uint8),(S,S)))
    return np.hstack(out)
VIEW=dict(kback=[('kaiStride',a,[0,y,0],h) for a,y,h in((3.14,.61,.08),(2.,.86,.1),(-2.,.86,.1))],msl=[('mayaStride',a,[0,.63,0],.07) for a in(1.57,-1.57)]+[('mayaStride',.5,[.03,.88,.1],.08)],mhead=[('mayaStride',a,[0,.90,.05],.12) for a in(0,-1.1,1.1)],mback=[('mayaStride',a,[0,.88,-.06],.15) for a in(1.7,2.7,-2.2)],kai=[('kaiStride',a,DIAL['kaiStride'][0],.045) for a in(0,-.8,.9)],maya=[('mayaStride',a,[.045,.868,.09],.05) for a in(0,-1.,.6)],sora=[('soraStride',a,[.057,.425,.08],.055) for a in(0,-.8,.9)],star=[('soraStride',a,[.064,.9085,.086],.035) for a in(0,-.6,-1.3)],belt=[('zuriStride',a,[.08,.465,.07],.06) for a in(0,-.8,.9)],cuffs=[('zuriStride',a,[0,.92,0],.13) for a in(0,-1.2,1.2)],ear=[('zuriStride',a,[-.079,.79,.01],.035) for a in(0,.8,1.4)])
if __name__=='__main__':
    R=[];D={}
    for k in sys.argv[1:]:
        for n in {v[0] for v in VIEW[k]}:
            if n not in D:t=dress(n);D[n]=whole(t,n);print(n,'new triangles',sum(len(g[3]) for g,_ in pieces(n,t)),'points',sum(len(g[0]) for g,_ in pieces(n,t)))
        R.append(np.hstack([look(D[n],[(a,c,h)],640) for n,a,c,h in VIEW[k]]))
    cv2.imwrite('hz.jpg',np.vstack(R)[...,::-1])
