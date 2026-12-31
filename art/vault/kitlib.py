"""Shapes for the Signal Vault kit. Run through Blender's Python (bpy). Game axes: x east, y up, z south. No textures:
every corner carries a painted color, a worn edge is a lighter bevel, and creases are darkened by rays (baked shading)."""
import math,random
import bpy,bmesh
from mathutils import Vector,Matrix,noise
from mathutils.bvhtree import BVHTree
hexc=lambda h:tuple(int(h[i:i+2],16)/255 for i in (1,3,5))
mix=lambda a,b,t:tuple(p+(q-p)*t for p,q in zip(a,b))
mul=lambda c,k:tuple(p*k for p in c)
GLOW,TINT=15,1            # TINT marks stone that takes the room's own hue
class Piece:
    def __init__(s,name,seed=1):s.name,s.r,s.t=name,random.Random(seed*977+sum(map(ord,name))),[]
    def tri(s,pts,cols,mat=0):s.t.append(([Vector(p) for p in pts],[tuple(c) for c in cols],mat))
    def bm(s,b,col,at=(0,0,0),turn=(0,0,0),mat=0,edge=1.16,top=1.07,low=.93,keep=None,foot=None,var=.04):
        """Adds a shape. Bevels are lighter, tops lighter, undersides darker. keep(center,normal) drops hidden faces."""
        M=Matrix.Translation(at)@Matrix.Rotation(turn[1],4,'Y')@Matrix.Rotation(turn[0],4,'X')@Matrix.Rotation(turn[2],4,'Z')
        b.transform(M);b.normal_update();c=hexc(col) if isinstance(col,str) else col;c=mul(c,1+s.r.uniform(-var,var));e=b.faces.layers.int.get('edge')
        for f in b.faces:
            m=f.calc_center_median()
            if keep and not keep(m,f.normal):continue
            k=(edge if e and f[e] else 1)*(top if f.normal.y>.6 else low if f.normal.y<-.5 else 1)
            v=[l.vert.co.copy() for l in f.loops]
            cc=[mul(foot(p,c) if foot else c,k) for p in v]
            for i in range(1,len(v)-1):s.t.append(([v[0],v[i],v[i+1]],[cc[0],cc[i],cc[i+1]],mat))
        b.free()
    # ---- simple shapes with soft corners
    def box(s,x,y,z,w,h,d,col,bev=.02,**k):
        """x and z are the middle, y is the bottom."""
        s.bm(block(w,h,d,bev),col,(x,y,z),**k)
    def lathe(s,x,y,z,prof,cols,n=10,axis='y',mat=0,bend=None):
        """prof is a list of (radius, along). axis is the direction it turns around."""
        put={'y':lambda r,a,u:(x+r*math.cos(a),y+u,z+r*math.sin(a)),'z':lambda r,a,u:(x+r*math.cos(a),y+r*math.sin(a),z+u),'x':lambda r,a,u:(x+u,y+r*math.sin(a),z+r*math.cos(a))}[axis]
        for j in range(len(prof)-1):
            c=cols[j%len(cols)] if isinstance(cols,(list,tuple)) else cols;c=hexc(c)
            for i in range(n):
                a,b=i*math.tau/n,(i+1)*math.tau/n;q=[put(prof[j][0],a,prof[j][1]),put(prof[j][0],b,prof[j][1]),put(prof[j+1][0],b,prof[j+1][1]),put(prof[j+1][0],a,prof[j+1][1])]
                if prof[j][0]>1e-4:s.tri([q[0],q[1],q[2]],[c]*3,mat)
                if prof[j+1][0]>1e-4:s.tri([q[0],q[2],q[3]],[c]*3,mat)
    def tube(s,path,rad,col,n=6,mat=0,col2=None,cap=True):
        """A bent tube. rad is a number or one per point; col2 paints the upper side."""
        path=[Vector(p) for p in path];R=rad if isinstance(rad,(list,tuple)) else [rad]*len(path);c=hexc(col);c2=hexc(col2) if col2 else mul(c,1.14);last=None
        for i,p in enumerate(path):
            d=(path[min(i+1,len(path)-1)]-path[max(i-1,0)]).normalized();up=Vector((1,0,0)) if abs(d.y)>.9 else Vector((0,1,0));a=d.cross(up).normalized();b=a.cross(d)
            row=[p+R[i]*(a*math.cos(j*math.tau/n)+b*math.sin(j*math.tau/n)) for j in range(n)];cc=[mix(c,c2,max(0,math.sin(j*math.tau/n))) for j in range(n)]
            if last:
                for j in range(n):
                    k=(j+1)%n;s.tri([last[0][j],last[0][k],row[k]],[last[1][j],last[1][k],cc[k]],mat);s.tri([last[0][j],row[k],row[j]],[last[1][j],cc[k],cc[j]],mat)
            elif cap:
                for j in range(1,n-1):s.tri([row[0],row[j],row[j+1]],[c]*3,mat)
            last=(row,cc)
        if cap:
            for j in range(1,n-1):s.tri([last[0][0],last[0][j],last[0][j+1]],[c]*3,mat)
    def stone(s,x,y,z,w,h,d,col,cuts=2,bev=.035,face=None,turn=(0,0,0),keep=None,tint=True,**k):
        """A hewn block: soft edges, uneven corners and a few chisel cuts."""
        b=block(w,h,d,bev,jit=.022,r=s.r)
        for _ in range(cuts):chisel(b,w,h,d,s.r,face)
        s.bm(b,col,(x,y,z),turn,mat=TINT if tint else 0,keep=keep,**k)
    def moss(s,x,y,z,w,h,d,seed=0,cols=('#6f8f4a','#8fae5a')):
        b=bmesh.new();bmesh.ops.create_icosphere(b,subdivisions=1,radius=.5)
        for v in b.verts:
            v.co*=1+.38*noise.noise(v.co*2.3+Vector((seed*3.1,x*2,z)));v.co=Vector((v.co.x*w,max(-.12,v.co.y)*h*1.25,v.co.z*d))
        a,c=hexc(cols[0]),hexc(cols[1]);lo=min(v.co.y for v in b.verts)
        for f in b.faces:
            if f.normal.y<-.6:continue
            p=[v.co+Vector((x,y,z)) for v in f.verts];s.tri(p,[mix(a,c,min(1,max(0,(v.co.y-lo)/(h*.7)))) for v in f.verts])
        b.free()
    # ---- baked shading
    def shade(s,floor=True,walls=(),strength=.62,reach=.9,rays=40):
        tv,tp=[],[]
        for p,_,_ in s.t:
            i=len(tv);tv+=p;tp.append((i,i+1,i+2))
        def plane(a,b,c,d):
            i=len(tv);tv.extend(map(Vector,(a,b,c,d)));tp.append((i,i+1,i+2,i+3))
        if floor:plane((-30,0,-30),(30,0,-30),(30,0,30),(-30,0,30))
        for ax,v in walls:
            if ax=='x':plane((v,-9,-30),(v,9,-30),(v,9,30),(v,-9,30))
            else:plane((-30,-9,v),(30,-9,v),(30,9,v),(-30,9,v))
        tree=BVHTree.FromPolygons(tv,tp);r=random.Random(5);dirs=[]
        while len(dirs)<rays:
            d=Vector((r.uniform(-1,1),r.uniform(-1,1),r.uniform(-1,1)))
            if .1<d.length<1:dirs.append(d.normalized())
        mid=sum((sum(p,Vector())/3 for p,_,_ in s.t),Vector())/max(1,len(s.t));memo={};out=[]
        for p,c,m in s.t:
            if m==GLOW:out.append((p,c,m));continue
            n=(p[1]-p[0]).cross(p[2]-p[0]);n=n.normalized() if n.length>1e-9 else Vector((0,1,0));q=sum(p,Vector())/3
            # Which side is outside: the side with more open air.
            def open_(at,nn):
                tot=hit=0
                for d in dirs:
                    w=d.dot(nn)
                    if w<=.05:continue
                    tot+=w;h=tree.ray_cast(at+nn*.004,d,reach)
                    if h[0] is not None:hit+=w*(1-h[3]/reach)**.7
                return 1-hit/tot
            if open_(q,-n)>open_(q,n)+.02:n=-n
            cc=[]
            for v,k in zip(p,c):
                key=(round(v.x,3),round(v.y,3),round(v.z,3),round(n.x,1),round(n.y,1),round(n.z,1))
                if key not in memo:memo[key]=open_(v+(q-v)*.12,n)
                a=1-strength*(1-memo[key]);cc.append((k[0]*a,k[1]*a,k[2]*(a+(1-a)*.18)))
            out.append((p,cc,m))
        s.t=out;return s
