"""Builds vault-kit.bin: every painted stone, wood and root piece in the Signal Vault. python3 art/vault/build_kit.py"""
import json,math,os,struct,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kitlib import *
S1,S2,LOW,DARK,CAP=('#7485ae','#8294bd','#4c5a80','#232c47','#93a4cc')
BRASS,BRASS2,RIM,TEAL,TEAL2,OAK,OAK2,OAK3,PALE,VIO='#a8733a','#c98f45','#ffdb8c','#1f757c','#2f96a0','#8a5238','#a36d46','#6e4129','#ffe9bd','#6b57a6'
MOSS,MOSS2,ROOT,ROOT2,ROPE='#6f8f4a','#8fae5a','#5f4636','#7a5a42','#c9b184'
low=hexc(LOW);kit=[]
grime=lambda p,c:mix(low,c,min(1,.45+p.y*1.5)) if p.y<.37 else c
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
        p.box(X-.115,.88,z,.27,.07,.55,BRASS,.018,keep=front);p.box(X-.115,2.66,z,.27,.07,.55,BRASS,.018,keep=front)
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
for x in (-4.6,-2.5,2.9,4.9):p.moss(x,.28 if abs(x)>2.6 else .14,5.08,.7,.10,.34,x)
for x in (-3.4,3.8):p.tube([(x,.02,5.3),(x+.1,-.2,5.62),(x-.05,-.8,5.72),(x+.18,-1.5,5.66),(x+.1,-2.4,5.8)],[.09,.10,.08,.06,.03],ROOT,6,col2=ROOT2)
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
    p.lathe(x,y,zz,[(.80,-.05),(.83,-.03),(.83,.03),(.80,.05)],['#b07a50','#6e4129','#b07a50'],22,'z')
    p.lathe(x,y,zz,[(.74,.046),(.72,.075),(.62,.075),(.60,.046)],[BRASS],20,'z') if s>0 else None
    p.lathe(x,y,zz,[(.20,.04),(.18,.10),(.07,.10),(.06,.03),(0,.03)],[BRASS2,BRASS,BRASS2,DARK],12,'z') if s>0 else None
for i in range(5):p.lathe(x,y,z-.15+i*.075,[(.50,-.037),(.56,0),(.50,.037)],[ROPE,'#a98f63'],20,'z')
for s in (-1,1):p.stone(x+s*.66,0,z,.30,.20,.52,OAK3,cuts=1,tint=False)
p.tube([(x+.52,y-.25,z+.0),(x+.80,.34,z+.12),(x+.94,.06,z+.28),(x+.7,.05,z+.55),(x+.28,.05,z+.52),(x+.02,.05,z+.66)],.045,ROPE,6)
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
        p.tube([(5.22,y,a),(5.22,y,b)],r,c,7,col2=BRASS2 if c==BRASS else TEAL2,cap=False)
    for z in (-2.35,0,2.35):p.tube([(5.22,y,z-.38),(5.16,y,z-.34),(5.08,y,z-.27),(5.06,y,z),(5.08,y,z+.27),(5.16,y,z+.34),(5.22,y,z+.38)],r,c,7,col2=BRASS2 if c==BRASS else TEAL2,cap=False)
    for z in (-4,-2.8,-1.9,-.45,.45,1.9,2.8,4):p.lathe(5.22,y,z,[(r,-.04),(r+.03,-.03),(r+.03,.03),(r,.04)],[BRASS2,RIM,BRASS2],8,'z')
for z in (-3.4,-1.2,1.2,3.4):p.box(5.24,.50,z,.14,.42,.10,OAK3,.02)
p.lathe(5.12,.60,-3.4,[(.03,0),(.03,-.14),(.0,-.14)],[BRASS],6,'x')
for i in range(6):a=i*math.tau/6;b=a+math.tau/6;p.tube([(4.99,.60+.12*math.sin(a),-3.4+.12*math.cos(a)),(4.99,.60+.12*math.sin(b),-3.4+.12*math.cos(b))],.022,'#b04f3e',5)
done(p,walls=(('x',5.34),))
# ---- Number Hall: life-size house fronts down both sides, a post box in the middle and a sign maker's stall.
# House fronts face west along the east wall and are 3.1 wide, centered on z=0. The game mirrors them for the west side.
X=5.40;out=lambda c,n:n.x<.5
def roof(p,z0,z1,x0,y0,x1,y1,cols,rows=5,step=.36):
    """Fat overlapping tiles from the eave (x0,y0) up to the ridge (x1,y1)."""
    a=math.atan2(y1-y0,x1-x0);L=math.hypot(x1-x0,y1-y0)
    for j in range(rows):
        u=(j+.5)/rows;n=max(1,round((z1-z0)/step));w=(z1-z0)/n
        for i in range(n+(j%2)):
            z=z0+(i+.5-(j%2)*.5)*w;ww=w-.018
            if z-w/2<z0:z,ww=z0+w/4,w/2-.018
            elif z+w/2>z1:z,ww=z1-w/4,w/2-.018
            p.box(x0+(x1-x0)*u-.035*(1-u),y0+(y1-y0)*u-.02,z,L/rows*1.34,.075,ww,p.r.choice(cols),.022,turn=(0,0,a-.10),keep=lambda c,n:n.y>-.35 and n.x<.7,var=.07)
