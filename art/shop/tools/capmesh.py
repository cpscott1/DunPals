import numpy as np,cv2
from PIL import Image,ImageDraw,ImageFilter
pi=np.pi
HGT=1.03           # crown height, in band half-widths
def prof(t):      # t 0 band .. 1 top -> radius, height. nearly upright at the band, round on top
    a=t*pi/2;return np.cos(a)**.86,np.sin(a)**.97*HGT
SEAM=np.radians(80)
class B:
    def __init__(s):s.v=[];s.uv=[];s.f=[];s.n=[]
    def add(s,v,uv,f):
        k=sum(map(len,s.v));v=np.asarray(v,float);s.v.append(v);s.uv.append(np.asarray(uv,float));s.f.append(np.asarray(f,int)+k)
    def grid(s,P,U,closed=False,flip=False):
        r,c=P.shape[:2];f=[]
        for i in range(r-1):
            for j in range(c if closed else c-1):
                a,b,d,e=i*c+j,i*c+(j+1)%c,(i+1)*c+j,(i+1)*c+(j+1)%c;f+=[(a,b,e),(a,e,d)] if not flip else [(a,e,b),(a,d,e)]
        s.add(P.reshape(-1,3),U.reshape(-1,2),f)
    def tube(s,path,r,uv,n=7,cap=True):
        path=np.asarray(path,float);T=np.gradient(path,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9;up=np.array([0,1,0.]);P=[]
        for p,t in zip(path,T):
            a=np.cross(t,up);a/=np.linalg.norm(a)+1e-9;b=np.cross(a,t);P.append([p+r*(np.cos(q)*a+np.sin(q)*b) for q in np.linspace(0,2*pi,n,endpoint=False)])
        P=np.array(P);s.grid(P,np.broadcast_to(uv,P.shape[:2]+(2,)).copy(),closed=True)
    def done(s):
        v=np.vstack(s.v);uv=np.vstack(s.uv);f=np.vstack(s.f);n=np.zeros_like(v);fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])
        for k in range(3):np.add.at(n,f[:,k],fn)
        # weld normals across duplicate points inside one grid seam
        k=0
        for g in s.v:
            m=len(g)
            for c in(73,97,209):
                if m%c==0 and np.allclose(g[0],g[c-1],atol=1e-6):
                    a=np.arange(k,k+m,c);z=n[a]+n[a+c-1];n[a]=z;n[a+c-1]=z;break
            k+=m
        n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9;return v,n,uv,f
def crown(th,t,off=0,rz=1.06):
    r,y=prof(t);return np.stack([np.sin(th)*(r+off),y+off*np.sin(t*pi/2),np.cos(th)*(r+off)*rz],-1)
# texture: left 3/4 = crown (x: angle, y: height), right strip = flat colours
def texture(front='#1b5054',back='#e6cda0',gold='#f2b21f',emb=None,S=1024):
    im=Image.new('RGB',(S,S),front);d=ImageDraw.Draw(im);W=768;Ht=512
    X=lambda th:(th/(2*pi)+.5)*W
    d.rectangle((0,0,W,Ht),fill=back);d.rectangle((X(-SEAM),0,X(SEAM),Ht),fill=front)
    d.rectangle((0,Ht+8,W,S),fill=front)                      # brim top
    thread='#d9b45c'
    def dash(x0,y0,x1,y1,c,n):
        for k in range(n):
            a,b=k/n,(k+.55)/n;d.line((x0+(x1-x0)*a,y0+(y1-y0)*a,x0+(x1-x0)*b,y0+(y1-y0)*b),fill=c,width=2)
    for th in (0,-pi/3.4,pi/3.4):                             # panel seams
        for o in (-5,5):dash(X(th)+o,Ht,X(th)+o,20,thread,34)
        d.line((X(th),Ht,X(th),0),fill='#123f44',width=3)
    for th in (pi*.78,-pi*.78,pi-.004,-pi+.004):d.line((X(th),Ht,X(th),0),fill='#c4a878',width=3)
    for s in (-1,1):dash(X(s*SEAM)-s*12,Ht,X(s*SEAM)-s*12,20,thread,34)
    dash(0,Ht-26,W,Ht-26,thread,90)
    for th in (-.95,.95,2.6,-2.6):                            # eyelets
        x=X(th);d.ellipse((x-9,150,x+9,166),outline='#123f44' if abs(th)<1.3 else '#b89a68',width=4)
    for k in range(4):                                        # brim stitching rows, along v
        y=Ht+8+90+k*92;dash(0,y,W,y,thread,90);dash(0,y+1,W,y+1,thread,90)
    a=np.array(im).astype(float);rng=np.random.default_rng(3);yy,xx=np.mgrid[:S,:S]
    weave=1+.022*np.sin(xx*1.9+yy*1.9)+.022*np.sin(xx*1.9-yy*1.9)+rng.normal(0,.012,(S,S));a*=weave[...,None]
    ao=np.ones((S,S));ao[:Ht]=.80+.20*np.clip((Ht-yy[:Ht])/70,0,1)   # soft shade above the band
    ao[Ht+8:]=.72+.28*np.clip((yy[Ht+8:]-Ht-8)/120,0,1);a*=ao[...,None]
    im=Image.fromarray(np.clip(a,0,255).astype(np.uint8));d=ImageDraw.Draw(im)
    for k,c in enumerate((gold,'#fff0cd','#174b4e','#ffc93a',back)):d.rectangle((W+16,k*200,S,k*200+199),fill=c)
    return im
