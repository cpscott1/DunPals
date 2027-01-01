"""Sculpts the island cliffs, the four bridges and the loose stones in Blender, and paints them.

    pip install bpy pillow          # Blender 5.3 as a Python module. Nothing here is bought or generated.
    python3 art/outdoor/build.py SunspireLand BloomfallSpan     (or no names for everything)

Each piece is saved beside this file as <name>.json: points, normals, texture map, triangles and one painted
picture. Then python3 build.py, or art/outdoor/install.py to swap them into the built page.
Cam chose these on January 1, 2027: ledges for the cliffs (B) and the stone arch for the bridges (A).
"""
import base64, io, json, math, random, sys
from array import array
from pathlib import Path
import bpy
import mathutils
import bmesh
from mathutils import Vector, noise
from PIL import Image

HERE = Path(__file__).resolve().parent
S, C, TAU = math.sin, math.cos, math.tau
REGION = ['Bloomfall','Sunspire','Ember','Astral','Frost']
# Base, sunlit and shaded colors. The ground matches palette[] in game.html, so the turf runs into the lawn.
ROCK = [('#8d7f83','#c3b2a4','#5d5065'),('#98907f','#cfc3a6','#5d5a68'),('#6a4a4d','#a06a58','#3b2a38'),('#7d78ad','#aba3d6','#4a4480'),('#7f9dbd','#bcd6e6','#4c648f')]
TURF = [('#97c787','#6fa868','#b6dc98'),('#81cda0','#57a882','#a5e2b9'),('#edb36d','#c77d48','#f7cd8c'),('#8a8ac7','#6c67ae','#ada9e2'),('#e9f8fb','#a9d3e6','#ffffff')]
BRICK = {0:dict(wall=('#dcbf93','#efdab0','#a98a68'),cap=('#efd3a0','#fbe8c0','#c29c69'),pave=('#e6cfa0','#f6e6c2','#c9ab7c')),
 2:dict(wall=('#9a4f3c','#b9664a','#5a2c2e'),cap=('#cf8150','#e59c66','#8a4a34'),pave=('#b36a50','#cf8a68','#80463a')),
 3:dict(wall=('#6a5fa6','#8479c2','#3d3468'),cap=('#a98ad8','#c3a6ec','#6f59a6'),pave=('#8f8ac4','#aea9dc','#67629c')),
 4:dict(wall=('#5f8cb2','#82aecd','#3a5d82'),cap=('#e4f3f8','#ffffff','#a9cbdd'),pave=('#a3d0e0','#cdeaf2','#76a6c0'))}
# The same falls and shoreline as makeLand() and edge() in game.html.
FALLS = [[.85],[],[.95],[2.55],[.9,2.13]]
def shore(i):
    R = [8.5,8,8.5,8.5,8.5][i]
    lobe = [lambda t:.13*S(3*t)+.08*C(2*t),lambda t:.045*C(5*t+1),lambda t:.115*C(4*t)+.064*S(3*t),lambda t:.13*C(3*t+.6),lambda t:.12*S(4*t)+.08*C(2*t)][i]
    return lambda t:R*(1+lobe(t)+.03*S(9*t-i)+.032*C(13*t+2*i))
def post_shore():
    # postRim in parcels.js, measured from the middle of the post office plot.
    rim = []
    for k in range(44):
        a = k*math.pi/22;c = C(a);g = 2.96+.5*max(0,S(a))+.13*S(3*a+1)+.10*S(5*a);w = max(0,min(1,(-c-.1)/.5))
        rim.append(((1+.3*w)*g*c,min(g*S(a),2.8)))
    def reach(t):
        x,z = C(t),S(t)
        for (a,b),(c,d) in zip(rim,rim[1:]+rim[:1]):
            den = x*(d-b)-z*(c-a)
            if abs(den)<1e-9:continue
            r = (a*(d-b)-b*(c-a))/den;f = (a*z-b*x)/den
            if r>0 and -1e-6<=f<=1+1e-6:return r
        raise ValueError(t)
    return reach

