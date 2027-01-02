"""Builds vault-kit.bin: every painted stone, wood and root piece in the Signal Vault. python3 art/vault/build_kit.py"""
import json,math,os,struct,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kitlib import *
from models import *
S1,S2,LOW,DARK,CAP=('#7485ae','#8294bd','#4c5a80','#232c47','#93a4cc')
BRASS,BRASS2,RIM,TEAL,TEAL2,OAK,OAK2,OAK3,PALE,VIO='#a8733a','#c98f45','#ffdb8c','#1f757c','#2f96a0','#8a5238','#a36d46','#6e4129','#ffe9bd','#6b57a6'
MOSS,MOSS2,ROOT,ROOT2,ROPE='#6f8f4a','#8fae5a','#5f4636','#7a5a42','#c9b184'
low=hexc(LOW);kit=[]
grime=lambda p,c:mix(low,c,min(1,.45+p.y*1.5)) if p.y<.37 else c
def line3(q,n=5):
    P=[Vector(v) for v in q];out=[]
    for i in range(len(P)-1):
        a,b,c,d=P[max(0,i-1)],P[i],P[i+1],P[min(len(P)-1,i+2)]
        for t in range(n):u=t/n;out.append(.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3))
    return out+[P[-1]]
def done(p,**k):p.shade(**k);kit.append(p);print(f'{p.name:14} {len(p.t):5} triangles');return p
COURSES=[(.34,.50),(.84,.44),(1.28,.48),(1.76,.42),(2.18,.46),(2.64,.40)]
def courses(p,a,b,put,skip=lambda u,y,w:False,wide=(.62,1.28)):
    """Rows of uneven blocks from a to b. put(middle, bottom, width, height, relief)."""
    for j,(y,h) in enumerate(COURSES):
        u=a;first=True
        while u<b-.02:
            w=p.r.uniform(*wide)*(p.r.uniform(.4,.75) if first and j%2 else 1);first=False
            if b-u-w<.38:w=b-u
            if not skip(u+w/2,y,w):put(u+w/2,y,w,h,p.r.choice((.035,.05,.05,.07,.09,.12)))
            u+=w
# ---- Side walls, two builds. They face west and stand along the east side; the game mirrors them for the west.
for name,seed in (('wallA',3),('wallB',8)):
    p=Piece(name,seed);X=5.40;pier=(-2.35,0,2.35);front=lambda c,n:n.x<.5
    hid=lambda u,y,w:any(abs(u-q)+w/2<.27 for q in pier)
    courses(p,-4.8,4.8,lambda u,y,w,h,r:p.stone(X-r/2+.02,y+.008,u,r+.04,h-.022,w-.024,p.r.choice((S1,S1,S2,'#6c7ca4','#7b8cb6')),cuts=p.r.choice((0,0,1,1,2)),bev=.028,face=(-1,0,0),keep=front),skip=hid)
    u=-4.8
    while u<4.79:                                                              # plinth
        w=min(p.r.uniform(.8,1.5),4.8-u);w=4.8-u if 4.8-u-w<.4 else w
        p.stone(X-.07,-.02,u+w/2,.20,.36,w-.02,'#5f6f98',cuts=1,bev=.04,face=(-1,1,0),keep=lambda c,n:n.x<.5 and n.y>-.5,foot=grime);u+=w
    u=-4.8
    while u<4.79:                                                              # coping stones along the top
        w=min(p.r.uniform(.75,1.35),4.8-u);w=4.8-u if 4.8-u-w<.4 else w
        p.stone(X+.16,3.04,u+w/2,.62,.20+p.r.uniform(-.02,.03),w-.02,CAP,cuts=p.r.choice((0,1,2)),bev=.045,face=(-1,1,0),keep=lambda c,n:n.x<.7);u+=w
    for z in pier:                                                             # stacked piers
        y=0
        for h,w,d in ((.36,.66,.32),(.52,.46,.21),(.46,.50,.22),(.54,.45,.20),(.50,.50,.22),(.40,.46,.21),(.26,.62,.32)):
            p.stone(X-d/2+.02,y,z,d,h-.012,w,p.r.choice((CAP,S2,'#8a9bc3')) if h!=.36 else S1,cuts=p.r.choice((1,1,2)),bev=.035,face=(-1,0,0),keep=lambda c,n:n.x<.5 and n.y>-.6,foot=grime);y+=h
        p.box(X-.115,2.66,z,.27,.07,.55,BRASS,.018,keep=front)
    done(p,walls=(('x',X),))
# ---- The wall ahead, east half. The game mirrors it. The arch covers its inner edge.
for name,seed in (('frontA',4),('frontB',13)):
    p=Piece(name,seed);Z=-4.45;keep=lambda c,n:n.z>-.5
    def put(u,y,w,h,r):
        m=y+h/2;inner=1.56 if m<1.95 else 1.60*math.sqrt(max(0,1-((m-1.95)/1.32)**2));a,b=max(u-w/2,inner),u+w/2
        if b-a>.16:p.stone((a+b)/2,y+.008,Z+r/2-.02,b-a-.024,h-.022,r+.04,p.r.choice((S1,S1,S2,'#6c7ca4','#7b8cb6')),cuts=p.r.choice((0,0,1,1,2)),bev=.028,face=(0,0,1),keep=keep)
    courses(p,0,5.4,put)
    for y,h in ((3.04,.10),):
        u=0
        while u<5.39:
            w=min(p.r.uniform(.6,1.1),5.4-u);w=5.4-u if 5.4-u-w<.35 else w
            p.stone(u+w/2,y,Z+.0,w-.02,h,.12,S1,cuts=0,keep=keep);u+=w
    u=1.62
    while u<5.39:
        w=min(p.r.uniform(.8,1.4),5.4-u);w=5.4-u if 5.4-u-w<.4 else w
        p.stone(u+w/2,-.02,Z+.07,w-.02,.36,.20,'#5f6f98',cuts=1,bev=.04,face=(0,1,1),keep=lambda c,n:n.z>-.5 and n.y>-.5,foot=grime);u+=w
    u=0
    while u<5.99:
        w=min(p.r.uniform(.75,1.35),6-u);w=6-u if 6-u-w<.4 else w
        p.stone(u+w/2,3.14,-4.8,w-.02,.20+p.r.uniform(-.02,.03),.98,CAP,cuts=p.r.choice((0,1,2)),bev=.045,face=(0,1,1));u+=w
    x=5.1;y=0                                                                  # a buttress in the corner
    for h,w,d in ((.42,.60,.42),(.60,.50,.32),(.55,.46,.27),(.60,.46,.24),(.55,.44,.22),(.36,.56,.34)):
        p.stone(x,y,Z+d/2-.02,w,h-.012,d,p.r.choice((CAP,S2)),cuts=2,bev=.035,face=(0,0,1),keep=lambda c,n:n.z>-.5 and n.y>-.6,foot=grime);y+=h
    done(p,walls=(('z',Z),))
# The plain middle stretch behind the last portal.
p=Piece('frontMid',6);courses(p,-1.7,1.7,lambda u,y,w,h,r:p.stone(u,y+.008,-4.45+r/2-.02,w-.024,h-.022,r+.04,S1,cuts=0,keep=lambda c,n:n.z>-.5));done(p,walls=(('z',-4.45),))
# ---- South edge of the first room: a broken low wall and the foundation dropping away.
p=Piece('south',5);hard=dict(bev=.05)
for a,b in ((-5.7,-1.75),(1.75,5.7)):
    u=a
    while u<b-.05:
        w=min(p.r.uniform(.7,1.2),b-u);w=b-u if b-u-w<.4 else w;end=min(abs(u+w/2-a),abs(b-u-w/2))
        p.stone(u+w/2,-.03,5.02,w-.03,p.r.uniform(.20,.38) if min(abs(u),abs(u+w))>2.2 else .15,.46,p.r.choice((S1,S2,CAP)),cuts=3,face=(0,1,0),turn=(0,p.r.uniform(-.06,.06),0),foot=grime,**hard);u+=w
for y,h,z,c in ((-.62,.60,5.22,'#5b6a92'),(-1.25,.62,5.42,'#44527a'),(-1.95,.70,5.30,'#2f3a5c'),(-2.7,.74,5.44,DARK)):
    u=-6
    while u<5.95:
        w=min(p.r.uniform(.9,1.7),6-u);w=6-u if 6-u-w<.5 else w
        p.stone(u+w/2,y,z-.2,w-.03,h-.02,.55+p.r.uniform(-.05,.12),c,cuts=2,bev=.05,face=(0,0,1),keep=lambda c,n:n.z>-.5);u+=w
for x,w in ((-1.3,.3),(1.25,.36),(-.4,.18),(.55,.22)):p.stone(x,-.02,5.15,w,w*.42,w*.8,S2,cuts=3,turn=(0,x,0))
for x in (-4.6,-2.5,2.9,4.9):
    for q in range(3):p.moss(x+(q-1)*.23,(.27 if abs(x)>2.6 else .13)-.02*q,5.06+.07*(q%2),.36-.06*q,.09,.26,x+q*3,cols=('#33492f','#587344'))
for x in (-3.4,3.8):
    for o,k in ((0,1),(.22,.62),(-.16,.5)):
        q=[(x+o*.3,.10,5.15),(x+o*.6,.02,5.42),(x+.1+o,-.3,5.64),(x-.05+o*1.4,-.85,5.72),(x+.16+o*1.2,-1.5,5.68),(x+.05+o*1.7,-2.4,5.8)];P=[Vector(v) for v in q];line=[]
        for i in range(len(P)-1):
            a,b,c,d=P[max(0,i-1)],P[i],P[i+1],P[min(len(P)-1,i+2)]
            for t in range(6):u=t/6;line.append(.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3))
        p.tube(line,[.095*k*(1-.75*i/len(line)) for i in range(len(line))],ROOT,8,col2=ROOT2)
done(p)
# ---- Fills the arch above the gate. It moves with the gate.
p=Piece('fan',2)
R=1.22;n=9;arc=lambda i,q=1:(R*q*math.cos(i*math.pi/n),1.93+R*q*.82*math.sin(i*math.pi/n))
for i in range(n):
    a,b=arc(i),arc(i+1);c=hexc((OAK3,'#7c4a33')[i%2])
    for z,k in ((-4.86,1),(-4.98,.6)):p.tri([(0,1.93,z),(*a,z),(*b,z)],[mul(c,k*.8),mul(c,k*1.05),mul(c,k*1.05)])
for i in range(1,n):
    a,b=arc(i,.40),arc(i,.97);p.tube([(*a,-4.85),(*b,-4.85)],.035,BRASS,5)
p.tube([(*arc(i/2,.975),-4.85) for i in range(2*n+1)],.055,BRASS,5);p.tube([(*arc(i,.40),-4.84) for i in range(n+1)],.045,BRASS2,5);p.box(0,1.86,-4.87,2.44,.12,.16,BRASS,.025)
for i in range(n):p.tri([(0,1.95,-4.83),(*arc(i,.38),-4.83),(*arc(i+1,.38),-4.83)],[hexc(TEAL2),hexc(TEAL),hexc(TEAL)],0)
done(p,floor=False)
# ---- Cable Room
p=Piece('drum',2);x,y,z=-4.18,.86,-4.02
for s in (-1,1):
    zz=z+s*.21
    for i in range(8):                                                         # planks, cut to the round
        a,b=-1+i/4,-1+(i+1)/4;xa,xb=a*.80,b*.80;ya,yb=.80*math.sqrt(max(0,1-a*a)),.80*math.sqrt(max(0,1-b*b));c=hexc((OAK,OAK2,'#7f4c34')[(i*2+(s>0))%3]);g=.008
        for t,k in ((.045,1),(-.045,.8)):
            q=[(x+xa+g,y-ya,zz+t),(x+xb-g,y-yb,zz+t),(x+xb-g,y+yb,zz+t),(x+xa+g,y+ya,zz+t)];p.tri(q[:3],[mul(c,k)]*3);p.tri([q[0],q[2],q[3]],[mul(c,k)]*3)
    p.lathe(x,y,zz,[(.80,-.05),(.83,-.03),(.83,.03),(.80,.05)],['#b07a50','#6e4129','#b07a50'],36,'z')
    p.lathe(x,y,zz,[(.74,.046),(.72,.075),(.62,.075),(.60,.046)],[BRASS],36,'z') if s>0 else None
    p.lathe(x,y,zz,[(.20,.04),(.18,.10),(.07,.10),(.06,.03),(0,.03)],[BRASS2,BRASS,BRASS2,DARK],12,'z') if s>0 else None