def hairtile(im):
    # Maya's low ponytail: strand-streaked dark brown, and her coral
    rng=np.random.default_rng(8);a=np.array(im);w=1024-784
    st=np.convolve(rng.normal(0,1,w+8),np.ones(5)/5,'same')[:w]
    for y0,y1,c in ((800,930,(48,31,27)),(930,1024,(226,98,84))):a[y0:y1,784:]=np.clip(np.array(c)*(1+.30*st[None,:,None]),0,255)
    a[150:250,784:]=np.clip(np.array((56,36,46))*(1+.30*st[None,:,None]),0,255)          # Hana
    a[548:652,784:]=np.clip(np.array((25,28,38))*(1+.34*st[None,:,None]),0,255)
    import cv2;g=cv2.GaussianBlur(rng.normal(0,1,(100,w)).astype(np.float32),(0,0),1.1);g/=g.std();a[350:450,784:]=np.clip(np.array((40,25,21))*(1+.22*g[...,None]),0,255)   # Kai's short back and sides
    return Image.fromarray(a)
def nape():
    """Sora's own hair at the back. His knit hat was all there was up there, so under a new hat he needs real hair:
    overlapping pointed locks from the band down to the ones he already has at his neck"""
    rng=np.random.default_rng(21);b=B();deg=np.radians;uv0=lambda u,v:np.stack([(792+224*u)/1024,(556+88*v)/1024],-1)
    cols=37;rows=9;a=np.linspace(deg(97),deg(263),cols);P=[]
    for y in np.linspace(.16,-.66,rows):
        q=np.clip((.16-y)/.82,0,1);e=np.sin((a-a[0])/(a[-1]-a[0])*pi)**.4;rad=.80+.075*np.clip(q*2.2,0,1)-.13*q**2.2+.008*np.sin(a*41);P.append(np.stack([np.sin(a)*rad,.16-(.16-y)*(.50+.50*e),np.cos(a)*rad*1.06],-1))
    P=np.array(P);U=uv0(*np.meshgrid(np.linspace(0,1,cols),np.linspace(0,1,rows)));b.grid(P,U,flip=True);b.grid(P*[.98,1,.98],U)
    for tier,(N,y0,L0,r0) in enumerate(((13,-.02,.80,.865),(14,.10,.72,.895),(11,.17,.50,.915))):
        for i in range(N):
            g=(i+.5)/N;th=deg(99+162*g)+rng.normal(0,.03);mid=np.sin(g*pi)**.5;L=L0*(.52+.48*mid)*(1+rng.uniform(-.14,.14));sw=rng.uniform(-.16,.16)+(.10 if g<.5 else -.10)*(1-mid);t=np.linspace(0,1,8)
            ang=th+sw*t**1.6;y=y0-L*t;rr=r0+.030*np.sin(np.minimum(t*1.5,1)*pi)-(.10 if tier<2 else .05)*np.clip(-y/.7,0,1)**1.6+.055*t**4;k=np.clip((-y-.09)/.24,0,1);k=k*k*(3-2*k);rr=np.minimum(rr,.785+.02*tier)*(1-k)+rr*k
            C=np.stack([np.sin(ang)*rr,y,np.cos(ang)*rr*1.06],-1);T=np.gradient(C,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True);O=np.stack([np.sin(ang),0*ang,np.cos(ang)],-1);S=np.cross(O,T);S/=np.linalg.norm(S,axis=1,keepdims=True)
            w=(.155+.03*rng.random())*np.minimum(1,.75+t)*(1-t**2.6)+.003;h=(.012+.028*k)*np.minimum(1,.4+2*t)*(1-t**3)+.002
            x=np.linspace(-1,1,6);ring=np.stack([C+S*(w*k)[:,None]+O*(h*(1-k*k))[:,None] for k in x],1);v0=rng.random()*.6;U=uv0(np.broadcast_to((x*.5+.5)*.34+v0,(8,6)),np.broadcast_to(t[:,None],(8,6)));b.grid(ring,U,flip=True);b.grid(ring-O[:,None]*.004,U)
    v,n,uv,f=b.done();o=v*[1,0,1];o/=np.linalg.norm(o,axis=1,keepdims=True)+1e-9
    # locks catch the light like the rest of his hair: mostly outward
    n=np.where((n*o).sum(1,keepdims=True)<0,-n,n);n=n*.6+o*.6+[0,.12,0];n/=np.linalg.norm(n,axis=1,keepdims=True);return v,n,uv,f
