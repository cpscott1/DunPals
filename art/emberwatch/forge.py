"""Run from repo root using Blender --background --factory-startup --python art/emberwatch/forge.py."""
from pathlib import Path
import sys
from math import hypot
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import painted_mesh as mesh
from painted_mesh import block,turn,loft,finish,pi,tau,cos,sin
mesh.root=Path(__file__).parent
iron='493644'
edge='795052'
brass='f2ae42'
shine='ffda7e'
brick=['b75b40','cc724a','d47c50','bf6749','dc875c','ce7758']
slate=['67515a','725960','614956','826765','786269']

def tube(path,z,r,c,n=8):
    rows=[]
    for i,(x,y) in enumerate(path):
        a,b=path[max(0,i-1)],path[min(len(path)-1,i+1)]
        dx,dy=b[0]-a[0],b[1]-a[1]
        k=r/hypot(dx,dy)
        rows.append([(x-dy*k*cos(j*tau/n),y+dx*k*cos(j*tau/n),z+r*sin(j*tau/n)) for j in range(n)])
    loft(rows,c)

def boss(x,y,z,r,d,c,n=12):
    loft([[(x+s*cos(j*tau/n),y+s*sin(j*tau/n),z+t*d) for j in range(n)]
          for s,t in [(r,0),(r,.76),(.85*r,1)]],c)

def lantern(x,y,z):
    for col,p in [(iron,[(0,.153),(.052,.16),(.088,.117)]),
                  ('ffdf75',[(.085,.115),(.288,.104)]),
                  (brass,[(.282,.149),(.32,.146),(.405,.043)]),
                  (shine,[(.396,.04),(.44,.054),(.48,.015)])]:
        turn(x,z,[(y+h,r) for h,r in p],col,8)
    for i in range(4):
        a=i*pi/2+pi/4
        turn(x+.111*cos(a),z+.111*sin(a),[(y+.075,.018),(y+.298,.014)],iron,5)

# Bridge crown and ground-height sampler share the same parabola.
def deck(x):return .035+.31*(1-(x/1.62)**2)
def span(lo,hi,z,w,bottom,top,c):
    loft([[(x,deck(x)+dy,z+dz) for dy,dz in [(bottom,-w),(top,-w),(top,w),(bottom,w)]]
          for x in [lo+(hi-lo)*i/24 for i in range(25)]],c)