for i in range(5):p.lathe(x,y,z-.15+i*.075,[(.50,-.037),(.56,0),(.50,.037)],[ROPE,'#a98f63'],32,'z')
for s in (-1,1):p.stone(x+s*.66,0,z,.30,.20,.52,OAK3,cuts=1,tint=False)
p.tube(line3([(x+.52,y-.25,z+.0),(x+.80,.34,z+.12),(x+.94,.06,z+.28),(x+.7,.045,z+.55),(x+.28,.045,z+.50),(x+.02,.045,z+.66)]),.042,ROPE,9)
done(p)
for name,top in (('benchLamp',0),('benchRadio',1),('benchFan',2)):
    p=Piece(name,3)
    for a in (-1,1):
        for b in (-1,1):p.box(a*.25,0,b*.25,.13,.44,.13,OAK3,.025)
    p.box(0,.10,0,.50,.05,.50,OAK3,.015);p.box(0,.27,0,.56,.17,.56,OAK,.025);p.box(-.285,.30,0,.03,.11,.34,OAK2,.01);p.lathe(-.30,.355,0,[(0,-.05),(.035,-.04),(.03,0)],[RIM],8,'x')
    p.box(0,.44,0,.72,.075,.72,OAK2,.025);p.box(0,.512,0,.46,.016,.74,('#4f8f93','#c25a47','#6b57a6')[top],.004);p.box(0,.38,.366,.46,.13,.014,('#4f8f93','#c25a47','#6b57a6')[top],.004)
    if top==0:
        p.lathe(0,.525,0,[(.17,0),(.18,.03),(.10,.07),(.045,.12),(.08,.22),(.08,.28),(.035,.34),(.03,.44)],[BRASS,BRASS2,BRASS,TEAL,TEAL2,TEAL,BRASS2],10);p.lathe(0,.88,0,[(.30,0),(.27,.03),(.17,.27),(.14,.28)],[RIM,PALE,RIM],12);p.lathe(0,.90,0,[(.24,0),(.0,.02)],['#ffe39a'],10,mat=GLOW)
    elif top==1:
        p.box(0,.525,0,.36,.40,.54,TEAL,.07);p.lathe(-.18,.74,-.11,[(.135,0),(.135,-.03),(.10,-.035),(.09,-.015),(0,-.015)],[BRASS2,RIM,BRASS,'#d9c79a'],14,'x')
        for q in (.63,.78):p.lathe(-.18,q,.14,[(.052,0),(.045,-.05),(0,-.05)],[BRASS,RIM],8,'x')
        p.box(-.185,.60,.03,.02,.02,.0,RIM,0) if 0 else None;p.tube([(0,.92,.2),(.02,1.22,.32)],.013,RIM,5);p.lathe(.02,1.21,.32,[(0,0),(.03,.02),(0,.05)],[RIM],6);p.tube([(0,.92,-.2),(0,1.0,-.17),(0,1.0,.1),(0,.92,.13)],.022,BRASS2,5)
    else:
        p.lathe(0,.525,0,[(.20,0),(.20,.04),(.12,.08),(.045,.11),(.04,.26)],[TEAL,TEAL2,TEAL,BRASS2],12);p.lathe(.03,.98,0,[(.001,-.0),(.10,.01),(.12,.08),(.08,.17),(0,.19)],[TEAL,TEAL2,TEAL],10,'x')
        for i in range(4):
            a=i*math.tau/4+.4;P=lambda r,t,xx:(-.04+xx,.98+r*math.sin(a+t),r*math.cos(a+t));q=[P(.05,0,0),P(.16,-.30,-.02),P(.27,-.12,-.03),P(.27,.42,.03),P(.17,.55,.04)];c=hexc(PALE)
            for j in range(1,4):p.tri([q[0],q[j],q[j+1]],[mul(c,.8),c,c])
        p.lathe(-.05,.98,0,[(0,-.05),(.05,-.04),(.055,.02)],[RIM,BRASS2],10,'x')
        for r in (.30,.19):p.tube([(-.10,.98+r*math.sin(i*math.tau/20),r*math.cos(i*math.tau/20)) for i in range(21)],.012 if r<.3 else .02,BRASS2,4,cap=False)
        for i in range(8):a=i*math.tau/8;p.tube([(-.11,.98+.06*math.sin(a),.06*math.cos(a)),(-.10,.98+.30*math.sin(a),.30*math.cos(a))],.007,BRASS2,3,cap=False)
    done(p)
p=Piece('coils',4)
for x,y,r in ((3.15,2.36,.36),(4.3,2.28,.40)):
    p.box(x,y+r-.06,-4.33,.15,.13,.26,OAK3,.03);p.lathe(x,y+r+.03,-4.2,[(.06,0),(.075,.03),(0,.05)],[BRASS2,RIM],8,'z')
    for j in range(3):p.tube([(x+(r-.03*(j%2))*math.cos(i*math.tau/16)+.012*j,y+(r-.03*(j%2))*math.sin(i*math.tau/16)-.03*j,-4.32+.07*j) for i in range(17)],.045,(ROPE,'#b79c6f',ROPE)[j],5,cap=False)
done(p,walls=(('z',-4.40),))
p=Piece('pipes',4)                                                             # copper pipes with elbows, east wall
for y,r,c in ((.60,.075,BRASS),(.80,.055,TEAL)):
    for a,b in ((-4.8,-2.72),(-1.98,-.37),(.37,1.98),(2.72,4.8)):
        p.tube([(5.22,y,a),(5.22,y,b)],r,c,12,col2=BRASS2 if c==BRASS else TEAL2,cap=False)
    for z in (-2.35,0,2.35):p.tube([(5.22,y,z-.38),(5.16,y,z-.34),(5.08,y,z-.27),(5.06,y,z),(5.08,y,z+.27),(5.16,y,z+.34),(5.22,y,z+.38)],r,c,12,col2=BRASS2 if c==BRASS else TEAL2,cap=False)
    for z in (-4,-2.8,-1.9,-.45,.45,1.9,2.8,4):p.lathe(5.22,y,z,[(r,-.04),(r+.03,-.03),(r+.03,.03),(r,.04)],[BRASS2,RIM,BRASS2],8,'z')
for z in (-3.4,-1.2,1.2,3.4):p.box(5.24,.50,z,.14,.42,.10,OAK3,.02)
p.lathe(5.12,.60,-3.4,[(.03,0),(.03,-.14),(.0,-.14)],[BRASS],6,'x')
for i in range(6):a=i*math.tau/6;b=a+math.tau/6;p.tube([(4.99,.60+.12*math.sin(a),-3.4+.12*math.cos(a)),(4.99,.60+.12*math.sin(b),-3.4+.12*math.cos(b))],.022,'#b04f3e',5)
done(p,walls=(('x',5.34),))
# ---- Number Hall: life-size house fronts down both sides, a post box in the middle and a sign maker's stall.
# House fronts face west along the east wall and are 3.1 wide, centered on z=0. The game mirrors them for the west side.
X=5.40;out=lambda c,n:n.x<.5
def door(p,x,z,col,frame,lamp=1):
    """A planked, round-topped front door with a carved surround, steps and a lantern."""
    cut(p,arch(0,0,1.04,1.86,12),WEST(x+.04,0,z),frame,.13,.03,2,holes=(arch(0,-.02,.80,1.76,12)[::-1],),mat=PLASTER,edge=1.08);cut(p,arch(0,0,.82,1.77,12),WEST(x+.01,.02,z),mul_hex(col,.45),.02,0,0,mat=WOODY)
    n=5;R=.39
    for i in range(n):
        a,b=-R+2*R*i/n+.006,-R+2*R*(i+1)/n-.006;top=lambda u:1.36+math.sqrt(max(0,R*R-u*u));pts=[(a,.10),(b,.10)]+[(b+(a-b)*k/4,top(b+(a-b)*k/4)) for k in range(5)];c=mul(hexc(col),(1,1.12,.94,1.08,1)[i]);cut(p,pts,WEST(x-.012,.02,z),c,.05,.012,1,mat=WOODY,paint=lambda u,v:mul(c,.92+.12*v))
    for y in (.36,1.24):cut(p,spline([(-.37,-.035),(.10,-.03),(.24,-.012),(.31,-.045),(.345,0),(.31,.045),(.24,.012),(.10,.03),(-.37,.035)],2),WEST(x-.055,y,z),BRASS,.022,.007,1)
    cut(p,rrect(0,.80,.30,.085,.03,2),WEST(x-.055,0,z),BRASS2,.03,.010,1);p.box(x-.09,.785,z,.012,.03,.21,DARK,0,keep=out);p.lathe(x-.07,.98,z+.27,[(.035,0),(.030,-.02),(.052,-.045),(.045,-.075),(0,-.088)],[BRASS,BRASS2,RIM,RIM],12,'x')
    cut(p,rrect(0,0,.17,.17,.02,2),WEST(x-.055,1.45,z)@Matrix.Rotation(math.pi/4,4,'Z'),'#ffd778',.022,.006,1,mat=GLOW)
    for w,d,y,c in ((1.28,.50,-.03,S2),(1.06,.32,.06,CAP)):cut(p,rrect(0,0,w,d,.12,4),Matrix(((0,1,0,x-d/2+.02),(0,0,1,y),(1,0,0,z),(0,0,0,1))),c,.10,.024,2,mat=TINT)
    L=z+.66*lamp;p.tube([(x-.02,1.60,L),(x-.05,1.72,L),(x-.15,1.80,L),(x-.25,1.78,L),(x-.27,1.70,L)],.017,'#3a4468',7);cut(p,rrect(0,0,.10,.20,.03,2),WEST(x-.02,1.60,L),'#3a4468',.03,.01,1);lantern(p,x-.27,1.30,L,.62)
def mul_hex(h,k):return '#'+''.join('%02x'%min(255,int(int(h[i:i+2],16)*k)) for i in (1,3,5))
def shell(p,wall,h,timber=None,foot=.75):
    p.box(X-.17,.0,0,.36,h,3.04,wall,.03,keep=out,mat=PLASTER,foot=lambda v,k:mul(k,min(1,foot+v.y*.22)))
    u=-1.55
    while u<1.54:
        w=min(p.r.uniform(.4,.75),1.55-u);w=1.55-u if 1.55-u-w<.25 else w
        p.stone(X-.23,-.02,u+w/2,.34,.30,w-.02,p.r.choice((S1,S2,'#6c7ca4')),cuts=1,bev=.035,keep=lambda c,n:n.x<.5 and n.y>-.5);u+=w
    if timber:
        for z in (-1.46,1.46):p.box(X-.36,.27,z,.10,h-.27,.17,timber,.025,keep=out)
        for y in (1.62,h-.13):p.box(X-.365,y,0,.10,.15,3.04,timber,.025,keep=out)
def vines(p,x,z0,z1,y0,y1,n,seed,flowers=()):
    """A climbing plant on a house wall, thicker at the foot."""
    r=random.Random(seed)
    for i in range(n):
        t=r.random();y=y0+(y1-y0)*t**1.25;z=z0+(z1-z0)*r.random()*(1-.45*t);ivyleaf(p,(x-.03,y+.10,z),r.uniform(.15,.23),r.uniform(-.8,.8),r.uniform(.02,.09),r.choice(('#3f7540','#4f8a45','#6aa552')))
        if flowers and i%7==0:bloom(p,(x-.11,y,z),(-1,.3,r.uniform(-.4,.4)),.055,flowers[i%len(flowers)],spin=i)
