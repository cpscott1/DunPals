"""Beacon Hall, built as a whole house: overlapping slates, timber beams, windows and plaster on all four sides.

It keeps the size, roof lines, colours and front of the Suncrest hall it replaces, whose roof and rear walls were
never finished. Two wings cross: one runs front to back (z), one side to side (x). Run: python3 build_hall.py"""
import base64,io,json,math
from pathlib import Path
import numpy as np,cv2
HERE=Path(__file__).resolve().parent;rng=np.random.default_rng(11)
LO=[-0.43334999680519104,-0.47631800174713135,-0.4360170066356659];HI=[0.4348140060901642,0.47631800174713135,0.44506800174713135]
# ---------------------------------------------------------------- the picture, 1024 x 1024
S=1024;A=np.zeros((S,S,3),np.float32)              # RGB
def noise(h,w,sx,sy,seed):
    r=np.random.default_rng(seed).standard_normal((max(2,int(h/sy)+2),max(2,int(w/sx)+2))).astype('f4');return cv2.resize(r,(w,h),interpolation=cv2.INTER_CUBIC)
def put(x,y,im):A[y:y+im.shape[0],x:x+im.shape[1]]=im
rgb=lambda *c:np.array(c,'f4')
def slate(v):
    k=128;Y,X=np.mgrid[0:k,0:k].astype('f4')/k;base=[rgb(38,79,80),rgb(33,71,74),rgb(43,85,83),rgb(31,66,72),rgb(40,77,82),rgb(36,76,74),rgb(46,89,88),rgb(34,68,70)][v]
    im=np.ones((k,k,3),'f4')*base
    lit=.62+.50*np.clip((Y-.10)/.45,0,1)-.10*np.clip((Y-.7)/.3,0,1);lit*=1+.055*noise(k,k,9,60,v)+.05*noise(k,k,40,30,v+20)
    side=np.minimum(X,1-X);lit*=.70+.30*np.clip(side/.07,0,1)
    # The rounded lower edge: a light lip, then a dark line.
    e=np.hypot((X-.5)/.5,np.clip((Y-.56)/.44,0,2));lit*=1+.30*np.exp(-((e-.86)/.045)**2);lit*=1-.45*np.clip((e-.93)/.06,0,1)
    return np.clip(im*lit[...,None],0,255)
for v in range(8):put(128*v,0,slate(v))
def timber(v):
    h,w=48,1024;c=[rgb(112,56,28),rgb(104,50,25),rgb(120,62,31),rgb(98,47,24),rgb(108,54,29)][v];Y=np.linspace(0,1,h)[:,None]
    g=noise(h,w,150,3.2,v+40)*.085+noise(h,w,60,1.6,v+50)*.045;wave=.045*np.sin(18*Y+2.2*noise(h,w,260,24,v+60));l=1+g+wave
    l*=.60+.40*np.clip(np.minimum(Y,1-Y)/.10,0,1);l*=1+.20*np.exp(-((Y-.13)/.045)**2)
    im=np.ones((h,w,3),'f4')*c*l[...,None]
    for _ in range(5):                                # a few long cracks
        x=rng.integers(40,900);y=rng.uniform(.25,.8)*h;n=rng.integers(60,150);pts=np.array([[x+i,y+1.3*math.sin(i/23)] for i in range(0,n,4)],np.int32);cv2.polylines(im,[pts],False,tuple(float(q) for q in c*.55),1,cv2.LINE_AA)
    return np.clip(im,0,255)
for v in range(5):put(0,128+48*v,timber(v))
def plaster(v,edge):
    k=256;Y,X=np.mgrid[0:k,0:k].astype('f4')/k;im=np.ones((k,k,3),'f4')*rgb(238,230,208)*(1+.018*noise(k,k,46,46,v+70)+.010*noise(k,k,9,9,v+80))[...,None]
    if edge:
        d=np.minimum(np.minimum(X,1-X),np.minimum(Y,1-Y));a=.80+.20*np.clip(d/.085,0,1)**.7;a*=1-.10*np.clip((.30-Y)/.30,0,1);im*=(a[...,None]**np.array([1,1.06,1.22],'f4'))
    return np.clip(im,0,255)
