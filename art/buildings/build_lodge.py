"""Frostveil's Glacier Lodge, rebuilt with the kit: round logs, a steep teal roof, deep snow, a balcony and lit windows."""
from kit import *
k=Kit(seed=6,unit=3.);A=k.add
for v,c in enumerate([(42,104,103),(35,93,94),(48,113,110),(32,86,89),(43,100,106),(38,97,94)]):A(f'tile{v}',slate(c,v,square=True))
k.woods=5
for v,c in enumerate([(126,82,50),(114,72,44),(136,92,58),(104,66,40),(120,78,50)]):A(f'wood{v}',timber(c,v))
def bark(c,v):
    h,w=128,512;Y,X=grid(h,w);im=rgb(*c)*(1+.13*noise(h,w,90,5,v)+.07*noise(h,w,34,2.2,v+5))[...,None];im*=(1-.38*np.clip(noise(h,w,120,4,v+9)-1.25,0,1))[...,None]
    r=np.random.default_rng(v)
    for _ in range(3):x,y=r.uniform(40,w-40),r.uniform(20,h-20);[cv2.ellipse(im,(int(x),int(y)),(int(17-5*i),int(9-3*i)),0,0,360,tuple(float(q)*(.62+.14*i) for q in c),2,cv2.LINE_AA) for i in range(3)]
    return np.clip(im,0,255)
for v,c in enumerate([(116,86,66),(104,77,60),(126,95,73)]):A(f'log{v}',bark(c,v))
def rings(k_=96):
    Y,X=grid(k_,k_);d=np.hypot(X-.5,Y-.5)*2;im=rgb(196,152,104)*(1+.12*np.sin(d*30+.8*noise(k_,k_,20,20,4)))[...,None];im=np.where((d>.86)[...,None],rgb(92,66,48),im);im*=(1-.25*np.exp(-(d/.10)**2))[...,None];return np.clip(im*(1+.05*noise(k_,k_,6,6,5))[...,None],0,255)
A('rings',rings());A('siding',np.rot90(boards((92,68,54),41,256,256,8)).copy());A('door',boards((122,80,48),21,256,144,4));A('pane',pane((255,220,112),(244,146,44),7))
for v,c in enumerate([(122,134,152),(110,122,140),(134,146,162)]):A(f'stone{v}',stone(c,v,112,144))
for v,c in enumerate([(142,120,106),(130,110,98),(152,130,114)]):A(f'chim{v}',stone(c,v+7,64,96))
def snow(h=128,w=256):Y,X=grid(h,w);im=rgb(252,254,255)*(1-Y**2.2)[...,None]+rgb(186,212,240)*(Y**2.2)[...,None];return np.clip(im*(1+.012*noise(h,w,24,24,3)+.008*noise(h,w,5,5,4))[...,None],0,255)
A('snow',snow());A('ice',ramp((226,246,255),(136,204,240)));A('iron',ramp((78,80,90),(36,38,46)));A('glow',ramp((255,238,160),(255,176,64)));A('soffit',ramp((84,58,40),(54,38,28)));A('teal',ramp((52,122,118),(28,82,84),64,128,8));A('dark',ramp((44,32,28),(44,32,28)));A('red',ramp((206,64,58),(150,38,42)));A('gold',ramp((255,216,112),(204,140,44)))
TILE=[f'tile{v}' for v in range(6)];STONE=[f'stone{v}' for v in range(3)];LOG=['log0','log1','log2']
LO,HI=(-1.6758607749514707,-2.0610558304486384,-1.4365987550132906),(1.6341392250485296,2.0589441695513617,1.4534012449867093)
BASE,FLOOR,EAVE=LO[1],-1.84,-.58;X=1.06;ZB,ZF=-1.0,.42;CX=0.;R0,R1=-1.13,.80;RY=1.50
curve=[(0,0),(.40,.74),(.80,1.36),(1.18,1.82),(1.56,2.17)];roof=lambda x:RY-np.interp(abs(x),[a for a,b in curve],[b for a,b in curve])
front=Wall(k,(0,0,ZF),(1,0,0),(0,0,1));back=Wall(k,(0,0,ZB),(-1,0,0),(0,0,-1));right=Wall(k,(X,0,0),(0,0,-1),(1,0,0));left=Wall(k,(-X,0,0),(0,0,1),(-1,0,0))
def log(a,b,r,n=9,ends=True,nm=None,snowy=False):
    a,b=np.array(a,float),np.array(b,float);d=b-a;L=np.linalg.norm(d);d/=L;nm=nm or LOG[int(k.rng.integers(0,3))];o=k.rng.uniform(0,.5);t=k.rng.uniform(0,6);s=np.cross(d,(0,1,0));s=s/np.linalg.norm(s) if np.linalg.norm(s)>.1 else V3(1,0,0);u=np.cross(s,d);R=lambda i:s*math.cos(2*math.pi*i/n+t)+u*math.sin(2*math.pi*i/n+t);v=min(1,L/2.4)
    for i in range(n):
        p,q=R(i),R(i+1);y0,y1=i/n,(i+1)/n;k.face([a+p*r,b+p*r,b+q*r,a+q*r],[k.at(nm,o*(1-v),y0),k.at(nm,o*(1-v)+v,y0),k.at(nm,o*(1-v)+v,y1),k.at(nm,o*(1-v),y1)],p+q,[p,p,q,q])
    if ends:
        for c,g in ((a,-1),(b,1)):k.face([c+R(i)*r for i in range(n)],[k.at('rings',.5+.5*math.cos(2*math.pi*i/n),.5+.5*math.sin(2*math.pi*i/n)) for i in range(n)],d*g)