# 1. A brick-red house with a gable
REDS=('#a84a3a','#b9574a','#983f33','#c26450');p=Piece('hall0',21);W1,T1='#d9674f',OAK3
shell(p,W1,2.55,T1);door(p,X-.35,-.64,TEAL,PALE,1);window(p,X-.36,.74,.68,.66,.66,PALE,'#2f7f86',('#ffd166','#ff9ab0','#fff1cf'),3)
for t in (-1,1):p.tube([(X-.41,1.80,t*.98),(X-.42,2.12,t*1.10),(X-.41,2.42,t*1.32)],.05,T1,7)
for z in (-.66,.60):window(p,X-.36,1.92,z,.40,.36,PALE,cross=1)
roof(p,-1.66,1.66,X-.80,2.44,X+.06,3.44,REDS)
p.box(X-.40,2.55,0,.56,.62,.86,W1,.03,keep=out,mat=PLASTER);window(p,X-.68,2.68,0,.36,.30,PALE,cross=1)                    # dormer
cut(p,[(-.43,0),(.43,0),(0,.40)],WEST(X-.40,3.15,0),W1,.28,.01,1,mat=PLASTER)
for t in (-1,1):
    for q in range(3):
        a=.75;u=(q+.5)/3;c=Vector((X-.46,3.62-.60*u*.93,t*(.03+.56*u)));up=Vector((0,.68,-t*.73));o=Vector((0,.73,t*.68));s=Vector((1,0,0))*t
        for k in range(2):M=Matrix(((s.x,up.x,o.x,c.x-.14+.29*k),(s.y,up.y,o.y,c.y),(s.z,up.z,o.z,c.z),(0,0,0,1)));tile(p,M,.28,.30,p.r.choice(REDS))
p.tube([(X-.77,3.655,0),(X-.10,3.655,0)],.045,'#8d3b2e',8,mat=TILE)
for k,(y,h,w) in enumerate(((2.98,.40,.40),(3.38,.42,.38))):p.stone(X-.08,y,1.02,.36,h-.01,w,(S2,'#7b8cb6')[k],cuts=1,bev=.03)
p.stone(X-.08,3.80,1.02,.48,.11,.50,CAP,cuts=1,bev=.035);p.lathe(X-.08,3.90,1.02,[(.10,0),(.12,.02),(.10,.18),(.115,.20),(.08,.19)],['#c86a50'],12,mat=TILE)
done(p,walls=(('x',X+.02),),rays=30)
# 2. A teal house with a stepped front and a great round window
p=Piece('hall1',22);W1='#3fa9b0'
shell(p,W1,2.5,None);door(p,X-.35,.56,'#c25a47',PALE,1)
cut(p,oval(.52,.52,28),WEST(X-.33,1.12,-.64),PALE,.12,.035,2,holes=(oval(.40,.40,28)[::-1],),mat=PLASTER,edge=1.06);cut(p,oval(.41,.41,24),WEST(X-.36,1.12,-.64),'#ffd778',.02,0,0,mat=GLOW,paint=WARM)
for a in range(3):t=a*math.pi/3+.0;p.tube([(X-.41,1.12-.40*math.sin(t),-.64-.40*math.cos(t)),(X-.41,1.12+.40*math.sin(t),-.64+.40*math.cos(t))],.019,PALE,6,cap=False,mat=PLASTER)
p.lathe(X-.40,1.12,-.64,[(.11,0),(.10,-.03),(0,-.04)],[PALE],14,'x',mat=PLASTER)
for i in range(8):a=i*math.tau/8+.39;dome(p,0,0,0,0,0,PALE) if 0 else p.lathe(X-.45,1.12+.46*math.sin(a),-.64+.46*math.cos(a),[(.026,0),(.018,-.018),(0,-.022)],[BRASS2],8,'x')
p.box(X-.40,1.74,0,.16,.10,3.1,PALE,.03,keep=out,mat=PLASTER);p.box(X-.37,1.68,0,.12,.07,3.08,'#226a72',.02,keep=out)
for z in (-1.0,0,1.0):window(p,X-.36,1.94,z,.34,.36,PALE,cross=1)
for k,(w,y) in enumerate(((3.10,2.50),(2.26,2.82),(1.42,3.14),(.66,3.46))):
    p.box(X-.20,y,0,.42,.34,w,W1,.02,keep=out,mat=PLASTER)
    for t in (-1,1):
        inner=(1.13,.71,.33,0)[k];z=t*(w/2+inner)/2;p.stone(X-.22,y+.28,z,.54,.10,w/2-inner+.09,CAP,cuts=0,bev=.035)
    if k<3:
        for t in (-1,1):p.lathe(X-.22,y+.38,t*(w/2-.13),[(.07,0),(.05,.03),(.085,.09),(.07,.15),(0,.19)],[CAP],12,mat=TINT)
p.lathe(X-.22,3.84,0,[(.09,0),(.06,.05),(.11,.13),(.08,.22),(0,.27)],[BRASS,BRASS2,RIM],12)
cut(p,oval(.21,.21,20),WEST(X-.40,3.02,0),BRASS2,.05,.018,2,holes=(oval(.15,.15,20)[::-1],));cut(p,oval(.155,.155,18),WEST(X-.41,3.02,0),PALE,.02,0,0,mat=PLASTER)
for a,l in ((1.2,.11),(2.9,.08)):p.tube([(X-.445,3.02,0),(X-.445,3.02+l*math.sin(a),l*math.cos(a))],.011,DARK,5)
vines(p,X-.40,-1.50,-.98,.12,2.4,46,5,('#fff1cf','#ff9ab0'));done(p,walls=(('x',X+.02),),rays=30)
# 3. An amber shop house with a striped awning
p=Piece('hall2',23);W1='#efb157';BROWNS=('#8a5a2e','#a06a36','#7c4f28','#b57b42')
shell(p,W1,2.5,'#7a4a2c');door(p,X-.35,-.72,'#6b57a6',PALE,-1);window(p,X-.36,.66,.60,1.02,.66,PALE,None,('#e2574a','#ffd166','#c58bff'),5,cross=3,round_=False)
awning(p,lambda u,v,d:(X-.38-.66*v,1.86-d,-.10+1.42*u),1.42,.66,.36,('#e2574a','#fff1cf'),7)
for z in (-.76,.62):window(p,X-.36,1.96,z,.40,.30,PALE,'#8d3b2e',cross=1)
roof(p,-1.66,1.66,X-.82,2.42,X+.06,3.34,BROWNS)
for z in (-.66,.66):
    p.box(X-.52,2.56,z,.36,.42,.46,W1,.025,keep=out,mat=PLASTER);window(p,X-.70,2.66,z,.22,.20,PALE,cross=1)
    cut(p,[(q*math.cos(i*math.pi/10),q2*math.sin(i*math.pi/10)) for q,q2 in ((.32,.30),) for i in range(11)]+[(-.32,-.05),(.32,-.05)][::1],WEST(X-.36,2.99,z),'#8a5a2e',.42,.03,2,mat=TILE)
p.tube([(X-.38,1.62,1.42),(X-.80,1.62,1.42)],.018,'#3a4468',6);cut(p,oval(.17,.17,20),Matrix(((1,0,0,X-.64),(0,1,0,1.36),(0,0,1,1.40),(0,0,0,1))),OAK,.05,.016,2);cut(p,star(.11,.05),Matrix(((1,0,0,X-.64),(0,1,0,1.36),(0,0,1,1.445),(0,0,0,1))),RIM,.02,.007,1,mat=METAL)
for t in (-.10,.10):p.tube([(X-.64+t,1.62,1.42),(X-.64+t*.9,1.49,1.42)],.007,BRASS,4)
done(p,walls=(('x',X+.02),),rays=30)
# 4. A violet house with a round tower
p=Piece('hall3',24);W1='#9a84e0';VIOS=('#6a58ab','#7a68bd','#5d4c9c','#8674c9')
shell(p,W1,2.5,'#4a3a86');door(p,X-.35,.40,'#c98f45',PALE,1);window(p,X-.36,1.96,.46,.52,.32,PALE,'#4a3a86')
tx,tz=X-.28,-.90
p.lathe(tx,0,tz,[(.70,0),(.70,.20),(.67,.26),(.62,.30)],[S1,CAP,S2],26,mat=TINT);p.lathe(tx,0,tz,[(.60,.28),(.585,.9),(.58,1.60)],[W1,'#a894ea'],26,mat=PLASTER);p.lathe(tx,0,tz,[(.58,1.58),(.645,1.62),(.655,1.68),(.645,1.74),(.58,1.78)],[PALE],26,mat=PLASTER);p.lathe(tx,0,tz,[(.58,1.76),(.575,2.3),(.59,2.82),(.66,2.94)],['#a894ea',W1,PALE],26,mat=PLASTER)
for i in range(13):a=math.pi/2+i*math.pi/12;p.box(tx+.63*math.cos(a),2.74,tz+.63*math.sin(a),.13,.16,.07,OAK3,.015,turn=(0,-a,0))
rows=6
for j in range(rows):                                                           # a bell-shaped roof with round slates
    f=lambda t:(.86*(1-t)**1.25+.05,2.86+1.45*t);(r0,y0),(r1,y1)=f(j/rows),f((j+1.35)/rows if j<rows-1 else 1);nn=(13,12,11,9,7,5)[j];n=nn*6;c=hexc(VIOS[j%3])
    for i in range(n):
        if math.cos((i+.5)*math.tau/n)>.72:continue
        def at(t,k):
            q=t*nn/math.tau+(.5 if j%2 else 0);lip=abs(math.sin(q*math.pi));return Vector((tx+(r0 if k==0 else r1)*math.cos(t),(y0-.10*lip**.6+.04) if k==0 else y1,tz+(r0 if k==0 else r1)*math.sin(t)))
        a,b=i*math.tau/n,(i+1)*math.tau/n;q=[at(a,0),at(b,0),at(b,1),at(a,1)];w=1+.13*math.sin(math.floor((a+b)/2*nn/math.tau+(.5 if j%2 else 0))*2.7+j);k=[mul(c,1.22*w),mul(c,1.22*w),mul(c,.72*w),mul(c,.72*w)]
        p.tri([q[0],q[1],q[2]],k[:3],TILE);p.tri([q[0],q[2],q[3]],[k[0],k[2],k[3]],TILE);d=Vector((0,-.05,0));e=[Vector((tx+(v.x-tx)*.95,v.y-.02,tz+(v.z-tz)*.95)) for v in q[:2]];p.tri([q[0],q[1],e[1]],[mul(c,.6)]*3,TILE);p.tri([q[0],e[1],e[0]],[mul(c,.6)]*3,TILE)
