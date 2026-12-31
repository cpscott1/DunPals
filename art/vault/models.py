"""Shaped pieces for the Signal Vault kit, modeled with Blender's curves and bevels: crests, flowers, leaves, tiles, awnings,
windows and lamps. Everything here is original work for DunPals."""
from kitlib import *
def spline(pts,n=6,closed=True):
    """A smooth line through the points."""
    P=[Vector((*q,0)) if len(q)==2 else Vector(q) for q in pts];N=len(P);out=[]
    for i in range(N if closed else N-1):
        a,b,c,d=(P[(i+k)%N] if closed else P[max(0,min(N-1,i+k))] for k in (-1,0,1,2))
        for t in range(n):u=t/n;out.append(.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3))
    if not closed:out.append(P[-1])
    return [(v.x,v.y) for v in out]
def oval(w,h,n=16,x=0,y=0,a=0):return [(x+w*math.cos(a+i*math.tau/n),y+h*math.sin(a+i*math.tau/n)) for i in range(n)]
def rrect(x,y,w,h,r,n=3):
    out=[]
    for cx,cy,s in ((x+w/2-r,y+h/2-r,0),(x-w/2+r,y+h/2-r,1),(x-w/2+r,y-h/2+r,2),(x+w/2-r,y-h/2+r,3)):
        for i in range(n+1):t=(s+i/n)*math.pi/2;out.append((cx+r*math.cos(t),cy+r*math.sin(t)))
    return out
def arch(x,y,w,h,n=8):
    """A door or window shape: flat foot, round top. h is the full height."""
    r=w/2;return [(x-r,y),(x+r,y)]+[(x+r*math.cos(i*math.pi/n),y+h-r+r*math.sin(i*math.pi/n)) for i in range(n+1)]
def solid(outline,depth,bev,res=1,holes=()):
    """Blender cuts the outline from a sheet and rounds its edges. Returns points and faces; the sheet lies in x,y and faces +z."""
    cu=bpy.data.curves.new('cut','CURVE');cu.dimensions='2D';cu.fill_mode='FRONT';cu.extrude=max(0,depth/2-bev);cu.bevel_depth=bev;cu.bevel_resolution=res;cu.offset=-bev
    for ring in (outline,*holes):
        sp=cu.splines.new('POLY');sp.points.add(len(ring)-1);sp.use_cyclic_u=True
        for q,v in zip(sp.points,ring):q.co=(v[0],v[1],0,1)
    ob=bpy.data.objects.new('cut',cu);bpy.context.scene.collection.objects.link(ob);dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(ob.evaluated_get(dg));me.calc_loop_triangles()
    V=[v.co+Vector((0,0,depth/2)) for v in me.vertices];F=[tuple(t.vertices) for t in me.loop_triangles];bpy.data.objects.remove(ob);bpy.data.curves.remove(cu);bpy.data.meshes.remove(me);return V,F
FRONT=lambda x=0,y=0,z=0,a=0:Matrix.Translation((x,y,z))@Matrix.Rotation(a,4,'Z')
def WEST(x,y,z):return Matrix(((0,0,-1,x),(0,1,0,y),(1,0,0,z),(0,0,0,1)))   # sheet x runs south, its face looks west
def cut(p,outline,M,col,depth=.05,bev=.012,res=1,holes=(),mat=None,edge=1.12,paint=None,dome=0,back=False):
    """Adds a rounded cut-out. dome swells the face like a pillow. paint(u,v) may give each point its own color."""
    if sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(outline,outline[1:]+outline[:1]))<0:outline=outline[::-1]
    V,F=solid(outline,depth,bev,res,holes);m=matof(col) if mat is None else mat;c=hexc(col) if isinstance(col,str) else col
    us=[q[0] for q in outline];vs=[q[1] for q in outline];cx,cy,rx,ry=(min(us)+max(us))/2,(min(vs)+max(vs))/2,(max(us)-min(us))/2,(max(vs)-min(vs))/2
    if dome and len(outline)>2:                                               # a pillow needs points inside, so the face is filled ring by ring
        F=[f for f in F if not all(V[i].z>depth-1e-4 for i in f)];ring=[Vector((q[0],q[1])) for q in outline];mid=Vector((cx,cy));n=len(ring);last=None
        top=lambda s,q:Vector((*(mid+(q-mid)*s),depth+dome*(1-s*s)));inset=1-bev/max(1e-6,min(rx,ry));rows=[[top(s*inset,q) for q in ring] for s in (1,.78,.52,.25)]
        for a,b in zip(rows,rows[1:]):
            for i in range(n):j=(i+1)%n;k=len(V);V+=[a[i],a[j],b[j],b[i]];F+=[(k,k+1,k+2),(k,k+2,k+3)]
        k=len(V);V.append(top(0,mid));V+=rows[-1];F+=[(k,k+1+i,k+1+(i+1)%n) for i in range(n)]
    for f in F:
        q=[V[i] for i in f];n=(q[1]-q[0]).cross(q[2]-q[0])
        if n.length<1e-12:continue
        n.normalize()
        if all(v.z>depth-1e-4 for v in q) and n.z<0:q=[q[0],q[2],q[1]];n=-n
        if n.z<-.6 and not back:continue
        e=edge if .15<abs(n.z)<.95 else 1
        cc=[mul(paint((v.x-cx)/max(rx,1e-6),(v.y-cy)/max(ry,1e-6)) if paint else c,e) for v in q];p.tri([M@v for v in q],cc,m)