def lin(h):
    v = [int(h[k:k+2],16)/255 for k in (1,3,5)]
    return [c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4 for c in v]+[1]
def fresh():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def add(bm,name):
    me = bpy.data.meshes.new(name);bm.to_mesh(me);bm.free()
    o = bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o);return o
def act(o):
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active = o
def mod(o,kind,**k):
    m = o.modifiers.new('m',kind)
    for a,b in k.items():setattr(m,a,b)
    act(o);bpy.ops.object.modifier_apply(modifier=m.name)

def boulder(bm,at,size,turn,sub,rough,square,chips):
    """One rock: a ball pushed toward a block, with flat chips knocked off it."""
    x,y,z = at;sx,sy,sz = size;o = random.random()*99
    cuts = [(Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1)*.9)).normalized(),random.uniform(.60,.80)) for _ in range(chips)]
    for v in bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=1)['verts']:
        p = v.co.copy();m = max(abs(p.x),abs(p.y),abs(p.z));p = p.lerp(p/m*.86,square)
        for q,d in cuts:
            e = p.dot(q)-d
            if e>0:p -= q*e*.86
        p *= 1+noise.noise(p*1.3+Vector((o,0,0)))*rough+noise.noise(p*3+Vector((0,o,0)))*rough*.35
        a,b = p.x*sx,p.y*sy;v.co = (x+a*C(turn)-b*S(turn),y+a*S(turn)+b*C(turn),z+p.z*sz)

def weather(o,worn,tris):
    """Melt the rocks into one skin, wear the edges, then keep only as many triangles as it needs."""
    mod(o,'REMESH',mode='VOXEL',voxel_size=.055 if tris>2000 else .03,use_smooth_shade=True)
    mod(o,'SMOOTH',factor=.5,iterations=worn)