p.lathe(tx,4.26,tz,[(.075,0),(.05,.08),(.095,.17),(.07,.25),(.025,.30),(.02,.46),(0,.50)],[BRASS,BRASS2,RIM,RIM,BRASS],12)
for y,t in ((.72,.0),(2.02,.0)):window(p,tx-.565,y,tz,.30,.44,PALE,cross=1)
roof(p,-.28,1.66,X-.80,2.42,X+.06,3.42,VIOS)
p.lathe(X-.50,0,1.24,[(.19,0),(.23,.04),(.25,.20),(.23,.32),(.255,.33),(.255,.37),(.20,.36)],['#a36d46','#a36d46','#8a5238',BRASS,BRASS2],16,mat=WOODY);bush(p,X-.50,.34,1.24,.50,.42,.50,8,('#c58bff','#ff9ab0','#fff1cf'),leaves=26,size=.17,n=7)
done(p,walls=(('x',X+.02),),rays=30)
# ---- The post box. Letters pop out of the top.
p=Piece('mailpost',5);BL,BL2='#2f6fb8','#4a8fdc'
p.lathe(0,0,0,[(.64,-.02),(.64,.06),(.61,.10),(.56,.10),(.55,.17),(.52,.20),(.45,.20),(.44,.27)],[S1,CAP,S2,S1,CAP,S2,S1],28,mat=TINT)
p.lathe(0,.24,0,[(.38,0),(.41,.03),(.41,.08),(.365,.12)],[BRASS,BRASS2,BRASS],28);p.lathe(0,.24,0,[(.365,.12),(.355,.5),(.365,.90)],[BL,BL],28);p.lathe(0,.24,0,[(.365,.90),(.42,.94),(.435,.99),(.42,1.04),(.38,1.07)],[BRASS,BRASS2,RIM,BRASS],28)
p.lathe(0,1.30,0,[(.40,0),(.455,.03),(.45,.07),(.41,.17),(.32,.26),(.20,.315),(.16,.325)],[BL2,BL2,BL,BL,BL2],28);p.lathe(0,1.62,0,[(.17,0),(.20,.02),(.205,.05),(.18,.075),(.14,.07),(.12,.02),(.11,-.04),(0,-.05)],[BRASS,BRASS2,RIM,RIM,BRASS,DARK],24)
for i in range(4):a=i*math.tau/4+math.pi/4;p.tube([(.372*math.cos(a),.36,.372*math.sin(a)),(.362*math.cos(a),.74,.362*math.sin(a)),(.372*math.cos(a),1.14,.372*math.sin(a))],.026,BRASS2,7,cap=False)
cut(p,rrect(0,0,.46,.17,.06,4),FRONT(0,1.02,.335),BRASS2,.09,.026,2);p.box(0,1.0,.428,.32,.035,.012,DARK,.004);cut(p,rrect(0,0,.42,.05,.02,2),FRONT(0,1.075,.385),BRASS,.08,.016,1)
cut(p,rrect(0,0,.42,.30,.04,4),FRONT(0,.64,.335),PALE,.06,.018,2,mat=PLASTER);cut(p,rrect(0,0,.34,.225,.025,3),FRONT(0,.64,.388),'#fff6df',.018,.006,1,mat=PLASTER)
for t in (-1,1):p.tube([(t*.155,.735,.408),(0,.635,.410)],.009,BL,6,cap=False);p.tube([(t*.155,.54,.408),(t*.05,.655,.409)],.007,BL2,5,cap=False)
cut(p,spline([(0,-.045),(.045,.005),(.04,.035),(.015,.035),(0,.02),(-.015,.035),(-.04,.035),(-.045,.005)],3),FRONT(0,.635,.404),'#e2574a',.02,.007,1,mat=ENAMEL)
for t in (-1,1):                                                                # a pair of brass wings with real feathers
    for q,(L,a,y,c) in enumerate(((.40,.14,1.14,BRASS),(.44,.42,1.19,BRASS2),(.42,.72,1.24,RIM),(.32,1.02,1.27,BRASS2))):
        f=spline([(0,-.035),(.40*L,-.075),(.85*L,-.05),(L,.012),(.85*L,.055),(.4*L,.062),(0,.035)],3);cut(p,f if t>0 else [(-x,y0) for x,y0 in f],FRONT(t*.38,y,-.03+.022*q,t*a),c,.034,.012,1)
    p.lathe(t*.39,1.20,.03,[(.075,0),(.07,.035),(.04,.06),(0,.066)],[RIM],14,'z')
for a in range(5):t=a*math.tau/5+.9;p.moss(.60*math.cos(t),.06,.60*math.sin(t),.22,.05,.16,a)
done(p)
# ---- The sign maker's stall, against the wall ahead
p=Piece('signstall',6);x,z=-3.25,-4.12
for t in (-1,1):
    for zz in (-4.30,-3.92):p.box(x+t*1.66,0,zz,.12,2.10 if zz<-4 else 1.98,.12,OAK3,.025)
p.box(x,1.86,-3.92,3.52,.13,.13,OAK2,.03);p.box(x,.52,z,3.36,.09,.52,OAK2,.03);p.box(x,.08,z,3.26,.44,.42,OAK,.03)
for i in range(9):p.box(x-1.44+i*.36,.11,z+.225,.33,.38,.03,('#a36d46','#8a5238','#965d3e')[i%3],.012)
awning(p,lambda u,v,d:(x-1.80+3.60*u,2.24-d,-4.36+.68*v),3.6,.68,.32,('#2f7fe0','#fff1cf'),11,lip=.17)
for t in (-1,1):p.lathe(x+t*1.80,1.915,-3.68,[(0,-.05),(.05,-.02),(.055,.02),(0,.06)],[BRASS2,RIM],10)
for i,(q,c) in enumerate(((-1.35,'#e2574a'),(-1.12,'#2f7fe0'),(1.30,'#3fa463'))):p.lathe(x+q,.61,-4.05,[(.075,0),(.095,.02),(.09,.17),(.105,.18),(.10,.20),(.08,.19)],[BRASS,'#8294bd',BRASS2,RIM,c],16);p.lathe(x+q,.79,-4.05,[(.085,0),(0,.006)],[c],14,mat=ENAMEL);p.tube([(x+q+.07,.80,-4.0),(x+q+.10,.72,-3.96),(x+q+.10,.66,-3.955)],.013,c,5,mat=ENAMEL)
for q,a in ((1.06,.3),(1.13,-.2)):p.tube([(x+q,.62,-4.02),(x+q+a*.3,1.02,-4.08)],.018,OAK3,5);p.lathe(x+q+a*.3,1.0,-4.08,[(.02,0),(.035,.04),(0,.13)],[BRASS2,'#fff1cf'],6)
p.box(x-.62,.61,-4.05,.34,.03,.24,PALE,.01,turn=(0,.3,0));p.box(x+.25,.61,-4.08,.42,.05,.20,'#b07a50',.015,turn=(0,-.2,0));done(p,walls=(('z',-4.40),))
# ---- Lamps, a pavement and pots between the houses
p=Piece('hallLamp',3);INK='#3a4468'
p.lathe(0,0,0,[(.23,-.02),(.23,.05),(.20,.09),(.15,.10)],[S1,CAP,S2],18,mat=TINT);p.lathe(0,0,0,[(.14,.09),(.15,.13),(.10,.20),(.075,.27),(.09,.30),(.075,.33),(.050,.42),(.045,1.45),(.06,1.49),(.085,1.52),(.06,1.56)],[INK,INK,BRASS,BRASS2,INK,INK,INK,BRASS,BRASS2],14)
for t in (-1,1):p.tube([(0,1.36,0),(t*.10,1.38,0),(t*.17,1.45,0),(t*.15,1.52,0),(t*.10,1.50,0)],.016,INK,6)
lantern(p,0,1.56,0,1.15);done(p)
p=Piece('kerb',7)
for s in (-1,1):
    u=-3.95
    while u<4.72:
        w=min(p.r.uniform(.5,.85),4.75-u);w=4.75-u if 4.75-u-w<.3 else w
        p.stone(s*4.18,-.035,u+w/2,.20,.095,w-.02,CAP,cuts=1,bev=.03,keep=lambda c,n:n.y>-.5)
        for q in range(2):p.stone(s*(4.48+.42*q),-.035,u+w/2+(q-.5)*.1,.40,.078,w-.02,p.r.choice((S1,S2,'#6c7ca4')),cuts=0,bev=.018,keep=lambda c,n:n.y>.3)
        u+=w
for x,z in ((-4.18,.2),(4.18,-1.1),(4.18,3.4),(-4.18,-3.2)):p.moss(x,.05,z,.26,.05,.14,x+z)
done(p)
for name,seed,fl in (('pot',4,('#ff9ab0','#ffd166','#fff1cf')),('potB',9,('#c58bff','#fff1cf','#7fc8ff'))):
    p=Piece(name,seed);p.lathe(0,0,0,[(.15,0),(.19,.03),(.23,.14),(.245,.25),(.225,.28),(.275,.29),(.285,.33),(.275,.37),(.22,.355)],['#b5563f','#c4634a','#cf7055','#b5563f','#d9785c','#e08a6c','#d9785c','#5a3a2c'],20,mat=TILE)
    p.tube([(.255*math.cos(i*math.tau/20),.20,.255*math.sin(i*math.tau/20)) for i in range(21)],.014,PALE,5,cap=False,mat=PLASTER);bush(p,0,.34,0,.60,.56,.60,seed,fl,leaves=36,size=.19,n=9);done(p)
# ---- Hall of Names
BOOK=('#6b57a6','#1f757c','#ffe9bd','#8d4a5e','#4a5f9e','#b58a4a','#7f6cc0')
for name,seed in (('shelfA',1),('shelfB',2),('shelfC',3)):
    p=Piece(name,seed);X=5.30
    for s in (-1,1):p.box(X-.16,.0,s*.81,.40,2.52,.10,OAK,.02,keep=lambda c,n:n.x<.8);p.box(X-.17,2.46,s*.81,.44,.12,.15,OAK2,.025)
    p.box(X+.03,.05,0,.03,2.4,1.6,'#4a2b20',0,keep=lambda c,n:n.x<0);p.box(X-.17,2.50,0,.46,.10,1.80,OAK2,.03);p.box(X-.15,0,0,.44,.16,1.66,OAK3,.025)
    p.lathe(X-.20,2.60,0,[(.0,-.03),(.15,-.03),(.13,.03),(0,.03)],[BRASS],10,'x') if seed!=2 else None
    for y in (.16,.72,1.30,1.88):
        p.box(X-.15,y,0,.38,.055,1.56,OAK2,.012);z=-.73;gap=p.r.uniform(-.4,.4);y+=.055
        while z<.72:
            if abs(z-gap)<.07 and p.r.random()<.8:                              # a gap, with a scroll or a keepsake in it
                if p.r.random()<.6:
                    for q in range(3):p.lathe(X-.30,y+.055+.09*(q==2),z+.06+(q%2)*.11+(q==2)*.055,[(0,-.02),(.052,-.02),(.052,.24)],[RIM,PALE],7,'x')
                else:p.lathe(X-.20,y,z+.1,[(.07,0),(.08,.03),(.03,.06),(.09,.14),(.07,.22),(0,.24)],[BRASS2,TEAL2,BRASS2,TEAL,TEAL2],8)
                z+=.27;continue
            w=p.r.uniform(.065,.125);h=p.r.uniform(.30,.43);d=p.r.uniform(.20,.27);c=p.r.choice(BOOK);t=p.r.choice((0,0,0,0,.16)) if z<.5 else 0
            if z+w>.75:break
            p.box(X-.05-d/2,y,z+w/2+t*.2,d,h,w-.008,c,.012,turn=(t,0,0),keep=lambda c,n:n.x<.6 and n.y>-.5,var=.1)
            if p.r.random()<.55:p.box(X-.052-d,y+h*.68,z+w/2+t*.16,.006,.035,w-.02,RIM,0,turn=(t,0,0),keep=lambda c,n:n.x<-.5)
            z+=w+.004+t*.45
    done(p,walls=(('x',5.36),),strength=.7)
p=Piece('nameStone',4)                                                         # stands at the middle of its spot, facing south
p.stone(0,0,-.02,.92,.13,.60,LOW,cuts=2,bev=.04);p.stone(0,.12,-.04,.78,.10,.44,S1,cuts=1,bev=.03);p.stone(0,.21,-.05,.70,.78,.28,CAP,cuts=0,bev=.045)
b=block(.70,.40,.28,.045,.015,p.r)
for s in (-1,1):
    n=Vector((s*.75,1,0)).normalized();res=bmesh.ops.bisect_plane(b,geom=b.verts[:]+b.edges[:]+b.faces[:],plane_co=Vector((s*.25,.40,0)),plane_no=n,clear_outer=True);bmesh.ops.holes_fill(b,edges=[g for g in res['geom_cut'] if isinstance(g,bmesh.types.BMEdge)],sides=0)