span(-1.62,1.62,0,1.02,-.14,-.016,iron)
for i in range(12):
    for j in range(5):
        z=(j-2)*.368
        loft([[(x,deck(x)+dy,z+dz) for dy,dz in [(-.06,-.183),(-.009,-.183),(0,-.17),(0,.17),(-.009,.183),(-.06,.183)]]
              for x in [-1.62+.27*i+q for q in (.002,.135,.268)]],brick[(i*5+j*3+i//3)%6])
for s in (-1,1):
    z=s*1.01
    span(-1.61,1.61,z,.085,-.247,.044,iron)
    for y in (-.23,.025):
        span(-1.58,1.58,z,.098,y-.018,y+.02,edge)
    span(-1.42,1.42,z,.042,.294,.35,brass)
    for i in (-1.38,-.68,0,.68,1.38):
        y=deck(i)
        turn(i,z,[(y,.09),(y+.07,.08),(y+.103,.047),(y+.317,.043),(y+.354,.07),(y+.39,.036)],brass,10)
        if abs(i)>1:
            block(i,z,.325,.32,-.08,y+.275,iron)
            block(i,z,.35,.35,y+.255,y+.302,brass)
            lantern(i,y+.3,z)
        else:
            for x in (i-.215,i+.215):boss(x,deck(x)-.096,z+s*.083,.035,s*.028,brass,8)
    # Eight-tooth brass rosette with recessed iron hub.
    y=deck(0)-.097
    for i in range(8):
        a=i*pi/4
        tube([(.14*cos(a),y+.14*sin(a)),(.233*cos(a),y+.233*sin(a))],s*1.143,.042,brass,4)
    for k,(r,c) in enumerate([(.175,brass),(.116,iron),(.069,shine)]):
        boss(0,y,s*(1.094+k*.052),r,s*.06,c,24)
finish('CogBridge')

# Basalt loading quay. Leave the eastern side clear for stairs.
block(0,0,3.8,2.04,-.08,.278,iron)
for j in range(4):
    for i in range(7):
        block((i-3)*.54,(j-1.5)*.51,.537,.506,.254,.32,slate[(i+3*j)%5])
for s in (-1,1):
    for i in range(8):
        block((i-3.5)*.47,s*1,.465,.088,-.01,.25,slate[(i+2)%5])
    for t in (-1,1):
        block(s*1.81,t*.94,.22,.225,.014,.331,edge)
        block(s*1.81,t*.94,.23,.235,.25,.345,brass)
        boss(s*1.81,.152,t*1.053,.041,t*.026,shine)
for i in range(4):
    block(2.005+.21*i,0,.215,1.18,0,.251-.074*i,slate[3])
for z in (-.95,.95):
    for x in (-1.79,-1.12,-.8,.2,1.12,1.8):
        if z<0 and -.9<x<1:continue
        turn(x,z,[(.32,.07),(.39,.065),(.42,.035),(.725,.036),(.76,.067),(.81,.025)],brass,8)
    tube([(-1.79,.703),(-1.12 if z<0 else 1.8,.703)],z,.029,brass)
    if z<0:tube([(1.12,.703),(1.8,.703)],z,.029,brass)
finish('LoadingQuay')

# Pivot, telescoping mast, curved brass boom and suspended hook.
for c,p in [(iron,[(0,.39),(.13,.39),(.19,.31),(.38,.29)]),
            (brass,[(.34,.32),(.44,.32),(.51,.226)]),
            (iron,[(.49,.225),(1.87,.149),(2.04,.214)]),
            (brass,[(1.93,.221),(2.07,.247),(2.16,.14)])]:
    turn(0,0,p,c,12)
for i in range(8):
    a=i*tau/8
    turn(.335*cos(a),.335*sin(a),[(.13,.036),(.17,.034)],shine,6)
def boom(t):return (1.81*t,2.03+.71*(1-(1-t)**3))
for z in (-.091,.091):
    path=[boom(i/24) for i in range(25)]
    tube(path,z,.14,brass)
    tube([(x,y-.235*(1-x/1.81)) for x,y in path],z,.06,edge)
    for j in range(1,6):
        x,y=boom(j/6)
        boss(x,y,z*2.15,.083,.048*(1 if z>0 else -1),iron)
    for x,y,r in [(0,2,.265),(1.8,2.72,.148)]:
        for offset,scale,c in [(1,.99,iron),(2.5,.78,brass),(3.5,.41,shine)]:
            boss(x,y,z*offset,r*scale,z*1.55,c,16)
turn(1.8,0,[(1.94,.021),(2.69,.021)],iron,8)
turn(1.8,0,[(1.91,.06),(2.04,.087),(2.12,.054)],brass,8)
tube([(1.8,1.96),(1.8,1.875)]+[(1.8+.125*cos(pi/2+i*.255),1.747+.125*sin(pi/2+i*.255)) for i in range(19)],0,.035,brass)
turn(1.08,0,[(2.31,.027),(2.73,.027)],iron)
lantern(1.08,1.88,0)
finish('Davit')

# Rail ties, paired metal rails and end stop before the cargo.
for j in range(7):
    block(0,j*.354,1.1,.148,.002,.061,'834733')
for s in (-1,1):
    block(.35*s,1.075,.086,2.38,.048,.10,iron)
    block(.35*s,1.075,.068,2.38,.093,.117,'a3806d')
    block(.35*s,2.21,.135,.18,.062,.373,iron)
    boss(.35*s,.281,2.31,.047,.025,brass)
block(0,2.22,1.04,.17,.246,.401,'be5933')
finish('RailStop')

# Running pairs meet at right angles. Clip whole bricks at the lane edges.
for i in range(-22,5):
    for j in range(-7,19):
        phase=(i-j)%4
        if phase not in (0,3):continue
        w,d=(2,1) if phase==0 else (1,2)
        x,z=(i+w/2)*.31,(j+d/2)*.31
        if not (-6.4<x<.95 and abs(z)<1.03 or ((x+2.83)/3.15)**2+((z-1.52)/3.2)**2<1):continue
        if z< -1.35 and x< -1.95:continue
        # Broad planar crown with narrow bevel, keeping grout below the boots.
        a,b=w*.155,d*.155
        loft([[(x+u*(a-q),y,z+v*(b-q)) for u,v in [(-1,-1),(-1,1),(1,1),(1,-1)]]
              for q,y in [(0,-.04),(0,.008),(.009,.017)]],brick[(i*7+j*13+i*j)%6])
# Cap the eastern landing and frame the two ends with dressed curbs.
for side in (-1,1):
    for j in range(4):
        block(2.5+side*(1.8+.37*j),0,.374,1.87,.002,.029,brick[(j+2)%6],b=.008)
        for k in (-1,1):
            block(2.5+side*(1.8+.37*j),k*.972,.369,.104,.002,.036,'d39665')
finish('BrickLane')

# Three approved volcanic formations. Build mineral seams into the surface
# topology so there is no second surface to flicker or float above the rock.
ember='ff721c'
def stone(x,z,rx,rz,base,h,seed,slab=False,fissure=False,n=18):
    rows=[]
    profile=([(-.12,.83),(.16,.99),(.67,1),(.91,.88),(1,.68)] if slab else
             [(-.14,.73),(.1,.96),(.38,1),(.48,.95),(.72,.81),(.92,.55),(1,.28)])
    for j,(v,r) in enumerate(profile):
        row=[]
        for k in range(n):
            a=k*tau/n+seed+.074*sin(j*2.1+seed)
            d=r*(1+.083*cos(a*3+seed)+.052*sin(a*5+seed*7)+.029*cos(a*9+j))
            row.append((x+rx*(d*cos(a)+.13*v),base+h*(v+.083*cos(a+seed)*r+.035*sin(a*4+j)),z+rz*d*sin(a)))
        if fissure and not slab:
            p,q=row[4],row[5]
            row.insert(5,tuple(a+.20*(b-a) for a,b in zip(p,q)))
        rows.append(row)
    if fissure and slab:
        rows.insert(2,[tuple(a+.16*(b-a) for a,b in zip(p,q)) for p,q in zip(rows[1],rows[2])])
    start=len(mesh.colors)+1
    loft(rows,'736354')
    for j in range(len(rows)-1):
        for k in range(len(rows[0])):
            hot=fissure and ((slab and j==1 and k%9<6) or (not slab and k==4 and j in (1,2,3,4)))
            idx=start+j*len(rows[0])+k
            mesh.colors[idx]=ember if hot else ['4a4038','594e44','65574b','77685b'][min(3,int(4*j/(len(rows)-1)))]
def gravel():
    for i in range(6):
        a=i*2.4
        stone(.51*cos(a),.39*sin(a),.066+.027*sin(i),.063,0,.065+.024*cos(i),a,n=7)

# A. Tilted, overlapping beds with a broken hot seam.
stone(0,0,.62,.411,0,.183,.42,True)
stone(-.06,-.05,.528,.364,.118,.192,.5,True,True)
stone(-.12,-.076,.415,.316,.255,.145,.71,True)
stone(.19,.297,.30,.16,0,.131,.3,True)
gravel()
finish('BasaltShelf')
# B. Tumbled boulders with a jagged fault.
stone(-.068,-.055,.411,.369,0,.627,1.1,False,True)
stone(.307,.143,.256,.224,0,.31,.32)
stone(-.345,.185,.211,.193,0,.244,.86)
gravel()
finish('CinderGroup')
# C. Ropes of cooled lava aligned with the flow along local Z.
for strand in range(4):
    rows=[]
    for j in range(17):
        t=j/16
        z=1.31*(t-.5)+.038*sin(5*strand)
        f=.19+.81*sin(pi*t)**.62
        x=(strand-1.5)*.129*f+.062*sin(t*7+strand*.18)
        h=(.116+.052*sin(6*t+strand*.49)+.057*sin(pi*t))*f
        rows.append([(x+.091*f*cos(a),-.017+h*(.47+.60*sin(a)),z)
                     for a in [k*pi/6 for k in range(12)]])
    start=len(mesh.colors)+1
    loft(rows,['594638','685345','413831','756254'][strand])
    if strand in (0,2):
        for j in range(3+strand,14):
            mesh.colors[start+j*12+2]=ember
finish('LavaFold')
