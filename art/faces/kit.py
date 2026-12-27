"""New parts built from scratch: Mr. Cam's glasses and Holly's headphone cups, rings and arms."""
import numpy as np,cv2
KS=384   # the parts share a small picture: colour strips, then a badge
ROW=dict(black=0,wine=1,cushion=2,gold=3,skin=4,tort=5,clear=6,silver=7)
def kitpic():
    P=np.zeros((KS*2,KS*2,3),np.float32);x=np.linspace(0,1,KS*2)[None,:,None];mix=lambda stops:np.stack([np.interp(x[0,:,0],[s[0] for s in stops],[s[1][k] for s in stops]) for k in range(3)],-1)
    S=[mix([(0,(.030,.032,.042)),(.55,(.060,.064,.080)),(.80,(.100,.106,.128)),(.90,(.20,.21,.245)),(1,(.13,.137,.16))]),
       mix([(0,(.27,.035,.075)),(.5,(.42,.055,.115)),(.80,(.52,.085,.15)),(.92,(.70,.22,.28)),(1,(.60,.13,.19))]),
       mix([(0,(.25,.03,.065)),(.5,(.38,.05,.10)),(.85,(.50,.09,.145)),(1,(.55,.12,.175))]),
       mix([(0,(.46,.31,.12)),(.35,(.70,.51,.24)),(.60,(.86,.68,.37)),(.82,(.99,.90,.64)),(.9,(1,.95,.75)),(1,(.90,.74,.43))])]
    S.append(mix([(0,(.77,.515,.335)),(1,(.77,.515,.335))]))
    S.append(mix([(0,(.62,.65,.67)),(.5,(.80,.83,.85)),(.85,(.97,.98,1.)),(1,(.90,.92,.94))]))   # clear glass edge
    S.append(mix([(0,(.36,.37,.40)),(.5,(.66,.67,.70)),(.85,(.98,.98,1.)),(1,(.80,.81,.84))]))   # silver
    for i,s in enumerate(S):P[(i if i<5 else i+1)*48:((i if i<5 else i+1)+1)*48]=s[None]
    # tortoiseshell: warm amber clouds in dark brown
    g=np.random.default_rng(11).random((48,KS*2)).astype(np.float32);g=cv2.GaussianBlur(np.tile(g,(3,3)),(0,0),sigmaX=20,sigmaY=7)[48:96,KS*2:KS*4];g=(g-g.mean())/g.std();a=np.clip((g-.25)/1.1,0,1)[...,None];d2=np.clip((-g-.1)/1.4,0,1)[...,None];P[240:288]=np.array([.215,.080,.040])*(1-.8*a)+np.array([.60,.27,.075])*.8*a-d2*np.array([.10,.045,.022])
    # badge: her sweater star on wine red
    n=2*KS;D=384;yy,xx=np.mgrid[:D,:D];X=(xx+.5)/D*2-1;Y=1-(yy+.5)/D*2;r=np.hypot(X,Y);st=lambda a,b,v:np.clip((v-a)/(b-a),0,1);c=np.array([.42,.055,.115])[None,None]*(1+.16*Y[...,None]-.10*r[...,None]);a=np.arctan2(X,Y)%(2*np.pi/5);a=np.minimum(a,2*np.pi/5-a);R=.66;ri=.36;A=np.pi/5
    # distance to a five point star edge
    p1=np.array([R,0]);p2=np.array([ri*np.cos(A),ri*np.sin(A)]);px,py=r*np.cos(a),r*np.sin(a);e=p2-p1;nx,ny=e[1],-e[0];L=np.hypot(nx,ny);d=((px-p1[0])*nx+(py-p1[1])*ny)/L;d=d if d[D//2,D//2]<0 else -d
    g=np.stack([np.interp(np.clip(.55+.5*Y,0,1),[0,.5,1],[lo,mi,hi]) for lo,mi,hi in((.72,.88,.99),(.52,.70,.88),(.24,.38,.60))],-1);rim=1-st(.030,.055,np.abs(d+.035));inn=(1-st(-.012,.012,d))[...,None];c=c*(1-inn)+g*inn;c=c*(1-(rim*.35)[...,None]*inn)+np.array([1,.96,.78])*(rim*.35)[...,None]*inn
    sh=(1-st(-.02,.09,d))*(1-inn[...,0]);c=c*(1-.35*sh[...,None]);P[n-D:n,:D]=c
    # the glass in the gear: smoky amber, light at the lower edge, one soft shine
    g=np.array([.13,.105,.085])[None,None]+np.array([.42,.25,.10])*np.clip(.18-.62*Y-.18*X,0,1)[...,None]**1.3;g=g*(1-.55*st(.72,1.0,r)[...,None]);sh=np.clip(1-np.hypot((X+.34)/.34,(Y-.42)/.20),0,1);g=g+np.array([.80,.76,.68])*(st(0,.55,sh)*.75)[...,None];s2=np.clip(1-np.hypot((X-.42)/.16,(Y+.46)/.09),0,1);g=g+np.array([.9,.7,.4])*(st(0,.6,s2)*.35)[...,None];P[n-D:n,D:2*D]=g
    return cv2.resize(P,(KS,KS),interpolation=cv2.INTER_AREA).clip(0,1)
class Kit:
    def __init__(s):s.v=[];s.n=[];s.u=[];s.f=[];s.k=0
    def add(s,v,n,u,f):s.v.append(v);s.n.append(n);s.u.append(u);s.f.append(np.asarray(f)+s.k);s.k+=len(v)
    def strip(s,mat,t):return np.stack([.02+.96*np.clip(t,0,1)*1.,np.full(np.shape(t),(ROW[mat]*24+12)/KS)],-1)
    def shade(s,n,mat):return s.strip(mat,.5+.5*(n@np.array([0.,.93,.37])))
    def out(s):return np.vstack(s.v),np.vstack(s.n),np.vstack(s.u),np.vstack(s.f)
def grid_faces(a,b,wrapa,wrapb):
    F=[]
    for i in range(a if wrapa else a-1):
        for j in range(b if wrapb else b-1):
            p,q,r,t=i*b+j,((i+1)%a)*b+j,((i+1)%a)*b+(j+1)%b,i*b+(j+1)%b;F+=[(p,q,r),(p,r,t)]
    return np.array(F)
def fix(v,n,f):
    """every triangle faces the way its normals point"""
    c=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);bad=(c*n[f].sum(1)).sum(1)<0;f=f.copy();f[bad]=f[bad][:,::-1];keep=np.linalg.norm(c,axis=1)>1e-12;return f[keep]
