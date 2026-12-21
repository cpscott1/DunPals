"""Author Bloomfall's indexed, vertex-painted scenery in local Y-up metres."""
import json, random, struct
from math import pi, sin, cos, tau
from pathlib import Path

root = Path(__file__).parent
rng = random.Random(4227)
def mix(a,b,t):
    return tuple(u+(v-u)*t for u,v in zip(a,b))

class Sculpture:
    def __init__(self):
        self.xyz, self.rgb, self.faces = [], [], []
    def point(self,x,y,z,c,light=1):
        self.xyz.append((x,y,z))
        self.rgb.append(tuple(max(0,min(255,round(v*light))) for v in c)+(255,))
        return len(self.xyz)-1
    def loft(self,rows):
        for a,b in zip(rows,rows[1:]):
            for i in range(len(a)):
                self.faces.extend([(a[i-1],b[i-1],b[i]),(a[i-1],b[i],a[i])])
        for row in [rows[0],rows[-1][::-1]]:
            for j in range(1,len(row)-1):
                self.faces.append((row[0],row[j],row[j+1]))
    def export(self,name):
        chunks, views, accessors = [],[],[]
        for data,fmt,kind,typ in [(self.xyz,'3f',5126,'VEC3'),(self.rgb,'4B',5121,'VEC4'),(self.faces,'3H',5123,'SCALAR')]:
            raw=b''.join(struct.pack('<'+fmt,*p) for p in data)
            views.append(dict(buffer=0,byteOffset=sum(map(len,chunks)),byteLength=len(raw)))
            chunks.append(raw+b'\0'*(-len(raw)%4))
            acc=dict(bufferView=len(views)-1,componentType=kind,type=typ,count=len(data)*(3 if kind==5123 else 1))
            if kind==5126:
                acc.update(min=list(map(min,zip(*data))),max=list(map(max,zip(*data))))
            if kind==5121: acc['normalized']=True
            accessors.append(acc)
        buf=b''.join(chunks)
        doc=dict(asset=dict(version='2.0',generator='DunPals Bloomfall'),scene=0,scenes=[dict(nodes=[0])],
                 nodes=[dict(mesh=0,name=name)],meshes=[dict(primitives=[dict(attributes=dict(POSITION=0,COLOR_0=1),indices=2)])],
                 accessors=accessors,bufferViews=views,buffers=[dict(byteLength=len(buf))])
        j=json.dumps(doc).encode()
        j+=b' '*(-len(j)%4)
        (root/(name+'.glb')).write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(j)+len(buf),len(j),b'JSON')+j+struct.pack('<I4s',len(buf),b'BIN\0')+buf)
        print(name,len(self.faces))

# Uneven shoulders, compressed undersides, offset crowns and painted moss.
def cobble(m,x,z,r,d,top,colour,bank=False):
    seed=rng.uniform(0,tau)
    rows=[]
    for scale,f,light in [(0.78,0,.52),(1,.43,.70),(.97,.77,.71),(.79,.955,1.03),(.41,1,1.02)]:
        row=[]
        for k in range(16):
            a=tau*k/16
            radius=scale*(1+.094*cos(3*a+seed)+.052*sin(5*a-seed)+.037*cos(2*a))
            u=radius*cos(a)+.11*f*cos(seed)
            v=radius*sin(a)+.12*f*sin(seed)
            h=-.018+(top+.018)*f*(1+.085*u-.056*v)
            tint=mix(colour,(141,166,95),max(0,sin(3*a+seed)*.53+.12)*f if bank else 0)
            row.append(m.point(x+r*u,h,z+d*v,tint,light*(1-.09*u+.035*v)))
        rows.append(row)
    m.loft(rows)

for n in range(4):
    m=Sculpture()
    cobble(m,0,0,.68,.51+n*.037,.37+.04*n,(134,133,113),True)
    cobble(m,.40,.37,.31,.215,.19,(153,145,120),True)
    if n%2: cobble(m,-.52,.19,.19,.22,.14,(149,137,120),True)
    m.export('MossOutcrop'+str(n))

m=Sculpture()
for j in range(7):
    cobble(m,1.35+j*.55,2.46+.19*sin(j*1.4),.24+.014*cos(j),.258+.037*sin(j*2),.108+.008*cos(j),
           mix((176,149,119),(232,205,167),rng.random()))