def cliff(edge,falls,inset,layers,reach,tris,top=-.30,turf=True):
    def dent(t):return max([0]+[1-min(1,max(0,(abs((t-f-.084+math.pi)%TAU-math.pi)-.17)/.15)) for f in falls])
    bm = bmesh.new()
    def at(t,r):return r*C(t),-r*S(t)
    per = sum(edge(k*TAU/200) for k in range(200))/200*TAU
    # A quiet core, so no gap shows between ledges.
    n = int(per/.6)
    for k in range(n):
        t = k/n*TAU;r = edge(t)-dent(t)*.45
        for z,i,s in ((-.9,1.25,.95),(-2.0,1.75,.95),(-3.0,2.6,.9))[:3 if reach>3 else 2]:
            boulder(bm,(*at(t,r-i*inset),z),(s,s,s),0,1,0,0,0)
    z = top
    for j in range(layers):
        h = random.uniform(.40,.60);i = [.32,.16,.62,.44,1.05,.95,1.75,2.5][j]*inset;n = int(per/1.9);t0 = random.random()
        for k in range(n):
            t = (k+t0+random.uniform(-.25,.25))/n*TAU;r = edge(t)-i-.5-dent(t)*.95+random.uniform(-.2,.16)*(1-dent(t));long = random.uniform(1.0,1.7)
            boulder(bm,(*at(t,r),z-h/2),(.95,long*(1-.25*dent(t)),h*.60),-t,4,.06,.82,7)
        z -= h*.92
    o = add(bm,'rock');weather(o,6,tris)
    # The top and the inside are under the lawn. Nobody can see them.
    bm = bmesh.new();bm.from_mesh(o.data);gone = []
    for f in bm.faces:
        c = f.calc_center_median();t = math.atan2(-c.y,c.x);r = math.hypot(c.x,c.y)
        if c.z>top+.20 or r<edge(t)-reach or (f.normal.z>.5 and r<edge(t)-.9 and c.z>-.55):gone.append(f)
    bmesh.ops.delete(bm,geom=gone,context='FACES')
    for v in bm.verts:v.co += v.normal*(noise.noise(v.co*2.6)*.014+noise.noise(Vector((v.co.x,v.co.y,v.co.z*5))*3)*.0126)
    bm.to_mesh(o.data);bm.free()
    mod(o,'TRIANGULATE');mod(o,'DECIMATE',ratio=min(1,tris/len(o.data.polygons)))
    if not turf:return o
    # Turf that rolls over the edge and hangs in soft scallops.
    bm = bmesh.new();N = int(per*5.2);rows = []
    for k in range(N):
        t = k/N*TAU;e = edge(t);d = (.22+.20*(.5+.5*S(t*41*per/53+2.1*S(t*7))))*(1-.25*dent(t));w = .12+.05*noise.noise(Vector((C(t)*9,S(t)*9,0)))
        rows.append([bm.verts.new((*at(t,e+a),z)) for a,z in ((-.20,.006),(.02,.012),(w*.75,-.05),(w,-.14),(w*.92,-.12-d*.45),(w*.55,-.13-d*.85),(w*.1,-.13-d),(-.20,-.10-d*.8))])
    for a,b in zip(rows,rows[1:]+rows[:1]):
        for j in range(len(a)-1):bm.faces.new((a[j],a[j+1],b[j+1],b[j]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    return o,add(bm,'turf')

def paint(kind,cols,moss=None,deep=-4.6):
    """A hand-painted look from a few layers: broad color, strata, wear on the edges, shade in the cracks, moss or snow on top."""
    m = bpy.data.materials.new(kind);m.use_nodes = True;nt = m.node_tree;nt.nodes.clear();N = nt.nodes.new;L = nt.links.new
    geo = N('ShaderNodeNewGeometry');up = N('ShaderNodeSeparateXYZ');L(geo.outputs['Normal'],up.inputs[0]);pos = N('ShaderNodeSeparateXYZ');L(geo.outputs['Position'],pos.inputs[0])
    def mix(a,b,f,mode='MIX'):
        x = N('ShaderNodeMix');x.data_type = 'RGBA';x.blend_type = mode
        for s,v in ((x.inputs[6],a),(x.inputs[7],b),(x.inputs[0],f)):
            if hasattr(v,'links'):L(v,s)
            else:s.default_value = v
        return x.outputs[2]
    def ramp(v,a,b,c=0,d=1):
        r = N('ShaderNodeMapRange');r.interpolation_type = 'SMOOTHSTEP'
        for k,q in enumerate((a,b,c,d)):r.inputs[k+1].default_value = q
        L(v,r.inputs[0]);return r.outputs[0]
    def grain(s,d=3,stretch=(1,1,1)):
        mp = N('ShaderNodeMapping');mp.inputs['Scale'].default_value = stretch;L(geo.outputs['Position'],mp.inputs[0])
        n = N('ShaderNodeTexNoise');n.inputs['Scale'].default_value = s;n.inputs['Detail'].default_value = d;L(mp.outputs[0],n.inputs['Vector']);return n.outputs[0]
    base,hi,lo = [lin(c) for c in cols];white = (1,1,1,1)
    c = mix(base,hi,ramp(grain(.9),.38,.68,0,.75))
    if kind=='rock':
        c = mix(c,hi,ramp(up.outputs[2],.15,.85,0,.62));c = mix(c,lo,ramp(up.outputs[2],-.1,-.8,0,.75))
        c = mix(c,lo,ramp(grain(1.6,2,(.25,.25,5)),.52,.72,0,.34));fine = grain(11,5)
        c = mix(c,white,ramp(fine,.58,.74,0,.16));c = mix(c,lo,ramp(fine,.44,.30,0,.42));c = mix(c,lo,ramp(pos.outputs[2],-1.9,deep,0,.72))
    if moss:
        g,gd,_ = [lin(x) for x in moss];k = N('ShaderNodeMath');k.operation = 'MULTIPLY'
        L(ramp(up.outputs[2],.45,.8),k.inputs[0]);L(ramp(grain(1.7),.40,.56),k.inputs[1]);c = mix(c,mix(gd,g,ramp(grain(6),.4,.6)),k.outputs[0])
    if kind=='turf':
        c = mix(base,lo,ramp(grain(2.2),.5,.72,0,.35));c = mix(c,hi,ramp(pos.outputs[2],-.05,-.62));c = mix(c,hi,ramp(grain(7,2,(1,1,.25)),.5,.7,0,.35));c = mix(c,base,ramp(pos.outputs[2],-.03,0))
    else:
        if kind=='stone':
            fine = grain(8,4);c = mix(c,lo,ramp(fine,.42,.28,0,.34));c = mix(c,hi,ramp(up.outputs[2],.3,.95,0,.35));c = mix(c,lo,ramp(pos.outputs[2],-1.2,-3.2,0,.45))
        ao = N('ShaderNodeAmbientOcclusion');ao.samples = 16;ao.inputs['Distance'].default_value = .55 if kind=='rock' else .30
        c = mix(c,mix(lin('#4a4568'),white,ramp(ao.outputs['AO'],.25,.92)),.9,'MULTIPLY')
        c = mix(c,mix(hi,(1,.97,.9,1),.16 if kind=='rock' else .22),ramp(geo.outputs['Pointiness'],.512,.590,0,.46 if kind=='rock' else .40))
    e = N('ShaderNodeEmission');L(c,e.inputs[0]);o = N('ShaderNodeOutputMaterial');L(e.outputs[0],o.inputs[0]);return m

UP = mathutils.Vector((0,0,1))
def save(name,objs,size,quality=86,extra={}):
    act(objs[0])
    for o in objs:o.select_set(True)
    if len(objs)>1:bpy.ops.object.join()
    o = bpy.context.object;mod(o,'TRIANGULATE')
    for p in o.data.polygons:p.use_smooth = True
    act(o);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=1.22,island_margin=.0012);bpy.ops.object.mode_set(mode='OBJECT')
    sc = bpy.context.scene;sc.render.engine = 'CYCLES';sc.cycles.samples = 16;sc.cycles.device = 'CPU';sc.view_settings.view_transform = 'Standard'
    img = bpy.data.images.new('bake',size,size)
    for s in o.material_slots:
        n = s.material.node_tree.nodes.new('ShaderNodeTexImage');n.image = img;s.material.node_tree.nodes.active = n
    bpy.ops.object.bake(type='EMIT',margin=8,use_clear=True)
    img.filepath_raw = f'/tmp/{name}.png';img.file_format = 'PNG';img.save();pic = io.BytesIO()
    Image.open(f'/tmp/{name}.png').convert('RGB').save(pic,'JPEG',quality=quality,optimize=True)
    me = o.data;me.calc_loop_triangles();uv = me.uv_layers.active.data;cn = me.corner_normals;P,Q,U,I,key = [],[],[],[],{}
    near = lambda v,k:round(v*k)/k   # Short numbers squeeze far better, and nobody can see a 2000th of a step.
    for tr in me.loop_triangles:
        for l,v in zip(tr.loops,tr.vertices):
            n = cn[l].vector if cn[l].vector.length>.5 else tr.normal if tr.normal.length>.5 else UP   # A sliver has no direction of its own.
            c = me.vertices[v].co;a,b = uv[l].uv
            row = (near(c.x,2048),near(c.z,2048),near(-c.y,2048),near(n.x,32),near(n.z,32),near(-n.y,32),near(a,4096),near(1-b,4096))
            if row not in key:key[row] = len(key);P += row[:3];Q += row[3:6];U += row[6:]
            I.append(key[row])
    if len(key)>65535:raise ValueError('Too many points for a short triangle list')
    b64 = lambda b:base64.b64encode(b).decode()
    d = dict(mesh=[b64(array('f',q).tobytes()) for q in (P,Q,U)]+[b64(array('H',I).tobytes())],lo=[min(P[a::3]) for a in range(3)],hi=[max(P[a::3]) for a in range(3)],tex='data:image/jpeg;base64,'+b64(pic.getvalue()),indexBytes=2,**extra)
    (HERE/(name+'.json')).write_text(json.dumps(d,separators=(',',':')))
    print(f'{name}: {len(I)//3:,} triangles, {len(key):,} points, picture {len(pic.getvalue())//1000} KB',flush=True)

def land(i):
    rock,turf = cliff(shore(i),FALLS[i],1,8,3.7,10500)
    rock.data.materials.append(paint('rock',ROCK[i],TURF[i]));turf.data.materials.append(paint('turf',TURF[i]))
    save(REGION[i]+'Land',[rock,turf],2048,84,{'land':1})
def post():
    rock,turf = cliff(post_shore(),[],.62,6,2.6,3600)
    rock.data.materials.append(paint('rock',ROCK[1],TURF[1],-3.6));turf.data.materials.append(paint('turf',TURF[1]))
    save('PostLand',[rock,turf],1024,86,{'land':1})
def workshop():
    # Under the brick rim of the workshop's round terrace.
    rock = cliff(lambda t:3.02+.07*S(3*t+1)+.05*S(5*t),[],.62,6,2.6,3400,-.52,False);rock.data.materials.append(paint('rock',ROCK[1],TURF[1],-3.8))
    save('WorkshopLand',[rock],1024,86,{'land':1})

def span(i):
    """Eight steps long, from shore to shore. x runs along the bridge. The deck, walls and lamp mounts sit where the old ones did."""
    groups = {};W = 1.72
    def brick(kind,x,y,z,sx,sy,sz,tilt=0,bev=.05,jit=.012,hide=None):
        bm = groups.setdefault(kind,bmesh.new());t = bmesh.new();bmesh.ops.create_cube(t,size=1)
        if hide:bmesh.ops.delete(t,geom=[f for f in t.faces if f.normal.dot(Vector(hide))>.9],context='FACES_ONLY')
        for v in t.verts:v.co = Vector((v.co.x*sx,v.co.y*sy,v.co.z*sz))+Vector([random.uniform(-jit,jit) for _ in range(3)])
        bmesh.ops.bevel(t,geom=t.edges[:],offset=min(bev,min(sx,sy,sz)*.42),segments=1,profile=.6,affect='EDGES')
        c,s = C(tilt),S(tilt);m = {}
        for v in t.verts:p = v.co;m[v] = bm.verts.new((x+p.x*c-p.z*s,y+p.y,z+p.x*s+p.z*c))
        for f in t.faces:bm.faces.new([m[v] for v in f.verts])
        t.free()
    R,cz = 2.45,-2.75;ring = R+.42
    under = lambda x:cz+math.sqrt(max(0,(R+.05)**2-x*x)) if abs(x)<R else -3.1
    # The plain body behind the stones, with the arch cut out.
    bm = groups.setdefault('body',bmesh.new());rows = [];xs = sorted({-4.02,4.02,*[(R+.05)*C(math.pi*k/36) for k in range(37)],-2.501,2.501})
    for x in xs:
        low = max(-3.1,under(x)) if abs(x)<=R+.05 and abs(x)<2.5005 else -3.1
        rows.append([bm.verts.new((x,y,z)) for y,z in ((-W+.1,-.08),(W-.1,-.08),(W-.1,low),(-W+.1,low))])
    for a,b in zip(rows,rows[1:]):
        for j in range(4):bm.faces.new((a[j],a[(j+1)%4],b[(j+1)%4],b[j]))
    for k in range(17):
        a = math.pi-math.pi*(k+.5)/17;key = k==8
        for s in (-1,1):
            r = R+.21+(.03 if k%2 else 0);brick('cap',r*C(a),s*(W-.12),cz+r*S(a),.42*(1.25 if key else 1),.40+(.08 if key else 0),(R+.21)*math.pi/17-.02,a,.045,.008)
    z = -.16
    for row in range(8):
        h = .36;x = -4.0-random.uniform(0,.3)
        while x<4.0:
            w = random.uniform(.5,.86);a,b = max(-4.02,x),min(4.02,x+w);x += w
            if b-a<.16:continue
            # Cut each course back to the arch, so the wall has no holes.
            drop = z-h-cz;gap = math.sqrt(max(0,(ring+.02)**2-max(0,drop)**2))
            for l,r in ((a,min(b,-gap)),(max(a,gap),b)) if gap else ((a,b),):
                if r-l<.10:continue
                for s in (-1,1):brick('wall',(l+r)/2,s*(W-.06),z-h/2,r-l-.02,.26+random.uniform(0,.05),h-.02,0,.065,.014,(0,-s,0))
        z -= h
    x,j = -4.0,0
    while x<3.98:
        w = random.uniform(.44,.62);w = 4.0-x if 4.0-x-w<.3 else w;cuts = [-1.34,-.46,.44,1.34] if j%2 else [-1.34,-.82,.02,.80,1.34]
        for a,b in zip(cuts,cuts[1:]):brick('pave',x+w/2,(a+b)/2,-.01,w-.026,b-a-.026,.11,0,.026,.004,(0,0,-1))
        x += w;j += 1
    for s in (-1,1):
        for kind,z,deep,tall,lo,hi in (('wall',.13,.38,.34,.52,.78),('cap',.365,.50,.15,.62,.9)):
            x = -4.0
            while x<3.98:
                w = random.uniform(lo,hi);w = 4.0-x if 4.0-x-w<.3 else w
                brick(kind,x+w/2,s*1.52,z,w-.018,deep,tall,0,.06,.010);x += w
    # Rock that grows up around each foot, in the color of the shore it stands on. +x is Sunspire's end for the west and south bridges.
    objs = []
    for end in (-1,1):
        home = (end==1)==(i in (0,4));bm = bmesh.new()
        for y in (-1.25,-.35,.5,1.3):
            for x,z,w in ((3.35,-3.16,.62),(3.75,-2.80,.55),(3.95,-3.55,.70)):boulder(bm,(end*(x+random.uniform(-.1,.1)),y*1.12+random.uniform(-.1,.1),z+random.uniform(-.06,.06)),(w,random.uniform(.55,.80),.30),0,4,.06,.82,7)
        o = add(bm,'foot');mod(o,'REMESH',mode='VOXEL',voxel_size=.05,use_smooth_shade=True);mod(o,'SMOOTH',factor=.5,iterations=5);mod(o,'TRIANGULATE');mod(o,'DECIMATE',ratio=900/len(o.data.polygons))
        o.data.materials.append(paint('rock',ROCK[1 if home else i],TURF[1 if home else i]));objs.append(o)
    colors = {**BRICK[i],'body':(BRICK[i]['wall'][2],BRICK[i]['wall'][0],BRICK[i]['wall'][2])}
    for k,bm in groups.items():
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces);o = add(bm,k);o.data.materials.append(paint('stone',colors[k]));objs.append(o)
    save(REGION[i]+'Span',objs,1536,86,{'land':1})

