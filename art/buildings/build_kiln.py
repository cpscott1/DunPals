"""The Emberwatch kiln house, rebuilt with the kit: brick walls, cut stone corners and arches, slates and two chimneys."""
import math
from kit import *
k=Kit(seed=5,unit=3.);A=k.add
for v,c in enumerate([(46,53,66),(39,46,59),(52,58,71),(36,42,54),(44,54,68),(49,52,62),(41,49,64),(35,43,58)]):A(f'slate{v}',slate(c,v))
k.woods=4
for v,c in enumerate([(104,70,42),(94,62,38),(112,76,46),(88,58,36)]):A(f'wood{v}',timber(c,v))
A('brick',bricks([(142,52,42),(130,46,39),(152,60,46),(120,46,42),(136,50,38),(112,50,47)],(44,18,16),3))
for v,c in enumerate([(176,158,134),(164,147,124),(186,168,142),(170,156,138)]):A(f'stone{v}',stone(c,v))
A('door',boards((92,62,42),21,320,200,6,(.20,.76)));A('pane',pane((255,226,120),(240,140,44),7));A('clay',ramp((170,118,72),(118,78,46),64,128,5));A('dark',stone((54,62,76),40,96,160));A('dark2',stone((48,55,69),41,96,160))
A('leaf',foliage((26,62,32),(66,128,52),9,96));A('iron',ramp((82,84,92),(36,38,46)));A('soffit',ramp((74,50,32),(50,34,22)));A('glow',ramp((255,236,150),(255,170,60)));A('cap',ramp((64,72,86),(38,45,57),64,128,8));A('recess',ramp((38,20,18),(60,32,26)))
sign=boards((86,60,40),31,96,96,4);c=(236,176,72)
for i in range(8):a=math.pi*i/4;cv2.line(sign,(48,46),(int(48+29*math.cos(a)),int(46+29*math.sin(a))),c,10,cv2.LINE_AA)
cv2.circle(sign,(48,46),22,c,-1,cv2.LINE_AA);cv2.circle(sign,(48,46),9,(86,60,40),-1,cv2.LINE_AA);A('sign',sign)
STONE=[f'stone{v}' for v in range(4)];SLATE=[f'slate{v}' for v in range(8)];DARK=['dark','dark2']
X0,X1,ZB,ZF=-.95,1.36,-1.28,1.05;MX,MZ=(X0+X1)/2,(ZB+ZF)/2;BASE,FOOT,TOP=-2.426,-2.0,-.20;CX=.22
RY,RZ=1.22,-.10;GY,GS=.93,1.87                       # main ridge, and the front gable's peak and slope
BW,BH=1.30,1.04
front=Wall(k,(0,0,ZF),(1,0,0),(0,0,1));back=Wall(k,(0,0,ZB),(-1,0,0),(0,0,-1));right=Wall(k,(X1,0,0),(0,0,-1),(1,0,0));left=Wall(k,(X0,0,0),(0,0,1),(-1,0,0))
def opening(w,cx,base,r,spring,name,frame=.13,out=.06,depth=.07,sill=True,n=8,key=True,bars=True):
    """An arched window set back into the wall, framed in cut stone."""
    i=round_arch(cx,base,r,spring,n);o=round_arch(cx,base,r+frame,spring,n);top=spring+r
    # The straight sides are laid in several stones; the arch is one wedge to a step.
    def laid(q,m):a,b=np.array(q[0]),np.array(q[1]);c,d=np.array(q[-2]),np.array(q[-1]);return [tuple(a+(b-a)*t/m) for t in range(m)]+q[1:-1]+[tuple(c+(d-c)*(t+1)/m) for t in range(m)]
    m=max(1,round((spring-base)/.17));w.stones(laid(i,m),laid(o,m),out,STONE,depth);p=Polygon(i);w.fit(p,name,-depth)
    if key:
        a,b=r-.01,r+frame+.055;q=[(cx-.055,spring+a),(cx+.055,spring+a),(cx+.075,spring+b),(cx-.075,spring+b)];w.fit(Polygon(q),'stone2',out+.025)
        for s,e,m2 in ((0,1,(0,-1)),(1,2,(1,0)),(2,3,(0,1)),(3,0,(-1,0))):w.side(q[s],q[e],0,out+.025,[k.at('stone2',*t) for t in ((0,.3),(1,.3),(1,.7),(0,.7))],m2)
    if sill:w.block(cx-r-frame-.06,cx+r+frame+.06,base-.085,base,out+.05,STONE)
    if bars:
        b=dict(w=.026,d=.026,lift=-depth,ends=False);w.beam((cx,base),(cx,top),**b);w.beam((cx-r,spring),(cx+r,spring),**b);w.beam((cx-r,(base+spring)/2),(cx+r,(base+spring)/2),**b)
        for g in (-1,1):w.beam((cx+g*r*.95,base),(cx+g*r*.95,spring),w=.035,d=.032,lift=-depth,ends=False)
    return p
