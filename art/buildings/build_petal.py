"""Bloomfall's petal house, rebuilt with the kit: coral clay tiles, cream walls, an arched porch truss, vines and flowers."""
from kit import *
k=Kit(seed=8,unit=3.);A=k.add
for v,c in enumerate([(232,112,96),(222,100,86),(240,124,106),(214,94,84),(236,118,98),(226,106,96)]):A(f'tile{v}',pantile(c,v))
k.woods=5
for v,c in enumerate([(120,70,36),(110,62,32),(130,78,42),(102,58,30),(124,66,34)]):A(f'wood{v}',timber(c,v))
W=(246,234,204);A('wall0',plaster(W,71,True));A('wall1',plaster(W,72,True));A('plain',plaster(W,73,False))
A('door',boards((118,68,36),21,256,160,5));A('dark',boards((82,50,28),33,192,256,8))
g=pane((214,240,248),(134,184,206),5,128,96);Y,X=grid(128,96)
for a,w in ((.35,.10),(.62,.05)):g+=(46*np.exp(-(((X+Y*.75)/1.4-a)/w)**2))[...,None]
A('glass',np.clip(g,0,255))
for v,c in enumerate([(128,142,158),(116,130,147),(140,152,166)]):A(f'stone{v}',stone(c,v,96,128))
A('leaf0',leaf((30,84,36),(76,150,60)));A('leaf1',leaf((26,72,34),(62,134,54)));A('petal',leaf((250,176,190),(255,226,230)));A('petal2',leaf((255,222,150),(255,246,214)))
A('ridge',ramp((240,134,116),(196,82,72),64,128,8));A('gold',ramp((255,224,122),(212,146,42)));A('clay',ramp((206,120,72),(146,76,44),64,64,4));A('soffit',ramp((92,56,32),(62,38,22)));A('fruit',ramp((255,120,92),(196,36,40)));A('citrus',ramp((255,206,92),(240,128,36)));A('soil',ramp((70,46,30),(48,32,22)));A('stem',ramp((78,116,52),(92,70,40)))
sun=np.ones((160,160,3),'f4')*rgb(244,190,74);Y,X=grid(160,160);d=np.hypot(X-.5,Y-.5);sun*=(1.12-.55*d+.05*noise(160,160,12,12,3))[...,None]
q=lambda x,y:(int(x*160),int(y*160));c=(150,92,26)
cv2.circle(sun,q(.5,.5),74,(176,114,34),5,cv2.LINE_AA);cv2.circle(sun,q(.5,.5),66,(255,226,128),3,cv2.LINE_AA)
for s in (-1,1):cv2.ellipse(sun,q(.5+s*.15,.44),(11,8),0,200,340,c,4,cv2.LINE_AA);cv2.circle(sun,q(.5+s*.24,.60),11,(240,150,72),-1,cv2.LINE_AA)
cv2.ellipse(sun,q(.5,.56),(26,20),0,25,155,c,5,cv2.LINE_AA);A('sun',np.clip(sun,0,255))
WALL=['wall0','wall1'];STONE=['stone0','stone1','stone2'];TILE=[f'tile{v}' for v in range(6)]
X0,X1,ZB,ZF=-1.04,1.16,-1.06,.69;CX=.06;MZ=(ZB+ZF)/2;BASE,SILL,WOOD,TOP=-1.447,-1.30,-.985,.46
front=Wall(k,(0,0,ZF),(1,0,0),(0,0,1));back=Wall(k,(0,0,ZB),(-1,0,0),(0,0,-1));right=Wall(k,(X1,0,0),(0,0,-1),(1,0,0));left=Wall(k,(X0,0,0),(0,0,1),(-1,0,0))
# ---- roof line first: a gentle flare, the same on both sides
RY=1.27;R0,R1=-1.22,.97;curve=[(0,0),(.42,.31),(.84,.60),(1.12,.745),(1.27,.80)];hi=lambda x:RY-np.interp(abs(x-CX),[a for a,b in curve],[b for a,b in curve])
def crown(z,flip=1):
    """The outline under the gable, for the boards that fill it."""
    return [(flip*x,hi(x)-.075) for x in np.linspace(CX-1.10,CX+1.10,13)]
