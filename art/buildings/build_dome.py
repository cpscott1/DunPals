"""The Astral observatory, rebuilt with the kit: a tower of real stone blocks, a star-painted dome and a brass telescope."""
from kit import *
k=Kit(seed=4,unit=3.);A=k.add
for v,c in enumerate([(228,218,204),(218,207,192),(236,228,214),(222,214,204),(230,216,198)]):A(f'ivory{v}',stone(c,v,112,160))
for v,c in enumerate([(116,118,128),(104,106,117),(126,128,138)]):A(f'grey{v}',stone(c,v+9,112,144))
k.woods=2
for v,c in enumerate([(206,150,52),(190,134,44)]):A(f'wood{v}',timber(c,v))
rng=np.random.default_rng(3)
def sky(v):
    h,w=256,144;Y,X=grid(h,w);im=(rgb(74,60,150)*(1-Y)[...,None]+rgb(34,26,92)*Y[...,None])*(1+.05*noise(h,w,34,34,v))[...,None];im*=(.80+.20*np.clip(np.minimum(X,1-X)/.10,0,1))[...,None]
    im+=np.clip(noise(h,w,46,60,v+7)-.5,0,1)[...,None]*rgb(34,24,58)
    pts=[];q=0
    while len(pts)<9 and q<500:
        q+=1;x,y=rng.uniform(22,w-22),rng.uniform(20,h-22)
        if all(math.dist((x,y),z)>38 for z in pts):pts.append((x,y))
    for i,(x,y) in enumerate(pts):
        r=(11,7,5)[i%3];p=np.array([(a*16,b*16) for a,b in star(x,y,r,.42)]).astype(np.int32);cv2.circle(im,(int(x),int(y)),int(r*1.5),tuple(float(t) for t in im[int(y),int(x)]*1.16),-1,cv2.LINE_AA);cv2.fillPoly(im,[p],(255,220,132),cv2.LINE_AA,4)
    for _ in range(16):cv2.circle(im,(int(rng.uniform(8,w-8)),int(rng.uniform(8,h-8))),1,(214,206,255),-1,cv2.LINE_AA)
    return np.clip(im,0,255)
for v in range(3):A(f'sky{v}',sky(v))
def glass(h=200,w=128):
    Y,X=grid(h,w);im=rgb(132,206,255)*(1-Y)[...,None]+rgb(44,92,190)*Y[...,None];im*=(1+.03*noise(h,w,22,22,8))[...,None]
    for x,y,r in ((.5,.56,.20),(.30,.27,.08),(.72,.80,.08)):cv2.fillPoly(im,[np.array([(a*w*16,b*h*16) for a,b in [(x+(p-x),y+(q-y)*w/h) for p,q in star(x,y,r,.45)]]).astype(np.int32)],(255,240,190),cv2.LINE_AA,4)
    return np.clip(im,0,255)
A('glass',glass());A('porthole',np.clip(cv2.resize(glass()[30:158],(128,128)),0,255))
d=boards((104,60,128),21,256,144,4);A('door',d);A('gold',ramp((255,220,120),(196,130,38),64,128,6));A('lead',ramp((92,76,120),(56,44,82)));A('lens',ramp((150,220,255),(40,70,150)));A('deck',stone((170,164,166),44,96,96));A('hollow',ramp((40,34,60),(24,20,40)))
for v,c in enumerate([(204,194,216),(194,184,208)]):A(f'trim{v}',stone(c,v+20,96,96))
A('joint',ramp((150,138,126),(150,138,126)));A('joint2',ramp((62,62,74),(62,62,74)));TRIM=['trim0','trim1']
IVORY=[f'ivory{v}' for v in range(5)];GREY=[f'grey{v}' for v in range(3)]
LO,HI=(-1.4931251545492874,-2.5663159312766783,-1.4737500703700506),(1.4868748454507126,2.563684068723321,1.4562499296299498);B=LO[1]
SQ=np.diag([1,1,.82]);AT=(0,0,-.262);k.place(SQ,AT)          # the tower is a little shallower than it is wide
polar=lambda a,r,y:V3(r*math.sin(a),y,r*math.cos(a))
def ring_of_stones(r,y0,y1,n,off,names,out=.018,gap=.006,skip=None):
    """One course of curved blocks, each two faces wide."""
    for i in range(n):
        a0,a1=2*math.pi*(i+off)/n,2*math.pi*(i+1+off)/n;g=gap/r;a0+=g;a1-=g;m=(a0+a1)/2;nm=names[int(k.rng.integers(0,len(names)))];R=r+out*k.rng.uniform(.75,1.15)
        for u,a,b in ((0,a0,m),(.5,m,a1)):
            q=[polar(a,R,y0+gap),polar(b,R,y0+gap),polar(b,R,y1-gap),polar(a,R,y1-gap)];N=[polar(t,1,0) for t in (a,b,b,a)];k.face(q,[k.at(nm,*t) for t in ((u,1),(u+.5,1),(u+.5,0),(u,0))],polar(m,1,0),N)
            for y,s in ((y0+gap,-1),(y1-gap,1)):k.face([polar(a,R,y),polar(b,R,y),polar(b,r-.02,y),polar(a,r-.02,y)],[k.at(nm,*t) for t in ((u,.4),(u+.5,.4),(u+.5,.6),(u,.6))],(0,s,0))
        for a in (a0,a1):k.face([polar(a,R,y0+gap),polar(a,R,y1-gap),polar(a,r-.02,y1-gap),polar(a,r-.02,y0+gap)],[k.at(nm,.5,.8)]*4,polar(a+(-1.57 if a==a0 else 1.57),1,0))