def window(p,x,y,z,w,h,frame,shut=None,box=None,seed=1,cross=2):
    p.box(x+.02,y-.07,z,.12,h+.14,w+.16,frame,.022,keep=out);p.box(x-.035,y,z,.03,h,w,'#ffd778',0,mat=GLOW,keep=out)
    for i in range(1,cross+1):p.box(x-.055,y,z-w/2+w*i/(cross+1),.03,h,.03,frame,.006,keep=out)
    p.box(x-.055,y+h*.52,z,.03,.03,w,frame,.006,keep=out);p.box(x-.05,y+h+.05,z,.20,.06,w+.26,frame,.018,keep=out)
    if shut:
        for t in (-1,1):
            p.box(x-.03,y-.04,z+t*(w/2+.17),.06,h+.08,.26,shut,.016,keep=out)
            for q in range(4):p.box(x-.07,y+.03+q*h/4.2,z+t*(w/2+.17),.03,h/6,.19,mul(hexc(shut),1.22),.01,keep=out)
    if box:
        p.box(x-.12,y-.25,z,.24,.17,w+.12,OAK2,.03,keep=out)
        n=max(3,int(w/.17))
        for i in range(n):p.moss(x-.13,y-.06,z-w/2+w*(i+.5)/n,.22,.18,.20,seed+i*2.3,cols=('#4f8a45',box[i%len(box)]))
def door(p,x,z,col,frame,arch=True):
    p.box(x-.02,0,z,.16,1.42,.98,frame,.03,keep=out)
    if arch:p.lathe(x-.08,1.42,z,[(.49,0),(.49,-.03),(0,-.03)],[frame],16,'x')
    for i in range(5):p.box(x-.09,.12,z-.30+i*.15,.07,1.26,.143,mul(hexc(col),(1,1.1,.95,1.07,1)[i]),.012,keep=out)
    if arch:p.lathe(x-.115,1.36,z,[(.37,0),(.37,-.02),(0,-.02)],[mul_hex(col,1.12)],14,'x')
    for y in (.32,1.12):p.box(x-.135,y,z-.05,.025,.06,.58,BRASS,.01,keep=out)
    p.box(x-.14,.70,z,.03,.09,.34,BRASS2,.012,keep=out);p.box(x-.158,.725,z,.012,.035,.26,DARK,0,keep=out)      # mail slot
    p.lathe(x-.13,.92,z+.28,[(.045,0),(.05,-.03),(0,-.06)],[BRASS2,RIM],8,'x')
    p.stone(x-.26,-.01,z,.56,.09,1.16,CAP,cuts=1,bev=.03);p.stone(x-.18,.07,z,.36,.08,.98,S2,cuts=1,bev=.03)
    p.box(x-.14,1.62,z+.60,.05,.05,.05,DARK,.0);p.tube([(x-.05,1.72,z+.62),(x-.22,1.74,z+.62)],.018,DARK,5)            # a lantern by the door
    p.lathe(x-.22,1.44,z+.62,[(.05,0),(.085,.05),(.075,.20)],['#ffe39a'],8,mat=GLOW);p.lathe(x-.22,1.64,z+.62,[(.12,0),(.03,.10),(0,.12)],[TEAL],8);p.lathe(x-.22,1.42,z+.62,[(0,0),(.07,.01),(.05,.04)],[BRASS],8)
def mul_hex(h,k):return '#'+''.join('%02x'%min(255,int(int(h[i:i+2],16)*k)) for i in (1,3,5))
def shell(p,wall,h,timber=None,foot=.75):
    p.box(X-.17,.0,0,.36,h,3.04,wall,.03,keep=out,foot=lambda v,k:mul(k,min(1,foot+v.y*.22)))
    u=-1.55
    while u<1.54:
        w=min(p.r.uniform(.4,.75),1.55-u);w=1.55-u if 1.55-u-w<.25 else w
        p.stone(X-.23,-.02,u+w/2,.34,.30,w-.02,p.r.choice((S1,S2,'#6c7ca4')),cuts=1,bev=.035,keep=lambda c,n:n.x<.5 and n.y>-.5);u+=w
    if timber:
        for z in (-1.46,1.46):p.box(X-.36,.27,z,.10,h-.27,.17,timber,.025,keep=out)
        for y in (1.62,h-.13):p.box(X-.365,y,0,.10,.15,3.04,timber,.025,keep=out)
