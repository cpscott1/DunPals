"""Run with Blender --background --factory-startup --python art/sunspire/forge.py."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import painted_mesh as mesh
from painted_mesh import *
mesh.root=Path(__file__).parent

# Radial limestone courses, alternating sun rays and a recessed enamel centre.
turn(0,0,[(-.08,4.94),(.008,4.93)],'ac957a',96)
for j,(r,R,n) in enumerate([(.69,1.67,16),(1.68,2.68,24),(2.69,3.73,32),(3.74,4.72,40)]):
    course(r,R,.004,.021,n,['efdbb6','ecd7b2','f1dfbd','e8d4b1'])
course(4.73,4.94,.003,.027,48,[cream,stone])
course(4.62,4.68,.022,.029,32,[teal],0)
course(2.60,2.65,.022,.029,24,[gold],0)
for j in range(12):
    a=j*pi/6
    def ray(r,w=0): return (r*cos(a)-w*sin(a),r*sin(a)+w*cos(a))
    for s,c in [(-1,teal if j%3==0 else gold),(1,'fff1cc')]:
        tile([ray(.64),ray(1.57,.28*s),ray(4.19 if j%3==0 else 2.46)],.023,.036,c,.005)
turn(0,0,[(.003,.77),(.035,.74),(.043,.71)],dark,48)
course(.58,.64,.044,.052,24,[gold,light],.005)
course(.41,.44,.044,.05,16,['55d5bd'],0)
finish('SolarRose')

# Turned bronze and enamel shrine lanterns.
def lamp(x,z,h):
    for c,p in [(dark,[(0,.39),(.12,.39),(.2,.31),(.24,.29)]),
        (gold,[(.23,.32),(.28,.34),(.33,.28)]),
        (teal,[(.32,.27),(.41,.29),(.53,.22),(1.17,.175),(1.28,.26)]),
        (gold,[(1.27,.27),(1.32,.32),(1.36,.29)]),
        (dark,[(1.35,.25),(1.42,.31),(1.46,.24)]),
        ('83f8e4',[(1.45,.15),(1.74,.23),(1.92,.17)]),
        (teal,[(1.91,.29),(1.96,.31),(2.02,.19),(2.14,.07)]),
        (light,[(2.12,.07),(2.2,.095),(2.33,.012)])]:
        turn(x,z,[(y*h,r*h) for y,r in p],c,10)
    for i in range(5):
        a=tau*i/5
        turn(x+.21*h*cos(a),z+.21*h*sin(a),[(1.41*h,.029*h),(1.95*h,.022*h)],bronze,6)
lamp(0,0,1)
finish('BeaconLantern')
for name,enamel,glass in [('Frost','477695','adfffa'),('Ember','723a39','ff9b39'),('Astral','524279','e5bfff'),('Orchard','32715b','ffdf83')]:
    lamp(0,0,1)
    colors[:]=[enamel if c==teal else glass if c=='83f8e4' else c for c in colors]
    finish(name+'Lantern')
# Portal inlaid with cut voussoirs. Retain the clear space beneath it.
for s in (-1,1):
    for c,profile in [(gold,[(1.35,.2),(1.47,.236),(1.56,.193)]),
                      (teal,[(1.55,.18),(1.93,.155),(2.11,.19)])]:
        turn(s*1.5,0,profile,c,10)
for i in range(16):
    a=i*tau/32
    for r,R,d,c in [(1.39,1.61,.15,teal if i%4 else gold),(1.61,1.66,.105,light),(1.34,1.39,.105,'75e3d6')]:
        loft([[(u*cos(t),2.1+u*sin(t),z) for u in (r,R) for z in ((-d,d) if u==r else (d,-d))]
            for t in (a+.002,a+tau/64,a+tau/32-.002)],c)
finish('SunPortal')
turn(0,0,[(-.43,.008),(-.11,.226),(.03,.268),(.17,.208),(.53,.009)],'ffcd41',9)
turn(0,0,[(-.07,.246),(-.03,.273),(.02,.276),(.046,.264)],'fff3ac',18)
for i in range(9):
    a=tau*i/9
    turn(.264*cos(a),.264*sin(a),[(-.086,.006),(0,.042),(.092,.006)],teal,6)
finish('SpringJewel')
turn(0,0,[(-.09,1.55),(.03,1.51),(.055,1.43)],bronze,64)
course(1.23,1.54,.026,.068,24,[stone,cream])
course(1.38,1.42,.069,.077,24,[gold],0)
finish('SpringSill')

# Clockmaker's terrace with staggered masonry, brass lip and diagonal approach.
turn(0,0,[(-1.58,2.47),(-.54,2.91),(-.32,3.02),(.069,3.14)],'755450',64)
course(2.87,3.12,-.41,-.096,32,[clay,bronze,'ae7053'])
course(3,3.16,-.095,.078,36,[stone,'dab37d',cream])
course(2.92,2.99,.071,.084,32,[gold],0)
course(.15,2.90,.07,.079,24,['d8b98a','dabe93'])
for j in range(7):
    t=-3.20+j*.235
    for s in [-1,1]:
        block(t-.26*s,t+.26*s,.73,.329,.029,.067+j*.006,cream if (j+s//2)%2 else stone,-pi/4)
        block(t-.565*s,t+.565*s,.107,.329,.028,.081+j*.006,teal,-pi/4)
finish('WorkshopTerrace')

block(0,0,3.81,3.85,-.084,.054,stone)
for j in range(5):
    for s in [-1,1]:
        block(.36*s,1.95+j*.295,.71,.29,.025,.076-j*.006,cream if j%2 else stone)
        block(.79*s,1.95+j*.295,.124,.292,.021,.086-j*.006,bronze)
finish('HallLanding')

# Follow marketHeight exactly at the ramp seams. Inset each stone along its face.
base=[(3.3,-4.55),(6.85,-4.55),(6.85,-.35),(3.3,-.35)]
top=[(3.85,-4),(6.3,-4),(6.3,-1.5),(3.85,-1.5)]
block(5.075,-2.75,2.45,2.5,-.02,.36,clay)
tile(top,-.03,.364,stone)
for i in range(4):
    def point(u,v):
        def edge(row):
            return [a*(1-u)+b*u for a,b in zip(row[i],row[(i+1)%4])]
        x,z=[a*(1-v)+b*v for a,b in zip(edge(base),edge(top))]
        return (x,v*.36,z)
    rows=6 if i==2 else 3
    for j in range(rows):
        for k in range(5):
            path=[point((k+u)/5,(j+v)/rows) for u,v in [(0,0),(1,0),(1,1),(0,1)]]
            cx,cy,cz=[sum(q)/4 for q in zip(*path)]
            loft([[(cx+(x-cx)*s,cy+(y-cy)*s+h,cz+(z-cz)*s) for x,y,z in path]
                for h,s in [(-.09,1),(.003,1),(.015,.925)]],
                (stone if (j+k)%2 else cream) if i==2 and k in (1,2,3) else [clay,'cf9166',bronze][(k+j)%3])
finish('TradeSteps')

turn(0,0,[(.055,.119),(.42,.11),(.5,.071),(3.29,.047)],bronze,10)
turn(0,0,[(3.21,.07),(3.29,.098),(3.34,.068),(3.42,.089),(3.56,.008)],gold,10)
finish('MarketFinial')
for j in range(10):
    def flag(u,v):
        return (3.72+2.71*u,3.31-.56*sin(pi*u)+v,-3.93+.043*sin(u*32)-.22*v)
    a=j/10
    loft([[flag(u,v) for v in (0,.032)] + [(x,y,z-.031) for x,y,z in [flag(u,.032),flag(u,0)]]
        for u in (a,a+.05,a+.1)],dark)
    rows=[]
    for v,w in [(0,.045),(-.22,.041),(-.35,.003)]:
        x,y,z=flag(a+.05,v)
        rows.append([(x+dx,y+dy,z+dz) for dx,dy,dz in [(-w*2.71,-.007,-.009),(0,0,.024),(w*2.71,.007,-.009),(0,0,-.012)]])
    loft(rows,[teal,cream,gold][j%3])
finish('MarketSilks')
block(0,0,.53,.43,.86,1.25,bronze,b=.052)
block(0,0,.55,.452,1.13,1.30,clay,b=.049)
for x in (-.15,.15):
    block(x,0,.055,.47,.855,1.31,stone)
    for s in [-1,1]: block(x,s*.235,.076,.023,1.09,1.157,gold,b=.004)
finish('CourierCase')

for j,n in enumerate([6,4]):
    for i in range(n):
        block(6.25+.5*j,(i-(n-1)/2)*.68,.505,.683,-.2,.039,stone if i in (0,n-1) else cream)
finish('BridgeApron')

# Approved orchard crate A. Model each face in its own tangent plane.
def panel(face,u,v,w,h,back,front,col,angle=0,cut=.007):
    def profile(inset,depth):
        a,b=w/2-inset,h/2-inset
        points=[]
        for x,y in [(-a+cut,-b),(a-cut,-b),(a,-b+cut),(a,b-cut),
                    (a-cut,b),(-a+cut,b),(-a,b-cut),(-a,-b+cut)]:
            points.append(face(u+x*cos(angle)-y*sin(angle),v+x*sin(angle)+y*cos(angle),depth))
        return points
    bevel=min(.006,(front-back)*.38,w*.1,h*.1)
    loft([profile(0,back),profile(0,front-bevel),profile(bevel,front)],col)

def stud(face,u,v,d):
    loft([[face(u+r*cos(i*tau/8),v+r*sin(i*tau/8),d+t) for i in range(8)]
          for r,t in [(.018,-.002),(.017,.005),(.010,.011)]],'ad9280')

iron='594c49'
boards=['d78138','e89441','c96a2d','e38432','d4782d']
lid=lambda u,v,d:(u,d,v)
panel(lid,0,0,.596,.542,.006,.601,'753819')
for j,c in enumerate(boards):
    panel(lid,0,(j-2)*.097,.514,.094,.598,.634,c,cut=.003)
for s in (-1,1):
    front=lambda u,v,d:(s*u,v,s*d)
    side=lambda u,v,d:(s*d,v,s*u)
    for j,c in enumerate(boards):
        panel(front,(j-2)*.103,.325,.101,.496,.267,.282,c,cut=.003)
        panel(side,(j-2)*.098,.325,.096,.496,.296,.307,c,cut=.003)
    for face,half,depth in [(front,.33,.301),(side,.301,.33)]:
        for y in (.049,.601):
            panel(face,0,y,2*half,.092,depth-.036,depth,'f0a044')
        for t in (-1,1):
            panel(face,t*(half-.041),.325,.08,.466,depth-.032,depth-.002,'e18d3b')
            for y in (.075,.575):
                u=t*(half-.065)
                panel(face,u,y,.143,.142,depth-.026,depth+.012,iron,cut=.024)
                stud(face,u,y,depth+.012)
    panel(front,0,.325,.622,.081,.28,.307,'f3a345',pi/4)
    for t in (-1,1):
        stud(front,t*.181,.325+t*.181,.307)
        panel(lid,s*.27,t*.242,.145,.139,.637,.65,iron,cut=.023)
        stud(lid,s*.267,t*.237,.65)
    panel(side,0,.437,.304,.146,.303,.326,'efa345',cut=.038)
    panel(side,0,.437,.253,.098,.323,.328,'51280f',cut=.032)
finish('OrchardCrate')