dark=lambda r,y0,y1,nm='joint',n=32:k.lathe((0,0,0),[(r,y0),(r,y1)],n,lambda u,j,t:k.at(nm,.5,.5))
# ---- footing, wall, and the ledge the dome sits on
dark(1.30,B,-2.12,'joint2')
for i,(y0,y1) in enumerate(((B,-2.35),(-2.35,-2.15))):ring_of_stones(1.31,y0,y1,16,.5*(i%2),GREY,.03)
k.lathe((0,0,0),[(1.36,-2.155),(1.385,-2.13),(1.385,-2.09),(1.24,-2.07)],32,lambda u,j,t:k.at('grey2',fold(u*8),.2+.2*(j+t)))
for i in range(10):
    a=2*math.pi*(i+.5)/10;w=Wall(k,polar(a,1.32,0),(math.cos(a),0,-math.sin(a)),(math.sin(a),0,math.cos(a)));w.block(-.12,.12,B,-2.10,.13,GREY);w.block(-.14,.14,-2.10,-2.03,.16,GREY)
R=1.215;dark(R,-2.1,.26);H=.333
for i in range(7):ring_of_stones(R,-2.075+H*i,-2.075+H*(i+1),14,.5*(i%2)+.13,IVORY)
for i in range(18):
    a=2*math.pi*(i+.5)/18;c,s=math.cos(a),math.sin(a);w=Wall(k,polar(a,1.22,0),(c,0,-s),(s,0,c))
    q=[(0,-.06),(.06,-.05),(.21,.12),(.21,.26),(0,.26)];t=[k.at('ivory3',*z) for z in ((0,1),(.2,1),(1,.5),(1,0),(0,0))]
    for g in (-1,1):k.face([w.p(g*.07,y,d) for d,y in q],t,w.r*g)
    for (d0,y0),(d1,y1) in zip(q[:3],q[1:4]):k.face([w.p(-.07,y0,d0),w.p(.07,y0,d0),w.p(.07,y1,d1),w.p(-.07,y1,d1)],[k.at('ivory1',*z) for z in ((0,1),(1,1),(1,0),(0,0))],w.n-V3(0,.4,0))