p.bm(b,CAP,(0,.975,-.05),mat=TINT)
p.box(0,.40,.10,.58,.62,.045,BRASS,.015);p.box(0,.44,.125,.50,.54,.035,VIO,.012);p.box(.41,.50,-.03,.12,.26,.18,BRASS2,.02)
for s in (-1,1):p.lathe(s*.0,1.12,.09,[(.0,.03),(.075,.02),(.09,0)],[RIM,BRASS],5,'z') if s>0 else None
done(p)
p=Piece('board',3);x,Z=-3.12,-4.42                                              # The True List
p.box(x,.62,Z+.10,2.70,2.06,.16,OAK3,.03,keep=lambda c,n:n.z>-.5);p.box(x,.80,Z+.17,2.42,1.70,.05,'#14304d',.01)
for y,h in ((.64,.16),(2.50,.15)):p.box(x,y,Z+.18,2.78,h,.16,OAK,.03)
for s in (-1,1):
    p.box(x+s*1.30,.60,Z+.18,.17,2.10,.17,OAK2,.03)
    for y in (.70,2.56):p.lathe(x+s*1.30,y+.02,Z+.265,[(.05,0),(.04,.03),(0,.035)],[BRASS,RIM],7,'z')
p.box(x,.56,Z+.28,2.5,.07,.34,OAK2,.02)
for i in range(7):
    a=x-1.29+i*.43
    for j in range(2):p.box(a,2.70+j*.12,Z+.26-j*.12,.415,.05,.26,('#5a4794','#6b57a6','#7a66b8')[(i+j)%3],.02,turn=(.62,0,0))
for i in range(5):
    a=math.pi/2+i*math.tau/5;q=lambda t,r:(x+r*math.cos(t),2.88+r*math.sin(t),Z+.45);o=(x,2.88,Z+.52)
    for t in (-1,1):p.tri([o,q(a,.17),q(a+t*math.tau/10,.075)],[hexc(RIM),hexc(BRASS2),hexc(RIM if t>0 else BRASS2)])
p.box(x+.9,.63,Z+.30,.30,.05,.2,VIO,.012);p.box(x+.88,.68,Z+.30,.26,.05,.18,PALE,.01);p.box(x+.92,.73,Z+.31,.24,.045,.17,TEAL,.012)
done(p,walls=(('z',-4.40),))
# ---- The Hidden Signal: roots have broken in, and somebody set up a signal
p=Piece('breach',9);X=5.36
for i in range(9):                                                             # ragged hole, dark inside
    a,b=i*math.tau/9,(i+1)*math.tau/9;f=lambda t:(X-.045,1.32+(1.02+.16*math.sin(3*t+1))*math.sin(t),(.72+.12*math.cos(2*t))*math.cos(t));p.tri([(X-.02,1.3,0),f(a),f(b)],[hexc('#0d1120'),hexc('#1a2140'),hexc('#1a2140')])
    t=(a+b)/2;v=f(t);p.stone(X-.06,v[1]-.16,v[2],.26,.30,.42,p.r.choice((S1,S2,LOW)),cuts=3,bev=.04,face=(-1,0,0),turn=(t+1.57,0,0),keep=lambda c,n:n.x<.7)
def root(pts,r0,r1,seed,twigs=1):
    q=[Vector(v) for v in pts];out=[]
    for i in range(len(q)-1):
        a,b,c,d=q[max(0,i-1)],q[i],q[i+1],q[min(len(q)-1,i+2)]
        for t in range(7):u=t/7;out.append(.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3))
    out.append(q[-1]);n=len(out)-1;R=[]
    for i,v in enumerate(out):
        w=noise.noise(v*3+Vector((seed,0,0)));R.append((r0+(r1-r0)*(i/n)**.8)*(1+.16*w))
    p.tube(out,R,ROOT,13,col2=ROOT2)
root([(5.42,1.9,.15),(5.18,1.7,.0),(5.05,1.1,-.35),(5.02,.45,-.62),(4.95,.10,-1.1),(4.97,.02,-1.75)],.21,.03,1)
root([(5.42,1.3,-.1),(5.12,1.2,.20),(5.0,.65,.45),(4.96,.13,.80),(4.98,.05,1.5),(5.05,.0,1.95)],.19,.03,2)
root([(5.42,2.0,.0),(5.20,2.15,-.35),(5.20,2.45,-.9),(5.18,2.25,-1.45),(5.24,2.5,-1.95)],.13,.02,3)
root([(5.42,2.1,.1),(5.17,2.35,.45),(5.18,2.8,.85),(5.12,3.05,1.25),(5.3,3.3,1.5),(5.5,3.32,1.9)],.15,.03,4)
root([(5.42,.9,.0),(5.08,.7,-.05),(4.98,.22,.02),(4.93,.04,.18),(4.90,-.01,.35)],.14,.03,5)
root([(5.42,1.6,.3),(5.20,1.62,.72),(5.24,1.35,1.2),(5.22,1.5,1.62)],.08,.015,6)
for y,z,w in ((1.18,-.3,.30),(.52,-.58,.34),(.76,.42,.34),(2.52,.48,.30),(2.46,-.88,.34),(3.28,1.45,.5),(3.26,-.6,.6)):p.moss(5.05 if y<2 else 5.2,y+.09,z,.24,.12,w,y+z)
for z,w in ((-1.0,.34),(.62,.30),(1.25,.22),(-.42,.2)):p.stone(5.02,-.01,z,w*.8,w*.62,w,p.r.choice((S1,S2)),cuts=4,turn=(0,z*2,0))
for z in (-1.35,.25,1.6):p.moss(5.08,.02,z,.32,.12,.55,z)
done(p,walls=(('x',X),),strength=.68)
p=Piece('mast',2)
for a in range(6):                                                              # plump sandbags around the foot
    t=a*math.tau/6;M=Matrix.Translation((.30*math.cos(t),.0,.30*math.sin(t)))@Matrix.Rotation(-t+math.pi/2,4,'Y');c=hexc(('#b79c6f',ROPE,'#a98f63')[a%3]);b=bmesh.new();bmesh.ops.create_icosphere(b,subdivisions=2,radius=1)
    for v in b.verts:q=v.co;f=lambda u,k:math.copysign(abs(u)**k,u);v.co=Vector((f(q.x,.62)*.19,.085+f(q.y,.7)*.088*(1-.18*abs(q.x)**3),f(q.z,.7)*.125*(1-.25*abs(q.x)**4)))
    for fc in b.faces:p.tri([M@v.co for v in fc.verts],[mul(c,.88+.9*v.co.y) for v in fc.verts],CLOTH)
    b.free();p.tube([M@Vector(v) for v in ((-.19,.05,0),(-.215,.09,0),(-.205,.13,0))],.018,ROPE,6,mat=CLOTH)
p.lathe(0,0,0,[(.15,0),(.15,.22),(.12,.29),(.085,.32)],[OAK3],18,mat=WOODY);p.lathe(0,0,0,[(.085,.32),(.078,.7),(.075,1.13)],[TEAL,TEAL2],18);p.lathe(0,0,0,[(.075,1.13),(.105,1.15),(.112,1.22),(.105,1.29),(.065,1.32)],[BRASS,BRASS2,RIM,BRASS],18);p.lathe(0,0,0,[(.062,1.32),(.055,2.10)],[TEAL],16);p.lathe(0,0,0,[(.055,2.09),(.10,2.11),(.105,2.16),(.05,2.20)],[BRASS,BRASS2,RIM],16)
p.lathe(0,0,0,[(.05,2.18),(.092,2.24),(.095,2.30),(.06,2.365),(0,2.385)],['#ff6fd0','#ff8fdc'],16,mat=GLOW)
for j,(y,r) in enumerate(((1.42,.40),(1.68,.31),(1.92,.22))):
    p.tube([(r*math.cos(i*math.tau/30),y+.05*math.sin(i*math.tau/30+j),r*math.sin(i*math.tau/30)) for i in range(31)],.032,BRASS2,8,cap=False)
    for q in (0,math.pi/2):p.tube([(-r*math.cos(q),y+.05*math.sin(math.pi+j+q),-r*math.sin(q)),(r*math.cos(q),y+.05*math.sin(j+q),r*math.sin(q))],.016,BRASS,6,cap=False)
cut(p,rrect(0,.79,.27,.35,.05,4),FRONT(0,0,.05),OAK2,.11,.025,2,mat=WOODY);p.lathe(0,.86,.155,[(.075,0),(.070,.02),(.052,.026)],[BRASS2,RIM],16,'z');p.lathe(0,.86,.16,[(.052,.0),(.040,.030),(0,.040)],['#ff6fd0','#ff9ae0'],14,'z',mat=GLOW);cut(p,rrect(0,.70,.17,.055,.02,2),FRONT(0,0,.155),DARK,.012,.004,1)
p.tube(line3([(.09,.66,.1),(.20,.42,.18),(.30,.14,.30),(.42,.03,.40),(.62,.03,.42)]),.022,VIO,8,mat=ENAMEL)
for q in range(3):p.lathe(0,.955+.045*q,0,[(.082,0),(.098,.022),(.082,.045)],[ROPE],16,mat=CLOTH)
done(p)
for name,kind in (('crateA',0),('crateB',1),('crateC',2)):
    p=Piece(name,kind+4);w,h=.60,.56;o=w/2
    p.box(0,.03,0,w-.06,h-.06,w-.06,('#9a6240','#6e4129','#8f5b52')[kind],.02)
    if kind==0:
        for a in (-1,1):
            for b in (-1,1):p.box(a*(o-.045),0,b*(o-.045),.115,h,.115,OAK3,.025)
        for q in range(3):
            for a in (-1,1):p.box(0,.06+q*.155,a*(o-.03),w-.20,.14,.045,('#a36d46','#946040','#ab744b')[q],.015);p.box(a*(o-.03),.06+q*.155,0,.045,.14,w-.20,('#946040','#ab744b','#a36d46')[q],.015)
        for q in range(4):p.box(-.21+q*.14,h-.02,p.r.uniform(-.01,.01),.13,.05,w-.02,('#b07a50','#a36d46','#b98257','#9a6240')[q],.015,turn=(0,p.r.uniform(-.03,.03),0))
        p.box(0,.20,o+.005,.17,.15,.03,BRASS2,.015)
    elif kind==1:                                                              # strapped chest
        p.box(0,h-.16,0,w+.02,.10,w+.0,OAK2,.03);p.box(0,h-.07,0,w-.06,.09,w-.08,OAK,.035)
        for x in (-.17,.17):
            for z in (-1,1):p.box(x,.03,z*(o-.02),.09,h-.05,.05,BRASS,.015)
            p.box(x,h-.0,0,.09,.035,w-.06,BRASS2,.015)
        p.box(0,.27,o+.0,.15,.18,.06,BRASS2,.025);p.box(0,.32,o+.035,.035,.06,.01,DARK,0)
        for a in (-1,1):
            for b in (-1,1):p.box(a*(o-.04),0,b*(o-.04),.12,.08,.12,OAK3,.02)
    else:                                                                      # round-shouldered box with a rope handle
        p.box(0,.0,0,w,.12,w,OAK3,.03);p.box(0,h-.12,0,w+.01,.13,w+.01,OAK3,.045)
        for a in (-1,1):
            for q in range(4):p.box(-.21+q*.14,.10,a*(o-.03),.13,h-.20,.04,('#b07a50','#a36d46','#9a6240','#b98257')[q],.012);p.box(a*(o-.03),.10,-.21+q*.14,.04,h-.20,.13,('#9a6240','#b07a50','#a36d46','#946040')[q],.012)
        p.tube(line3([(-.14,h-.02,.0),(-.115,h+.07,0),(0,h+.115,0),(.115,h+.07,0),(.14,h-.02,0)]),.024,ROPE,9,mat=CLOTH);p.box(0,.22,o,.17,.13,.03,BRASS2,.015)
    done(p)