# ---- walls: one plaster panel to each bay
B=.62
for w,a,b in ((front,X0,-.66),(front,-.66,-.30),(front,.62,.78),(front,.78,X1),(back,-X1,-.58),(back,-.58,.46),(back,.46,-X0),(right,-ZF,-ZB),(left,ZB,ZF)):w.cell(a,b,WOOD,TOP+(.12 if w is front or w is back else 0),WALL[int(k.rng.integers(0,2))])
DX,DR,DS=.14,.40,-.10                                  # the door
o=round_arch(DX,SILL,DR+.03,DS,12);front.fill(rect(-.30,WOOD,.62,TOP+.12).difference(Polygon(o)),lambda x,y:k.at('plain',(x+.4)/1.2,(.7-y)/1.9))
for w,s in ((front,1),(back,-1)):
    t=crown(0,s);p=Polygon(sorted([(x,y) for x,y in t],key=lambda q:q[0])+[(s*CX+1.02,TOP-.02),(s*CX-1.02,TOP-.02)]).buffer(0);w.fill(p,lambda x,y:k.at('dark',(x-s*CX+1.1)/2.2,(1.2-y)/.8),.012)
# ---- timber: corner posts, base boards, and the stone below
for w,a,b in ((front,X0,X1),(back,-X1,-X0),(right,-ZF,-ZB),(left,ZB,ZF)):
    spans=[(a-.03,b+.03)] if w is not front else [(a-.03,DX-DR-.02),(DX+DR+.02,b+.03)]
    for u,v in spans:
        for i in range(2):w.beam((u,SILL+.08+.157*i),(v,SILL+.08+.157*i),.152,.045)
        n=max(1,round((v-u)/.42))
        for i in range(n):x=u+(v-u)*i/n;w.block(x+.004,x+(v-u)/n-.004,BASE,SILL,.055,STONE)
    for x in (a+.045,b-.045):w.beam((x,WOOD-.02),(x,TOP+.02),.10,.035)
    w.beam((a,TOP-.005),(b,TOP-.005),.09,.045)
back.beam((-.58,WOOD),(-.58,TOP),.075,.028);back.beam((.46,WOOD),(.46,TOP),.075,.028)
# ---- door
front.band(round_arch(DX,SILL,DR-.065,DS,12),round_arch(DX,SILL,DR+.035,DS,12),.085);inner=DR-.065;D=round_arch(DX,SILL,inner,DS,12);front.fit(Polygon(D),'door',.015)
for g in (-1,1):
    s=DX+g*.165;h=.095;pts=[(s-h,-.40),(s+h,-.40)]+[(s+h*x,min(.02+.0*x,DS+math.sqrt(max(0,(inner-.03)**2-(s+h*x-DX)**2))-.035)) for x in (1,)]
    x_in,x_out=s-g*h,s+g*h;arc=[(x,DS+math.sqrt(max(0,(inner-.045)**2-(x-DX)**2))) for x in np.linspace(x_out,x_in,6)];q=[(x_in,-.40),(x_out,-.40)]+arc;q=Polygon(q);front.fit(q,'glass',.022)
    ring=list(q.exterior.coords)[:-1];
    for a,b in zip(ring,ring[1:]+ring[:1]):front.beam(a,b,.030,.022,lift=.018,ends=False,v=3)
    front.beam((s-h,-.15),(s+h,-.15),.026,.018,lift=.02,ends=False,v=3)
front.beam((DX-inner,-.50),(DX+inner,-.50),.10,.022,lift=.016,v=2);front.beam((DX,SILL),(DX,DS+inner),.05,.024,lift=.016,v=1);front.beam((DX-inner,SILL+.07),(DX+inner,SILL+.07),.12,.02,lift=.016,v=2)
k.lathe((DX+.075,-.60,ZF+.03),[(.0,-.03),(.03,-.015),(.03,.015),(0,.03)],8,lambda u,j,t:k.at('gold',u,(j+t)/3))
# ---- the porch truss: two posts, a bow, and curved braces, with the sun plaque at its middle
PX=(-.66,.78);TZ=.10
for x,g in ((PX[0],1),(PX[1],-1)):
    front.beam((x,WOOD-.30),(x,.22),.115,TZ);front.beam((x,.10),(x-g*.26,.50),.10,TZ);front.beam((x+g*.02,.18),(x+g*.26,.44),.10,TZ-.012);front.beam((x+g*.205,.02),(x+g*.205,.40),.075,TZ-.03)