def tortuv(m,k):
    i=np.arange(m)[:,None]/m*2;i=np.where(i<=1,i,2-i) if m>20 else np.arange(m)[:,None]/m*.55+.2;j=np.abs(np.arange(k)/k*2-1)[None];return np.stack([np.broadcast_to(.03+.94*i,(m,k)).ravel(),np.broadcast_to((5*24+4+16*j)/KS,(m,k)).ravel()],1)
def tube(K,path,side,up,a,b,mat,wrap=False,k=10,e=3.2):
    """a rounded bar along a path. side and up are per point; a and b are the half sizes"""
    m=len(path);th=(np.arange(k)+.5)/k*2*np.pi;c,s=np.cos(th),np.sin(th);sc=lambda q:np.sign(q)*np.abs(q)**(2/e);a=np.broadcast_to(a,m);b=np.broadcast_to(b,m)
    v=path[:,None]+side[:,None]*(sc(c)[None,:,None]*a[:,None,None])+up[:,None]*(sc(s)[None,:,None]*b[:,None,None]);n=side[:,None]*(np.sign(c)*np.abs(c)**(2-2/e))[None,:,None]/a[:,None,None]+up[:,None]*(np.sign(s)*np.abs(s)**(2-2/e))[None,:,None]/b[:,None,None];n/=np.linalg.norm(n,axis=-1,keepdims=True)
    v,n=v.reshape(-1,3),n.reshape(-1,3);f=fix(v,n,grid_faces(m,k,wrap,True));K.add(v,n,tortuv(m,k) if mat=='tort' else K.shade(n,mat),f)
    if not wrap:
        for i,d in((0,path[0]-path[1]),(m-1,path[-1]-path[-2])):
            d=d/np.linalg.norm(d);r=np.vstack([path[i][None],v[i*k:(i+1)*k]]);N=np.tile(d,(k+1,1));F=np.array([(0,1+j,1+(j+1)%k) for j in range(k)]);K.add(r,N,np.tile([.3,(5*24+12)/KS],(len(r),1)) if mat=='tort' else K.shade(N,mat),fix(r,N,F))