def sheet(p,f,nu,nv,col,mat=0,two=.72,flip=False):
    """A bent sheet from f(u,v), with a darker underside. col may be a function of (u,v)."""
    G=[[Vector(f(i/nu,j/nv)) for j in range(nv+1)] for i in range(nu+1)];C=(lambda u,v:hexc(col)) if isinstance(col,str) else col
    for i in range(nu):
        for j in range(nv):
            q=[G[i][j],G[i+1][j],G[i+1][j+1],G[i][j+1]];mc=((i+.5)/nu,(j+.5)/nv);c=[C(i/nu,j/nv) if not hasattr(C,'flat') else C(*mc) for _ in range(4)]
            c=[C(mc[0],b/nv) for b in (j,j,j+1,j+1)]
            p.tri([q[0],q[1],q[2]],c[:3],mat);p.tri([q[0],q[2],q[3]],[c[0],c[2],c[3]],mat)
def dome(p,x,y,z,r,h,col,n=10,axis='z',mat=0):p.lathe(x,y,z,[(r,0),(r*.92,h*.42),(r*.62,h*.80),(r*.25,h*.98),(0,h)],[col],n,axis,mat=mat)
def star(R,r,n=5,x=0,y=0,a=math.pi/2):return [(x+(R if i%2==0 else r)*math.cos(a+i*math.pi/n),y+(R if i%2==0 else r)*math.sin(a+i*math.pi/n)) for i in range(2*n)]
# ---- growing things
def blade(p,at,way,up,L,W,col,bend=.25,fold=.22,mat=LEAF):
    """One pointed leaf from 'at', along 'way', bending toward 'up' and folded a little down its middle."""
    d=Vector(way).normalized();u=Vector(up);u=(u-d*u.dot(d)).normalized();s=d.cross(u);o=Vector(at);c=hexc(col) if isinstance(col,str) else col
    R=lambda t,w:o+d*(L*t)-u*(bend*L*t*t)+s*(W*w)+u*(fold*W*abs(w));a,b,e=mul(c,.70),c,mul(c,1.18)
    q=[R(0,0),R(.34,.5),R(.34,0),R(.34,-.5),R(.70,.36),R(.70,0),R(.70,-.36),R(1,0)]
    for f,k in (((0,1,2),(a,b,a)),((0,2,3),(a,a,b)),((1,4,5),(b,e,b)),((1,5,2),(b,b,a)),((2,5,6),(a,b,e)),((2,6,3),(a,e,b)),((4,7,5),(e,e,b)),((5,7,6),(b,e,e))):p.tri([q[i] for i in f],k,mat)
def ivyleaf(p,at,s,turn,out,col):
    """A three-pointed ivy leaf hanging on the east wall."""
    c=hexc(col) if isinstance(col,str) else col;a,b,e=mul(c,.62),c,mul(c,1.22);co,si=math.cos(turn),math.sin(turn);o=Vector(at)
    def P(u,v,w):
        y,z=-(v*co-u*si)*s,(v*si+u*co)*s;return o+Vector((-out*(.4+w)-abs(u)*-.10*s,y,z))
    q=[P(0,0,0),P(0,.42,.9),P(0,1.05,.35),P(.27,.62,.7),P(.62,.50,.15),P(.42,.05,.35),P(-.27,.62,.7),P(-.62,.50,.15),P(-.42,.05,.35)]
    for f,k in (((0,1,5),(a,a,b)),((5,1,4),(b,a,e)),((4,1,3),(e,a,b)),((3,1,2),(b,a,e)),((0,8,1),(a,b,a)),((8,7,1),(b,e,a)),((7,6,1),(e,b,a)),((6,2,1),(b,e,a))):p.tri([q[i] for i in f],k,LEAF)