# 1. A brick-red house with a gable
p=Piece('hall0',21);W1,T1='#d9674f',OAK3
shell(p,W1,2.55,T1);door(p,X-.35,-.62,TEAL,PALE);window(p,X-.36,.72,.62,.74,.72,PALE,'#2f7f86',('#ffd166','#ff9ab0','#fff1cf'),3)
for t in (-1,1):p.tube([(X-.41,1.78,t*.98),(X-.41,2.40,t*1.32)],.05,T1,4)
window(p,X-.36,1.86,-.62,.46,.44,PALE,None,None,cross=1);window(p,X-.36,1.86,.52,.46,.44,PALE,None,None,cross=1)
roof(p,-1.66,1.66,X-.78,2.44,X+.06,3.42,('#a84a3a','#b9574a','#983f33'))
p.box(X-.40,2.52,0,.56,.62,.92,W1,.03,keep=out);window(p,X-.68,2.62,0,.40,.36,PALE,None,None,cross=1)                 # dormer
p.tri([(X-.685,3.13,-.46),(X-.685,3.13,.46),(X-.685,3.47,0)],[hexc(W1)]*3)
for t in (-1,1):
    for q in range(2):p.box(X-.44,(3.13,3.29)[q],t*(.42,.18)[q],.62,.07,.34,('#a84a3a','#b9574a')[q],.02,turn=(t*.62,0,0))
p.box(X-.08,3.0,1.02,.34,.86,.36,'#7b8cb6',.03);p.box(X-.08,3.84,1.02,.44,.09,.46,CAP,.025);done(p,walls=(('x',X+.02),),rays=30)
# 2. A teal house with a stepped front and a great round window
p=Piece('hall1',22);W1='#3fa9b0'
shell(p,W1,2.5,None);door(p,X-.35,.56,'#c25a47',PALE)
p.lathe(X-.36,1.16,-.62,[(.50,0),(.50,-.06),(.40,-.07),(.40,-.02)],[PALE,'#fff6df',PALE],20,'x');p.lathe(X-.37,1.16,-.62,[(.40,0),(0,-.001)],['#ffd778'],20,'x',mat=GLOW)
for a in range(4):t=a*math.pi/4;p.tube([(X-.40,1.16-.40*math.sin(t),-.62-.40*math.cos(t)),(X-.40,1.16+.40*math.sin(t),-.62+.40*math.cos(t))],.018,PALE,4,cap=False)
for z in (-1.0,0,1.0):window(p,X-.36,1.92,z,.36,.44,PALE,None,None,cross=1)
p.box(X-.42,1.74,0,.16,.10,3.1,PALE,.025,keep=out)
for k,(w,y) in enumerate(((3.10,2.50),(2.26,2.80),(1.42,3.10),(.62,3.40))):p.box(X-.20,y,0,.42,.32,w,W1,.02,keep=out);p.box(X-.22,y+.29,0,.52,.08,w+.10,'#226a72',.022)
p.lathe(X-.41,2.98,0,[(.20,0),(.20,-.04),(.13,-.05),(0,-.05)],[BRASS2,RIM,PALE],12,'x')
for z,y,w in ((-1.38,.9,.34),(-1.42,1.35,.30),(-1.36,1.8,.36),(-1.2,2.2,.30),(-1.40,.45,.36)):p.moss(X-.38,y,z,.18,.30,w,y,cols=('#4f8a45','#7fb35c'))
done(p,walls=(('x',X+.02),),rays=30)
# 3. An amber shop house with a striped awning
p=Piece('hall2',23);W1='#efb157'
shell(p,W1,2.5,'#7a4a2c');door(p,X-.35,-.66,'#6b57a6',PALE);window(p,X-.36,.62,.56,1.10,.74,PALE,None,('#e2574a','#ffd166','#c58bff'),5,cross=3)
for i in range(8):
    z=-.10+i*.19;c=('#e2574a','#fff1cf')[i%2];p.box(X-.66,1.50,z,.68,.035,.186,c,.01,turn=(0,0,.52));p.box(X-.955,1.24,z,.03,.13,.186,c,.012)