def lathe(K,o,sx,prof,mat,k=32,sharp=.75):
    """spin a profile (x out from the head, radius) round the ear"""
    P=np.array(prof,float);th=np.arange(k+1)/k*2*np.pi
    d=np.diff(P,axis=0);nn=np.stack([-d[:,1],d[:,0]],1);nn/=np.linalg.norm(nn,axis=1,keepdims=True)
    # outward: positive radius side
    for i in range(len(d)):
        ends=[]
        for j,q in((i-1,i),(i+1,i+1)):
            m=nn[i]+(nn[j] if 0<=j<len(d) and nn[i]@nn[j]>sharp else 0);ends.append((P[q],m/np.linalg.norm(m)))
        v=np.vstack([np.stack([np.full(k+1,o[0]+sx*e[0]),o[1]+e[1]*np.cos(th),o[2]+e[1]*np.sin(th)],1) for e,_ in ends]);n=np.vstack([np.stack([np.full(k+1,sx*m[0]),m[1]*np.cos(th),m[1]*np.sin(th)],1) for _,m in ends]);K.add(v,n,K.shade(n,mat),fix(v,n,grid_faces(2,k+1,False,False)))
def badge(K,o,sx,x,r,k=32):
    th=np.arange(k)/k*2*np.pi;y,z=r*np.cos(th),r*np.sin(th);v=np.vstack([[o[0]+sx*x,o[1],o[2]],np.stack([np.full(k,o[0]+sx*x),o[1]+y,o[2]+z],1)]);n=np.tile([sx*1.,0,0],(k+1,1));c=np.array([96,KS-96])/KS;R=95/KS
    u=np.vstack([c,np.stack([c[0]-sx*z/r*R,c[1]-y/r*R],1)]);K.add(v,n,u,fix(v,n,np.array([(0,1+j,1+(j+1)%k) for j in range(k)])))
def glasses():
    K=Kit();K.lines=[];m=36;th=np.arange(m)/m*2*np.pi;Z=lambda x:.0692-.62*np.maximum(np.abs(x)-.020,0)**2*1.6-.0
    for s in(-1,1):
        c,q=np.cos(th),np.sin(th);e=2/3.1;x=.0335*np.sign(c)*np.abs(c)**e;y=.0272*np.sign(q)*np.abs(q)**e;x=x*(1-.075*np.clip(-y/.0272,0,1)**1.5);low=np.clip(-y/.0272,0,1)**1.4*(x<0);x=x*(1-.24*low);X=s*(.0457+x);P=np.stack([X,.8386+y,Z(X)-.0052+.0055*low*np.clip(-x/.02,0,1)],1)
        T=np.roll(P,-1,0)-np.roll(P,1,0);T/=np.linalg.norm(T,axis=1,keepdims=True);out=np.cross(T,[0,0,1.]);out/=np.linalg.norm(out,axis=1,keepdims=True);out*=np.sign((out*(P-P.mean(0))).sum(1))[:,None];fw=np.cross(out,T);fw*=np.sign(fw[:,2])[:,None]
        K.lines.append(P);a=.0028+.0010*np.clip(y/.0272,0,1);tube(K,P,out,fw,a,.0056,'black',True)
        # hinge block, then the arm back to the ear
        p=np.array([[s*.0785,.8550,.0610],[s*.0855,.8556,.0565],[s*.0893,.8558,.0470],[s*.0922,.8555,.0300],[s*.0955,.8553,.0100],[s*.0985,.8548,-.0080],[s*.1012,.8535,-.0260],[s*.1030,.8475,-.0440]]);t=np.gradient(p,axis=0);t/=np.linalg.norm(t,axis=1,keepdims=True);up=np.tile([0,1.,0],(len(p),1));K.lines.append(np.stack([np.interp(np.linspace(0,7,40),range(8),p[:,i]) for i in range(3)],1));sd=np.cross(up,t);sd/=np.linalg.norm(sd,axis=1,keepdims=True);tube(K,p,sd,up,[.0034,.0036,.0034,.0031,.0031,.0031,.0031,.0028],[.0068,.0074,.0074,.0070,.0069,.0067,.0064,.0054],'black',k=8)
    x=np.linspace(-.0150,.0150,9);P=np.stack([x,.8515+.0042*np.cos(x/.0150*np.pi/2),np.full(9,.0672)+.0012*np.cos(x/.015*np.pi/2)],1);tube(K,P,np.tile([0,1.,0],(9,1)),np.tile([0,0,1.],(9,1)),.0036,.0050,'black',k=8);K.lines.append(P);return K