def bloom(p,at,face,r,col,heart='#ffd75e',petals=5,spin=0):
    d=Vector(face).normalized();s=d.cross(Vector((0,1,0)) if abs(d.y)<.9 else Vector((1,0,0))).normalized();t=d.cross(s);o=Vector(at);c=hexc(col)
    for i in range(petals):
        a=spin+i*math.tau/petals;w=s*math.cos(a)+t*math.sin(a);x=d.cross(w);q=[o+d*r*.05,o+w*r*.62+x*r*.42+d*r*.30,o+w*r+d*r*.22,o+w*r*.62-x*r*.42+d*r*.30,o+w*r*.55+d*r*.16]
        for f,k in (((0,1,4),(.72,1,.88)),((1,2,4),(1,1.12,.88)),((4,2,3),(.88,1.12,1)),((0,4,3),(.72,.88,1))):p.tri([q[j] for j in f],[mul(c,z) for z in k],PLASTER)
    n=6;R=[o+d*r*.16+(s*math.cos(i*math.tau/n)+t*math.sin(i*math.tau/n))*r*.24 for i in range(n)];top=o+d*r*.36;h=hexc(heart)
    for i in range(n):p.tri([top,R[i],R[(i+1)%n]],[mul(h,1.1),mul(h,.8),mul(h,.8)],PLASTER)
def bush(p,x,y,z,w,h,d,seed,flowers=(),leaves=26,out=None,green=('#3f7d45','#549a4d','#74b257'),size=.19,n=6):
    """A leafy clump with real flowers on it. out(v) can drop what faces a wall."""
    r=random.Random(seed*91+7);p.moss(x,y+h*.10,z,w*.80,h*.62,d*.80,seed,cols=('#2c5a38','#3f7d45'))
    def spot(lo):
        while True:
            a,b=r.uniform(0,math.tau),r.uniform(lo,1);q=math.sqrt(1-b*b);v=Vector((q*math.cos(a),b,q*math.sin(a)))
            if not out or out(v):return v
    for i in range(leaves):
        v=spot(-.05);at=(x+v.x*w*.36,y+h*.12+max(0,v.y)*h*.42,z+v.z*d*.36);blade(p,at,(v.x,v.y*.8+.18,v.z),(0,1,.01),size*r.uniform(.8,1.25),size*.55,r.choice(green),bend=.35)
    for i in range(n if flowers else 0):
        v=spot(.15);v=(v+Vector((0,.25,0))).normalized();bloom(p,(x+v.x*w*.50,y+h*.18+v.y*h*.56,z+v.z*d*.50),v,size*r.uniform(.46,.60),flowers[i%len(flowers)],spin=r.uniform(0,6))
# ---- buildings
def tile(p,M,w,L,col,thick=.045,var=.10):
    """A roof tile with a round lower lip."""
    n=5;pts=[(-w/2,L/2),(-w/2,-L/2+w*.34)]+[(-w/2*math.cos(i*math.pi/n),-L/2+w*.34-w*.34*math.sin(i*math.pi/n)) for i in range(1,n)]+[(w/2,-L/2+w*.34),(w/2,L/2)]
    c=mul(hexc(col),1+p.r.uniform(-var,var));cut(p,pts[::-1],M,c,thick,.014,0,mat=TILE,edge=1.22,paint=lambda u,v:mul(c,.98-.26*v))