# ---- walls
peak=lambda x:GY-GS*abs(x-CX)-.05
door=opening(front,CX,-2.33,.45,-1.55,'door',.21,.09,.20,sill=False,n=10,bars=False)
hi=opening(front,CX,-.52,.25,-.13,'pane');low=opening(front,-.625,-1.80,.10,-1.50,'pane',.085,.05)
face=Polygon([(X0,FOOT),(X1,FOOT),(X1,TOP),(CX+.60,TOP),(CX,peak(CX)),(CX-.60,TOP),(X0,TOP)]);front.tiled(face.difference(door).difference(hi).difference(low),'brick',BW,BH)
zslope=(RY-TOP)/1.32
for w,s in ((right,-1),(left,1)):
    cz=s*RZ;tri=Polygon([(min(s*ZB,s*ZF),FOOT),(max(s*ZB,s*ZF),FOOT),(max(s*ZB,s*ZF),RY-zslope*abs(max(s*ZB,s*ZF)-cz)-.05),(cz,RY-.05),(min(s*ZB,s*ZF),RY-zslope*abs(min(s*ZB,s*ZF)-cz)-.05)])
    a=opening(w,-.52 if s<0 else -.55,-1.84,.20,-1.38,'pane');w.tiled(tri.difference(a),'brick',BW,BH,ox=.2)
b=opening(back,-MX,-1.60,.22,-1.10,'pane');back.tiled(rect(-X1,FOOT,-X0,TOP).difference(b),'brick',BW,BH,ox=.4)
# ---- the dark footing, laid in long blocks, with a cap course
def footing(w,a,b,skip=None):
    n=max(1,round((b-a)/.46))
    for i in range(n):
        x0,x1=a+(b-a)*i/n,a+(b-a)*(i+1)/n
        for u0,u1 in ([(x0,x1)] if not skip else [(x0,min(x1,skip[0])),(max(x0,skip[1]),x1)]):
            if u1-u0>.02:w.block(u0,u1,BASE,-2.075,.075,DARK);w.block(u0-.012,u1+.012,-2.075,FOOT+.004,.105,DARK)
footing(front,X0-.07,X1+.07,(CX-.47,CX+.47));footing(back,-X1-.07,-X0+.07);footing(right,-ZF,-ZB);footing(left,ZB,ZF)
for g in (-1,1):front.side((CX+g*.47,BASE),(CX+g*.47,FOOT),-.20,.105,[k.at('dark',*t) for t in ((0,1),(0,0),(1,0),(1,1))],(-g,0))
front.cell(CX-.47,CX+.47,-2.335,-2.30,'recess',-.19)
for i in range(4):
    x=CX-.47+.235*i;k.patch((x+.003,BASE,ZF-.2),(x+.232,-2.33,ZF+.21),STONE[i],'bd');x=CX-.56+.28*i;k.patch((x+.003,BASE,ZF+.2),(x+.277,-2.375,ZF+.36),STONE[3-i],'bd')