# ---- log walls. Each course crosses the next at the corners.
H=.178;r=.099;DX,DR,DS=.12,.33,-1.26
for i in range(7):
    y=FLOOR+.09+H*i
    for z in (ZB,ZF):
        if z==ZF and y<DS+DR+.02:
            log((-X-.17,y,z),(DX-DR-.10,y,z),r);log((DX+DR+.10,y,z),(X+.17,y,z),r)
        else:log((-X-.17,y,z),(X+.17,y,z),r)
    for x in (-X,X):
        yy=y+H/2
        if yy<EAVE+.02:
            for a,b in (((ZB-.17,-.30-.30),(-.30+.30,ZF+.17)) if -1.52<yy<-.98 else ((ZB-.17,ZF+.17),)):log((x,yy,a),(x,yy,b),r)
for w,a,b in ((front,-X,X),(back,-X,X),(right,-ZF,-ZB),(left,ZB,ZF)):
    p=rect(a,FLOOR,b,EAVE+.06)
    if w is front:p=p.difference(rect(DX-DR,FLOOR-1,DX+DR,DS+DR))
    w.fill(p,lambda x,y:k.at('dark',.5,.5),-.03)
# ---- gable ends in weatherboard, with a carved snowflake
for w,g in ((front,1),(back,-1)):
    xs=np.linspace(-1.22,1.22,17);p=Polygon([(x,roof(x)-.07) for x in xs]+[(1.22,EAVE-.1),(-1.22,EAVE-.1)]).buffer(0);p=p.intersection(rect(-1.13,EAVE-.02,1.13,2));w.tiled(p,'siding',1.1,1.1,.02,ox=.1,oy=EAVE)
    w.beam((-1.16,EAVE+.005),(1.16,EAVE+.005),.12,.10)
    n=16;ci=lambda q:[(q*math.cos(2*math.pi*i/n),.80+q*math.sin(2*math.pi*i/n)) for i in range(n)];w.fit(Polygon(ci(.17)),'teal',.03);w.band(ci(.15),ci(.205),.075,closed=True,v=2)
    for i in range(6):
        a=math.pi*i/3+math.pi/6;c,s=math.cos(a),math.sin(a);w.beam((0,.80),(.14*c,.80+.14*s),.022,.03,lift=.03,ends=False,v=2)
        for e in (-1,1):t=a+e*.75;w.beam((.085*c,.80+.085*s),(.085*c+.045*math.cos(t),.80+.085*s+.045*math.sin(t)),.016,.026,lift=.03,ends=False,v=2)