def roof(p,z0,z1,x0,y0,x1,y1,cols,rows=5,step=.36):
    """Overlapping round tiles from the eave (x0,y0) up to the ridge (x1,y1), facing west."""
    a=math.atan2(y1-y0,x1-x0);L=math.hypot(x1-x0,y1-y0);up=Vector((math.cos(a),math.sin(a),0));out=Vector((-math.sin(a),math.cos(a),0));H=L/rows*1.42;q=.13
    up2=(up-out*q).normalized();out2=(out+up*q).normalized()
    p.tri([(x0,y0-.05,z0),(x0,y0-.05,z1),(x1,y1-.05,z1)],[hexc('#3a2430')]*3);p.tri([(x0,y0-.05,z0),(x1,y1-.05,z1),(x1,y1-.05,z0)],[hexc('#3a2430')]*3)
    for j in range(rows):
        n=max(1,round((z1-z0)/step));w=(z1-z0)/n;c=Vector((x0,y0,0))+up*(L*(j+.5)/rows)
        for i in range(n+(j%2)):
            z=z0+(i+.5-(j%2)*.5)*w;ww=w-.014
            if z-w/2<z0:z,ww=z0+w/4,w/2-.014
            elif z+w/2>z1:z,ww=z1-w/4,w/2-.014
            M=Matrix((( 0,up2.x,out2.x,c.x+p.r.uniform(-.008,.008)),(0,up2.y,out2.y,c.y),(1,0,0,z),(0,0,0,1)));tile(p,M,ww,H,p.r.choice(cols))
WARM=lambda u,v:mix(hexc('#fff0b0'),hexc('#f2a94e'),min(1,(u*u*.7+(v+.15)**2)*.75))
def window(p,x,y,z,w,h,frame,shut=None,box=None,seed=1,cross=2,round_=True,sill=True):
    """An arched window in a carved frame, with warm light inside. It faces west and stands at height y."""
    r=.07;H=h+(.10 if round_ else 0);shape=(lambda g,e=0:arch(0,-g,w+2*g,H+2*g,8)) if round_ else (lambda g,e=0:rrect(0,h/2,w+2*g,h+2*g,.03+g*.4,2))
    cut(p,shape(r),WEST(x+.03,y,z),frame,.11,.022,1,holes=(shape(0)[::-1],),mat=PLASTER,edge=1.10);cut(p,shape(.012),WEST(x-.005,y,z),'#ffd778',.02,0,0,mat=GLOW,paint=WARM,edge=1)
    for i in range(1,cross+1):u=-w/2+w*i/(cross+1);top=H-(w/2-math.sqrt(max(0,(w/2)**2-u*u)) if round_ else 0);p.box(x-.045,y,z+u,.035,top,.032,frame,.009,keep=lambda c,n:n.x<.5,mat=PLASTER)
    p.box(x-.048,y+h*.50,z,.035,.034,w,frame,.009,keep=lambda c,n:n.x<.5,mat=PLASTER)
    if sill:p.box(x-.07,y-.13,z,.22,.07,w+.26,frame,.024,keep=lambda c,n:n.x<.5,mat=PLASTER)
    if shut:
        for t in (-1,1):
            c=z+t*(w/2+.21);p.box(x-.02,y-.06,c,.05,h+.13,.25,shut,.016,keep=lambda c,n:n.x<.5,mat=ENAMEL)
            for q in range(5):p.box(x-.056,y-.01+q*(h+.05)/5,c,.03,(h+.05)/6.2,.18,mul(hexc(shut),1.18),.010,turn=(0,0,.28),keep=lambda c,n:n.x<.5,mat=ENAMEL)
    if box:
        p.box(x-.14,y-.28,z,.25,.17,w+.16,'#a36d46',.03,keep=lambda c,n:n.x<.5);p.box(x-.14,y-.13,z,.28,.035,w+.20,'#8a5238',.012,keep=lambda c,n:n.x<.5);n=max(2,round(w/.34))
        for i in range(n):bush(p,x-.15,y-.10,z-w/2+w*(i+.5)/n,.30,.22,w/n*1.15,seed+i*3,box[i%len(box):]+box[:i%len(box)],leaves=11,out=lambda v:v.x<.25,size=.13,n=4)
def awning(p,at,wide,reach,drop,cols,stripes,lip=.15,sag=.05):
    """Striped cloth on a rail. at(u,v) maps width and reach to a point: v=0 at the wall, 1 at the rail; third value lowers it."""
    for i in range(stripes):
        a,b=i/stripes,(i+1)/stripes;c=hexc(cols[i%len(cols)]);f=lambda u,v,k=0:at(a+(b-a)*u,v,drop*(v-.17*math.sin(v*math.pi))+sag*math.sin(u*math.pi)*math.sin(v*math.pi)+k)
        sheet(p,lambda u,v:f(u,v),3,5,lambda u,v:mul(c,1.06-.20*v+.08*math.sin(u*math.pi)),CLOTH);sheet(p,lambda u,v:f(u,v,.022),3,5,lambda u,v:mul(c,.55),CLOTH)
        n=6;hang=lambda t,k:at(a+(b-a)*t,1.0+.015*k,drop+k*(lip*(.62+.38*math.sin(t*math.pi))));sheet(p,lambda u,v:hang(u,v),n,2,lambda u,v:mul(c,1.0-.16*v),CLOTH)
    p.tube([at(-.012,1.0,drop-.005),at(1.012,1.0,drop-.005)],.028,'#c98f45',8)