# ---- Crests over the gates, facing south, centered on x=0 y=0
p=Piece('crestPlug');crest(p,TEAL,'#38a7ad','#154f57')
# A network plug: a square clear nose with gold contacts and a clip on top. No prongs, those are for power.
cut(p,rrect(-.06,.0,.27,.32,.07,4),FRONT(0,0,.02),PALE,.13,.045,2,mat=PLASTER,paint=lambda u,v:mix(hexc('#d9b27a'),hexc('#fff3d3'),.5+.4*v-.2*u))
cut(p,rrect(.19,.0,.25,.25,.025,2),FRONT(0,0,.03),'#bfe6f5',.11,.02,1,mat=PLASTER,paint=lambda u,v:mix(hexc('#8fc3dc'),hexc('#e9fbff'),.5+.5*v))
for t in range(5):cut(p,rrect(.265,-.088+t*.044,.085,.022,.006,1),FRONT(0,0,.135),RIM,.016,.005,1)
cut(p,[(-.09,.175),(.0,.245),(.06,.245),(.30,.145),(.30,.115),(.05,.19),(.0,.19),(-.05,.155)],FRONT(0,0,.05),'#dff5fb',.07,.012,1,mat=PLASTER)
nodes=[(-.12,-.055),(0,-.055),(-.06,.065)]                                       # three computers joined up
for q,w in ((0,1),(1,2),(2,0)):p.tube([(*nodes[q],.158),(*nodes[w],.158)],.013,'#ff9a30',6,mat=PLASTER)
for x,y in nodes:dome(p,x,y,.150,.034,.026,'#ffb52e',10,mat=PLASTER)
p.tube([(-.17,.02,.085),(-.26,.03,.085),(-.33,-.04,.08),(-.31,-.15,.075),(-.20,-.19,.075),(-.10,-.24,.075),(-.10,-.33,.07),(-.02,-.40,.06)],[.034]*7+[.028],'#ffe9bd',8,mat=PLASTER);done(p,floor=False)
p=Piece('crestHouse');crest(p,'#2f6fb8','#4f97e6','#1d3f80')
sun=lambda u,v:mix(hexc('#e8c48a'),hexc('#fff4d8'),min(1,max(0,.55+.35*v-.25*u)))
cut(p,spline([(-.33,-.19),(-.20,-.145),(0,-.13),(.20,-.145),(.33,-.19),(.24,-.30),(0,-.36),(-.24,-.30)],3)[::-1],FRONT(0,0,.0),'#4f9a4d',.085,.03,2,mat=LEAF,paint=lambda u,v:mix(hexc('#2f6b3c'),hexc('#7cc05c'),.5+.5*v))
cut(p,[(-.205,-.20),(.205,-.20),(.205,.09),(0,.27),(-.205,.09)],FRONT(0,0,.03),PALE,.13,.02,2,mat=TOY,paint=lambda u,v:mul(sun(u,v),.92))                      # walls
for y in (-.19,-.135):p.box(0,y,.105,.42,.045,.13,S2 if y<-.15 else CAP,.012,mat=TINT)
cut(p,rrect(.145,.225,.085,.20,.012,2),FRONT(0,0,.03),'#c86a50',.09,.014,1,mat=TILE);cut(p,rrect(.145,.335,.115,.04,.012,2),FRONT(0,0,.022),CAP,.105,.012,1,mat=TINT)   # chimney
for k,(o,c,z) in enumerate(((0,'#b8463a',.045),(.062,'#d9604c',.075),(.124,'#c24f40',.105))):                                           # three courses of roof
    w=.31-o*1.02;t=.074;lip=[]
    for q in (-1,1):
        n=4
        side=[(q*w*(1-i/(n*3)),(.045+o*1.0)+(.30-o*.12)*(i/(n*3))-(.018*abs(math.sin(i*math.pi/3)))) for i in range(n*3+1)];lip.append(side)
    top=[(x*.985,y+t) for x,y in lip[0]];out=lip[1]+[(x,y) for x,y in reversed(lip[0][:-1])]+[(x-.012,y+t) for x,y in lip[0][:-1]]+[(0,lip[0][-1][1]+t*1.25)]+[(x+.012,y+t) for x,y in reversed(lip[1][:-1])]
    cut(p,out,FRONT(0,0,z),c,.115,.016,1,mat=TILE,edge=1.18)
cut(p,arch(-.055,-.175,.135,.215,8),FRONT(0,0,.15),BRASS,.028,.009,1);cut(p,arch(-.055,-.172,.100,.190,8),FRONT(0,0,.162),OAK,.026,.006,1,mat=WOODY);dome(p,-.026,-.09,.186,.011,.012,'#ffdb8c',7)
cut(p,rrect(.105,-.035,.125,.125,.03,3),FRONT(0,0,.15),BRASS,.026,.009,1);cut(p,rrect(.105,-.035,.090,.090,.02,2),FRONT(0,0,.160),'#ffe39a',.018,0,0,mat=GLOW,paint=WARM,edge=1)
p.box(.105,-.08,.178,.012,.09,.010,OAK,.003);p.box(.105,-.041,.178,.09,.012,.010,OAK,.003)
cut(p,oval(.036,.036,12,0,.150),FRONT(0,0,.15),BRASS,.024,.008,1);cut(p,oval(.022,.022,10,0,.150),FRONT(0,0,.158),'#ffe39a',.018,0,0,mat=GLOW,edge=1)
for x,s in ((-.245,.8),(.255,1)):bush(p,x,-.215,.115,.17*s,.17*s,.14,3+x,('#ff9ab0','#ffd166'),leaves=12,out=lambda v:v.z>-.2,size=.075,n=3)
done(p,floor=False)
# The front wall goes on after the shadows, with a soft one of its own under the roof. Otherwise its few corners turn it all gray.
sh=lambda x,y:mul(sun(x/.205,(y+.0)/.24),.93-.34*max(0,min(1,(y-(.235-.88*abs(x))+.075)/.075))-.10*max(0,min(1,(-.10-y)/.06)))
n=12
for i in range(n):
    x0,x1=-.192+.384*i/n,-.192+.384*(i+1)/n;t=lambda x:.262-.88*abs(x)
    for j in range(8):
        P=[(x,-.115+(t(x)+.115)*k/8) for x,k in ((x0,j),(x1,j),(x1,j+1),(x0,j+1))];q=[Vector((x,y,.1615)) for x,y in P];c=[sh(x,y) for x,y in P];p.tri(q[:3],c[:3],TOY);p.tri([q[0],q[2],q[3]],[c[0],c[2],c[3]],TOY)
p=Piece('crestBook');crest(p,VIO,'#8f79d6','#3d2f70')
for t in (-1,1):                                                                # an open book with full, curved pages
    cover=lambda u,v:(t*(.015+.345*u),-.255+.40*v+.03*math.sin(u*math.pi)*0,.055+.030*math.sin(u*math.pi*.9));sheet(p,cover,5,2,'#a5475a',CLOTH)
    cut(p,[(t*.01,-.262),(t*.365,-.262),(t*.365,.155),(t*.01,.155)][::-t],FRONT(0,0,.012),'#a5475a',.045,.014,1,mat=CLOTH)
    for k in range(3):
        page=lambda u,v:(t*(.008+(.325-.012*k)*u),-.235+.008*k+(.36-.012*k)*v,.065+.022*k+.060*math.sin(min(1,u*1.12)*math.pi)*(1-.25*u));sheet(p,page,7,1,lambda u,v:mul(hexc('#fff3d6'),(.86,.93,1.0)[k]*(.72+.28*min(1,u*3))),PLASTER)
    for q in range(4):
        L=.20-.05*(q==3);y=.055-.065*q;P=lambda u:(t*(.075+L*u),y,.116+.060*math.sin(min(1,((.067+L*u)/.30)*1.12)*math.pi)*.82);p.tube([P(i/4) for i in range(5)],.0075,'#8a78c8',4,mat=PLASTER)
p.tube([(0,-.255,.075),(0,.15,.075)],.020,'#7d3346',6,mat=CLOTH);cut(p,[(.02,-.24),(.075,-.24),(.075,-.40),(.047,-.365),(.02,-.40)][::-1],FRONT(0,0,.07),'#ffb52e',.014,.004,1,mat=CLOTH)
cut(p,star(.125,.058,5,0,.300),FRONT(0,0,.03),RIM,.07,.022,2,mat=METAL,edge=1.1);done(p,floor=False)
# ---- Things the player picks up, points or follows. Bright and round, so they read from across the room.
ORG,ORG2='#ff9a30','#ffb95e'
def plugshape(p,k,body,body2,boot,pin,cord=True):
    """A network plug. The nose is clear, its contacts are gold, and the clip on top holds it in the port."""
    TURN=Matrix(((0,0,-k,0),(0,k,0,0),(k,0,0,0),(0,0,0,1)))                      # the nose looks west
    cut(p,rrect(0,0,.28,.24,.07,4),TURN@FRONT(0,0,-.17),body,.26,.05,3,mat=TOY,edge=1.04,paint=lambda u,v:mix(hexc(body),hexc(body2),.5+.5*v),back=True)
    cut(p,rrect(0,-.005,.235,.185,.02,2),TURN@FRONT(0,0,.06),'#c4ebf7',.25,.018,2,mat=TOY,edge=1.06,paint=lambda u,v:mix(hexc('#9fd3e8'),hexc('#f1fdff'),.5+.5*v))
    for q in range(6):
        x=(q-2.5)*.033
        p.box(-.285*k,-.100*k,x*k,.085*k,.014*k,.019*k,pin,.003,mat=TOY)           # contacts under the nose
        p.box(-.318*k,-.088*k,x*k,.012*k,.085*k,.019*k,pin,.003,mat=TOY)           # and up its front edge
    cut(p,[(.300,.088),(.300,.112),(.10,.168),(-.06,.196),(-.06,.172),(.06,.130),(.20,.088)],Matrix(((-k,0,0,0),(0,k,0,0),(0,0,-k,.045*k),(0,0,0,1))),'#e6f8ff',.09,.010,1,mat=TOY,back=True)
    for q in range(3):
        for s in (-1,1):p.tube([((.02+.055*q)*k,-.07*k,s*.140*k),((.02+.055*q)*k,.07*k,s*.140*k)],.011*k,boot,6,mat=TOY)
    if cord:p.lathe(0,0,0,[(.085*k,.15*k),(.098*k,.18*k),(.078*k,.205*k),(.094*k,.23*k),(.074*k,.255*k),(.086*k,.28*k),(.062*k,.30*k),(0,.305*k)],[boot],16,'x',mat=TOY)
p=Piece('plugBig',41);plugshape(p,1.18,ORG,ORG2,'#c8651a','#ffe3a0');done(p,floor=False,strength=.35)
p=Piece('plugSmall',42);plugshape(p,.88,'#ffe9bd','#fff8e6','#ffae3d','#e6b25a');done(p,floor=False,strength=.35)
p=Piece('socket',43)
p.lathe(0,0,0,[(.25,-.07),(.335,-.06),(.36,-.02),(.355,.035),(.32,.075),(.265,.085),(.235,.06),(.228,.02)],['#c8651a',ORG,ORG,ORG2,ORG2,ORG,'#c8651a'],36,'z',mat=TOY);p.lathe(0,0,0,[(.232,.02),(.12,.026),(0,.028)],['#25304f','#1b2442'],28,'z',mat=TOY)
# A network port: square, with a notch on top for the clip and a row of gold contacts.
cut(p,rrect(0,0,.315,.275,.03,3),FRONT(0,0,.012),'#ffe9bd',.034,.012,2,mat=TOY,paint=lambda u,v:mix(hexc('#e6c48c'),hexc('#fff4d8'),.5+.5*v))
cut(p,[(-.115,-.09),(.115,-.09),(.115,.052),(.055,.052),(.055,.094),(-.055,.094),(-.055,.052),(-.115,.052)],FRONT(0,0,.030),'#141b36',.020,.003,1,mat=TOY,edge=1)
for q in range(6):cut(p,rrect((q-2.5)*.033,-.058,.017,.050,.004,1),FRONT(0,0,.046),'#ffd45e',.009,.002,1,mat=TOY)
for i in range(6):a=i*math.tau/6+.5;dome(p,.296*math.cos(a),.296*math.sin(a),.078,.020,.016,'#fff0c4',8,mat=TOY)
done(p,floor=False,strength=.35)
p=Piece('iconMap',44)
for s in (1,-1):
    M=FRONT(0,.30,0) if s>0 else Matrix(((-1,0,0,0),(0,1,0,.30),(0,0,-1,0),(0,0,0,1)));o=spline(star(.33,.175),3);cut(p,o,M,'#ffcf2e',.075,.03,2,mat=TOY,dome=.085,paint=lambda u,v:mix(hexc('#f0a020'),hexc('#ffe98a'),.5+.5*v),edge=1.0)