window(p,X-.36,1.86,-.72,.50,.44,PALE,'#8d3b2e',None);window(p,X-.36,1.86,.62,.50,.44,PALE,'#8d3b2e',None)
roof(p,-1.66,1.66,X-.80,2.42,X-.40,3.05,('#8a5a2e','#a06a36','#7c4f28'),4);roof(p,-1.50,1.50,X-.42,3.03,X+.10,3.30,('#a06a36','#b57b42','#8a5a2e'),2)
for z in (-.62,.62):p.box(X-.56,2.55,z,.34,.44,.46,W1,.025,keep=out);window(p,X-.74,2.62,z,.24,.26,PALE,None,None,cross=1);p.box(X-.58,2.98,z,.50,.08,.60,'#7c4f28',.025)
done(p,walls=(('x',X+.02),),rays=30)
# 4. A violet house with a round tower
p=Piece('hall3',24);W1='#9a84e0'
shell(p,W1,2.5,'#4a3a86');door(p,X-.35,.40,'#c98f45',PALE);window(p,X-.36,1.86,.46,.62,.44,PALE,'#4a3a86',None)
p.lathe(X-.28,.0,-.90,[(.66,0),(.66,.26),(.60,.30),(.58,1.60),(.64,1.66),(.64,1.76),(.58,1.80),(.58,2.86),(.68,2.92)],[S1,CAP,W1,'#4a3a86','#5d4ba0','#4a3a86','#a894ea','#4a3a86'],16)
for j in range(5):p.lathe(X-.28,2.90+j*.27,-.90,[(.80-j*.155,0),(.80-j*.155,.05),(.60-j*.13,.33)],[mul_hex('#6a58ab',.8),('#6a58ab','#7a68bd','#5d4c9c')[j%3]],14)
p.lathe(X-.28,4.22,-.90,[(.05,0),(.03,.14),(.08,.20),(0,.30)],[BRASS,RIM],8)
for y in (.72,2.02):
    p.box(X-.86,y-.05,-.90,.12,.66,.38,PALE,.03);p.box(X-.925,y,-.90,.02,.54,.26,'#ffd778',0,mat=GLOW);p.box(X-.94,y,-.90,.02,.54,.025,PALE,0);p.box(X-.94,y+.27,-.90,.02,.025,.26,PALE,0)
roof(p,-.28,1.66,X-.78,2.42,X+.06,3.40,('#6a58ab','#7a68bd','#5d4c9c'))
p.box(X-.46,.0,1.28,.34,.30,.36,OAK,.03);p.moss(X-.46,.32,1.28,.40,.34,.42,4,cols=('#4f8a45','#c58bff'));done(p,walls=(('x',X+.02),),rays=30)
# ---- The post box. Letters pop out of the top.
p=Piece('mailpost',5);BL,BL2='#2f6fb8','#4a8fdc'
p.lathe(0,0,0,[(.62,0),(.62,.08),(.54,.12),(.54,.20),(.44,.25)],[LOW,S1,LOW,S2],8);p.lathe(0,.24,0,[(.38,0),(.40,.05),(.36,.10),(.36,.92),(.41,.97),(.41,1.04),(.36,1.07)],[BRASS,BRASS2,BL,BRASS,BRASS2,BRASS],18)
p.lathe(0,1.30,0,[(.42,0),(.44,.05),(.36,.22),(.20,.32),(.15,.33)],[BL2,BL2,BL,BL],18);p.lathe(0,1.62,0,[(.17,0),(.19,.05),(.13,.07),(.11,-.02),(0,-.02)],[BRASS2,RIM,BRASS,DARK],14)
p.box(0,.98,.35,.50,.20,.09,BRASS2,.03);p.box(0,1.045,.405,.36,.05,.02,DARK,.004);p.box(0,.50,.355,.46,.32,.04,PALE,.02);p.box(0,.53,.375,.40,.26,.02,'#fff6df',.008)
for t in (-1,1):p.tube([(t*.19,.78,.395),(0,.63,.395)],.012,BL,4,cap=False)
p.lathe(0,.62,.385,[(.045,0),(.04,.02),(0,.02)],['#e2574a'],8,'z')
for t in (-1,1):                                                                # little brass wings
    for q in range(3):p.box(t*(.46+.10*q),1.18+.085*q,-.02,.30-.05*q,.07,.05,(BRASS2,RIM,BRASS)[q],.02,turn=(0,0,t*(.35+.18*q)))
for a in range(8):t=a*math.tau/8+.39;p.moss(.60*math.cos(t),.04,.60*math.sin(t),.16,.07,.16,a) if a%3==0 else None
done(p)
# ---- The sign maker's stall, against the wall ahead
p=Piece('signstall',6);x,z=-3.25,-4.12
for t in (-1,1):
    for zz in (-4.30,-3.92):p.box(x+t*1.66,0,zz,.12,2.10 if zz<-4 else 1.98,.12,OAK3,.025)