for g in (-1,1):front.beam((CX+g*.055,-1.95),(CX+g*.055,-1.80),.024,.028,lift=-.195,v=0)
front.beam((CX,-2.33),(CX,-1.11),.022,.014,lift=-.20,ends=False)
# ---- cut stone corners, a dark cap, and the brackets that carry the eaves
for sx,x in ((-1,X0),(1,X1)):
    for sz,z in ((-1,ZB),(1,ZF)):
        for i in range(9):
            y=FOOT+.165*i;lx,lz=((.27,.19),(.19,.27))[i%2];lx=lx*.52 if sx<0 and sz>0 and 1<=i<=5 else lx;e=.038;xs=sorted((x+sx*e,x-sx*lx));zs=sorted((z+sz*e,z-sz*lz));k.patch((xs[0],y+.004,zs[0]),(xs[1],y+.161,zs[1]),STONE[int(k.rng.integers(0,4))],'')
        y=FOOT+.165*9;xs=sorted((x+sx*.065,x-sx*.25));zs=sorted((z+sz*.065,z-sz*.25));k.patch((xs[0],y,zs[0]),(xs[1],y+.05,zs[1]),'cap')
        k.beam((x-sx*.09,y+.05,z+sz*.01),(x-sx*.09,TOP-.03,z+sz*.11),.12,.10,(0,0,sz));k.beam((x+sx*.01,y+.05,z-sz*.09),(x+sx*.09,TOP-.03,z-sz*.09),.12,.09,(sx,0,0))
# ---- roof
RX0,RX1=-1.13,1.52;L=RX1-RX0;ZE=(1.34,1.32);DROP=RY-TOP
bend=lambda o:[(0,0),(o*.5,DROP*.53),(o*.88,DROP*.90),(o,DROP)]
k.slope((RX1,RY,RZ),(-1,0,0),L,bend(ZE[1]),.265,.185,SLATE);k.roof((RX1,RY,RZ),(-1,0,0),L,bend(ZE[1]),.055,'soffit')
cover=lambda y:max(0.,(GY-y)/GS-.035)
k.slope((CX,RY,RZ),(1,0,0),RX1-CX,bend(ZE[0]),.265,.185,SLATE,cover);k.slope((CX,RY,RZ),(-1,0,0),CX-RX0,bend(ZE[0]),.265,.185,SLATE,cover,flip=-1)
C=bend(ZE[0])
def under(y):return np.interp(RY-y,[b for a,b in C],[a for a,b in C])
for g,end in ((1,RX1),(-1,RX0)):
    ys=[RY,GY]+[y for y in np.linspace(GY,TOP,7)[1:]]
    for a,b in zip(ys,ys[1:]):
        xa,xb=CX+g*max(0,(GY-a)/GS-.03),CX+g*max(0,(GY-b)/GS-.03);q=[(xa,a),(end,a),(end,b),(xb,b)]
        for off,o in ((0,(0,1,.9)),(-.05,(0,-1,-.9))):k.face([V3(x,y+off,RZ+under(y)) for x,y in q],[k.at('soffit',*t) for t in ((0,0),(1,0),(1,1),(0,1))],o)
    k.beam((CX+g*((GY-TOP)/GS-.02),TOP-.02,RZ+ZE[0]-.02),(end,TOP-.02,RZ+ZE[0]-.02),.07,.03,(0,0,1),v=2)