done(p,floor=False,strength=.25)
p=Piece('iconMail',45);cut(p,rrect(0,.29,.64,.44,.05,4),FRONT(0,0,-.05),'#fff4dc',.10,.03,2,mat=TOY,back=True,paint=lambda u,v:mix(hexc('#e8d5ae'),hexc('#fffdf4'),.6+.4*v))
cut(p,spline([(-.285,.485),(-.10,.33),(0,.262),(.10,.33),(.285,.485),(0,.495)],3),FRONT(0,0,.045),'#fffaf0',.022,.009,1,mat=TOY)
for t in (-1,1):p.tube([(t*.275,.10,.052),(t*.09,.275,.054)],.009,'#d8c293',6,mat=TOY)
cut(p,spline([(.075*(1+.13*math.sin(i*2.1))*math.cos(i*math.tau/9),.075*(1+.13*math.cos(i*1.7))*math.sin(i*math.tau/9)) for i in range(9)],3),FRONT(0,.262,.06),'#e2574a',.028,.011,2,mat=TOY)
cut(p,spline([(0,-.030),(.030,.004),(.027,.022),(.010,.022),(0,.012),(-.010,.022),(-.027,.022),(-.030,.004)],3),FRONT(0,.262,.084),'#ff9b8a',.012,.004,1,mat=TOY);done(p,floor=False,strength=.3)
p=Piece('iconHat',46);V0,V1,V2='#6b57b0','#8a74d6','#a892ee'
p.lathe(0,.10,0,[(0,-.004),(.22,-.002),(.33,.012),(.385,.050),(.392,.066),(.375,.070),(.31,.040),(.225,.034),(.212,.05)],[V0,V0,V1,V2,V2,V1,V1,V0],36,mat=TOY)
p.lathe(0,.10,0,[(.212,.05),(.217,.07),(.213,.13),(.206,.15)],['#ffc62e','#ffd95a','#ffc62e'],36,mat=TOY);p.lathe(0,.10,0,[(.206,.15),(.196,.24),(.203,.33),(.232,.40),(.236,.425),(.222,.442),(.12,.432),(0,.43)],[V1,V1,V1,V2,V2,V2,V1],36,mat=TOY)
cut(p,rrect(0,.20,.10,.085,.02,3),FRONT(0,0,.200),'#fff0b8',.03,.010,2,holes=(rrect(0,.20,.056,.042,.008,2)[::-1],),mat=TOY);done(p,floor=False,strength=.35)
p=Piece('arrow',47);y=.98;TOP=Matrix(((-1,0,0,0),(0,0,1,y-.06),(0,1,0,0),(0,0,0,1)))
o=[(-.070,-.46),(-.27,-.68),(-.27,-.95),(-.075,-.76),(.075,-.76),(.27,-.95),(.27,-.68),(.070,-.46),(.070,.36),(.33,.30),(.335,.36),(.02,.99),(-.02,.99),(-.335,.36),(-.33,.30),(-.070,.36)]
cut(p,o,TOP,'#ffc238',.12,.035,3,mat=TOY,back=True,paint=lambda u,v:mix(hexc('#e59a28'),hexc('#ffe07a'),.45+.5*v),edge=.96)
cut(p,[(-.034,-.60),(.034,-.60),(.034,.45),(.18,.42),(0,.80),(-.18,.42),(-.034,.45)],TOP@FRONT(0,0,.108),'#fff2b4',.024,.009,1,mat=TOY)
for s in (-1,1):
    for q in range(2):p.tube([(s*.10,y+.066,-.62-.10*q),(s*.225,y+.066,-.76-.10*q)],.012,'#c97f1e',6,mat=TOY)
p.lathe(0,y-.09,0,[(.12,0),(.17,.02),(.175,.09),(.165,.17),(.13,.20),(.10,.23),(.05,.255),(0,.26)],[BRASS,BRASS2,BRASS,RIM,TEAL2,TEAL2,'#5fd0cc'],24);done(p,floor=False,strength=.35)
# ---- The arch over a gate, the portals and the great gears
p=Piece('arch',12);Z=-4.8
ringstones(p,0,1.95,1.20,1.68,Z-.49,Z+.49,11,(S1,S2,CAP,'#7b8cb6'),squash=.82,start=0,span=math.pi,gap=.008,bev=.04)
for t in (-1,1):
    y=0
    for h,w,d,c in ((.20,.66,1.08,'#5f6f98'),(.16,.58,1.04,CAP),(.44,.47,.96,S1),(.40,.49,.97,S2),(.42,.47,.96,S1),(.33,.50,1.0,CAP)):p.stone(t*1.43,y-.02*(y==0),Z,w,h-.008+.02*(y==0),d,c,cuts=1,bev=.04,face=(0,0,1),foot=grime);y+=h
    for yy,w in ((.36,.54),(1.60,.54)):p.box(t*1.43,yy-.03,Z,w,.06,1.03,BRASS,.02)
    for q in (-.17,.17):
        for yy in (1.60,.36):dome(p,t*1.43+q,yy,Z+.512,.022,.018,RIM,7)
done(p,strength=.55)
p=Piece('portalBig',31);portal(p,1.12);done(p,strength=.55)
p=Piece('portalIn',32);portal(p,.92);done(p,strength=.55)
p=Piece('gearBig',33);gear(p,.86,14,BRASS2,RIM);done(p,floor=False);p=Piece('gearSmall',34);gear(p,.45,10,TEAL2,BRASS2);done(p,floor=False)
# ---- Small things for the edges of the floor
p=Piece('clutterA',1)
for x,z,w in ((-.22,0,.26),(.08,-.06,.32),(.32,.05,.18),(.0,.14,.13)):p.stone(x,-.02,z,w,w*.6,w*.85,p.r.choice((S1,S2)),cuts=4,turn=(0,x*5,0))
p.moss(.1,.13,-.06,.28,.08,.22,1);p.moss(-.36,.0,.06,.26,.08,.2,2);done(p)
p=Piece('clutterB',2);p.stone(0,-.015,0,.58,.055,.36,S2,cuts=3,turn=(0,.2,.04));p.stone(.40,-.015,.06,.24,.05,.22,S1,cuts=3,turn=(0,.8,0))
for i in range(9):a=p.r.uniform(0,6.3);x,z=-.12+p.r.uniform(-.06,.06),-.2+p.r.uniform(-.04,.04);h=p.r.uniform(.13,.24);d=(.05*math.cos(a),.05*math.sin(a));blade(p,(x,.01,z),(d[0]*3,h,d[1]*3),(d[0],.02,d[1]),h*1.15,.045,('#5f7f4c','#7fa05a','#4a6a43')[i%3],bend=.3)
done(p)
p=Piece('clutterC',3)
for i in range(5):x=p.r.uniform(-.34,.34);w=p.r.uniform(.06,.13);p.stone(x,-.01,p.r.uniform(-.1,.1),w,w*.55,w*.8,p.r.choice((S1,CAP,LOW)),cuts=2,turn=(0,x*9,0))
p.moss(0,-.0,-.05,.6,.06,.26,5,cols=('#4c5a80','#5b6a92'));done(p)
# ---- Torches, growth, rock and ruin: what makes the rooms feel like a place under the ground
p=Piece('torch',3)                                                             # stands off the east wall and faces west; the flame is drawn live
p.stone(5.28,1.10,0,.16,.62,.34,LOW,cuts=2,bev=.03,keep=lambda c,n:n.x<.6)
p.box(5.18,1.22,0,.06,.40,.20,BRASS,.015);p.tube([(5.20,1.30,0),(5.02,1.26,0),(4.90,1.36,0),(4.88,1.50,0)],.032,'#4a3a34',6,col2=BRASS)
p.lathe(4.88,1.46,0,[(.03,0),(.07,.02),(.12,.07),(.15,.15),(.178,.20),(.18,.24),(.155,.25),(.13,.22),(.09,.16)],['#4a3a34',BRASS,BRASS,BRASS2,RIM,BRASS2,'#2a1c18'],22)
for i in range(5):a=i*1.26;p.box(4.88+.12*math.cos(a),1.54,.12*math.sin(a),.03,.22,.03,'#4a3a34',.006)
for i in range(4):a=i*1.6;p.stone(4.88+.045*math.cos(a),1.60,.045*math.sin(a),.09,.07,.08,'#3a2420',cuts=1,bev=.015,tint=False)
done(p,walls=(('x',5.34),))
p=Piece('gateFire',5)                                                          # a stone fire bowl that stands by the gate
p.stone(0,-.02,0,.56,.16,.56,LOW,cuts=2,bev=.04);p.stone(0,.13,0,.42,.12,.42,S1,cuts=2,bev=.03);p.stone(0,.24,0,.28,.52,.28,S2,cuts=2,bev=.04);p.box(0,.44,0,.32,.07,.32,BRASS,.015);p.stone(0,.75,0,.40,.09,.40,CAP,cuts=1,bev=.03)
p.lathe(0,.83,0,[(.12,0),(.20,.025),(.27,.09),(.30,.17),(.325,.20),(.32,.235),(.28,.235),(.25,.20),(.16,.12),(0,.11)],[BRASS,BRASS,BRASS,BRASS2,RIM,RIM,'#2a1c18','#2a1c18','#2a1c18'],28)
for i in range(6):a=i*1.05;p.stone(.11*math.cos(a),.93,.11*math.sin(a),.13,.09,.11,'#3a2420',cuts=1,bev=.02,tint=False)
p.moss(.2,.13,.2,.2,.06,.18,3);done(p)
leaf=ivyleaf
def ivy(name,seed,strands,xw=5.20):
    p=Piece(name,seed);r=p.r;G=('#4f8a45','#5d9a4c','#3f7540','#7fb35c')
    for z,l in strands:
        pts=[(5.62,3.27,z+r.uniform(-.1,.1)),(5.30,3.30,z),(xw-.02,3.10,z)];y=3.10;q=z
        while y>3.1-l:y-=.30;q+=r.uniform(-.10,.10);pts.append((xw+r.uniform(-.03,.02),max(.06,y),q))
        p.tube(pts,[.032]*(len(pts)-1)+[.012],'#4a5a34',4,col2='#5f7040',cap=False)
        for i in range(len(pts)-1):
            a,b=pts[i],pts[i+1];n=3 if i>1 else 2
            for j in range(n):
                t=(j+r.random()*.6)/n;s=r.uniform(.17,.27)*(1-.30*i/len(pts));side=r.choice((-1,1));leaf(p,(a[0]+(b[0]-a[0])*t-.03,a[1]+(b[1]-a[1])*t+.03,a[2]+(b[2]-a[2])*t),s,side*r.uniform(.25,1.15),r.uniform(.03,.10),r.choice(G))
    for z,l in strands[::2]:p.moss(5.42,3.24,z,.5,.14,.6,z)
    done(p,walls=(('x',5.34),),strength=.45,rays=24)