for a in [-2.34,-2.16,-1.98,-.96,-.75,-.54,.53,.75,2.36,2.55]:
    r=.135+.041*cos(8*a)
    cobble(m,3+2.09*cos(a),2.5+1.36*sin(a),r,r*.88,.11+.045*sin(5*a),(143,151,131),True)
for u,v,r in [(1.02,1.18,.18),(1.1,1.60,.2),(1.23,2,.18),(5.07,2.53,.15),(5.39,2.75,.16)]:
    cobble(m,u,v,r,.81*r,.064,(219,184,141))
cobble(m,3.9,4.7,.59,.43,.085,(143,185,119),True)
m.export('BrookCrossing')

# Model an irregular rounded rim around a quadrilateral, with a worn bevel.
def slab(m,outline,base,top,colour,wear=.13):
    centre=tuple(sum(v)/4 for v in zip(*outline))
    rim=[]
    for j,p in enumerate(outline):
        a,b=mix(p,outline[j-1],wear),mix(p,outline[(j+1)%4],wear)
        for t in [0,.5,1]:
            rim.append(mix(mix(a,p,t),mix(p,b,t),t))
    rows=[]
    for scale,h,light in [(1,base,.59),(.995,top-.009,.84),(.93,top,1),(.61,top+.002,1.01)]:
        row=[]
        for j,p in enumerate(rim):
            x,z=mix(centre,p,scale)
            row.append(m.point(x,h,z,colour,light+.024*sin(j*.55)))
        rows.append(row)
    m.loft(rows)

m=Sculpture()
# Broad, softly meandering stone walk. Cross-sections turn into the porch.
stations=[(8,0,1.32),(7.52,-.02,1.27),(7,-.05,1.2),(6.46,-.1,1.07),(6,-.17,.93),
 (5.48,-.24,.85),(4.91,-.31,.84),(4.33,-.38,.81),(3.8,-.43,.86),(3.21,-.42,.9),
 (2.6,-.36,.88),(2.08,-.26,.91),(1.51,-.16,.91),(.91,-.07,.96),(.36,0,1.02),
 (-.26,0,1.01),(-.85,-.08,.87),(-1.48,-.21,.72),(-2.02,-.34,.65),
 (-2.57,-.51,.62),(-3.06,-.71,.59),(-3.47,-.99,.58),(-3.65,-1.45,.61)]
sections=[]
for j,(x,z,w) in enumerate(stations):
    angle=0 if j<18 else [0.16,.24,.43,.87,pi/2][j-18]
    # Both sides of each joint interpolate the same endpoints, even with staggered cuts.
    tilt=.115*sin(3.71*j) if 2<=j<18 else 0
    sections.append([(x-sin(angle)*s+tilt*s/w,z+cos(angle)*s) for s in (-w,w)])
for j,(a,b) in enumerate(zip(sections,sections[1:])):
    # Undercut mortar bed keeps the approach continuous at the cliff edge.
    slab(m,[a[0],a[1],b[1],b[0]],-.18 if j<4 else -.012,.016,(196,151,108),.012)
    cuts=[0,.29,.66,1] if j<3 else [0,rng.uniform(.34,.62),1] if j%3 or j>18 else [0,.26,.69,1]
    for u,v in zip(cuts,cuts[1:]):
        l,r=u+.003,v-.003
        pts=[mix(*a,l),mix(*a,r),mix(*b,r),mix(*b,l)]
        color=mix((204,164,130),(250,220,180),rng.uniform(.16,.94))
        slab(m,pts,.016,.034+rng.uniform(-.002,.002),color,rng.uniform(.22,.39))
m.export('OrchardWalk')

m=Sculpture()
def timber(x,z,w,d,y,h,c):
    slab(m,[(x-w,z-d),(x+w,z-d),(x+w,z+d),(x-w,z+d)],y,h,c,.08)
timber(0,-.39,1.49,1.46,.003,.063,(154,100,71))
for side in [-1,1]:
    for j in range(6):
        cobble(m,side*1.46,-1.58+j*.48,.158,.237,.084,(183,141,110),True)
for j in range(3):
    timber(0,1.51-.2*j,.76-.066*j,.098,.009,.059+.03*j,(188+12*j,128+10*j,77+8*j))
m.export('CottageSill')