GF=1.30;gc=[(0,0),((GY-TOP)/GS+.02,GY-TOP+.03)];gl=GF-.10
k.slope((CX,GY,GF),(0,0,-1),gl,gc,.25,.175,SLATE,flip=-1);k.slope((CX,GY,GF),(0,0,-1),gl,gc,.25,.175,SLATE);k.roof((CX,GY,GF),(0,0,-1),gl,gc,.05,'soffit',edge=False)
k.roof((CX,GY,GF-gl),(0,0,1),gl,gc,.05,'soffit')
for g in (-1,1):k.beam((CX,GY-.045,GF-.03),(CX+g*gc[1][0]*1.02,GY-gc[1][1]-.05,GF-.03),.085,.045,(0,0,1),v=2)
front.beam((CX-.23,.36),(CX,.24),.05,.05,v=1);front.beam((CX+.23,.36),(CX,.24),.05,.05,v=1);front.beam((CX,.24),(CX,.78),.055,.055,v=3)
for x,s in ((RX1,1),(RX0,-1)):
    for g,ze in ((1,ZE[0]),(-1,ZE[1])):
        q=[(RZ+g*a,RY-b-.045) for a,b in bend(ze)]
        for a,b in zip(q,q[1:]):k.beam((x-s*.03,a[1],a[0]),(x-s*.03,b[1],b[0]),.085,.045,(s,0,0),v=2)