p.box(x,1.86,-3.92,3.52,.13,.13,OAK2,.03);p.box(x,.52,z,3.36,.09,.52,OAK2,.03);p.box(x,.08,z,3.26,.44,.42,OAK,.03)
for i in range(9):p.box(x-1.44+i*.36,.11,z+.225,.33,.38,.03,('#a36d46','#8a5238','#965d3e')[i%3],.012)
for i in range(9):
    zc=x-1.60+i*.40;c=('#2f7fe0','#fff1cf')[i%2]
    for j in range(2):p.box(zc,2.16-.13*j,-4.18+.30*j,.392,.045,.36,c,.014,turn=(.40,0,0))
    p.box(zc,1.83,-3.735,.392,.15,.03,c,.016)
for i,(q,c) in enumerate(((-1.35,'#e2574a'),(-1.12,'#2f7fe0'),(1.30,'#3fa463'))):p.lathe(x+q,.61,-4.05,[(.085,0),(.095,.02),(.09,.17),(.10,.19),(.075,.18)],[S2,S1,S2,c],10);p.lathe(x+q,.79,-4.05,[(.08,0),(0,.005)],[c],10)
for q,a in ((1.06,.3),(1.13,-.2)):p.tube([(x+q,.62,-4.02),(x+q+a*.3,1.02,-4.08)],.018,OAK3,5);p.lathe(x+q+a*.3,1.0,-4.08,[(.02,0),(.035,.04),(0,.13)],[BRASS2,'#fff1cf'],6)
p.box(x-.62,.61,-4.05,.34,.03,.24,PALE,.01,turn=(0,.3,0));p.box(x+.25,.61,-4.08,.42,.05,.20,'#b07a50',.015,turn=(0,-.2,0));done(p,walls=(('z',-4.40),))
# ---- Lamps, a pavement and pots between the houses
p=Piece('hallLamp',3)
p.lathe(0,0,0,[(.20,0),(.20,.07),(.11,.13),(.07,.20),(.055,1.55),(.09,1.60),(.05,1.66)],[LOW,S1,'#3a4468','#3a4468',BRASS,BRASS2],10);p.lathe(0,1.68,0,[(.07,0),(.15,.08),(.13,.32),(.05,.36)],['#ffe39a'],8,mat=GLOW);p.lathe(0,2.02,0,[(.21,0),(.09,.12),(.03,.20),(0,.26)],[TEAL,TEAL2,BRASS],10);done(p)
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
p=Piece('pot',4);p.lathe(0,0,0,[(.15,0),(.20,.04),(.24,.26),(.27,.28),(.27,.34),(.22,.33)],['#b5563f','#c4634a','#d9785c','#d9785c','#6e4129'],10)
for i in range(6):a=i*1.05;p.moss(.13*math.cos(a),.42+.05*(i%2),.13*math.sin(a),.24,.24,.24,i,cols=('#4f8a45',('#ff9ab0','#ffd166','#7fb35c')[i%3]))
p.moss(0,.56,0,.26,.26,.26,9,cols=('#4f8a45','#ffd166'));done(p)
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
        for t in range(5):u=t/5;out.append(.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3))
    out.append(q[-1]);n=len(out)-1;R=[]
    for i,v in enumerate(out):
        w=noise.noise(v*3+Vector((seed,0,0)));R.append((r0+(r1-r0)*(i/n)**.8)*(1+.28*w))
    p.tube(out,R,ROOT,7,col2=ROOT2)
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
for a in range(5):t=a*math.tau/5;p.box(.30*math.cos(t),0,.30*math.sin(t),.34,.17,.24,('#b79c6f',ROPE,'#a98f63')[a%3],.06,turn=(0,-t,0))
p.lathe(0,0,0,[(.15,0),(.15,.25),(.085,.32),(.075,1.15),(.10,1.17),(.10,1.30),(.065,1.32),(.055,2.12),(.09,2.14),(.09,2.2),(0,2.3)],[OAK3,OAK3,TEAL,TEAL2,BRASS,BRASS2,TEAL,BRASS,BRASS2,'#ff6fd0'],9)
for j,(y,r) in enumerate(((1.42,.40),(1.68,.31),(1.92,.22))):p.tube([(r*math.cos(i*math.tau/14),y+.05*math.sin(i*math.tau/14+j),r*math.sin(i*math.tau/14)) for i in range(15)],.034,BRASS2,5,cap=False);p.tube([(-r,y+.05*math.sin(math.pi+j),0),(r,y+.05*math.sin(j),0)],.02,BRASS,4,cap=False)
p.box(.0,.62,.09,.26,.34,.12,OAK2,.03);p.lathe(0,.84,.15,[(.06,0),(.05,.03),(0,.03)],['#ff6fd0'],8,'z',mat=GLOW);p.box(0,.66,.155,.16,.05,.02,DARK,.005)
p.tube([(.09,.66,.1),(.22,.35,.2),(.34,.16,.34),(.5,.03,.45)],.022,VIO,5);p.box(0,.98,0,.20,.06,.20,ROPE,.02);done(p)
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
        p.tube([(-.13,h-.02,.0),(-.11,h+.08,0),(0,h+.11,0),(.11,h+.08,0),(.13,h-.02,0)],.024,ROPE,5);p.box(0,.22,o,.17,.13,.03,BRASS2,.015)
    done(p)