def lantern(p,x,y,z,s=1,roofc='#1f757c'):
    """A six-sided glass lantern with brass ribs. y is its foot."""
    p.lathe(x,y,z,[(.0,-.02*s),(.07*s,0),(.10*s,.03*s),(.10*s,.05*s)],['#a8733a','#c98f45'],12);p.lathe(x,y,z,[(.085*s,.05*s),(.135*s,.16*s),(.125*s,.36*s),(.10*s,.42*s)],['#ffe9a8','#ffdf8a','#f6b65a'],12,mat=GLOW)
    for i in range(6):a=i*math.tau/6;p.tube([(x+q*s*math.cos(a),y+h*s,z+q*s*math.sin(a)) for q,h in ((.092,.05),(.142,.16),(.132,.36),(.108,.42))],.011*s,'#c98f45',5,cap=False)
    p.lathe(x,y,z,[(.112*s,.41*s),(.205*s,.415*s),(.20*s,.44*s),(.12*s,.54*s),(.06*s,.60*s),(.035*s,.61*s)],['#a8733a','#c98f45',roofc,roofc,'#c98f45'],14);dome(p,x,y+.61*s,z,.036*s,.06*s,'#ffdb8c',8,'y')
# ---- crests
SHIELD=spline([(-.50,.40),(-.27,.455),(0,.52),(.27,.455),(.50,.40),(.505,.05),(.40,-.27),(0,-.60),(-.40,-.27),(-.505,.05)],3)
grow=lambda ring,k:[(x*k,y*k-.0*(1-k)) for x,y in ring]
def crest(p,back,light,dark):
    """A carved shield bolted to a raised stone gable, so it belongs to the wall it hangs on."""
    S='#8294bd';top=spline([(-.98,-.42),(-.98,.12),(-.74,.30),(-.52,.44),(-.30,.63),(0,.72),(.30,.63),(.52,.44),(.74,.30),(.98,.12),(.98,-.42)],2,closed=False)
    cut(p,top[::-1],FRONT(0,0,-.52),S,.44,.045,1,mat=TINT,paint=lambda u,v:mix(hexc('#5f6f98'),hexc('#93a4cc'),.5+.5*v));rim=[(x*1.05,y+.07) for x,y in top[3:-3]]
    cut(p,(rim+[(x*.93,y-.05) for x,y in reversed(top[3:-3])])[::-1],FRONT(0,0,-.56),'#93a4cc',.56,.03,1,mat=TINT)
    ring=grow(SHIELD,1.0);field=grow(SHIELD,.83);c0,c1=hexc(light),hexc(dark)
    cut(p,ring,FRONT(0,0,-.09),'#a8733a',.14,.045,3,holes=(grow(SHIELD,.80)[::-1],),mat=METAL,edge=1.0,paint=lambda u,v:mix(hexc('#a8733a'),hexc('#e0ab58'),.5+.5*v))
    cut(p,field,FRONT(0,0,-.07),back,.05,.01,1,mat=ENAMEL,dome=.055,paint=lambda u,v:mix(c1,c0,min(1,max(0,.55+.42*v-.25*u*u))))
    for x,y in ((-.445,.345),(.445,.345),(0,.47),(-.455,-.02),(.455,-.02),(0,-.535)):dome(p,x*1.0,y,.035,.034,.026,'#ffdb8c',9)

def wedge(p,q,z0,z1,col,bev=.035,cuts=1):
    """One arch stone from four corners in x,y, with soft edges and a mason's nicks."""
    b=bmesh.new();A=[b.verts.new((x,y,z)) for z in (z0,z1) for x,y in q]
    for f in ((3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)):b.faces.new([A[i] for i in f])
    bmesh.ops.recalc_face_normals(b,faces=b.faces);e=b.faces.layers.int.new('edge')
    for f in bmesh.ops.bevel(b,geom=b.edges[:],offset=bev,segments=2,affect='EDGES',profile=.6)['faces']:f[e]=1
    p.bm(b,col,mat=TINT,edge=1.13)