dark(1.42,.25,.70);k.lathe((0,0,0),[(1.21,.25),(1.44,.25)],32,lambda u,j,t:k.at('ivory1',.5,.9))
for i,(y0,y1) in enumerate(((.25,.47),(.47,.69))):ring_of_stones(1.43,y0,y1,20,.5*(i%2),IVORY,.02)
k.lathe((0,0,0),[(1.45,.685),(1.475,.70),(1.475,.755),(1.45,.77),(1.20,.77)],32,lambda u,j,t:k.at('ivory2',fold(u*10),.15+.18*(j+t)))
# ---- the dome: twelve painted panels between raised gold ribs
DR=1.235;Y0=.77;prof=lambda t:(DR*math.cos(t*math.pi/2)**.92 if t<1 else 0,Y0+1.27*math.sin(t*math.pi/2));TT=[i/9*.90 for i in range(10)]
for i in range(12):
    nm=f'sky{i%3}'
    for g in range(2):
        a0,a1=2*math.pi*(i+g/2)/12,2*math.pi*(i+(g+1)/2)/12
        for t0,t1 in zip(TT,TT[1:]):
            (r0,y0),(r1,y1)=prof(t0),prof(t1);nn=lambda a,t:V3(math.sin(a)*math.cos(t*1.57),math.sin(t*1.57),math.cos(a)*math.cos(t*1.57));k.face([polar(a0,r0,y0),polar(a1,r0,y0),polar(a1,r1,y1),polar(a0,r1,y1)],[k.at(nm,g/2,1-t0),k.at(nm,(g+1)/2,1-t0),k.at(nm,(g+1)/2,1-t1),k.at(nm,g/2,1-t1)],nn((a0+a1)/2,(t0+t1)/2),[nn(a0,t0),nn(a1,t0),nn(a1,t1),nn(a0,t1)])
    a=2*math.pi*i/12;side=V3(math.cos(a),0,-math.sin(a))
    for t0,t1 in zip(TT,TT[1:]):
        (r0,y0),(r1,y1)=prof(t0),prof(t1);w0,w1=.030*(1-.55*t0),.030*(1-.55*t1);o=V3(math.sin(a)*math.cos((t0+t1)*.785),math.sin((t0+t1)*.785),math.cos(a)*math.cos((t0+t1)*.785));p,q=polar(a,r0,y0),polar(a,r1,y1)
        k.face([p-side*w0+o*.022,p+side*w0+o*.022,q+side*w1+o*.022,q-side*w1+o*.022],[k.at('gold',*z) for z in ((0,.4),(1,.4),(1,.2),(0,.2))],o)
        for g in (-1,1):k.face([p+side*g*w0+o*.022,q+side*g*w1+o*.022,q+side*g*w1-o*.02,p+side*g*w0-o*.02],[k.at('gold',.5,.8)]*4,side*g)
G=lambda u,j,t:k.at('gold',fold(u*2),.15+.5*((j+t)%1.7)/1.7)
k.lathe((0,0,0),[(1.25,.765),(1.29,.79),(1.29,.83),(1.24,.86)],36,G)
k.lathe((0,0,0),[(.36,1.985),(.40,2.0),(.38,2.03),(.20,2.10),(.11,2.13),(.11,2.17),(.13,2.22),(.12,2.28),(.055,2.33),(.09,2.355),(.05,2.39),(.035,2.45),(.05,2.485),(.045,2.525),(0,HI[1])],16,G)
# ---- windows and the door sit proud of the round wall, each in its own stone frame
def bay(a,r=R):s,c=math.sin(a),math.cos(a);return Wall(k,polar(a,r,0),(c,0,-s),(s,0,c))
def laid(q,m):a,b,c,d=(np.array(z) for z in (q[0],q[1],q[-2],q[-1]));return [tuple(a+(b-a)*t/m) for t in range(m)]+q[1:-1]+[tuple(c+(d-c)*(t+1)/m) for t in range(m)]
def lancet(a,base=-.74,r=.17,spring=-.36):
    w=bay(a);i,o=sill_arch(0,base,r,spring,4),sill_arch(0,base,r+.09,spring,4);w.stones(laid(i,2),laid(o,2),.095,TRIM,0);w.fit(Polygon(i),'glass',.035);w.block(-r-.13,r+.13,base-.07,base,.13,TRIM)
    b=dict(w=.020,d=.022,lift=.035,ends=False,v=0);w.beam((0,base),(0,spring+r*1.25),**b);w.beam((-r,spring),(r,spring),**b);w.beam((-r,(base+spring)/2),(r,(base+spring)/2),**b)
def porthole(w,y,r,d=.09,frame='stone'):
    n=16;c=lambda q:[(q*math.cos(2*math.pi*i/n),y+q*math.sin(2*math.pi*i/n)) for i in range(n)];p=c(r);w.fit(Polygon(p),'porthole',d-.05);i,o=p+p[:1],c(r+.085);w.stones(i[::2],(o+o[:1])[::2],d,TRIM,0) if frame=='stone' else w.band(p,o,d,closed=True,v=0)
    for q in range(4):a=math.pi*q/4;w.beam((-r*math.cos(a),y-r*math.sin(a)),(r*math.cos(a),y+r*math.sin(a)),.016,.018,lift=d-.05,ends=False,v=1)