# ---- Crests over the gates, facing south, centered on x=0 y=0
def shield(p):
    q=[(-.46,.40),(-.24,.50),(0,.44),(.24,.50),(.46,.40),(.44,-.05),(.28,-.34),(0,-.52),(-.28,-.34),(-.44,-.05)];n=len(q)
    for s,z,c in ((1,.07,BRASS),(.84,.10,None)):
        k=hexc(c or p.back)
        for i in range(n):
            a,b=q[i],q[(i+1)%n];A,B=(a[0]*s,a[1]*s),(b[0]*s,b[1]*s);p.tri([(0,0,z),(*A,z),(*B,z)],[mul(k,1.08),k,k])
            p.tri([(*A,z),(*B,z),(b[0]*(s+.05),b[1]*(s+.05),z-.06)],[mul(k,1.35)]*3);p.tri([(*A,z),(b[0]*(s+.05),b[1]*(s+.05),z-.06),(a[0]*(s+.05),a[1]*(s+.05),z-.06)],[mul(k,1.35)]*3)
            if c:p.tri([(a[0]*1.05,a[1]*1.05,.01),(b[0]*1.05,b[1]*1.05,.01),(b[0]*1.05,b[1]*1.05,-.1)],[mul(k,.6)]*3);p.tri([(a[0]*1.05,a[1]*1.05,.01),(b[0]*1.05,b[1]*1.05,-.1),(a[0]*1.05,a[1]*1.05,-.1)],[mul(k,.6)]*3)
p=Piece('crestPlug');p.back=TEAL;shield(p);p.box(-.03,-.16,.15,.30,.32,.12,PALE,.05);p.box(-.24,-.05,.14,.14,.10,.08,PALE,.02)
for s in (-1,1):p.box(.19,s*.08-.025,.15,.16,.05,.05,RIM,.01)
p.tube([(-.30,0,.15),(-.36,-.06,.14),(-.30,-.20,.13)],.03,PALE,5);done(p,floor=False)
p=Piece('crestHouse');p.back='#2f6fb8';shield(p);p.box(0,-.26,.14,.40,.30,.08,PALE,.02)
for s in (-1,1):p.box(s*.14,.075,.15,.40,.075,.14,'#c25a47',.02,turn=(0,0,-s*.72))
p.box(0,-.26,.19,.12,.19,.03,OAK,.01);p.box(.12,-.12,.185,.08,.09,.02,'#ffdc86',0,mat=GLOW);done(p,floor=False)
p=Piece('crestBook');p.back=VIO;shield(p)
for s in (-1,1):p.box(s*.165,-.22,.15,.31,.36,.05,'#8d4a5e',.02,turn=(0,-s*.18,0));p.box(s*.155,-.19,.18,.27,.31,.05,PALE,.02,turn=(0,-s*.22,0))
for i in range(5):
    a=math.pi/2+i*math.tau/5;q=lambda t,r:(r*math.cos(t),.25+r*math.sin(t),.14)
    for t in (-1,1):p.tri([(0,.25,.22),q(a,.13),q(a+t*math.tau/10,.055)],[hexc(RIM)]*2+[hexc(BRASS2 if t<0 else RIM)])