def stone(i):
    bm = bmesh.new()
    for at,size,turn in (((0,0,.36),(.60,.42,.44),.2),((-.48,.12,.22),(.38,.34,.29),1.1),((.50,-.14,.20),(.36,.30,.26),-.5),((.16,.34,.13),(.30,.24,.18),.8)):boulder(bm,at,size,turn,4,.07,.72,8)
    o = add(bm,'rock');weather(o,3,1);bm = bmesh.new();bm.from_mesh(o.data)
    bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.calc_center_median().z<.0],context='FACES');bm.to_mesh(o.data);bm.free()
    mod(o,'TRIANGULATE');mod(o,'DECIMATE',ratio=620/len(o.data.polygons))
    o.data.materials.append(paint('rock',ROCK[i],TURF[i]));save(REGION[i]+'Stone',[o],512,88,{'stone':1})

JOBS = {**{REGION[i]+'Land':(land,i) for i in range(5)},'PostLand':(post,),'WorkshopLand':(workshop,),**{REGION[i]+'Span':(span,i) for i in (0,2,3,4)},**{REGION[i]+'Stone':(stone,i) for i in (3,4,2)}}
if __name__=='__main__':
    for name in sys.argv[1:] or JOBS:
        fresh();random.seed(11+list(JOBS).index(name));f,*a = JOBS[name];f(*a)