CUP=(.7655,.0005)
SPEC={
 'leoStride':dict(cx=.0425,cy=.7955,hw=.0338,hh=.0212,e=3.6,taper=.13,a=(.0032,.0044),b=.0046,z=(.0925,.8,.030),mat='tort',bridge=(.0118,.8085,.0035,.0040),arm=[(.0765,.8125,.0865),(.0800,.8128,.0835),(.0812,.8130,.0700),(.0818,.8130,.0500),(.0845,.8130,.0300),(.0915,.8125,.0100),(.0985,.8110,-.0080),(.1010,.8060,-.0220)],aw=.0028,ah=(.0066,.0056),rivet=(.0725,.8125)),
 'Nick':dict(cx=.0410,cy=.8440,hw=.0272,hh=.0268,e=2.0,taper=0,a=(.0017,.0017),b=.0020,z=(.1075,2.2,.020),fwd=.004,mat='gold',bridge=(.0150,.8490,.0045,.0017),arm=[(.0670,.8470,.1015),(.0715,.8472,.0995),(.0770,.8468,.0905),(.0825,.8455,.0700),(.0872,.8440,.0500),(.0915,.8425,.0300),(.0955,.8405,.0120),(.0985,.8380,-.0040)],aw=.0015,ah=(.0024,.0018),rivet=None),
 'Astronomer':dict(cx=.0405,cy=.8105,hw=.0308,hh=.0282,e=2.15,taper=0,a=(.0013,.0019),b=.0021,z=(.1100,.5,.030),mat='gold',low='clear',bridge=(.0112,.8160,.0040,.0018),arm=[(.0700,.8195,.1085),(.0755,.8200,.1070),(.0795,.8202,.0980),(.0825,.8205,.0750),(.0845,.8210,.0500),(.0862,.8215,.0300),(.0910,.8218,.0100),(.0960,.8200,-.0060)],aw=.0015,ah=(.0025,.0019),rivet=None)}