def bob():
    """Hana's hair at the back, from the band down into the ends she already has (it is flat and torn under her own hat)"""
    rng=np.random.default_rng(33);b=B();deg=np.radians;uv0=lambda u,v:np.stack([(792+224*u)/1024,(158+84*v)/1024],-1)
    py=[-1.3,-1.1,-.95,-.86,-.74,-.62,-.50,-.38,-.26,-.14,-.02,.1];pr=[.80,.84,.95,1.05,1.17,1.21,1.205,1.18,1.135,1.05,.93,.82];pro=lambda y:np.interp(y,py,pr)
    for tier,(N,y0,L0,lift) in enumerate(((15,-.0,1.00,-.012),(15,.06,.92,.010),(12,.10,.74,.028))):
        for i in range(N):
            g=(i+.5)/N;th=deg(112+136*g)+rng.normal(0,.025);mid=np.sin(g*pi)**.35;L=L0*(.80+.20*mid)*(1+rng.uniform(-.09,.09));sw=rng.uniform(-.10,.10);t=np.linspace(0,1,10)
            ang=th+sw*t**1.6;y=y0-L*t;edge=1-.05*(1-mid);k=np.clip((-y-.02)/.22,0,1);k=k*k*(3-2*k);rr=(pro(y)+lift)*edge;rr=np.minimum(rr,.80)*(1-k)+rr*k;rr=rr-.10*np.clip((t-.78)/.22,0,1)**1.5
            C=np.stack([np.sin(ang)*rr,y,np.cos(ang)*rr*1.06],-1);T=np.gradient(C,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True);O=np.stack([np.sin(ang),0*ang,np.cos(ang)],-1);S=np.cross(O,T);S/=np.linalg.norm(S,axis=1,keepdims=True)
            w=(.185+.03*rng.random())*np.minimum(1,.7+t)*(1-t**4.5)+.004;h=(.010+.034*k)*(1-t**3)+.002
            x=np.linspace(-1,1,6);rg=np.stack([C+S*(w*q)[:,None]+O*(h*(1-q*q))[:,None] for q in x],1);v0=rng.random()*.6;U=uv0(np.broadcast_to((x*.5+.5)*.34+v0,(10,6)),np.broadcast_to(t[:,None],(10,6)));b.grid(rg,U,flip=True);b.grid(rg-O[:,None]*.004,U)
    v,n,uv,f=b.done();o=v*[1,0,1];o/=np.linalg.norm(o,axis=1,keepdims=True)+1e-9;n=np.where((n*o).sum(1,keepdims=True)<0,-n,n);n=n*.6+o*.6+[0,.12,0];n/=np.linalg.norm(n,axis=1,keepdims=True);return v,n,uv,f