def ringstones(p,x,y,r0,r1,z0,z1,n,cols,squash=1,start=0,span=math.tau,gap=.010,big=None,bev=.035):
    for i in range(n):
        g=gap;a,b=start+i*span/n+g,start+(i+1)*span/n-g;k=big(i) if big else 1;f=lambda q,t:(x+q*math.cos(t),y+q*math.sin(t)*squash)
        wedge(p,[f(r0,a),f(r1*k,a),f(r1*k,b),f(r0,b)],z0,z1+(.035 if k>1 else p.r.uniform(-.018,.0)),p.r.choice(cols) if k==1 else '#a3b3d8',bev)
def portal(p,r):
    """Cut stones around the glass, a brass lining, crystals and two round steps. Faces south, stands at z=0."""
    y=r+.34;big=lambda i:1.09 if i%3==1 else 1;n=18;ringstones(p,0,y,r*1.05,r*1.36,-.16,.17,n,('#7485ae','#8294bd','#7b8cb6'),big=big,bev=.034)
    p.lathe(0,y,0,[(r*1.10,.16),(r*1.09,.215),(r*1.04,.235),(r*.985,.215),(r*.965,.15),(r*.965,-.05)],['#a8733a','#c98f45','#ffdb8c','#c98f45','#a8733a'],40,'z')
    for i in range(30):a=i*math.tau/30;dome(p,r*1.035*math.cos(a),y+r*1.035*math.sin(a),.228,.020,.018,'#ffdb8c',6)
    for i in range(1,n,3):
        a=(i+.5)*math.tau/n;q=r*1.235;x0,y0=q*math.cos(a),y+q*math.sin(a);M=FRONT(x0,y0,.185,a-math.pi/2)
        cut(p,oval(.062,.098,14),M,'#a8733a',.05,.016,1,mat=METAL);V=[M@Vector(v) for v in ((0,.085,.05),(-.048,.0,.05),(0,-.085,.05),(.048,.0,.05),(0,.015,.115))]
        for j,k in enumerate((1,.72,.80,1.12)):p.tri([V[4],V[j],V[(j+1)%4]],[mul(hexc('#d9fff6'),min(1,k)),mul(hexc('#54d6c4'),k),mul(hexc('#54d6c4'),k)],GLOW)
    for k,(w,d,h,c) in enumerate(((r*1.34,.58,.11,'#5f6f98'),(r*1.10,.40,.21,'#93a4cc'))):
        pts=[(w*math.cos(i*math.pi/16),-d*math.sin(i*math.pi/16)-.02) for i in range(17)]+[(-w,.16),(w,.16)];M=Matrix(((1,0,0,0),(0,0,1,h-.10),(0,-1,0,.02),(0,0,0,1)));cut(p,pts,M,c,.10,.026,2,mat=TINT)
def gear(p,r,teeth,col,rim):
    out=[];w=math.tau/teeth
    for i in range(teeth):
        a=i*w
        for t,q in ((.04,.83),(.12,.86),(.18,.98),(.24,1.0),(.40,1.0),(.46,.98),(.52,.86),(.60,.83),(.80,.825)):out.append((r*q*math.cos(a+t*w),r*q*math.sin(a+t*w)))
    cut(p,out,FRONT(),col,.12,.022,2,holes=(oval(r*.60,r*.60,28)[::-1],),mat=matof(col),paint=lambda u,v:mix(mul(hexc(col),.82),mul(hexc(col),1.12),.5+.5*v))
    p.lathe(0,0,0,[(r*.74,.115),(r*.73,.15),(r*.66,.15),(r*.65,.115)],[rim],36,'z')
    for i in range(5):
        a=i*math.tau/5+.3;L=[(-.085*r/.8,.17*r),(.085*r/.8,.17*r),(.050*r/.8,.40*r),(.10*r/.8,.64*r),(-.10*r/.8,.64*r),(-.050*r/.8,.40*r)];cut(p,L,FRONT(0,0,.015,a),col,.085,.018,1,mat=matof(col))
    p.lathe(0,0,0,[(r*.25,.0),(r*.25,.12),(r*.22,.155),(r*.13,.16),(r*.12,.20),(r*.07,.215),(0,.215)],[rim,rim,col,rim],20,'z')
    for i in range(5):a=i*math.tau/5+.93;dome(p,r*.185*math.cos(a),r*.185*math.sin(a),.155,r*.026,.018,'#ffdb8c',7)