def frames(n):
    q=SPEC[n];K=Kit();K.lines=[];m=40;th=np.arange(m)/m*2*np.pi;z0,zk,zx=q['z'];Z=lambda x:z0-zk*np.maximum(np.abs(x)-zx,0)**2;e=2/q['e'];hh=q['hh']
    for s in(-1,1):
        c,w=np.cos(th),np.sin(th);x=q['hw']*np.sign(c)*np.abs(c)**e;y=hh*np.sign(w)*np.abs(w)**e;x=x*(1-q['taper']*np.clip(-y/hh,0,1)**1.4*np.where(x<0,1.5,1.));X=s*(q['cx']+x);P=np.stack([X,q['cy']+y,Z(X)-q['b']],1);K.lines.append(P)
        def rim(P,sel,a,b,mat,wrap):
            T=np.roll(P,-1,0)-np.roll(P,1,0);T/=np.linalg.norm(T,axis=1,keepdims=True);o=np.cross(T,[0,0,1.]);o/=np.linalg.norm(o,axis=1,keepdims=True);o*=np.sign((o*(P-P.mean(0))).sum(1))[:,None];f=np.cross(o,T);f*=np.sign(f[:,2])[:,None];tube(K,P[sel],o[sel],f[sel],a[sel],b,mat,wrap,k=10,e=2.4 if q['mat']=='gold' else 3.4)
        up=.5+.5*np.clip(y/hh,-1,1);a=q['a'][0]+(q['a'][1]-q['a'][0])*up
        if q.get('low'):
            i0=[i for i in range(-3,m//2+4)];rim(P,np.array(i0)%m,a,q['b'],'gold',False);i1=[i for i in range(m//2+3,m-2)];rim(P,np.array(i1)%m,a*.80,q['b']*.72,q['low'],False)
        else:rim(P,np.arange(m),a,q['b'],q['mat'],True)
        p=np.array(q['arm'])*[s,1,1];K.lines.append(np.stack([np.interp(np.linspace(0,7,40),range(8),p[:,i]) for i in range(3)],1));t=np.gradient(p,axis=0);t/=np.linalg.norm(t,axis=1,keepdims=True);sd=np.cross(np.tile([0,1.,0],(8,1)),t);sd/=np.linalg.norm(sd,axis=1,keepdims=True);tube(K,p,sd,np.cross(t,sd),q['aw'],np.interp(range(8),[0,2,7],[q['ah'][0],q['ah'][0],q['ah'][1]]),q['mat'],k=8,e=2.4 if q['mat']=='gold' else 3.2)
        if q['rivet']:
            B=Kit();lathe(B,(0,0,0),1,[(-.0004,.0021),(.0006,.0019),(.0011,.0011),(.0012,.00005)],'silver',k=12,sharp=.2);v,nn,u,f=B.out();R=np.array([[0,0,1.],[0,1.,0],[-1.,0,0]]);rx=s*q['rivet'][0];v=v@R+[rx,q['rivet'][1],Z(rx)-q['b']+q['b']];K.add(v,nn@R,u,fix(v,nn@R,f))
    bx,by,br,ba=q['bridge'];x=np.linspace(-bx,bx,9);P=np.stack([x,by+br*np.cos(x/bx*np.pi/2),np.full(9,z0-q['b'])+.0012*np.cos(x/bx*np.pi/2)],1);tube(K,P,np.tile([0,1.,0],(9,1)),np.tile([0,0,1.],(9,1)),ba,q['b']*.95,q['mat'],k=8,e=2.4 if q['mat']=='gold' else 3.2);K.lines.append(P);return K
def band(k=49,off=0.):
    a=np.linspace(.075*np.pi,.925*np.pi,k);c,s=np.cos(a),np.sin(a);e=2/2.15;return np.stack([(.1405-off)*np.sign(c)*np.abs(c)**e,.838+(.1235-off)*s**e,np.full(k,-.0025)],1)
def phones():
    K=Kit();K.band=band(off=.0065)
    for off,b,h,mat in((.0045,.0052,.0345,'wine'),(.0118,.0040,.0312,'gold')):
        P=band(off=off);T=np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True);out=np.stack([T[:,1],-T[:,0],0*T[:,0]],1);out*=np.sign((out*(P-[0,.838,0])).sum(1))[:,None];tube(K,P,np.tile([0,0,1.],(len(P),1)),out,h,b,mat,k=14,e=3.6)
    for s in(-1,1):
        P=np.array([[s*.1395,.8425,-.0025],[s*.1392,.8555,-.0025],[s*.1375,.8690,-.0025]]);T=np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True);out=np.stack([s*T[:,1],-s*T[:,0],0*T[:,0]],1);tube(K,P,np.tile([0,0,1.],(3,1)),out,.0372,.0112,'gold',k=14,e=5)
    for s in(-1,1):
        o=(0,CUP[0],CUP[1]);lathe(K,o,s,[(.1000,.036),(.1030,.0450),(.1085,.0492),(.1160,.0505),(.1235,.0492),(.1280,.0455)],'cushion',sharp=.5);lathe(K,o,s,[(.1275,.0465),(.1288,.0492),(.1335,.0492),(.1348,.0465),(.1348,.043)],'gold',sharp=.6)
        lathe(K,o,s,[(.1340,.0445),(.1365,.0462),(.1500,.0458),(.1552,.0440),(.1582,.0405),(.1590,.0370)],'wine',sharp=.5);lathe(K,o,s,[(.1586,.0378),(.1606,.0366),(.1610,.0345),(.1600,.0326),(.1588,.0320)],'gold',sharp=.4);badge(K,o,s,.1592,.0326)
        a=np.linspace(-.10*np.pi,1.10*np.pi,25);R=.0512;P=np.stack([np.full(25,s*.1445),o[1]+R*np.sin(a),o[2]+R*np.cos(a)],1);rad=np.stack([0*a,np.sin(a),np.cos(a)],1);w=np.interp(np.abs(a-np.pi/2),[0,1.2,1.75,1.9],[.0042,.0036,.0040,.0050]);tube(K,P,np.tile([s*1.,0,0],(25,1)),rad,w,.0024,'gold',k=8)
        for g in(1,-1):   # the pins the cup swings on
            y=o[1]-.0095;c=np.array([s*.1445,y,o[2]+g*.0485]);P=np.stack([c+np.array([0,0,g*q]) for q in(-.004,.0052)]);tube(K,P,np.tile([1.,0,0],(2,1)),np.tile([0,1.,0],(2,1)),.0052,.0052,'gold',k=12,e=2)
        P=np.array([[s*.1445,.815,o[2]],[s*.1440,.826,o[2]],[s*.1415,.845,o[2]]]);tube(K,P,np.tile([1.,0,0],(3,1)),np.tile([0,0,1.],(3,1)),.0030,[.0105,.0085,.0085],'gold',k=8)
    return K