def lowtail(k=1.0):
    rng=np.random.default_rng(12);b=B();S=34
    for i in range(S):
        a=i*2.399963;R0=.29*np.sqrt((i+.5)/S);x0,y0=R0*np.cos(a)*1.25,R0*np.sin(a)
        coral=i in (S-1,S-4,S-9);L=1.18+.32*rng.random();out=.30+.28*(-y0/.29*.5+.5)+.1*rng.random();ph=rng.uniform(0,2*pi);wv=.08+.07*rng.random()
        t=np.linspace(0,1,15);bell=np.sin(np.clip(t*1.15,0,1)*pi/2)*(1-.42*np.clip((t-.45)/.55,0,1)**1.5)
        px=x0*(.55+1.15*bell)+wv*np.sin(t*7+ph)*t+.10*x0*t
        py=-.05+y0*.8*(1-t)-L*t**1.25
        pz=-.66-out*np.sin(np.clip(t*1.5,0,1)*pi/2)*.95-.12*y0+.24*np.clip((t-.55)/.45,0,1)**1.4*(1 if i%3 else -.45)+wv*.6*np.cos(t*6+ph)*t
        c=np.stack([px,py,pz],-1);rad=(.088+.02*rng.random())*np.minimum(1,.55+t*3)*(1-t**3.2*.97)
        T=np.gradient(c,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True);A=np.cross(T,[1,0,0]);A/=np.linalg.norm(A,axis=1,keepdims=True);E=np.cross(T,A);th=np.linspace(0,2*pi,9)
        P=np.stack([c+rad[:,None]*(np.cos(q)*A*.72+np.sin(q)*E) for q in th],1)
        u=(790+225*(np.linspace(0,1,9)*.8+.1*rng.random()))/1024;v=(((940+75*t) if coral else (808+112*t))/1024)
        b.grid(P,np.stack([np.broadcast_to(u,(15,9)),np.broadcast_to(v[:,None],(15,9))],-1))
    # combed hair over the back of the head, down to the nape, where the high ponytail used to grow
    rows=15;cols=41;a=np.linspace(np.radians(92),np.radians(268),cols);yy=np.linspace(.12,-1.16,rows);P=[]
    for y in yy:
        q=np.clip((.12-y)/1.28,0,1);rad=.90-.10*q-.22*q**3
        rx=rad+.010*np.sin(a*46)+.006*np.sin(a*97+1);edge=np.sin((a-a[0])/(a[-1]-a[0])*pi)**.35;yn=y+(1-edge)*.42*q
        P.append(np.stack([np.sin(a)*rx,yn,np.cos(a)*rx*1.02-.02+.16*q**2],-1))
    P=np.array(P)*np.array([1,1,1]);U=np.stack(np.meshgrid(np.linspace(792,1012,cols)/1024,np.linspace(812,918,rows)/1024),-1);b.grid(P,U,flip=True);b.grid(P*[.985,1,.985],U)
    v,n,uv,f=b.done()
    # face every strand outwards
    return v/k,n,uv,f
FL=lambda k:np.array([(768+136)/1024,(k*200+100)/1024]) if k<5 else np.array([300/1024,960/1024])
def cap_on(x,y,off):   # flat drawing -> crown surface
    t=np.clip(np.arcsin(np.clip(y/HGT,0,1)**(1/.97))/(pi/2),0,.97);r,_=prof(t);return crown(np.arcsin(np.clip(x/r,-.95,.95)),t,off)