D=math.radians
for a in (-28,42,118,180,242):lancet(D(a))
porthole(bay(D(-72)),-1.13,.15);porthole(bay(D(86)),-1.13,.15);porthole(bay(D(150)),-1.13,.15);porthole(bay(D(212)),-1.13,.15)
w=bay(0);i,o=sill_arch(0,-2.12,.31,-1.52,6,1.35),sill_arch(0,-2.12,.45,-1.52,6,1.28);w.stones(laid(i,3),laid(o,3),.15,TRIM,0);w.fit(Polygon(i),'door',.06);v0=dict(lift=.06,ends=False,v=0)
for g in (-1,1):w.beam((g*.155,-2.02),(g*.155,-1.30),.018,.016,**v0)
for y in (-1.95,-1.60):w.beam((-.31,y),(.31,y),.045,.020,**v0)
def plaque(w,x,y,r,d):
    w.fill(Polygon(star(x,y,r,.5)),lambda a,b:k.at('gold',.5+(a-x)/(2.2*r),.5-(b-y)/(2.2*r)),d+.05);q=star(x,y,r,.5)
    for a,b in zip(q,q[1:]+q[:1]):w.side(a,b,d-.06,d+.05,[k.at('gold',.5,.9)]*4,((a[0]+b[0])/2-x,(a[1]+b[1])/2-y))
plaque(w,0,-.93,.105,.05);plaque(w,-.60,-1.42,.085,-.06);plaque(w,.60,-1.42,.085,-.06);k.lathe(w.p(-.20,-1.72,.105),[(0,-.035),(.035,-.012),(.035,.012),(0,.035)],8,G)
# ---- steps up to the door
k.place()
zf=AT[2]+1.30*.82
for i in range(4):
    y=-2.14-.105*i
    for j in range(3):x=-.36+.24*j;k.patch((x+.004,B,zf-.12),(x+.236,y,zf+.10+.115*i),GREY[(i+j)%3],'bd')
for g in (-1,1):x0,x1=sorted((g*.37,g*.53));k.patch((x0,B,zf-.1),(x1,-2.04,zf+.22),'grey2','bd');k.patch((x0-.02,-2.04,zf-.1),(x1+.02,-1.98,zf+.25),'grey0','b');k.patch((x0,B,zf+.22),(x1,-2.30,zf+.47),'grey1','bd');k.patch((x0-.02,-2.30,zf+.22),(x1+.02,-2.25,zf+.50),'grey0','b')
# ---- the round lookout on the dome, in a gold hood
k.place(SQ,AT);w=bay(D(-56),1.10);h=round_arch(0,.77,.17,.93,8);H2=round_arch(0,.77,.27,.93,8);w.fit(Polygon(h),'ivory2',.26);porthole(w,.95,.10,.33,'gold');w.band(h,H2,.34,v=0)
# ---- the telescope on its pier
k.place();pz=AT[2]+1.43*.82
k.patch((-.19,.20,pz-.12),(.19,.445,pz+.26),'ivory2','b');k.patch((-.19,.45,pz-.12),(.19,.695,pz+.26),'ivory0','b');k.patch((-.19,.70,pz-.12),(.19,.95,pz+.26),'ivory4','b');k.patch((-.22,.95,pz-.14),(.22,1.01,pz+.29),'ivory0','b');k.patch((-.13,.14,pz-.12),(.13,.20,pz+.16),'ivory1','b')
c=V3(0,1.01,pz+.08);k.lathe(c,[(.15,0),(.15,.03),(.07,.05),(.055,.17),(.09,.19),(.09,.22),(0,.23)],12,G)
k.place(turn('y',.62)@turn('z',-1.24),c+V3(0,.27,0))
k.lathe((0,0,0),[(0,-.42),(.05,-.42),(.055,-.36),(.085,-.35),(.085,-.20),(.095,-.19),(.095,.20),(.115,.21),(.115,.48),(.135,.49),(.135,.56),(.11,.56)],14,G);k.lathe((0,0,0),[(.11,.54),(0,.555)],14,lambda u,j,t:k.at('lens',.5,.8-.6*t))
for y in (-.12,.12,.34):k.lathe((0,0,0),[(.10 if y<.2 else .117,y),(.125 if y<.2 else .135,y+.012),(.125 if y<.2 else .135,y+.035),(.10 if y<.2 else .117,y+.047)],14,lambda u,j,t:k.at('lead',u,.3))
k.lathe((.135,0,0),[(0,-.16),(.028,-.155),(.028,.10),(.038,.11),(.038,.16),(0,.16)],8,G);k.beam((.09,-.08,0),(.13,-.08,0),.03,.02,(0,0,1),v=0);k.place()
k.save('StarDome',LO,HI)