done(p,floor=False)
# ---- Small things for the edges of the floor
p=Piece('clutterA',1)
for x,z,w in ((-.22,0,.26),(.08,-.06,.32),(.32,.05,.18),(.0,.14,.13)):p.stone(x,-.02,z,w,w*.6,w*.85,p.r.choice((S1,S2)),cuts=4,turn=(0,x*5,0))
p.moss(.1,.13,-.06,.28,.08,.22,1);p.moss(-.36,.0,.06,.26,.08,.2,2);done(p)
p=Piece('clutterB',2);p.stone(0,-.015,0,.58,.055,.36,S2,cuts=3,turn=(0,.2,.04));p.stone(.40,-.015,.06,.24,.05,.22,S1,cuts=3,turn=(0,.8,0))
for i in range(9):a=p.r.uniform(0,6.3);x,z=-.12+p.r.uniform(-.06,.06),-.2+p.r.uniform(-.04,.04);h=p.r.uniform(.13,.24);d=(.05*math.cos(a),.05*math.sin(a));p.tri([(x-.018,.02,z),(x+.018,.02,z+.01),(x+d[0],h,z+d[1])],[hexc(MOSS),hexc(MOSS),hexc('#a9c66c')])
done(p)
p=Piece('clutterC',3)
for i in range(5):x=p.r.uniform(-.34,.34);w=p.r.uniform(.06,.13);p.stone(x,-.01,p.r.uniform(-.1,.1),w,w*.55,w*.8,p.r.choice((S1,CAP,LOW)),cuts=2,turn=(0,x*9,0))
p.moss(0,-.0,-.05,.6,.06,.26,5,cols=('#4c5a80','#5b6a92'));done(p)
# ---- Torches, growth, rock and ruin: what makes the rooms feel like a place under the ground
p=Piece('torch',3)                                                             # stands off the east wall and faces west; the flame is drawn live
p.stone(5.28,1.10,0,.16,.62,.34,LOW,cuts=2,bev=.03,keep=lambda c,n:n.x<.6)
p.box(5.18,1.22,0,.06,.40,.20,BRASS,.015);p.tube([(5.20,1.30,0),(5.02,1.26,0),(4.90,1.36,0),(4.88,1.50,0)],.032,'#4a3a34',6,col2=BRASS)
p.lathe(4.88,1.46,0,[(.03,0),(.10,.05),(.15,.15),(.17,.24),(.13,.24),(.09,.16)],['#5a4238',BRASS,BRASS2,RIM,'#2a1c18'],10)
for i in range(5):a=i*1.26;p.box(4.88+.12*math.cos(a),1.54,.12*math.sin(a),.03,.22,.03,'#4a3a34',.006)
for i in range(4):a=i*1.6;p.stone(4.88+.045*math.cos(a),1.60,.045*math.sin(a),.09,.07,.08,'#3a2420',cuts=1,bev=.015,tint=False)
done(p,walls=(('x',5.34),))
p=Piece('gateFire',5)                                                          # a stone fire bowl that stands by the gate
p.stone(0,-.02,0,.56,.16,.56,LOW,cuts=2,bev=.04);p.stone(0,.13,0,.42,.12,.42,S1,cuts=2,bev=.03);p.stone(0,.24,0,.28,.52,.28,S2,cuts=2,bev=.04);p.box(0,.44,0,.32,.07,.32,BRASS,.015);p.stone(0,.75,0,.40,.09,.40,CAP,cuts=1,bev=.03)
p.lathe(0,.83,0,[(.12,0),(.24,.06),(.30,.17),(.31,.21),(.25,.21),(.16,.12),(0,.11)],[BRASS,'#8a5a34',BRASS2,RIM,'#2a1c18','#2a1c18'],12)
for i in range(6):a=i*1.05;p.stone(.11*math.cos(a),.93,.11*math.sin(a),.13,.09,.11,'#3a2420',cuts=1,bev=.02,tint=False)
p.moss(.2,.13,.2,.2,.06,.18,3);done(p)
def leaf(p,at,s,turn,out,c):
    x,y,z=at;d=Vector((0,-math.cos(turn),math.sin(turn)));w=Vector((0,-d.z,d.y));b=Vector((x,y,z));t=b+d*s+Vector((-out,0,0));m=b+d*s*.45+Vector((-out*1.5,0,0));l,r=m+w*s*.40+Vector((.03,0,0)),m-w*s*.40+Vector((.03,0,0))
    a,q=mul(hexc(c),.78),mul(hexc(c),1.12);p.tri([b,l,m],[a,hexc(c),q]);p.tri([l,t,m],[hexc(c),q,q]);p.tri([b,m,r],[a,a,mul(a,1.1)]);p.tri([r,m,t],[mul(a,1.1),a,hexc(c)])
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
def drum(x,y,z,L,R,a,tilt=0):
    M=Matrix.Translation((x,y,z))@Matrix.Rotation(a,4,'Y')@Matrix.Rotation(tilt,4,'Z');n=12
    for i in range(n):
        t,u=i*math.tau/n,(i+1)*math.tau/n;f=lambda q,s,k:M@Vector((s*L/2+(.05*math.sin(q*3+k) if s>0 else 0),R*math.sin(q)*(.96 if i%2 else 1),R*math.cos(q)*(.96 if i%2 else 1)))
        c=hexc((S2,CAP)[i%2]);p.tri([f(t,-1,0),f(u,-1,0),f(u,1,x)],[mul(c,.95),c,c],TINT);p.tri([f(t,-1,0),f(u,1,x),f(t,1,x)],[c,c,mul(c,.95)],TINT)
        for s in (-1,1):p.tri([M@Vector((s*L/2,0,0)),f(t,s,x),f(u,s,x)],[hexc(LOW),hexc(S1),hexc(S1)],TINT)