put(0,368,plaster(0,True));put(256,368,plaster(1,True));put(512,368,plaster(2,False))
def stones():
    k=256;im=np.ones((k,k,3),'f4')*rgb(74,68,62)
    for r in range(4):
        x=-int(rng.integers(0,40))
        while x<k:
            w=int(rng.integers(44,82));c=rgb(142,132,120)*rng.uniform(.86,1.10)+rng.uniform(-5,5,3);y=r*64;cv2.rectangle(im,(x+6,y+6),(x+w-6,y+57),tuple(map(float,c)),-1,cv2.LINE_AA);cv2.rectangle(im,(x+3,y+9),(x+w-3,y+54),tuple(map(float,c)),-1,cv2.LINE_AA)
            cv2.line(im,(x+7,y+7),(x+w-7,y+7),tuple(map(float,np.minimum(255,c*1.18))),2,cv2.LINE_AA);cv2.line(im,(x+7,y+55),(x+w-7,y+55),tuple(map(float,c*.76)),2,cv2.LINE_AA);x+=w
    return np.clip(im*(1+.06*noise(k,k,7,7,90)+.05*noise(k,k,30,30,91))[...,None],0,255)
put(768,368,stones())
def door():
    h,w=400,256;im=np.zeros((h,w,3),'f4')
    for i in range(6):
        x0,x1=[int(q*w/6) for q in (i,i+1)];n=x1-x0;c=rgb(92,44,24)*(.92+.05*(i%3));X=np.linspace(0,1,n)[None];g=1+.10*noise(h,n,2.5,90,100+i)+.05*noise(h,n,1.5,40,110+i);g=g*(.55+.45*np.clip(np.minimum(X,1-X)/.10,0,1))*(1+.16*np.exp(-((X-.16)/.05)**2));im[:,x0:x1]=c*g[...,None]
    for y in (120,322):                              # iron straps with studs
        cv2.rectangle(im,(0,y-10),(w,y+10),(44,42,46),-1);cv2.line(im,(0,y-9),(w,y-9),(92,90,96),2);cv2.line(im,(0,y+10),(w,y+10),(22,18,18),2)
        for x in range(16,w,32):cv2.circle(im,(x,y),5,(96,94,100),-1,cv2.LINE_AA);cv2.circle(im,(x-1,y-2),2,(170,168,172),-1,cv2.LINE_AA)
    cv2.rectangle(im,(w//2-2,0),(w//2+1,h),(34,15,8),-1);return np.clip(im,0,255)
put(0,624,door())
def pane(w,h):
    Y,X=np.mgrid[0:h,0:w].astype('f4');Y/=h;X/=w;t=np.clip(Y*1.05,0,1)[...,None];im=rgb(255,206,84)*(1-t)+rgb(206,112,32)*t;glow=np.exp(-(((X-.5)/.42)**2+((Y-.42)/.45)**2))[...,None];return np.clip(im*(.80+.32*glow)*(1+.03*noise(h,w,26,26,120))[...,None],0,255)
put(256,624,pane(128,200));put(384,624,pane(160,160))
def leaves(k=160):
    im=np.ones((k,k,3),'f4')*rgb(28,66,34)
    for i in range(520):
        x,y=rng.uniform(0,k,2);f=y/k;c=rgb(58,120,50)*rng.uniform(.65,1.25);a=rng.uniform(0,180);cv2.ellipse(im,(int(x),int(y)),(int(rng.integers(5,9)),3),a,0,360,tuple(map(float,c)),-1,cv2.LINE_AA)
    return np.clip(im,0,255)
put(544,624,leaves())
def ramp(x,y,w,h,a,b):t=np.linspace(0,1,h)[:,None,None];put(x,y,np.broadcast_to(rgb(*a)*(1-t)+rgb(*b)*t,(h,w,3)))
ramp(704,624,64,64,(255,222,120),(214,150,44));ramp(768,624,64,64,(196,98,58),(134,58,34));ramp(832,624,64,64,(78,74,66),(38,36,34));ramp(896,624,64,64,(62,31,18),(44,21,13));ramp(960,624,64,64,(255,232,140),(246,176,60));ramp(704,688,128,64,(56,101,100),(29,63,67))
A[688:752,704:832]*=(1+.05*noise(64,128,20,10,130))[...,None]
R=dict(gold=(704,624,64,64),clay=(768,624,64,64),iron=(832,624,64,64),soffit=(896,624,64,64),lamp=(960,624,64,64),ridge=(704,688,128,64),leaf=(544,624,160,160),pane=(256,624,128,200),round=(384,624,160,160),door=(0,624,256,400),stone=(768,368,256,256),wall0=(0,368,256,256),wall1=(256,368,256,256),plain=(512,368,256,256))
def at(name,u,v):
    x,y,w,h=R[name];return ((x+1.5+np.clip(u,0,1)*(w-3))/S,(y+1.5+np.clip(v,0,1)*(h-3))/S)
def wood(v,s,t):return ((4+(s%1)*1016)/S,(128+48*(v%5)+2+44*np.clip(t,0,1))/S)
# ---------------------------------------------------------------- the shape
P,N,U,F=[],[],[],[]
def face(pts,uv,out):
    """One flat polygon (fan) facing `out`."""
    p=np.array(pts,float);n=np.zeros(3)
    for i in range(1,len(p)-1):n+=np.cross(p[i]-p[0],p[i+1]-p[0])
    n/=np.linalg.norm(n) or 1;flip=n@np.asarray(out,float)<0
    if flip:n=-n
    k=len(P);P.extend(p);U.extend(uv);N.extend([n]*len(p))
    for i in range(1,len(p)-1):F.append((k,k+i+1,k+i) if flip else (k,k+i,k+i+1))
pick=lambda:int(rng.integers(0,5))
def beam(a,b,w,d,n,up=None,ends=True,v=None):
    """A timber from a to b, w wide, standing d out from the wall whose normal is n."""
    a,b,n=(np.asarray(q,float) for q in (a,b,n));t=b-a;L=np.linalg.norm(t);t/=L;s=np.cross(n,t);s/=np.linalg.norm(s);v=pick() if v is None else v;o=rng.uniform(0,max(.01,1-L));q=s*w/2;m=n*d
    face([a-q+m,b-q+m,b+q+m,a+q+m],[wood(v,o,0),wood(v,o+L,0),wood(v,o+L,1),wood(v,o,1)],n)
    for sg in (1,-1):face([a+sg*q,b+sg*q,b+sg*q+m,a+sg*q+m],[wood(v,o,.2),wood(v,o+L,.2),wood(v,o+L,.45),wood(v,o,.45)],sg*s)
    if ends:
        for p,sg in ((a,-1),(b,1)):face([p-q,p+q,p+q+m,p-q+m],[wood(v,o,.3),wood(v,o,.7),wood(v,o+.02,.7),wood(v,o+.02,.3)],sg*t)
def box(lo,hi,uv,skip=''):
    x0,y0,z0=lo;x1,y1,z1=hi
    for name,pts,n in (('f',[(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)],(0,0,1)),('b',[(x1,y0,z0),(x0,y0,z0),(x0,y1,z0),(x1,y1,z0)],(0,0,-1)),('r',[(x1,y0,z1),(x1,y0,z0),(x1,y1,z0),(x1,y1,z1)],(1,0,0)),('l',[(x0,y0,z0),(x0,y0,z1),(x0,y1,z1),(x0,y1,z0)],(-1,0,0)),('t',[(x0,y1,z1),(x1,y1,z1),(x1,y1,z0),(x0,y1,z0)],(0,1,0)),('d',[(x0,y0,z0),(x1,y0,z0),(x1,y0,z1),(x0,y0,z1)],(0,-1,0))):
        if name not in skip:w=np.linalg.norm(np.subtract(pts[1],pts[0]));h=np.linalg.norm(np.subtract(pts[2],pts[1]));face(pts,uv(name,w,h),n)
def woodbox(lo,hi,skip=''):
    v=pick();o=rng.uniform(0,.5);box(lo,hi,lambda n,w,h:[wood(v,o,1),wood(v,o+w,1),wood(v,o+w,0),wood(v,o,0)] if w>=h else [wood(v,o,1),wood(v,o,0),wood(v,o+h,0),wood(v,o+h,1)],skip)
def stonebox(lo,hi,skip='',scale=.24):
    def uv(n,w,h):u=rng.uniform(0,max(.001,1-min(1,w/scale)));t=min(1,h/scale);return [at('stone',u,1),at('stone',u+w/scale,1),at('stone',u+w/scale,1-t),at('stone',u,1-t)]
    x0,x1=lo[0],hi[0];z0,z1=lo[2],hi[2];nx=max(1,math.ceil((x1-x0)/scale));nz=max(1,math.ceil((z1-z0)/scale))
    # Long walls are laid in lengths, so the stones never stretch.
    for i in range(nx):box((x0+(x1-x0)*i/nx,lo[1],z0),(x0+(x1-x0)*(i+1)/nx,hi[1],z1),uv,skip+'rl')
    for i in range(nz):box((x0,lo[1],z0+(z1-z0)*i/nz),(x1,hi[1],z0+(z1-z0)*(i+1)/nz),uv,skip+'fbtd')
class Wall:
    """A flat wall. Points are (across, up); `right` runs to the right when you face it from outside."""
    def __init__(s,o,right,n):s.o,s.r,s.n=(np.array(q,float) for q in (o,right,n))
    def p(s,x,y,d=0):return s.o+s.r*x+np.array([0,y,0])+s.n*d
    def cell(s,x0,x1,y0,y1,v=None):v=int(rng.integers(0,2)) if v is None else v;face([s.p(x0,y0),s.p(x1,y0),s.p(x1,y1),s.p(x0,y1)],[at(f'wall{v}',a,b) for a,b in ((0,1),(1,1),(1,0),(0,0))],s.n)
    def poly(s,pts,k=.5):c=np.mean(pts,0);face([s.p(*q) for q in pts],[at('plain',.5+(q[0]-c[0])/k,.5-(q[1]-c[1])/k) for q in pts],s.n)
    def beam(s,a,b,w=.022,d=.010,lift=0,**k):beam(s.p(*a,lift),s.p(*b,lift),w,d,s.n,**k)
    def band(s,inner,outer,d,lift=0,closed=False):
        """A moulded frame between two outlines."""
        n=len(inner);v=pick();L=0
        for i in range(n if closed else n-1):
            j=(i+1)%n;l=math.dist(outer[i],outer[j]);a,b,c,e=inner[i],inner[j],outer[j],outer[i]
            face([s.p(*a,d+lift),s.p(*b,d+lift),s.p(*c,d+lift),s.p(*e,d+lift)],[wood(v,L,1),wood(v,L+l,1),wood(v,L+l,0),wood(v,L,0)],s.n)
            m=np.add(c,e)/2-np.add(a,b)/2;out=s.r*m[0]+np.array([0,m[1],0])
            face([s.p(*e),s.p(*c),s.p(*c,d+lift),s.p(*e,d+lift)],[wood(v,L,.3),wood(v,L+l,.3),wood(v,L+l,.5),wood(v,L,.5)],out)
            face([s.p(*a),s.p(*b),s.p(*b,d+lift),s.p(*a,d+lift)],[wood(v,L,.72),wood(v,L+l,.72),wood(v,L+l,.86),wood(v,L,.86)],-out);L+=l
    def arch(s,cx,base,w,spring,rise,n=5):
        """Outline of a pointed-arch opening, from the lower left round to the lower right."""
        q=[(cx-w,base),(cx-w,spring)]
        for i in range(1,n):t=i/n;q.append((cx-w*math.cos(t*math.pi/2)**.85,spring+rise*math.sin(t*math.pi/2)))
        q.append((cx,spring+rise*1.06));return q+[(2*cx-x,y) for x,y in q[-2::-1]]
    def window(s,cx,base,w,spring,rise):
        i=s.arch(cx,base,w,spring,rise);o=s.arch(cx,base-.012,w+.016,spring,rise+.018);top=spring+rise*1.06
        c=(cx,(base+top)/2);ring=i+[i[0]]
        uv=lambda q:at('pane',(q[0]-cx+w)/(2*w),(top-q[1])/(top-base))
        for a,b in zip(ring,ring[1:]):face([s.p(*c,.002),s.p(*a,.002),s.p(*b,.002)],[uv(c),uv(a),uv(b)],s.n)
        s.band(i,o,.013)
        k=dict(w=.0055,d=.0055,lift=.002,ends=False);s.beam((cx,base),(cx,top-.004),**k);s.beam((cx-w,spring),(cx+w,spring),**k);s.beam((cx-w,(base+spring)/2),(cx+w,(base+spring)/2),**k)
        for g in (-1,1):s.beam((cx,spring+.002),(cx+g*w*.72,spring+rise*.62),**k)
        s.beam((cx-w-.026,base-.012),(cx+w+.026,base-.012),w=.013,d=.024)
        for g in (-1,1):s.beam((cx+g*(w+.004),base-.018),(cx+g*(w+.004),base-.036),w=.010,d=.014)
    def rose(s,cx,cy,r=.050,n=20):
        ring=lambda q:[(cx+q*math.cos(2*math.pi*i/n),cy+q*math.sin(2*math.pi*i/n)) for i in range(n)]
        uv=lambda q:at('round',.5+(q[0]-cx)/(2*r),.5-(q[1]-cy)/(2*r));g=ring(r)
        face([s.p(*q,.002) for q in g],[uv(q) for q in g],s.n);s.band(g,ring(r+.020),.015,closed=True);s.band(ring(.012),ring(.017),.007,.001,closed=True)
        for i in range(8):a=2*math.pi*i/8;s.beam((cx+.015*math.cos(a),cy+.015*math.sin(a)),(cx+r*math.cos(a),cy+r*math.sin(a)),w=.005,d=.006,lift=.002,ends=False)
        for a in (0,.25,.5,.75):c,q=math.cos(2*math.pi*a),math.sin(2*math.pi*a);s.beam((cx+(r+.014)*c,cy+(r+.014)*q),(cx+(r+.028)*c,cy+(r+.028)*q),w=.014,d=.019)
SILL,FLOOR,TIE=-.430,-.155,.060                    # heights of the three long beams
def frame(w,half,peak,eave,post):
    """The timber frame and plaster of a gable end. `post` is where the inner posts stand."""
    rows=((SILL,FLOOR),(FLOOR,TIE));xs=(-half,-post,post,half)
    for y0,y1 in rows:
        for a,b in zip(xs,xs[1:]):w.cell(a,b,y0,y1)
    slope=(peak-eave)/half;hi=lambda x:peak-slope*abs(x)
    w.poly([(-half,TIE),(-post,TIE),(-post,hi(post)),(-half,hi(half))]);w.poly([(post,TIE),(half,TIE),(half,hi(half)),(post,hi(post))]);w.poly([(-post,TIE),(post,TIE),(post,hi(post)),(0,peak),(-post,hi(post))])
    for x in (-half+.013,half-.013):w.beam((x,SILL),(x,hi(half)),w=.030,d=.013)
    for x in (-post,post):w.beam((x,SILL),(x,hi(post)-.004),w=.022,d=.0095)
    w.beam((-half,TIE),(half,TIE),w=.030,d=.012);w.beam((-half-.012,FLOOR),(half+.012,FLOOR),w=.024,d=.024);w.beam((-half,SILL+.010),(half,SILL+.010),w=.020,d=.012)
    return hi
def braces(w,x0,x1,y0,y1):
    """A sideways V of two braces, its point toward x1."""
    m=(y0+y1)/2;w.beam((x0,y1),(x1,m),w=.019,d=.008,ends=False);w.beam((x0,y0),(x1,m),w=.019,d=.008,ends=False)
X0,FRONT,BACK=.225,.340,-.400                      # the long wing: half width, and its two ends
SIDE,ZC,ZH=.415,-.030,.200                         # the cross wing: its ends, middle and half width
EAVE=.085
for sign,z in ((1,FRONT),(-1,BACK)):
    w=Wall((0,0,z),(sign,0,0),(0,0,sign));frame(w,X0,.352,EAVE,.110)
    for g in (-1,1):braces(w,g*.198,g*.122,FLOOR+.014,TIE-.016)
    w.rose(0,-.040);w.rose(0,.150)
    for y0,y1 in ((-.142,-.122),(.042,.076),(.232,.250)):w.beam((0,y0),(0,y1),w=.018,d=.010,ends=False)
    # The door: a deep arch, two boarded leaves and a stone step.
    dw,spring,rise=(.088,-.285,.088) if sign>0 else (.058,-.300,.058);round_=lambda r,b:[(-r,b)]+[(-r*math.cos(t*math.pi/12),spring+r*math.sin(t*math.pi/12)) for t in range(13)]+[(r,b)]
    i=round_(dw,SILL);ring=i+[i[0]];top=spring+rise;uv=lambda q:at('door',.5+q[0]/(2*dw),(top-q[1])/(top-SILL));c=(0,-.36)
    for a,b in zip(ring,ring[1:]):face([w.p(*c,.004),w.p(*a,.004),w.p(*b,.004)],[uv(c),uv(a),uv(b)],w.n)
    w.band(i,round_(dw+.024,SILL),.026)
    for g in (-1,1):
        w.beam((g*(dw+.012),spring-.012),(g*(dw+.012),spring+.004),w=.036,d=.033)
        o=w.p(g*.012,-.345,.004);face_=[(-.004,-.016),(.004,-.016),(.004,.016),(-.004,.016)]
        face([o+w.r*a+np.array([0,b,0])+w.n*.008 for a,b in face_],[at('gold',.5,.1),at('gold',.5,.1),at('gold',.5,.9),at('gold',.5,.9)],w.n)
        for e in (0,2):a,b=face_[1 if e==0 else 3],face_[2 if e==0 else 0];q=[o+w.r*x[0]+np.array([0,x[1],0]) for x in (a,b)];face([q[0],q[1],q[1]+w.n*.008,q[0]+w.n*.008],[at('gold',.5,.8)]*4,w.r*(1 if e==0 else -1))
for sign in (1,-1):
    w=Wall((sign*SIDE,0,ZC),(0,0,-sign),(sign,0,0));frame(w,ZH,.318,.088,.070);w.rose(0,.150,.040)
    for g in (-1,1):w.beam((g*.187,-.075),(g*.120,FLOOR+.010),w=.018,d=.008,ends=False);w.beam((g*.187,.010),(g*.120,TIE-.012),w=.018,d=.008,ends=False)
    w.window(0,-.365,.040,-.262,.052);w.window(0,-.105,.034,-.030,.044)
    # The four short walls between the wings.
    for zs in (1,-1):
        z=ZC+zs*ZH;v=Wall((sign*(X0+SIDE)/2,0,z),(zs,0,0),(0,0,zs));h=(SIDE-X0)/2;v.cell(-h,h,SILL,FLOOR);v.cell(-h,h,FLOOR,EAVE+.02);e=sign*zs
        v.beam((e*(h-.013),SILL),(e*(h-.013),EAVE+.01),w=.030,d=.013);v.beam((-h,FLOOR),(h+0,FLOOR),w=.024,d=.024);v.beam((-h,SILL+.010),(h,SILL+.010),w=.020,d=.012);v.beam((-h,EAVE-.018),(h,EAVE-.018),w=.022,d=.011)
        v.window(0,-.378,.043,-.268,.058);v.window(0,-.105,.032,-.034,.042)
        z1=FRONT if zs>0 else BACK;L=abs(z1-z)/2;u=Wall((sign*X0,0,(z+z1)/2),(0,0,-sign),(sign,0,0));u.cell(-L,L,SILL,FLOOR);u.cell(-L,L,FLOOR,EAVE);e=-sign*zs
        u.beam((e*(L-.013),SILL),(e*(L-.013),EAVE-.016),w=.030,d=.013);u.beam((-L,FLOOR),(L,FLOOR),w=.024,d=.024);u.beam((-L,SILL+.010),(L,SILL+.010),w=.020,d=.012);u.beam((-L,EAVE-.030),(L,EAVE-.030),w=.022,d=.011)
        u.beam((e*(L-.022),-.080),(e*(L-.085),FLOOR+.010),w=.016,d=.008,ends=False);u.beam((e*(L-.022),-.230),(e*(L-.075),FLOOR-.010),w=.016,d=.008,ends=False)
# Stone footings and the front step.
b=LO[1];stonebox((-X0-.014,b,BACK-.014),(X0+.014,SILL,FRONT+.014),'d');stonebox((-SIDE-.014,b,ZC-ZH-.014),(SIDE+.014,SILL,ZC+ZH+.014),'d')
woodbox((-.120,b,FRONT),(.120,-.437,.395),'bd');woodbox((-.134,b,FRONT),(.134,-.457,.444),'bd');stonebox((-.085,b,BACK-.034),(.085,-.446,BACK),'fd')
# ---------------------------------------------------------------- the roof
TW,TH=.0465,.0385                                    # a slate: width, and how much of it shows
def slope(top,along,length,down,run,clear=None):
    """Rows of rounded slates from the ridge `top` down. `clear(row_y)` hides what another roof covers."""
    top,along,down=(np.asarray(q,float) for q in (top,along,down));down/=np.linalg.norm(down);n=np.cross(along,down);n=n if n[1]>0 else -n;rows=math.ceil(run/TH)
    for r in range(rows):
        s0,s1=r*TH-.012,(r+1)*TH;off=(r%2)*.5;count=math.ceil(length/TW)+1
        for c in range(-1,count):
            a0,a1=(c+off)*TW,(c+off+1)*TW;l0,l1=max(0,a0),min(length,a1)
            if l1-l0<.004:continue
            y=(top+down*s1)[1]
            if clear and l1<clear(y):continue
            v=int(rng.integers(0,8));u0=128*v;uv=lambda a,s:((u0+2+124*np.clip((a-a0)/TW,0,1))/S,(2+124*np.clip((s-s0)/(s1-s0),0,1))/S)
            lift=rng.uniform(.0065,.0085);pt=lambda a,s:top+along*a+down*s+n*(.001+lift*(s-s0)/(s1-s0))
            edge=[(1,.60),(.90,.80),(.72,.94),(.5,1),(.28,.94),(.10,.80),(0,.60)];q=[(l0,s0),(l1,s0)]+[(min(l1,max(l0,a0+x*TW)),s0+(s1-s0)*t) for x,t in edge]
            face([pt(*k) for k in q],[uv(*k) for k in q],n)
    return n
def under(top,along,length,down,run,t=.004):
    top,along,down=(np.asarray(q,float) for q in (top,along,down));down/=np.linalg.norm(down);n=np.cross(along,down);n=n if n[1]>0 else -n;e=down*run
    # Boards beneath, a solid layer just under the slates, and the edge along the eaves.
    q=[top,top+along*length,top+along*length+e,top+e];face([p-n*.012 for p in q],[at('soffit',0,0),at('soffit',1,0),at('soffit',1,1),at('soffit',0,1)],-n);face([p-n*.001 for p in q],[at('ridge',.1,1),at('ridge',.9,1),at('ridge',.9,.9),at('ridge',.1,.9)],n)
    v=pick();face([q[3]-n*.012,q[2]-n*.012,q[2]+n*.002,q[3]+n*.002],[wood(v,0,.8),wood(v,length,.8),wood(v,length,.2),wood(v,0,.2)],down)
RN,RW=.372,.340;ZF,ZB=.385,-.436;EX=.434
long_down=np.array([.290,-.352,0]);run_l=np.linalg.norm(long_down);cross_down=np.array([0,-.292,.272]);run_c=np.linalg.norm(cross_down)
for g in (-1,1):
    d=long_down*[g,1,1];slope((0,RN,ZB),(0,0,1),ZF-ZB,d,run_l);under((0,RN,ZB),(0,0,1),ZF-ZB,d,run_l)
    cover=lambda y:max(0,(RN-y)*.290/.352-.030)      # the long roof hides the cross roof out to here
    for zs in (1,-1):
        d=cross_down*[1,1,zs];slope((0,RW,ZC),(g,0,0),EX,d,run_c,cover);under((g*.02,RW,ZC),(g,0,0),EX-.02,d,run_c)
    # Barge boards on each gable.
for z,s in ((ZF,1),(ZB,-1)):
    for g in (-1,1):beam((0,RN-.018,z-s*.004),(g*.287,RN-.018-.352*.287/.290,z-s*.004),.034,.013,(0,0,s),v=2)
for g in (-1,1):
    for zs in (-1,1):beam((g*(EX-.004),RW-.018,ZC),(g*(EX-.004),RW-.018-.292*.268/.272,ZC+zs*.268),.032,.012,(g,0,0),v=2)
def ridge(a,b):
    a,b=np.array(a,float),np.array(b,float);t=b-a;L=np.linalg.norm(t);t/=L;s=np.cross((0,1,0),t);k=round(L/.050);prof=[(-.026,-.024),(-.018,.004),(0,.014),(.018,.004),(.026,-.024)]
    for i in range(k):
        p,q=a+t*L*i/k,a+t*(L*(i+1)/k+.004);r=1+.06*(i%2)
        for j in range(4):
            (x0,y0),(x1,y1)=prof[j],prof[j+1];f=lambda o,x,y:o+s*x*r+np.array([0,y*r,0]);m=s*(x0+x1)/2+np.array([0,.02,0]);face([f(p,x0,y0),f(q,x0,y0),f(q,x1,y1),f(p,x1,y1)],[at('ridge',0,abs(j-1.5)/2),at('ridge',1,abs(j-1.5)/2),at('ridge',1,abs(j-.5)/2),at('ridge',0,abs(j-.5)/2)],m)
        for o,sg in ((p,-1),(q,1)):face([o+s*x*r+np.array([0,y*r,0]) for x,y in prof],[at('ridge',.5,1)]*5,t*sg)
ridge((0,RN,ZB),(0,RN,ZF))
for g in (-1,1):ridge((g*.03,RW,ZC),(g*EX,RW,ZC))
# The little slate apron at the peak of the front gable.
for z,s in ((FRONT,1),(BACK,-1)):
    for r in range(3):
        y1,y0=.340-r*.030,.340-r*.030-.040;half=max(.012,(.352-y0)/1.187-.026);k=2*(r+1)-1+(r==0)*0;tw=2*half/k
        for c in range(k):
            a0=-half+c*tw;v=int(rng.integers(0,8));edge=[(1,.60),(.85,.86),(.5,1),(.15,.86),(0,.60)];top=lambda x:min(y1,.352-1.187*abs(x)-.004);q=[(a0,top(a0)),(a0+tw,top(a0+tw))]+[(a0+x*tw,y1+(y0-y1)*t) for x,t in edge]
            q=[(x,min(y,top(x))) for x,y in q];face([(x*s,y,z+s*(.004+.012*(y1-y)/.04+.0015*(3-r))) for x,y in q],[((128*v+2+124*(x-a0)/tw)/S,(2+124*np.clip((y1-y)/(y1-y0),0,1))/S) for x,y in q],(0,0,s))
# ---------------------------------------------------------------- chimney, star, lanterns and pots
def lathe(c,prof,n,uv,caps=True):
    c=np.array(c,float);ring=lambda r,y:[c+np.array([r*math.cos(2*math.pi*i/n),y,r*math.sin(2*math.pi*i/n)]) for i in range(n)]
    for j,((r0,y0),(r1,y1)) in enumerate(zip(prof,prof[1:])):
        A0,A1=ring(r0,y0),ring(r1,y1)
        for i in range(n):
            k=(i+1)%n;a=2*math.pi*(i+.5)/n;q=[A0[i],A0[k],A1[k],A1[i]];w=[uv(i/n,j,0),uv((i+1)/n,j,0),uv((i+1)/n,j,1),uv(i/n,j,1)]
            if r0<1e-6:q,w=[q[0],q[2],q[3]],[w[0],w[2],w[3]]
            elif r1<1e-6:q,w=q[:3],w[:3]
            face(q,w,(math.cos(a)*(y1-y0),r0-r1,math.sin(a)*(y1-y0)) if abs(y1-y0)>1e-6 else (0,r0-r1,0))
stonebox((-.408,.150,-.095),(-.328,.420,-.015),'d',scale=.20);woodbox((-.414,.420,-.101),(-.322,.430,-.009))
for x in (-.390,-.346):
    for z in (-.076,-.034):lathe((x,.430,z),[(.0115,0),(.0100,.026),(.0130,.027),(.0130,.032),(.008,.032),(.007,.020)],8,lambda u,j,t:at('clay',u,.2+.5*t if j<4 else 1))
lathe((0,.380,.360),[(.006,-.010),(.004,.020)],6,lambda u,j,t:at('gold',.5,.8))
star=[(math.sin(math.pi*i/8)*(.049 if i%4==0 else .043 if i%2==0 else .0165),math.cos(math.pi*i/8)*(.049 if i%4==0 else .043 if i%2==0 else .0165)) for i in range(16)];o=np.array([0,HI[1]-.049,.360])
for s in (1,-1):
    for i in range(16):a,q=star[i],star[(i+1)%16];face([o+(0,0,.015*s),o+(a[0],a[1],0),o+(q[0],q[1],0)],[at('gold',.5,0),at('gold',.3,.75 if i%2 else .35),at('gold',.7,.35 if i%2 else .75)],(a[0]+q[0],a[1]+q[1],s*.05))
for x in (-.157,.157):
    c=(x,-.250,FRONT+.030);lathe(c,[(0,-.040),(.006,-.030),(.013,-.022)],6,lambda u,j,t:at('iron',u,.5*t+.2));lathe(c,[(.013,-.022),(.017,.020)],6,lambda u,j,t:at('lamp',.5,1-t));lathe(c,[(.022,.020),(.017,.027),(.006,.040),(.003,.048),(0,.049)],6,lambda u,j,t:at('iron',u,.6-.5*t));lathe(c,[(.013,.0201),(.022,.020)],6,lambda u,j,t:at('iron',u,.9))
    for i in range(6):
        a=2*math.pi*i/6;p=np.array(c)+(.0135*math.cos(a),-.022,.0135*math.sin(a));q=np.array(c)+(.0175*math.cos(a),.020,.0175*math.sin(a));t=np.array([-math.sin(a),0,math.cos(a)])*.0016;m=np.array([math.cos(a),0,math.sin(a)]);face([p-t+m*.0008,p+t+m*.0008,q+t+m*.0008,q-t+m*.0008],[at('iron',0,.3)]*4,m)
    beam((x,-.196,FRONT+.008),(x,-.196,FRONT+.036),.006,.006,(0,1,0),v=3);beam((x,-.200,FRONT+.030),(x,-.192,FRONT+.030),.003,.003,(0,0,1),v=3)
for x in (-.150,.150):
    c=(x,LO[1],FRONT+.048);lathe(c,[(.017,0),(.024,.030),(.027,.031),(.027,.038),(.020,.038)],10,lambda u,j,t:at('clay',u,.8-.6*t if j==0 else .1))
    lathe(c,[(.018,.036),(.027,.060),(.026,.085),(.020,.120),(.012,.150),(.005,.172),(0,.180)],10,lambda u,j,t:at('leaf',abs((u*2+1)%2-1),1-(j+t)/6))
# ----------------------------------------------------------------
if __name__=='__main__':
    p,n,u=(np.array(q,'<f4') for q in (P,N,U));f=np.array(F);key=np.concatenate([p.round(5),n.round(3),u.round(5)],1);_,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);f=inv.ravel()[f];f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])];p,n,u=p[first],n[first],u[first]
    e=np.linalg.norm(np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]),axis=1);f=f[e>1e-9];assert len(p)<65536
    img=cv2.cvtColor(np.clip(A,0,255).astype('u1'),cv2.COLOR_RGB2BGR);jpg=cv2.imencode('.jpg',img,[1,90])[1].tobytes();enc=lambda a:base64.b64encode(a.tobytes()).decode()
    print(len(p),'points',len(f),'triangles',len(jpg)//1000,'KB picture','extent',p.min(0).round(3),p.max(0).round(3))
    (HERE/'BeaconHall.json').write_text(json.dumps(dict(mesh=[enc(p),enc(n),enc(u),enc(f.astype('<u2'))],lo=LO,hi=HI,tex='data:image/jpeg;base64,'+base64.b64encode(jpg).decode(),indexBytes=2),separators=(',',':')))