bow=lambda r,t:(CX+r[0]*math.cos(t),.14+r[1]*math.sin(t));T=[math.pi*(.97-.94*i/14) for i in range(15)];front.band([bow((.62,.42),t) for t in T],[bow((.72,.535),t) for t in T],TZ)
c=(CX,.80);n=20;ring=lambda r,d:[front.p(c[0]+r*math.cos(2*math.pi*i/n),c[1]+r*math.sin(2*math.pi*i/n),d) for i in range(n)]
O,I=ring(.19,.13),ring(.19,.0);k.face(O,[k.at('sun',.5+.5*math.cos(2*math.pi*i/n),.5-.5*math.sin(2*math.pi*i/n)) for i in range(n)],front.n)
for i in range(n):j=(i+1)%n;a=2*math.pi*(i+.5)/n;k.face([I[i],I[j],O[j],O[i]],[k.at('gold',.5,.9)]*2+[k.at('gold',.5,.4)]*2,(math.cos(a),math.sin(a),0))
# ---- windows: a wooden frame and four panes, shutters, and a box of flowers
def flower(p,s,kind,up=(0,1,0)):
    """Five petals round a gold middle, facing `up`."""
    up=np.array(up,float);up/=np.linalg.norm(up);a=np.cross(up,(.31,.2,.93));a/=np.linalg.norm(a);b=np.cross(up,a);p=np.array(p,float);t0=k.rng.uniform(0,6.28)
    for i in range(5):
        t=t0+2*math.pi*i/5;d=a*math.cos(t)+b*math.sin(t);e=np.cross(up,d);q=[p,p+d*s*.55+e*s*.40+up*s*.22,p+d*s*1.02+e*s*.16+up*s*.36,p+d*s*1.02-e*s*.16+up*s*.36,p+d*s*.55-e*s*.40+up*s*.22];w=[k.at(kind,*z) for z in ((.5,0),(1,.55),(.7,1),(.3,1),(0,.55))]
        k.face(q,w,up);k.face(q,w,-up)
    k.face([p+up*s*.16+(a*math.cos(2*math.pi*i/6)+b*math.sin(2*math.pi*i/6))*s*.24 for i in range(6)],[k.at('gold',.5,.2)]*6,up)
def leaf_(p,d,up,l,w):
    """A folded leaf from p along d."""
    d,up,p=(np.array(q,float) for q in (d,up,p));d/=np.linalg.norm(d);e=np.cross(d,up);e/=np.linalg.norm(e) or 1;f=np.cross(e,d);nm=f'leaf{int(k.rng.integers(0,2))}';tip=p+d*l-f*l*.12;mid=p+d*l*.48+f*l*.05
    for g in (-1,1):
        q=[p,p+d*l*.42+e*g*w*.5+f*l*.13,tip,mid];t=[k.at(nm,.5,0),k.at(nm,.5+g*.5,.42),k.at(nm,.5,1),k.at(nm,.5,.48)];k.face(q,t,f);k.face(q,t,-f)
def box_of_flowers(w,cx,y,half,d):
    w.beam((cx-half,y),(cx+half,y),.12,d,v=2);w.k.face([w.p(cx-half+.01,y+.055,.01),w.p(cx+half-.01,y+.055,.01),w.p(cx+half-.01,y+.055,d-.01),w.p(cx-half+.01,y+.055,d-.01)],[k.at('soil',.5,.5)]*4,(0,1,0))
    m=int(half*2/.095)
    for i in range(m):
        x=cx-half+.05+(2*half-.1)*i/(m-1);p=w.p(x,y+.05,d*.55)
        for g in (-1,1):leaf_(p,w.r*g*.6+w.n*.7+V3(0,k.rng.uniform(.5,1.1),0),(0,1,0),.13,.08)
        flower(w.p(x+k.rng.uniform(-.015,.015),y+.115+.03*(i%2),d*.62+.02*(i%3)),.052,('petal','petal2')[i%3==2],w.n*.7+V3(0,1,0))