# ---- windows
def frame(q,o,w,d,v=None):w.band(q,o,d,v=v)
def window(w,cx,base,rr,spring,d=.0,rise=None,sill=True):
    i,o=round_arch(cx,base,rr,spring,8,rise),round_arch(cx,base,rr+.075,spring,8,(rise or rr)+.075);top=spring+(rise or rr);w.fit(Polygon(i),'pane',d+.02);w.band(i,o,d+.10,v=2);b=dict(w=.030,d=.035,lift=d+.02,ends=False)
    w.beam((cx,base),(cx,top),**b);w.beam((cx-rr,spring),(cx+rr,spring),**b);w.beam((cx-rr,(base+spring)/2),(cx+rr,(base+spring)/2),**b)
    for g in (-1,1):w.beam((cx,spring),(cx+g*rr*.70,spring+(rise or rr)*.70),**b)
    if sill:w.beam((cx-rr-.13,base-.03),(cx+rr+.13,base-.03),.07,d+.17,v=1)
for w,g in ((right,1),(left,-1)):window(w,g*.30,-1.53,.27,-1.22,.06)
window(back,.0,-1.53,.27,-1.22,.10)
# ---- the front door in a stone arch
def laid(q,m):a,b,c,d=(np.array(z) for z in (q[0],q[1],q[-2],q[-1]));return [tuple(a+(b-a)*t/m) for t in range(m)]+q[1:-1]+[tuple(c+(d-c)*(t+1)/m) for t in range(m)]
i,o=round_arch(DX,FLOOR,DR,DS,9),round_arch(DX,FLOOR,DR+.15,DS,9);front.stones(laid(i,3),laid(o,3),.17,STONE,.10);front.fit(Polygon(i),'door',.02);ii,oo=round_arch(DX,FLOOR,DR-.06,DS,9),round_arch(DX,FLOOR,DR+.01,DS,9);front.band(ii,oo,.08,v=1)
gi=round_arch(DX,-1.33,.20,-1.21,8);front.fit(Polygon(gi),'pane',.045);front.band(gi,round_arch(DX,-1.33,.235,-1.21,8),.075,v=2);b=dict(w=.024,d=.03,lift=.045,ends=False,v=2);front.beam((DX,-1.33),(DX,-1.01),**b);front.beam((DX-.2,-1.21),(DX+.2,-1.21),**b);front.beam((DX-.23,-1.345),(DX+.23,-1.345),.03,.075,v=2)
front.beam((DX-.27,-1.42),(DX+.27,-1.42),.05,.045,lift=.01,v=3);k.lathe(front.p(DX+.20,-1.50,.075),[(0,-.03),(.032,-.01),(.032,.01),(0,.03)],8,lambda u,j,t:k.at('iron',u,.2))
# ---- balcony with its own small roof and a glazed door
by=-.60;bz=ZF+.60
k.woodbox((-.82,by-.09,ZF),(.86,by-.03,bz),'b',v=1)
for j in range(5):k.woodbox((-.86,by-.03,ZF+.02+.122*j),(.90,by+.005,ZF+.02+.122*j+.114),'b')
for x in (-.52,.62):k.beam((x,-1.02,ZF+.08),(x,by-.09,bz-.10),.09,.08,(0,.7,.7),v=0);log((x,-1.10,ZF+.06),(x,by-.09,ZF+.06),.055,7,False)
window(front,.0,by+.02,.21,-.20,.03,sill=False);front.beam((-.21,-.42),(.21,-.42),.06,.05,lift=.05,ends=False,v=1)
for x in (-.60,.60):log((x,by,ZF+.50),(x,-.02,ZF+.50),.045,8,False)
for y in (by+.30,):
    for a,b in (((-.80,ZF+.03),(-.80,ZF+.55)),((.84,ZF+.03),(.84,ZF+.55)),((-.80,ZF+.55),(.84,ZF+.55))):k.beam((a[0],y,a[1]),(b[0],y,b[1]),.05,.05,(0,1,0),v=2)