def sun(b,on):
    def slab(poly,off,k,bev=.012):
        poly=np.asarray(poly,float);c=poly.mean(0);m=len(poly);inn=c+(poly-c)*(1-bev*2/np.abs(poly-c).max())
        rings=[on(poly[:,0],poly[:,1],.002),on(poly[:,0],poly[:,1],off*.75),on(inn[:,0],inn[:,1],off)];ctr=on(np.array([c[0]]),np.array([c[1]]),off*1.12)
        V=np.vstack(rings+[ctr]);f=[]
        for r in range(2):
            for i in range(m):a,bb=r*m+i,r*m+(i+1)%m;f+=[(a,bb,bb+m),(a,bb+m,a+m)]
        f+=[(2*m+i,2*m+(i+1)%m,3*m) for i in range(m)];b.add(V,np.broadcast_to(FL(k),(len(V),2)),f)
    y0=.21;arc=lambda r,n=15,cy=y0:[(r*np.cos(a),cy+r*np.sin(a)) for a in np.linspace(0,pi,n)]
    slab(arc(.195),.045,3);slab(arc(.12),.060,1)
    for i,a in enumerate(np.linspace(0,pi,13)):
        L=(.425 if i%2==0 else .345);w=.029 if i%2==0 else .020;c,sn=np.cos(a),np.sin(a);r0=.226
        if i in(0,12):L=.44
        pts=[(r0,-w*.75),(r0+(L-r0)*.45,-w),(L,0),(r0+(L-r0)*.45,w),(r0,w*.75)];oy=.012 if i in (0,12) else 0
        slab([(x*c-y*sn,y0+oy+x*sn+y*c) for x,y in pts],.036,3,.008)

def ring(b,rows,uvf,n=96,seam=None,flip=False,rz=1.06):
    """surface of revolution. rows: (radius, height, radius wobble fn of angle)"""
    th=np.linspace(-pi,pi,n+1);P=np.array([np.stack([np.sin(th)*(r+(w(th) if w else 0)),np.full(n+1,y),np.cos(th)*(r+(w(th) if w else 0))*rz],-1) for r,y,w in rows])
    U=np.array([[uvf(i/(len(rows)-1),.004+.990*(q/(2*pi)+.5)) for q in th] for i in range(len(rows))]);b.grid(P,U,flip=flip)
def beanie():
    b=B();R=52;rib=lambda a:(lambda th:a*np.abs(np.cos(th*R/2))**.6)
    rows=[]
    for t in np.linspace(0,.97,20):
        q=t*pi/2;r=.965*np.cos(q)**.74;rows.append((r,.05+1.08*np.sin(q),rib(.045*np.cos(q)**.5)))
    ring(b,rows,lambda v,u:(u*.75,(1-v)*.5),n=208)
    cuff=[(.90,.02,None),(.97,-.10,rib(.02)),(1.015,-.08,rib(.045)),(1.03,.02,rib(.05)),(1.03,.18,rib(.05)),(1.01,.32,rib(.045)),(.96,.355,rib(.02)),(.91,.31,None)]
    ring(b,cuff,lambda v,u:(u*.75,.52+.46*v),n=208)
    # pom-pom: many short soft tufts
    rng=np.random.default_rng(5);c=np.array([0,1.27,0.]);N=300;i=np.arange(N)+.5;ph=np.arccos(1-2*i/N);g=i*pi*(1+5**.5);D=np.stack([np.sin(ph)*np.cos(g),np.cos(ph),np.sin(ph)*np.sin(g)],1)
    th=np.linspace(0,pi,9);pp=np.linspace(0,2*pi,17);S=np.array([[c+.18*np.array([np.sin(x)*np.cos(y),np.cos(x),np.sin(x)*np.sin(y)]) for y in pp] for x in th]);b.grid(S,np.broadcast_to(FL(0),S.shape[:2]+(2,)).copy(),flip=True)
    for d in D:
        d=d+rng.normal(0,.10,3);d/=np.linalg.norm(d);a=np.cross(d,[0,1,.01]);a/=np.linalg.norm(a);e=np.cross(d,a);L=.245+rng.uniform(-.012,.014)
        ringp=lambda r,h:[c+d*h+r*(np.cos(q)*a+np.sin(q)*e) for q in np.linspace(0,2*pi,6,endpoint=False)]
        V=np.array(ringp(.030,.15)+ringp(.034,L-.026)+[c+d*L]);f=[]
        for k in range(6):f+=[(k,6+k,6+(k+1)%6),(k,6+(k+1)%6,(k+1)%6),(6+k,12,6+(k+1)%6)]
        b.add(V,np.broadcast_to(FL(3 if rng.random()<.45 else 0),(13,2)),f)
    def on(x,y,off):
        y=(y-.21)*.50-.045;th=np.arcsin(np.clip(x*.56/1.08,-.95,.95));r=1.072+off*.9;return np.stack([np.sin(th)*r,y+0*x,np.cos(th)*r*1.06],-1)
    sun(b,on);return b.done()