def block(w,h,d,bev=.02,jit=0,r=None):
    """A box standing on y=0 with one-step bevels."""
    b=bmesh.new();bmesh.ops.create_cube(b,size=1)
    for v in b.verts:
        v.co=Vector((v.co.x*w,(v.co.y+.5)*h,v.co.z*d))
        if jit:v.co+=Vector([r.uniform(-1,1)*jit*min(1,q*2) for q in (w,h,d)])
    e=b.faces.layers.int.new('edge');bev=min(bev,w*.3,h*.3,d*.3)
    if bev>0:
        for f in bmesh.ops.bevel(b,geom=b.edges[:],offset=bev,segments=1,affect='EDGES',profile=.5)['faces']:f[e]=1
    return b
def chisel(b,w,h,d,r,face=None):
    """Slices a corner or an edge off, the way a mason's chisel or time would."""
    e=b.faces.layers.int.get('edge');sg=lambda:r.choice((-1,1))
    n=Vector((sg()*r.uniform(.5,1.2),sg()*r.uniform(.5,1.2),sg()*r.uniform(.5,1.2)))
    if face:n=Vector([f*r.uniform(.6,1.2) if f else q for f,q in zip(face,n)])
    n.normalize();far=max(v.co.dot(n) for v in b.verts);cut=far-r.uniform(.03,.10)*min(1,2.2*min(w,h,d)+.25)
    res=bmesh.ops.bisect_plane(b,geom=b.verts[:]+b.edges[:]+b.faces[:],plane_co=n*cut,plane_no=n,clear_outer=True)
    ed=[g for g in res['geom_cut'] if isinstance(g,bmesh.types.BMEdge)]
    if ed:
        for f in bmesh.ops.holes_fill(b,edges=ed,sides=0)['faces']:f[e]=1