for x in np.linspace(-.80,.84,12):k.beam((x,by,ZF+.55),(x,by+.31,ZF+.55),.028,.022,(0,0,1),ends=False,v=0)
for z in np.linspace(ZF+.10,ZF+.44,4):
    for x,g in ((-.80,-1),(.84,1)):k.beam((x,by,z),(x,by+.31,z),.028,.022,(g,0,0),ends=False,v=0)
pc=[(0,0),(.36,.235),(.74,.42)];PY=.46;pz=ZF+.62;pl=.62
for f in (1,-1):k.slope((0,PY,pz),(0,0,-1),pl,pc,.15,.13,TILE,square=True,flip=f)
k.roof((0,PY,pz),(0,0,-1),pl,pc,.045,'soffit',v=1);k.roof((0,PY,pz-pl),(0,0,1),pl,pc,.045,'soffit',v=1)
for g in (-1,1):
    for a,b in zip(pc,pc[1:]):k.beam((g*a[0],PY-a[1]-.035,pz-.03),(g*b[0],PY-b[1]-.035,pz-.03),.075,.045,(0,0,1),v=2)
log((0,PY-.03,pz-.20),(0,PY-.03,pz+.05),.055,10)
# ---- main roof
L=R1-R0
k.slope((0,RY,R1),(0,0,-1),L,curve,.175,.17,TILE,square=True,flip=-1);k.slope((0,RY,R1),(0,0,-1),L,curve,.175,.17,TILE,square=True);k.roof((0,RY,R1),(0,0,-1),L,curve,.06,'soffit',v=1);k.roof((0,RY,R0),(0,0,1),L,curve,.06,'soffit',v=1)
for z,s in ((R0,-1),(R1,1)):
    for g in (-1,1):
        q=[(g*a,RY-b-.05) for a,b in curve]
        for a,b in zip(q,q[1:]):k.beam((a[0],a[1],z-s*.04),(b[0],b[1],z-s*.04),.105,.055,(0,0,s),v=2)
    log((0,RY-.02,z-s*.22),(0,RY-.02,z+s*.085),.10,12)
for g in (-1,1):
    for z in (R0+.10,R1-.10):log((g*1.20,-.60,z-.2),(g*1.20,-.60,z+.2),.05,8)
# ---- dormer on the left roof
dz=-.32;dw=Wall(k,(-1.02,0,dz),(0,0,1),(-1,0,0));y0=.02;hw=.24;pk=.80;ev=.42
dw.fill(Polygon([(-hw,y0),(hw,y0),(hw,ev),(0,pk-.03),(-hw,ev)]),lambda x,y:k.at('siding',.5+x,.9-y))
for g in (-1,1):k.face([V3(-1.02,y0,dz+g*hw),V3(-1.02,ev,dz+g*hw),V3(-.50,ev,dz+g*hw),V3(-.72,y0,dz+g*hw)],[k.at('siding',*t) for t in ((0,1),(0,.4),(.6,.4),(.4,1))],(0,0,g))
window(dw,0,y0+.09,.135,.30,.0);dc=[(0,0),(.20,.24),(.36,.40)]
for f in (1,-1):k.slope((-1.14,pk,dz),(1,0,0),.92,dc,.14,.13,TILE,square=True,flip=f)
k.roof((-1.14,pk,dz),(1,0,0),.92,dc,.035,'soffit',v=1);k.roof((-.22,pk,dz),(-1,0,0),.92,dc,.035,'soffit',v=1)
for g in (-1,1):
    for a,b in zip(dc,dc[1:]):k.beam((-1.11,pk-a[1]-.03,dz+g*a[0]),(-1.11,pk-b[1]-.03,dz+g*b[0]),.06,.04,(-1,0,0),v=2)