ivy('ivyA',11,((-1.1,1.5),(-.78,2.4),(-.50,1.9),(-.22,2.75),(.10,2.1),(.42,1.3),(.70,.8)))
ivy('ivyB',17,((-.70,.9),(-.36,1.7),(-.06,1.1),(.26,2.0),(.58,.7)))
p=Piece('ivyFront',23)                                                         # the same growth for the wall ahead, turned to face south
q=Piece('tmp',29);r=q.r;G=('#4f8a45','#5d9a4c','#3f7540','#7fb35c')
for z,l in ((-.6,1.0),(-.25,1.9),(.10,1.35),(.45,2.3),(.80,.9)):
    pts=[(5.30,3.42,z),(5.20,3.10,z)];y=3.10;w=z
    while y>3.1-l:y-=.30;w+=r.uniform(-.10,.10);pts.append((5.20+r.uniform(-.03,.02),max(.06,y),w))
    q.tube(pts,[.032]*(len(pts)-1)+[.012],'#4a5a34',4,col2='#5f7040',cap=False)
    for i in range(len(pts)-1):
        a,b=pts[i],pts[i+1]
        for j in range(3):t=(j+r.random()*.6)/3;leaf(q,(a[0]+(b[0]-a[0])*t-.03,a[1]+(b[1]-a[1])*t+.03,a[2]+(b[2]-a[2])*t),r.uniform(.17,.27)*(1-.30*i/len(pts)),r.choice((-1,1))*r.uniform(.25,1.15),r.uniform(.03,.10),r.choice(G))
for pts,c,m in q.t:p.t.append(([Vector((-v.z,v.y,-(v.x-5.20)-4.30)) for v in pts],c,m))
done(p,walls=(('z',-4.42),),strength=.45,rays=24)
BACK=hexc('#0b1120')
def rock(name,seed,x0,x1,z0,z1,nx,nz,y0,rise,fade,hole=None):
    p=Piece(name,seed);G={}
    for i in range(nx+1):
        for j in range(nz+1):
            u,v=i/nx,j/nz;x,z=x0+(x1-x0)*u,z0+(z1-z0)*v;edge=min(1,4*min(v,1-v)) if fade=='x' else 1;e=u if fade=='x' else 1-v
            k=noise.noise(Vector((x*.62+seed,z*.62,1.7)));kk=noise.noise(Vector((x*1.7,z*1.7+seed,4.1)))
            G[i,j]=(Vector((x+(.22*kk if 0<i<nx else 0),y0+rise*e**1.3+(.55*k+.28*kk)*edge*min(1,.25+e*2.2),z+(.22*k if 0<j<nz else 0))),mix(mul(hexc('#566690'),1+.35*k),BACK,min(1,max(0,e*1.25-.08))))
    for i in range(nx):
        for j in range(nz):
            a,b,c,d=G[i,j],G[i+1,j],G[i+1,j+1],G[i,j+1]
            for t in ((a,b,c),(a,c,d)) if (i+j)%2 else ((a,b,d),(b,c,d)):p.tri([q[0] for q in t],[q[1] for q in t],TINT)
    kit.append(p);print(p.name,len(p.t));return p
rock('rimSide',3,5.86,10.6,-4.8,4.8,6,11,3.02,1.5,'x')
rock('rimAhead',9,-10.6,10.6,-13.0,-5.24,22,8,3.12,1.7,'z')
p=Piece('column',7)                                                            # a fallen column, broken in three
def drum(x,y,z,L,R,a,cap=0):
    """A fluted length of column lying down, one end snapped off unevenly."""
    M=Matrix.Translation((x,y,z))@Matrix.Rotation(a,4,'Y');n=48;fl=lambda i:R*(1-.075*(.5+.5*math.cos(i*math.tau*12/n)))
    snap=lambda t,q:.07*noise.noise(Vector((math.cos(t)*1.7*q,math.sin(t)*1.7*q,x*3+1)))*2+.05*math.sin(t+x)*q;rows=[(-L/2,.90,0),(-L/2+.03,1,0),(L/2-.05,1,1),(L/2,.93,1)]
    P=lambda j,i:M@Vector((rows[j][0]+(snap(i*math.tau/n,1) if rows[j][2] else 0),fl(i)*rows[j][1]*math.sin(i*math.tau/n),fl(i)*rows[j][1]*math.cos(i*math.tau/n)));c=hexc('#93a4cc');g=lambda i:mul(c,.80+.24*(fl(i)/R-.92)/.08*1.0)
    for j in range(3):
        for i in range(n):q=[P(j,i),P(j,i+1),P(j+1,i+1),P(j+1,i)];k=[g(i),g(i+1),g(i+1),g(i)];p.tri(q[:3],k[:3],TINT);p.tri([q[0],q[2],q[3]],[k[0],k[2],k[3]],TINT)
    for s_,j in ((-1,0),(1,3)):
        last=[P(j,i) for i in range(n)]
        for q in (.6,.25):
            row=[M@Vector((s_*L/2+(snap(i*math.tau/n,q) if s_>0 else 0),R*q*math.sin(i*math.tau/n),R*q*math.cos(i*math.tau/n))) for i in range(n)]
            for i in range(0,n,1):m=(i+1)%n;p.tri([last[i],last[m],row[m]],[hexc('#7485ae')]*3,TINT);p.tri([last[i],row[m],row[i]],[hexc('#7485ae')]*3,TINT)
            last=row
        mid=M@Vector((s_*L/2,0,0))
        for i in range(n):p.tri([mid,last[i],last[(i+1)%n]],[hexc('#66769f')]*3,TINT)
    if cap:
        for q,(r,w) in enumerate(((1.22,.07),(1.34,.08))):ring=[(-L/2-.07-.075*q,r*R*.9),(-L/2-.06-.075*q,r*R),(-L/2-.01-.075*q,r*R),(-L/2-.075*q,r*R*.9)];N=28;\
            [p.tri([M@Vector((ring[u][0],ring[u][1]*math.sin(t*math.tau/N),ring[u][1]*math.cos(t*math.tau/N))) for u,t in f],[hexc(CAP)]*3,TINT) for i in range(N) for j in range(3) for f in (((j,i),(j,i+1),(j+1,i+1)),((j,i),(j+1,i+1),(j+1,i)))]
drum(0,.27,0,.86,.27,.25);drum(.92,.26,.24,.50,.26,.72)
FLAT=lambda x,y,z,a,tx=0:Matrix.Translation((x,y,z))@Matrix.Rotation(a,4,'Y')@Matrix.Rotation(-math.pi/2+tx,4,'X')
cut(p,rrect(0,0,.66,.66,.07,3),FLAT(-.66,.0,-.12,.3,.10),CAP,.15,.035,2,mat=TINT,dome=.004);cut(p,oval(.31,.31,28),FLAT(-.645,.13,-.13,.3,.10),S2,.08,.03,2,mat=TINT)
for q,(x,z,w) in enumerate(((1.34,.46,.24),(.5,.54,.17),(.34,-.44,.13),(1.12,-.18,.12),(-.18,.50,.10))):p.stone(x,-.02,z,w,w*.62,w*.85,(CAP,S2,S1)[q%3],cuts=3,bev=.03,turn=(0,x*3,0))
p.moss(.05,.49,.0,.46,.09,.26,2);p.moss(.95,.47,.22,.26,.07,.20,5);p.moss(-.72,.20,.05,.30,.07,.24,6);p.moss(-.2,.0,.38,.42,.09,.26,8)
for i in range(14):a=p.r.uniform(0,6.3);x0,z0=p.r.choice(((-.25,.42),(.55,-.36),(1.3,.2)));x0+=p.r.uniform(-.09,.09);z0+=p.r.uniform(-.07,.07);blade(p,(x0,.0,z0),(.35*math.cos(a),1,.35*math.sin(a)),(math.cos(a),.1,math.sin(a)),p.r.uniform(.16,.30),.045,p.r.choice(('#5f7f4c','#7fa05a','#4a6a43')),bend=.3)
done(p)
p=Piece('edgeStones',8)                                                        # flat stones along the foot of the east wall, worn and uneven
u=-4.7
while u<4.7:
    w=min(p.r.uniform(.45,.95),4.75-u);p.stone(4.98,-.055,u+w/2,p.r.uniform(.44,.66),.085,w-.03,p.r.choice((S1,LOW,'#6c7ca4')),cuts=p.r.choice((0,1,2)),bev=.02,turn=(0,p.r.uniform(-.04,.04),0),keep=lambda c,n:n.y>-.2);u+=w
for z in (-4.1,-2.9,-.9,.7,3.1,4.3):p.moss(4.95+p.r.uniform(-.1,.1),.02,z,.34,.07,p.r.uniform(.3,.6),z)
for z in (-3.6,-1.5,1.4,3.7):
    for i in range(7):a=p.r.uniform(0,6.3);x,zz=4.78+p.r.uniform(-.07,.07),z+p.r.uniform(-.09,.09);h=p.r.uniform(.12,.26);d=(.07*math.cos(a),.07*math.sin(a));blade(p,(x,.01,zz),(d[0]*3,h,d[1]*3),(d[0],.02,d[1]),h*1.15,.045,('#5f7f4c','#7fa05a','#4a6a43')[i%3],bend=.3)
done(p)
# ---- Hall of Names: the stand a name turns on
p=Piece('nameStand',4)
p.lathe(0,0,0,[(.80,-.02),(.80,.05),(.77,.09),(.69,.09),(.68,.16),(.65,.20),(.56,.20),(.54,.23)],[S1,CAP,S2,S1,CAP,S2,S1],30,mat=TINT);p.lathe(0,.21,0,[(.52,0),(.52,.05),(.44,.07),(0,.075)],[BRASS,RIM,VIO],32)
for i in range(12):a=i*math.tau/12;p.box(.48*math.cos(a),.25,.48*math.sin(a),.05,.02,.05,RIM if i%3==0 else BRASS2,.006)
p.lathe(0,.26,0,[(.17,0),(.13,.06),(.085,.10),(.075,.62),(.13,.66),(.13,.74),(.07,.78),(.06,1.30)],[BRASS,BRASS2,TEAL,BRASS,RIM,BRASS,TEAL],18)
for i in range(6):a=i*math.tau/6+.3;p.moss(.74*math.cos(a),.03,.74*math.sin(a),.16,.06,.16,a) if i%2 else None
done(p)
# ---- Pack: points shared by equal position, color and facing. 12 bytes a point, 2 bytes an index.
def octa(n):
    k=abs(n.x)+abs(n.y)+abs(n.z);x,y=n.x/k,n.y/k
    if n.z<0:x,y=(1-abs(y))*(1 if x>=0 else -1),(1-abs(x))*(1 if y>=0 else -1)
    return round((x*.5+.5)*255),round((y*.5+.5)*255)
# Each number is stored as its step from the one before, one kind of byte after another, which squeezes well.
import gzip
import numpy as np
def steps(a):
    d=np.diff(np.asarray(a,'<i4'),prepend=0);d=((d+32768)&65535)-32768;z=((d<<1)^(d>>31))&65535;return bytes((z&255).astype('u1'))+bytes((z>>8).astype('u1'))
def steps8(a):return bytes((np.diff(np.asarray(a,'<i4'),prepend=0)&255).astype('u1'))
head,rows,order={},[],[]
for p in kit:
    seen,I={},[];g=1 if p.name.startswith(('crest','icon','plug','socket','arrow','pot','portal')) else 2   # fine things keep fine steps
    for (q,c,m),nn in zip(p.t,p.soften()):
        for v,k,n in zip(q,c,nn):
            key=(*(max(-32767,min(32767,round(t*1024/g)*g*2)) for t in v),*(max(0,min(255,round(t*85)*3)) for t in k),m,*(min(255,round(t/3)*3) for t in octa(n)));I.append(seen.setdefault(key,len(seen)))
    assert len(seen)<65536;head[p.name]=[len(rows),len(order),len(I)];rows+=list(seen);order+=I
R=np.array(rows,'<i4');body=b''.join(steps(R[:,j]//2) for j in range(3))+b''.join(steps8(R[:,j]) for j in range(3,9))+steps(order)
h=json.dumps(head,separators=(',',':')).encode();h+=b' '*(-(len(h)+12)%4)
out=struct.pack('<III',len(h),len(rows),len(order))+h+body;zipped=gzip.compress(out,9,mtime=0)
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'vault-kit.bin'),'wb').write(zipped)
print(sum(len(p.t) for p in kit),'triangles',len(rows),'points',len(zipped),'bytes')