BW=.33;BD=.36
def bucket():
    b=B();dy=.17
    side=[(1.0-.17*q**1.15,dy+.70*q,None) for q in np.linspace(0,1,6)]
    ring(b,side,lambda v,u:(u*.75,(1-v)*.5),n=72)
    top=[(.83,.70+dy,None),(.81,.735+dy,None),(.74,.76+dy,None),(.45,.787+dy,None),(.001,.798+dy,None)];ring(b,top,lambda v,u:FL(5),n=72)
    wav=lambda th:.010*np.cos(3*th)
    br=[(1.0+BW*s,dy+.02-BD*s**.92,wav) for s in np.linspace(0,1,8)]
    ring(b,br,lambda v,u:(u*.75,.52+.44*v),flip=True,n=72);ring(b,[(r-.012,y-.03,w) for r,y,w in br[::2]+br[-1:]],lambda v,u:FL(2),n=72)
    th=np.linspace(0,2*pi,73);b.tube(np.stack([np.sin(th)*(1+BW+wav(th)),np.full(73,dy+.012-BD),np.cos(th)*(1+BW+wav(th))*1.06],-1),.028,FL(0),n=6);b.tube(np.stack([np.sin(th)*.835,np.full(73,.70+dy),np.cos(th)*.835*1.06],-1),.014,FL(2),n=5)
    ring(b,[(.99,dy,None),(.93,dy+.1,None)],lambda v,u:FL(2),flip=True,n=72)
    def on(x,y,off):
        y=(y-.21)*.78+.14;x=x*.85;r=1.0-.17*(np.clip(y,0,.7)/.7)**1.15;th=np.arcsin(np.clip(x/r,-.95,.95));return np.stack([np.sin(th)*(r+off),y+dy+0*x,np.cos(th)*(r+off)*1.06],-1)
    sun(b,on);return b.done()
def tex_beanie(front='#1b5054',back='#efe2c2',gold='#f2b21f',S=1024):
    im=texture(front,back,gold);d=ImageDraw.Draw(im);d.rectangle((0,0,768,S),fill=front)
    for y0,y1,c in ((250,292,back),(292,322,gold),(322,364,back)):d.rectangle((0,y0,768,y1),fill=c)
    a=np.array(im).astype(float);yy,xx=np.mgrid[:S,:S];k=np.abs(np.cos(xx/768*pi*52))
    knit=(.62+.40*k)*(1+.10*np.sin(yy*.62+4*k));a[:,:768]*=knit[:,:768,None];a[525:560,:768]*=.7;return Image.fromarray(np.clip(a,0,255).astype(np.uint8))
def tex_bucket(front='#1b5054',back='#e6cda0',gold='#f2b21f',S=1024):
    im=texture(front,back,gold);d=ImageDraw.Draw(im);d.rectangle((0,0,768,512),fill=back);d.rectangle((0,0,768,26),fill=front)
    for k in range(46):x=k*768/46;d.line((x,36,x+9,36),fill='#b8955a',width=2);d.line((x,486,x+9,486),fill='#b8955a',width=2)
    for x in (384-150,384+150):d.ellipse((x-8,175,x+8,267),fill=gold);d.ellipse((x-4,197,x+4,245),fill='#2c2214')
    a=np.array(im).astype(float);yy,xx=np.mgrid[:S,:S];w=1+.022*np.sin(xx*1.9+yy*1.9)+.022*np.sin(xx*1.9-yy*1.9);a[:512]*=w[:512,:,None];a[:512]*=(.84+.16*np.clip((512-yy[:512])/60,0,1))[...,None]
    im=Image.fromarray(np.clip(a,0,255).astype(np.uint8));d=ImageDraw.Draw(im);d.rectangle((0,900,768,1023),fill=front);return im