log((-1.17,pk-.03,dz),(-.9,pk-.03,dz),.045,9)
# ---- chimney
cx,cz,cr=-.24,-.52,.155
for j in range(7):
    y=.80+.155*j;g=.004
    for i,(w,h) in enumerate(((Wall(k,(cx,0,cz+cr),(1,0,0),(0,0,1)),cr),(Wall(k,(cx,0,cz-cr),(-1,0,0),(0,0,-1)),cr),(Wall(k,(cx+cr,0,cz),(0,0,-1),(1,0,0)),cr),(Wall(k,(cx-cr,0,cz),(0,0,1),(-1,0,0)),cr))):
        m=(.04 if (j+i)%2 else -.05)
        for a,b in ((-h,m),(m,h)):w.block(a+g,b-g,y+g,y+.155-g,.014,['chim0','chim1','chim2'])
        w.cell(-h,h,y,y+.155,'dark')
k.patch((cx-.20,1.885,cz-.20),(cx+.20,1.955,cz+.20),'chim2')
# ---- snow. A drift hugs the roof: thick in the middle, rounded off to nothing at its edge.
def drift(edge,at_,z0,z1,nz=30,ns=7,thick=.085,name='snow'):
    """`edge(z)` is how far down the snow reaches; `at_(z,s)` gives the point on the roof and its normal."""
    zs=np.linspace(z0,z1,nz);G=[]
    for i,z in enumerate(zs):
        e=max(0,edge(z));end=min(1,math.sqrt(max(0,1-(2*i/(nz-1)-1)**8)));row=[]
        for j in range(ns+1):
            t=1-(1-j/ns)**1.6;p,n=at_(z,e*t);row.append(p+n*(.012+thick*end*math.sqrt(max(0,1-t**4))*(1+.18*math.sin(z*7+t*5)))-n*(.05 if j==ns or i in (0,nz-1) else 0))
        G.append(row)
    G=np.array(G);N=np.zeros_like(G);du=np.gradient(G,axis=0);dv=np.gradient(G,axis=1);N=np.cross(du,dv);_,n0=at_(zs[nz//2],.1);N*=np.sign((N[nz//2,1]@n0) or 1);N/=np.linalg.norm(N,axis=2)[...,None]+1e-9
    for i in range(nz-1):
        for j in range(ns):
            I=((i,j),(i+1,j),(i+1,j+1),(i,j+1));k.face([G[a] for a in I],[k.at(name,fold(a[0]/(nz-1)*2),(a[1]/ns)**1.5) for a in I],sum(N[a] for a in I),[N[a] for a in I])
C=np.array(curve);seg=np.linalg.norm(np.diff(C,axis=0),axis=1);cum=np.r_[0,np.cumsum(seg)]
def main(g):
    def at_(z,s):
        o,d=np.interp(s,cum,C[:,0]),np.interp(s,cum,C[:,1]);o2,d2=np.interp(s+.12,cum,C[:,0]),np.interp(s+.12,cum,C[:,1]);t=V3(g*(o2-o),-(d2-d),0) if s+.12<cum[-1] else V3(g*.35,-.35,0);n=V3(-t[1]*g,t[0]*g,0);n/=np.linalg.norm(n);w=min(1,s/.16);n=n*w+V3(0,1,0)*(1-w);return V3(g*o,RY-d,z)+n/np.linalg.norm(n)*.03,n/np.linalg.norm(n)
    return at_
bump=lambda z,c,w,h:h*math.exp(-abs((z-c)/w)**3.4)
drift(lambda z:.42+.10*math.sin(z*5+1)+bump(z,.55,.17,1.15)+bump(z,-.75,.22,.52)+bump(z,-.05,.15,.22),main(1),R0+.03,R1-.03)
drift(lambda z:.40+.08*math.sin(z*6)+bump(z,.42,.18,1.25)+bump(z,-.90,.15,.62),main(-1),R0+.03,R1-.03)
def small(base,axis,cv,g,lift=.02):
    c=np.array(cv);q=np.r_[0,np.cumsum(np.linalg.norm(np.diff(c,axis=0),axis=1))]
    def at_(z,s):
        o,d=np.interp(s,q,c[:,0]),np.interp(s,q,c[:,1]);n=V3(g*.55,.83,0) if axis=='z' else V3(0,.83,g*.55);w=min(1,s/.10);n=n*w+V3(0,1,0)*(1-w);n/=np.linalg.norm(n);p=V3(g*o,base[1]-d,z) if axis=='z' else V3(z,base[1]-d,base[2]+g*o);return p+n*lift,n
    return at_
for g in (-1,1):
    drift(lambda z:.30+.10*math.sin(z*11+g)+bump(z,ZF+.45,.10,.22 if g>0 else .05),small((0,PY,0),'z',pc,g),pz-pl+.02,pz-.02,14,5,.055);drift(lambda z:.20+.05*math.sin(z*15+g),small((0,pk,dz),'x',dc,g),-1.12,-.50,12,5,.05)
def cap(lo,hi,h,n=10):
    """A soft cushion of snow on something flat."""
    cx,cz=(lo[0]+hi[0])/2,(lo[2]+hi[2])/2;a,b=(hi[0]-lo[0])/2,(hi[2]-lo[2])/2;P=[[(cx+a*t*math.copysign(abs(math.cos(q))**.55,math.cos(q)),lo[1]+h*(1-t**5),cz+b*t*math.copysign(abs(math.sin(q))**.55,math.sin(q))) for q in np.linspace(0,2*math.pi,2*n,endpoint=False)] for t in (.001,.6,.9,1.03)]
    for j in range(3):
        for i in range(2*n):
            m=(i+1)%(2*n);q=[P[j][i],P[j][m],P[j+1][m],P[j+1][i]];o=np.mean(q,0)-V3(cx,lo[1]-.12,cz);f=[np.array(x)-V3(cx,lo[1]-(.40,.14,.05,.02)[j+(s>1)],cz) for s,x in enumerate(q)];k.face(q,[k.at('snow',i/(2*n),j/3*.9),k.at('snow',(i+1)/(2*n),j/3*.9),k.at('snow',(i+1)/(2*n),(j+1)/3*.9),k.at('snow',i/(2*n),(j+1)/3*.9)],o,[x/np.linalg.norm(x) for x in f])
cap((cx-.21,1.955,cz-.21),(cx+.21,0,cz+.21),.075);cap((-.86,by+.005,ZF+.36),(-.36,0,bz),.05);cap((.40,by+.005,ZF+.30),(.90,0,bz),.06)
for g in (-1,1):
    for i in range(11):
        z=R0+.10+(L-.2)*i/10;h=k.rng.uniform(.07,.19);x=g*1.555;y=roof(1.56)-.04;k.lathe((x,y,z),[(0,-h),(.011,-h*.55),(.020,0)],6,lambda u,j,t:k.at('ice',.5,1-(j+t)/2))
# ---- boulders, steps, and the things by the door
def rock(c,s,n=10,nm='stone0'):
    rr=k.rng;pts=[]
    for j,(q,y) in enumerate(((.92,-.5),(1.0,-.05),(.86,.32),(.50,.50))):pts.append([V3(*c)+V3(s[0]*q*math.cos(2*math.pi*(i+.5*(j%2))/n)*rr.uniform(.90,1.08),s[1]*y*rr.uniform(.92,1.06),s[2]*q*math.sin(2*math.pi*(i+.5*(j%2))/n)*rr.uniform(.90,1.08)) for i in range(n)])
    for j in range(3):
        for i in range(n):m=(i+1)%n;q=[pts[j][i],pts[j][m],pts[j+1][m],pts[j+1][i]];k.face(q,[k.at(nm,*t) for t in ((.1,.9-.25*j),(.9,.9-.25*j),(.9,.65-.25*j),(.1,.65-.25*j))],np.mean(q,0)-np.array(c))
    k.face(pts[3],[k.at(nm,.5+.4*math.cos(2*math.pi*i/n),.3+.2*math.sin(2*math.pi*i/n)) for i in range(n)],(0,1,0))
h=(FLOOR-BASE)
for w,a,b in ((front,-1.30,1.30),(back,-1.30,1.30),(right,-.70,1.28),(left,-1.28,.70)):
    n=6 if b-a>2.3 else 5
    for i in range(n):
        x=a+(b-a)*(i+.5)/n
        if w is front and -.30<x<.62:continue
        p=w.p(x,BASE+h*.5+.01,.10);rock(p,(.30,h*k.rng.uniform(.98,1.12),.27),9,STONE[i%3])
        if (i+(w is back))%2==0:q=w.p(x,BASE+h*1.03,.12);cap((q[0]-.21,q[1],q[2]-.16),(q[0]+.21,0,q[2]+.16),.055,7)
k.patch((-X-.05,BASE,ZB-.05),(X+.05,FLOOR+.01,ZF+.05),'stone1','d')
for i in range(3):
    for j in range(2):z=ZF+.10+.30*i+.15*j;k.woodbox((-.28-.02*i,BASE+.145-.055*i-.05,z),(.58+.02*i,BASE+.20-.062*i,z+.142))
k.patch((-.22,BASE,ZF),(.52,BASE+.10,ZF+.60),'stone2','bd')
def lantern(x,y,z,s=1.):
    c=(x,y,z);k.lathe(c,[(0,-.17*s),(.03*s,-.15*s),(.075*s,-.11*s)],6,lambda u,j,t:k.at('iron',u,.5));k.lathe(c,[(.070*s,-.11*s),(.085*s,.09*s)],6,lambda u,j,t:k.at('glow',.5,1-t));k.lathe(c,[(.12*s,.088*s),(.085*s,.13*s),(.03*s,.18*s),(.02*s,.21*s),(0,.23*s)],6,lambda u,j,t:k.at('iron',u,.15*(j+t)))
    for i in range(6):a=2*math.pi*i/6;m=V3(math.cos(a),0,math.sin(a));k.beam(V3(*c)+m*.070*s+(0,-.11*s,0),V3(*c)+m*.085*s+(0,.09*s,0),.014*s,.010*s,m,ends=False,v=3)
lantern(-.80,-1.06,ZF+.21);k.beam((-.80,-.82,ZF+.06),(-.80,-.82,ZF+.23),.035,.03,(0,1,0),v=3);lantern(.86,-1.06,ZF+.21);k.beam((.86,-.82,ZF+.06),(.86,-.82,ZF+.23),.035,.03,(0,1,0),v=3)
c=(-.80,FLOOR+.02,ZF+.27);k.lathe(c,[(.10,0),(.13,.12),(.13,.18),(.10,.30),(0,.30)],12,lambda u,j,t:k.wood(1,fold(u*4)*.02+.3,fold(u*12)) if j<3 else k.at('rings',.5,.5))
for y in (.05,.24):k.lathe(c,[(.117 if y<.1 else .122,y),(.124 if y<.1 else .118,y+.03)],12,lambda u,j,t:k.at('iron',u,.3))
cap((c[0]-.11,c[1]+.30,c[2]-.11),(c[0]+.11,0,c[2]+.11),.05,6)
for g,cc in ((0,'red'),(1,'teal')):                      # a pair of skis leaning by the door
    x=.80+.09*g;p=[V3(x,FLOOR+.03,ZF+.34),V3(x+.03,-1.02,ZF+.16),V3(x+.035,-.94,ZF+.17),V3(x+.04,-.89,ZF+.22)]
    for a,b in zip(p,p[1:]):
        d=b-a;n=np.cross((1,0,0),d);n/=np.linalg.norm(n);n=n if n[2]>0 else -n;s=V3(.032,0,0)
        for sg in (1,-1):k.face([a-s+n*.006*sg,a+s+n*.006*sg,b+s+n*.006*sg,b-s+n*.006*sg],[k.at(cc,*t) for t in ((0,1),(1,1),(1,0),(0,0))],n*sg)
for j in range(4):                                       # firewood stacked under the eaves
    for i in range(6-j):log((-X-.20,FLOOR+.03+.105*j,-.86+.115*i+.057*j),(-X-.47,FLOOR+.03+.105*j,-.86+.115*i+.057*j),.056,8,nm=LOG[(i+j)%3])
cap((-X-.48,FLOOR+.415,-.66),(-X-.19,0,-.30),.05,7)
k.save('SnowLodge',LO,HI)