def window(w,cx,shut=True,half=.20,y0=-.55,y1=.06):
    w.cell(cx-half,cx+half,y0,y1,'glass',.006)
    for x in (cx-half-.02,cx+half+.02):w.beam((x,y0-.03),(x,y1+.02),.065,.055)
    w.beam((cx,y0),(cx,y1),.032,.03,ends=False);w.beam((cx-half,(y0+y1)/2),(cx+half,(y0+y1)/2),.032,.028,ends=False);w.beam((cx-half-.10,y1+.055),(cx+half+.10,y1+.055),.11,.08,v=0);w.beam((cx-half-.08,y0-.035),(cx+half+.08,y0-.035),.055,.09,v=3)
    if shut:
        for g in (-1,1):
            x=cx+g*(half+.155);w.cell(x-.095,x+.095,y0,y1,'dark',.028)
            for e in (-1,1):w.beam((x+e*.085,y0),(x+e*.085,y1),.03,.042,v=4);w.beam((x-.09,(y0+y1)/2+e*(y1-y0)/2-e*.015),(x+.09,(y0+y1)/2+e*(y1-y0)/2-e*.015),.03,.044,v=4)
            for i in range(5):y=y0+.06+(y1-y0-.12)*(i+.5)/5;w.beam((x-.07,y),(x+.07,y),.06,.038,ends=False,v=i)
    box_of_flowers(w,cx,y0-.135,half+.10,.15)
window(right,-MZ);window(left,MZ);window(back,-CX)
# ---- roof
L=R1-R0;k.slope((CX,RY,R1),(0,0,-1),L,curve,.155,.215,TILE,lift=.10,bow=.16,flip=-1);k.slope((CX,RY,R1),(0,0,-1),L,curve,.155,.215,TILE,lift=.10,bow=.16);k.roof((CX,RY,R1),(0,0,-1),L,curve,.06,'soffit',v=1);k.roof((CX,RY,R0),(0,0,1),L,curve,.06,'soffit',v=1)
k.ridge((CX,RY+.035,R0),(CX,RY+.035,R1),'ridge',.085,.215)
for z,s in ((R0,-1),(R1,1)):
    k.lathe((CX,RY+.045,z+s*.01),[(0,-.105),(.075,-.075),(.105,0),(.075,.075),(0,.105)],12,lambda u,j,t:k.at('ridge',u,1-(j+t)/4))
    for g in (-1,1):
        q=[(CX+g*a,RY-b-.055) for a,b in curve]
        for a,b in zip(q,q[1:]):k.beam((a[0],a[1],z-s*.035),(b[0],b[1],z-s*.035),.095,.05,(0,0,s),v=2)
# ---- deck and steps
for i in range(3):k.woodbox((-.72,SILL-.055,ZF+.045+.125*i),(1.0-.16,SILL,ZF+.045+.125*i+.119))
for i in range(5):x=-.72+1.56*i/5;k.patch((x+.004,BASE,ZF+.05),(x+1.56/5-.004,SILL-.055,ZF+.40),STONE[i%3],'bd')
for i in range(2):k.woodbox((DX-.42,BASE+.02,ZF+.42+.13*i),(DX+.42,BASE+.075,ZF+.42+.13*i+.124))
# ---- crates of fruit, pots, vines, the sign and a lantern
def crate(x0,x1,z0,z1,y,h,kind):
    k.box((x0+.02,y,z0+.02),(x1-.02,y+h-.03,z1-.02),lambda n,w,hh:[k.at('soil',*t) for t in ((0,1),(1,1),(1,0),(0,0))])
    for i in range(3):
        a,b=y+h*i/3+.004,y+h*(i+1)/3-.006
        for z in (z0,z1-.022):k.woodbox((x0,a,z),(x1,b,z+.022))
        for x in (x0,x1-.022):k.woodbox((x,a,z0+.022),(x+.022,b,z1-.022))
    for x in (x0-.006,x1-.029):
        for z in (z0-.006,z1-.029):k.woodbox((x,y,z),(x+.035,y+h+.012,z+.035))
    nx,nz=max(2,round((x1-x0)/.115)),max(2,round((z1-z0)/.115))
    for i in range(nx):
        for j in range(nz):
            c=(x0+.06+(x1-x0-.12)*i/(nx-1),y+h+.012*((i+j)%2),z0+.06+(z1-z0-.12)*j/(nz-1));k.lathe(c,[(0,-.05),(.048,-.03),(.060,.005),(.042,.043),(0,.045)],8,lambda u,m,t:k.at(kind,u,1-(m+t)/4),turn=i*.3);k.beam(V3(*c)+(0,.038,0),V3(*c)+(.012,.075,0),.010,.010,(0,0,1),v=3)