BA=np.radians(76);BL=.60
def reach(ph):return np.maximum(1-np.abs(ph)**2.3,0)**.55
def droop(x,s,k):return -(.20*s**1.35+.36*np.minimum(np.abs(x),1)**2*s**1.1)*k
def brim(ph,s,dy=0):
    th=ph*BA;p=crown(th,np.zeros_like(th));k=reach(ph);p[...,0]+=np.sin(th)*.07*k*s;p[...,2]+=BL*k*s;p[...,1]+=droop(p[...,0],s,k)+dy;return p
def brim_under(x,z):
    """height of the brim over a point, so hair can be kept below it"""
    x1=np.clip(np.abs(x),0,.999);z0=1.06*np.sqrt(1-x1*x1);k=reach(np.clip(np.arcsin(x1)/BA,0,1));s=np.clip((z-z0)/(BL*k+.02),0,1);return np.where(z>0,droop(x1,s,k),0)
def cap(emblem='sun'):
    b=B();n,m=64,18
    # crown. three strips so the colour change is a hard edge
    for a0,a1,q in ((-SEAM,SEAM,34),(SEAM,2*pi-SEAM,34)):
        th=np.linspace(a0,a1,q)[None].repeat(m,0);t=np.linspace(0,1,m)[:,None].repeat(q,1);P=crown(th,t)
        tw=np.where(th>pi,th-2*pi,th) if a0<0 else th
        U=np.stack([(((tw/(2*pi)+.5)*768) if a0<0 else ((th/(2*pi)+.5)%1.0001*768))/1024,(1-t)*510/1024],-1)
        if a0>0:   # wrap at the back: mirror instead, the back panel is symmetrical
            u=np.where(th<=pi,th,2*pi-th);U[...,0]=(u/(2*pi)+.5)*768/1024
        b.grid(P,U)
    # rolled hem inside the band so the edge has thickness
    th=np.linspace(0,2*pi,n,endpoint=False);P=np.stack([crown(th,np.zeros(n)),crown(th,np.zeros(n))*[.93,1,.93]+[0,-.012,0],crown(th,np.zeros(n))*[.9,1,.9]+[0,.1,0]]);b.grid(P,np.broadcast_to(FL(2),P.shape[:2]+(2,)).copy(),closed=True,flip=True)
    for s in (-1,1):   # gold piping over the crown
        t=np.linspace(0,.985,26);b.tube(crown(np.full(26,s*SEAM),t,.008),.024,FL(0))
    # button
    a=np.linspace(0,2*pi,16,endpoint=False);P=np.array([[[r*np.cos(q)*.115,HGT+y,-r*np.sin(q)*.115] for q in a] for r,y in ((1.05,-.02),(1,.03),(.7,.062),(0.001,.07))]);b.grid(P,np.broadcast_to(FL(0),P.shape[:2]+(2,)).copy(),closed=True)
    # brim: one curved sheet that grows out of the band and comes back to it at both temples
    q=61;R=13;phi=np.sin(np.linspace(-pi/2,pi/2,q));s=np.linspace(0,1,R);PH,SS=np.meshgrid(phi,s);U=np.stack([(PH*.5+.5)*768/1024,(520+SS*500)/1024],-1)
    b.grid(brim(PH,SS,.014),U);b.grid(brim(PH,SS,-.022),np.broadcast_to(FL(2),PH.shape+(2,)).copy(),flip=True)
    b.tube(brim(phi,np.ones(q),-.004),.032,FL(0),n=9)
    sun(b,lambda x,y,off:cap_on(x,y,off))
    return b.done()
HATS={'cap':(cap,lambda:hairtile(texture())),'bean':(beanie,lambda:hairtile(tex_beanie())),'buck':(bucket,lambda:hairtile(tex_bucket()))}
if __name__=='__main__':
    v,n,uv,f=cap();print(len(v),len(f));texture().save('captex.png')