k.ridge((RX0,RY+.035,RZ),(RX1,RY+.035,RZ),'cap',.085,.24);k.ridge((CX,GY+.03,.12),(CX,GY+.03,GF),'cap',.075,.22)
for x in np.linspace(RX0+.12,RX1-.12,8):k.lathe((x,RY+.055,RZ),[(.085,0),(.075,.06),(.04,.10),(0,.112)],8,lambda u,j,t:k.at('cap',u,.7-.2*(j+t)))
# ---- chimneys
def chimney(x0,x1,z0,z1,top):
    cx,cz=(x0+x1)/2,(z0+z1)/2;ws=[Wall(k,(cx,0,z1),(1,0,0),(0,0,1)),Wall(k,(cx,0,z0),(-1,0,0),(0,0,-1)),Wall(k,(x1,0,cz),(0,0,-1),(1,0,0)),Wall(k,(x0,0,cz),(0,0,1),(-1,0,0))]
    for i,w in enumerate(ws):h=(x1-x0 if i<2 else z1-z0)/2;w.tiled(rect(-h,FOOT,h,top),'brick',BW,BH,ox=.1625*(i%2)-.325*(i//2));w.block(-h-.07,h+.07,BASE,-2.075,.075,DARK);w.block(-h-.1,h+.1,-2.075,FOOT+.004,.105,DARK)
    k.patch((x0-.05,top-.01,z0-.05),(x1+.05,top+.04,z1+.05),'clay');k.patch((x0-.085,top+.04,z0-.085),(x1+.085,top+.095,z1+.085),'clay');c=(cx,top+.095,cz);r=min(x1-x0,z1-z0)/2
    k.lathe(c,[(r*.98,0),(r*1.13,.035),(r*1.17,.085),(r*1.12,.14),(r*.98,.175)],14,lambda u,j,t:k.at('clay',u,.75-.17*(j+t)))
    k.lathe(c,[(r*.96,.17),(r*.96,.36)],14,lambda u,j,t:k.at('brick',fold(u*2),.25*(1-t)))
    k.lathe(c,[(r*1.02,.355),(r*1.20,.375),(r*1.22,.47),(r*1.16,.50),(r*.6,.505)],14,lambda u,j,t:k.at('clay',u,.85-.2*(j+t)))
    k.lathe(c,[(r*.68,.50),(r*.66,.60),(r*.74,.61),(r*.74,.65),(r*.52,.655),(r*.46,.60),(0,.60)],12,lambda u,j,t:k.at('iron',u,.2+.15*(j+t)) if j<4 else k.at('recess',.5,.2))
chimney(-1.52,-1.05,.22,.69,1.56);chimney(1.13,1.56,-.46,0,1.67)
# ---- lantern, pot, stove lamp and the notice board
def lantern(x,y,z,s=1.):
    c=(x,y,z);k.lathe(c,[(0,-.17*s),(.03*s,-.15*s),(.075*s,-.11*s)],6,lambda u,j,t:k.at('iron',u,.5));k.lathe(c,[(.070*s,-.11*s),(.085*s,.09*s)],6,lambda u,j,t:k.at('glow',.5,1-t));k.lathe(c,[(.12*s,.088*s),(.085*s,.13*s),(.03*s,.18*s),(.02*s,.21*s),(0,.23*s)],6,lambda u,j,t:k.at('iron',u,.15*(j+t)));k.lathe(c,[(.06*s,.0885*s),(.12*s,.088*s)],6,lambda u,j,t:k.at('iron',.5,.9))
    for i in range(6):a=2*math.pi*i/6;m=V3(math.cos(a),0,math.sin(a));k.beam(V3(*c)+m*.070*s+(0,-.11*s,0),V3(*c)+m*.085*s+(0,.09*s,0),.014*s,.010*s,m,ends=False,v=3)
lantern(1.02,-1.55,ZF+.14);k.beam((1.02,-1.30,ZF),(1.02,-1.30,ZF+.16),.035,.03,(0,1,0),v=3)
c=(-.47,BASE,ZF+.17);k.lathe(c,[(.075,0),(.115,.17),(.125,.175),(.125,.20),(.09,.20)],12,lambda u,j,t:k.at('cap',u,.8-.7*t if j==0 else .1));k.lathe(c,[(.09,.19),(.135,.25),(.12,.32),(.06,.37),(0,.385)],10,lambda u,j,t:k.at('leaf',u,1-(j+t)/4))
for i in range(9):a=i*2.4;r=.06+.05*(i%3)/2;k.lathe((c[0]+r*math.cos(a),BASE+.375-r*r*4,c[2]+r*math.sin(a)),[(.022,0),(.026,.014),(0,.028)],6,lambda u,j,t:k.at('glow',.5,.2+.7*(i%2)))
c=(X1+.27,BASE,.55);k.lathe(c,[(.15,0),(.15,.04),(.12,.05)],12,lambda u,j,t:k.at('iron',u,.6));k.lathe(c,[(.12,.05),(.125,.20)],12,lambda u,j,t:k.at('glow',.5,1-t));k.lathe(c,[(.15,.20),(.14,.27),(.07,.33),(.05,.42),(.07,.43),(0,.46)],12,lambda u,j,t:k.at('iron',u,.15*(j+t)));k.lathe(c,[(.12,.2005),(.15,.20)],12,lambda u,j,t:k.at('iron',.5,.9))
for i in range(6):a=2*math.pi*i/6;m=V3(math.cos(a),0,math.sin(a));k.beam(V3(*c)+m*.121+(0,.05,0),V3(*c)+m*.126+(0,.20,0),.022,.012,m,ends=False,v=3)
nb=V3(0,.80,.60);nb/=np.linalg.norm(nb);up=V3(0,.6,-.8);o=V3(1.12,-2.13,1.30)
q=[o+V3(sx*.15,0,0)+up*sy*.15 for sx,sy in ((-1,-1),(1,-1),(1,1),(-1,1))];k.face(q,[k.at('sign',*t) for t in ((0,1),(1,1),(1,0),(0,0))],nb);k.face([p-nb*.03 for p in q],[k.at('soffit',*t) for t in ((0,1),(1,1),(1,0),(0,0))],-nb)
for i in range(4):k.beam(q[i],q[(i+1)%4],.045,.022,nb,v=2)
for x in (-.11,.11):k.beam((1.12+x,BASE,1.30),(1.12+x,-2.13,1.30),.04,.04,(0,0,1),v=1);k.beam((1.12+x,BASE+.01,1.18),(1.12+x,BASE+.01,1.42),.045,.035,(0,1,0),v=1)
k.save('KilnHouse',(-1.64,-2.426244135371974,-1.438494670699013),(1.64,2.4237558646280255,1.4315053293009872))