crate(-.70,-.30,ZF+.08,ZF+.36,SILL,.23,'fruit');crate(.60,.90,ZF+.08,ZF+.34,SILL,.26,'citrus')
def pot(x,z,s,n):
    k.lathe((x,BASE,z),[(.10*s,0),(.165*s,.12*s),(.175*s,.20*s),(.13*s,.27*s),(.15*s,.29*s),(.15*s,.32*s),(.115*s,.32*s)],14,lambda u,j,t:k.at('clay',u,.85-.7*(j+t)/6));k.lathe((x,BASE,z),[(.12*s,.305*s),(0,.31*s)],14,lambda u,j,t:k.at('soil',.5,.5))
    for i in range(n):
        a=2*math.pi*i/n+.3;d=V3(math.cos(a),0,math.sin(a));p=V3(x,BASE+.30*s,z)+d*.05*s;h=k.rng.uniform(.18,.34)*s;q=p+d*h*.55+V3(0,h,0);k.beam(p,q,.014,.012,np.cross(d,(0,1,0)),ends=False,v=3);flower(q,.075*s,('petal','petal2')[i%3==2],d*.6+V3(0,1,0));leaf_(p+(q-p)*.35,d+V3(0,.5,0),(0,1,0),.17*s,.10*s);leaf_(p,d*1.0+V3(0,.25,0),(0,1,0),.24*s,.13*s)
pot(1.35,.78,1.0,7);pot(-1.22,.86,.9,6);pot(1.42,-.55,.8,5);pot(-1.30,-.50,.8,5)
def vine(w,pts,step=.085,d=.05):
    pts=np.array(pts,float);cum=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))];at_=lambda s:(np.interp(s,cum,pts[:,0])+.018*math.sin(s*9),np.interp(s,cum,pts[:,1]));m=int(cum[-1]/step)
    for i in range(m):
        a,b=at_(i*step),at_((i+1)*step);w.beam(a,b,.020,.018,lift=d,ends=False,v=1);g=(-1)**i;p=w.p(*b,d+.02);leaf_(p,w.r*g*.9+V3(0,k.rng.uniform(-.3,.7),0)+w.n*.25,w.n,.125,.095)
        if i%2:leaf_(p,w.r*-g*.6+V3(0,-.5,0)+w.n*.3,w.n,.10,.08)
        if i%5==3:flower(w.p(b[0]-g*.03,b[1]+.02,d+.05),.050,'petal',w.n)
vine(front,[(-.66,-1.0),(-.70,-.5),(-.62,0),(-.76,.30),(-.92,.44)],d=.115);vine(front,[(.80,-.95),(.74,-.45),(.82,.02),(.94,.30),(1.08,.42)],d=.115);vine(back,[(.72,-1.0),(.80,-.4),(.68,.1),(.82,.36)],d=.03)
vine(right,[(-ZB-.05,-1.0),(-ZB-.10,-.3),(-ZB-.05,.38)],d=.045);vine(left,[(ZB+.05,-1.0),(ZB+.11,-.35),(ZB+.05,.38)],d=.045)
front.beam((.86,-.30),(1.13,-.30),.17,.035,v=2);front.beam((.88,-.215),(.88,-.13),.018,.018,v=3);front.beam((1.11,-.215),(1.11,-.13),.018,.018,v=3);front.beam((.84,-.125),(1.15,-.125),.03,.05,v=1);flower(front.p(.995,-.30,.045),.055,'petal2',front.n)
x,y,z=-.86,-.02,ZF+.12;c=(x,y,z);front.beam((x,.20),(x,.23),.03,.13,v=3);k.lathe(c,[(0,-.13),(.05,-.09)],6,lambda u,j,t:k.at('gold',u,.8));k.lathe(c,[(.046,-.09),(.056,.06)],6,lambda u,j,t:k.at('petal2',.5,.3+.6*t))
for i in range(6):a=2*math.pi*i/6;m=V3(math.cos(a),0,math.sin(a));k.beam(V3(*c)+m*.046+(0,-.09,0),V3(*c)+m*.056+(0,.06,0),.012,.007,m,ends=False,v=3)
k.lathe(c,[(.052,.0595),(.08,.06),(.05,.10),(.012,.14),(.012,.20)],6,lambda u,j,t:k.at('gold',u,.9-.2*(j+t)))
k.save('PetalShed',(-1.6791345367721653,-1.447065374321892,-1.4181336206474042),(1.6808654632278346,1.422934625678108,1.4318663793525959))