GN=np.array([.770,.045,.636]);GN/=np.linalg.norm(GN);GY=np.array([0,1.,0])-GN*GN[1];GY/=np.linalg.norm(GY);GZ=np.cross(GN,GY)
def disc(K,x,r,uvc,R,dome=0.,k=36,rings=4):
    V=[];N=[];U=[]
    for i in range(rings+1):
        q=i/rings;th=np.arange(k)/k*2*np.pi;V.append(np.stack([np.full(k,x+dome*(1-q*q)),r*q*np.cos(th),r*q*np.sin(th)],1));N.append(np.stack([np.ones(k),2*dome/r*q*np.cos(th),2*dome/r*q*np.sin(th)],1));U.append(np.stack([uvc[0]-q*np.sin(th)*R,uvc[1]-q*np.cos(th)*R],1))
    v,n,u=np.vstack(V),np.vstack(N),np.vstack(U);n/=np.linalg.norm(n,axis=1,keepdims=True);f=grid_faces(rings+1,k,False,True);K.add(v,n,u,fix(v,n,f))
def gear(c0,bar=None):
    """built facing +x, then turned to sit on the headband. c0 is the middle of its front face"""
    K=Kit();G=K
    T=10;o=[];ang=[]
    for i in range(T):
        for f,r in((-.30,.0206),(-.205,.0208),(-.155,.0256),(.155,.0256),(.205,.0208),(.30,.0206)):o.append(r);ang.append((i+f)/T*2*np.pi)
    o=np.array(o);ang=np.array(ang);m=len(o);Yo,Zo=o*np.cos(ang),o*np.sin(ang);inn=.0120
    def ring(x,k):return np.stack([np.full(m,x),Yo*k,Zo*k],1)
    front,back,bev=ring(0,.965),ring(-.0085,1.),ring(-.0010,1.)
    hole=np.stack([np.zeros(m),inn*np.cos(ang),inn*np.sin(ang)],1);nx=np.tile([1.,0,0],(m,1));V=np.vstack([hole,front]);N=np.vstack([nx,nx]);U=K.strip('gold',np.concatenate([np.full(m,.40),.52+.10*np.cos(ang)]));K.add(V,N,U,fix(V,N,grid_faces(2,m,False,True)))
    d=np.roll(back,-1,0)-back;en=np.stack([0*d[:,0],d[:,2],-d[:,1]],1);en/=np.linalg.norm(en,axis=1,keepdims=True);en*=np.sign((en*back)[:,1:].sum(1))[:,None]
    for i in range(m):
        j=(i+1)%m
        for A,B,n in((front,bev,en[i]*.72+np.array([.70,0,0])),(bev,back,en[i])):
            v=np.stack([A[i],A[j],B[j],B[i]]);nn=np.tile(n/np.linalg.norm(n),(4,1));ny=nn[0]@np.array([.25,.95,.1]);K.add(v,nn,K.strip('gold',np.full(4,np.clip(.47+.42*ny,.05,.98))),fix(v,nn,np.array([(0,1,2),(0,2,3)])))
    sx=1;z0=(0,0,0)
    lathe(K,z0,1,[(-.0005,.0172),(.0022,.0168),(.0036,.0155),(.0038,.0140),(.0030,.0128),(.0012,.0122)],'gold',k=36,sharp=.5);lathe(K,z0,1,[(.0014,.0125),(.0020,.0119),(.0008,.0112),(-.0010,.0108)],'black',k=36,sharp=.4)
    disc(K,.0004,.0112,((KS-96)/KS,(KS-96)/KS),95/KS,dome=.0022)
    for i in range(T//2):   # rivets
        a=(i+.0)/(T//2)*2*np.pi;B=Kit();lathe(B,(0,0,0),1,[(-.0003,.0016),(.0007,.0014),(.0012,.0008),(.0013,.00005)],'gold',k=10,sharp=.2);v,n,u,f=B.out();K.add(v+[0,.0190*np.cos(a),.0190*np.sin(a)],n,u,f)
    v,n,u,f=K.out();M=np.stack([GN,GY,GZ],0);K=Kit();K.add(v@M+c0,n@M,u,fix(v@M+c0,n@M,f))
    if bar is not None:   # the clasp beside it
        P=bar;t=P[-1]-P[0];t/=np.linalg.norm(t);bn=np.array([.93,.03,.10]);bn=bn-t*(bn@t);bn/=np.linalg.norm(bn);sd=np.cross(t,bn);tube(K,P,np.tile(sd,(len(P),1)),np.tile(bn,(len(P),1)),.0034,.0024,'gold',k=10,e=2.6)
    return K
if __name__=='__main__':
    cv2.imwrite('kit.png',(kitpic()[...,::-1]*255).astype(np.uint8))
    for n,k in(('glasses',glasses()),('phones',phones())):v,N,u,f=k.out();print(n,len(v),len(f))