drum(0,.27,0,.78,.28,.25);drum(.84,.25,.22,.46,.27,.7);p.stone(-.62,-.03,-.10,.62,.20,.66,S1,cuts=3,turn=(0,.3,.10));p.stone(1.28,-.02,.42,.24,.18,.22,CAP,cuts=4,turn=(0,1,0));p.stone(.5,-.02,.52,.16,.12,.15,S2,cuts=4)
p.moss(.05,.50,.0,.5,.10,.30,2);p.moss(-.6,.15,.1,.4,.08,.3,6);done(p)
p=Piece('edgeStones',8)                                                        # flat stones along the foot of the east wall, worn and uneven
u=-4.7
while u<4.7:
    w=min(p.r.uniform(.45,.95),4.75-u);p.stone(4.98,-.055,u+w/2,p.r.uniform(.44,.66),.085,w-.03,p.r.choice((S1,LOW,'#6c7ca4')),cuts=p.r.choice((0,1,2)),bev=.02,turn=(0,p.r.uniform(-.04,.04),0),keep=lambda c,n:n.y>-.2);u+=w
for z in (-4.1,-2.9,-.9,.7,3.1,4.3):p.moss(4.95+p.r.uniform(-.1,.1),.02,z,.34,.07,p.r.uniform(.3,.6),z)
for z in (-3.6,-1.5,1.4,3.7):
    for i in range(7):a=p.r.uniform(0,6.3);x,zz=4.78+p.r.uniform(-.07,.07),z+p.r.uniform(-.09,.09);h=p.r.uniform(.12,.26);d=(.07*math.cos(a),.07*math.sin(a));p.tri([(x-.018,.02,zz),(x+.018,.02,zz+.012),(x+d[0],h,zz+d[1])],[hexc(MOSS),hexc(MOSS),hexc('#a9c66c')])
done(p)
# ---- Hall of Names: the stand a name turns on
p=Piece('nameStand',4)
p.lathe(0,0,0,[(.78,0),(.78,.08),(.68,.12),(.68,.18),(.56,.22)],[LOW,S1,LOW,S2],12);p.lathe(0,.21,0,[(.52,0),(.52,.05),(.44,.07),(0,.075)],[BRASS,RIM,VIO],24)
for i in range(12):a=i*math.tau/12;p.box(.48*math.cos(a),.25,.48*math.sin(a),.05,.02,.05,RIM if i%3==0 else BRASS2,.006)
p.lathe(0,.26,0,[(.17,0),(.13,.06),(.085,.10),(.075,.62),(.13,.66),(.13,.74),(.07,.78),(.06,1.30)],[BRASS,BRASS2,TEAL,BRASS,RIM,BRASS,TEAL],12)
for i in range(6):a=i*math.tau/6+.3;p.moss(.74*math.cos(a),.03,.74*math.sin(a),.16,.06,.16,a) if i%2 else None
done(p)
# ---- Pack: points shared by equal position and color. 10 bytes a point, 2 bytes an index.
head,pts,idx={},bytearray(),bytearray()
for p in kit:
    seen,I={},[]
    for q,c,m in p.t:
        for v,k in zip(q,c):
            key=(*(max(-32767,min(32767,round(t*2048))) for t in v),*(max(0,min(255,round(t*255))) for t in k),m);I.append(seen.setdefault(key,len(seen)))
    assert len(seen)<65536;head[p.name]=[len(pts)//10,len(idx)//2,len(I)]
    for k in seen:pts+=struct.pack('<hhhBBBB',*k)
    idx+=struct.pack(f'<{len(I)}H',*I)
h=json.dumps(head,separators=(',',':')).encode();h+=b' '*(-(len(h)+8)%4)
out=struct.pack('<II',len(h),len(pts))+h+pts+idx;path=os.path.join(os.path.dirname(os.path.abspath(__file__)),'vault-kit.bin');import gzip;open(path,'wb').write(gzip.compress(out,9,mtime=0))
print(sum(len(p.t) for p in kit),'triangles',len(out),'bytes',len(gzip.compress(out,9)),'gzipped')
