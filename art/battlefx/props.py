"""Model, light and film the solid pieces Pals throw. usage: props.py outdir size samples [names]"""
import bpy,sys,os,time,math,random,numpy as np
from mathutils import Vector,noise,Matrix
out,SIZE,SPP=os.path.abspath(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]);os.makedirs(out,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;D=bpy.data
def mat(name,col,rough=.6,metal=0,**k):
    m=D.materials.new(name);m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF'].inputs;p['Base Color'].default_value=(*col,1);p['Roughness'].default_value=rough;p['Metallic'].default_value=metal
    for a,v in k.items():p[a.replace('_',' ')].default_value=v
    return m
def obj(name,me,m=None):
    o=D.objects.new(name,me);sc.collection.objects.link(o)
    if m:me.materials.append(m)
    return o
def shaped(name,sub,f,mats,pick=None):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub,radius=1);o=bpy.context.object;o.name=name
    for v in o.data.vertices:v.co=f(v.co.normalized())
    for m in mats:o.data.materials.append(m)
    if pick:
        for p in o.data.polygons:p.material_index=pick(p.center)
    o.data.shade_smooth();return o
nz=lambda p,s,k=0:noise.noise(Vector(p)*s+Vector((k,k*2,k*3)))
chunk=lambda p,s:noise.cell(Vector(p)*s) if False else noise.voronoi(Vector(p)*s)[0][0]
made={}
# Rune stone: a chipped sea stone with a carved, glowing spiral on both faces.
def stone():
    planes=[Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1))).normalized() for _ in range(22)]
    def f(d):
        r=min([.93/max(.2,d.dot(n)) if d.dot(n)>.2 else 9 for n in planes]+[1.05]);r+=.03*nz(d,5)+.012*nz(d,17);q=d*r;q.y*=.74
        u=math.hypot(q.x,q.z);t=math.atan2(q.z,q.x)
        if u<.62:
            w=abs(((u*2.9-t/math.tau)%1)-.5)
            if w<.15:q.y-=math.copysign(.09*(1-(w/.15)**4),q.y)
        return q
    a=mat('stone',(.10,.36,.36),.72);b=mat('rune',(.2,1,.85),.4,Emission_Color=(.25,1,.82,1),Emission_Strength=2.4)
    def pick(c):
        u=math.hypot(c.x,c.z);t=math.atan2(c.z,c.x);return int(u<.60 and abs(((u*2.9-t/math.tau)%1)-.5)<.105)
    return [shaped('stone',7,f,[a,b],pick)]
# Mossy boulder: cracked rock under a thick lumpy moss cap with little sprigs.
def moss():
    def f(d):v=chunk(d,1.9);return d*(.86+.10*nz(d,1.6)-.05*math.exp(-(v*4)**2)+.02*nz(d,11))
    a=shaped('rock',6,f,[mat('rock',(.27,.28,.30),.85)])
    def g(d):
        k=max(0,min(1,(d.z+.05+.34*nz(d,2.4))/.22));v=chunk(d,4.4);return d*(.80+.10*nz(d,1.6)+k*(.13+.09*(1-min(1,v*3.2))+.03*nz(d,14)))
    b=shaped('cap',7,g,[mat('moss',(.16,.36,.035),.95,Subsurface_Weight=.25,Subsurface_Radius=(.1,.2,.05))])
    return [a,b]
# Brass gear with bevels, spokes and a hub.
def gear():
    import bmesh
    bm=bmesh.new();pts=[]
    for i in range(10):
        for f,r in ((-.31,.76),(-.2,.99),(.2,.99),(.31,.76)):a=(i+f)*math.tau/10;pts.append((r*math.cos(a),r*math.sin(a)))
    n=len(pts);V=lambda r,z:[bm.verts.new((p[0]*r,p[1]*r,z)) for p in pts];inn=lambda z:[bm.verts.new((p[0]*.56/math.hypot(*p),p[1]*.56/math.hypot(*p),z)) for p in pts]
    A,B,C,E=V(1,.15),V(1,-.15),inn(.15),inn(-.15)
    for i in range(n):
        j=(i+1)%n
        for q in ((A[i],A[j],C[j],C[i]),(B[j],B[i],E[i],E[j]),(A[j],A[i],B[i],B[j]),(C[i],C[j],E[j],E[i])):bm.faces.new(q)
    bm.normal_update();me=D.meshes.new('gear');bm.to_mesh(me);br=mat('brass',(.95,.52,.13),.27,1);o=obj('gear',me,br);b=o.modifiers.new('b','BEVEL');b.width=.035;b.segments=3;b.limit_method='ANGLE';r=[o]
    for i in range(5):
        a=i*math.tau/5;bpy.ops.mesh.primitive_cube_add(size=1,location=(.36*math.cos(a),.36*math.sin(a),0),rotation=(0,0,a));s=bpy.context.object;s.scale=(.5,.13,.17);s.data.materials.append(br);b=s.modifiers.new('b','BEVEL');b.width=.12;r.append(s)
    bpy.ops.mesh.primitive_cylinder_add(radius=.21,depth=.44,vertices=40);h=bpy.context.object;h.data.materials.append(mat('hub',(.72,.24,.10),.3,1));b=h.modifiers.new('b','BEVEL');b.width=.05;b.segments=3;r.append(h);return r
# Cut crystal cluster: one long shard with two small ones.
def gem():
    def shard(h,w,loc,rot,s):
        random.seed(s);v=[(0,0,-h*.55)];k=6
        for z,r in ((-h*.36,w*.86),(h*.26,w)):v+=[(r*math.cos(i*math.tau/k),r*math.sin(i*math.tau/k),z+random.uniform(-.05,.05)*h) for i in range(k)]
        v.append((w*.12,0,h*.62));f=[]
        for i in range(k):j=(i+1)%k;f+=[(0,1+j,1+i),(1+i,1+j,1+k+j,1+k+i),(1+k+i,1+k+j,1+2*k)]
        me=D.meshes.new('s');me.from_pydata(v,[],f);me.update();o=obj('s',me,M);me.materials.append(M2);me.materials.append(M3)
        for p in me.polygons:p.material_index=(p.index*2+p.index//3)%3
        b=o.modifiers.new('b','BEVEL');b.width=.02;b.segments=2;o.location=loc;o.rotation_euler=rot;return o
    M=mat('gem',(1,.30,.72),.05,0,Transmission_Weight=.35,IOR=1.45,Emission_Color=(1,.12,.55,1),Emission_Strength=.10,Coat_Weight=1.);M2=mat('gem2',(.62,.10,.52),.06,0,Transmission_Weight=.25,Emission_Color=(.8,.08,.6,1),Emission_Strength=.08,Coat_Weight=1.);M3=mat('gem3',(1,.58,.86),.05,0,Emission_Color=(1,.4,.8,1),Emission_Strength=.16,Coat_Weight=1.)
    return [shard(1.75,.40,(0,0,.05),(0,0,0),1),shard(1.0,.25,(.34,.08,-.32),(0,.5,.4),2),shard(.85,.22,(-.32,-.06,-.36),(.1,-.55,.2),3)]
# Moon feather with a real vane, split barbs and a pale shaft.
def feather():
    v,f=[],[];n,k=70,9
    for i in range(n+1):
        u=i/n;w=.30*math.sin(math.pi*min(1,u*1.04)**.72)**.8 if 0<u<1 else .004
        for j in range(-k,k+1):
            s=j/k;gap=(-.10 if (i*7919+(j>0)*31)%11==0 else 0)*abs(s);v.append((s*w*(1+gap),.20*math.sin(u*2.6)+.10*abs(s)**1.5+.012*math.sin(i*2.1)*abs(s),-1+2*u+.20*abs(s)*w*2.2))
    W=2*k+1
    for i in range(n):
        for j in range(W-1):a=i*W+j;f.append((a,a+1,a+W+1,a+W))
    me=D.meshes.new('vane');me.from_pydata(v,[],f);me.update();me.shade_smooth();o=obj('vane',me,mat('vane',(.42,.30,1),.45,Emission_Color=(.35,.22,1,1),Emission_Strength=.55,Sheen_Weight=.6))
    c=D.curves.new('q','CURVE');c.dimensions='3D';c.bevel_depth=.022;s=c.splines.new('POLY');s.points.add(n)
    for i in range(n+1):u=i/n;s.points[i].co=(0,.20*math.sin(u*2.6)-.005,-1.12+2.1*u,1);s.points[i].radius=1.3-u
    q=obj('q',c);c.materials.append(mat('shaft',(.95,.92,1),.3,Emission_Color=(.8,.75,1,1),Emission_Strength=.5));return [o,q]
def jelly():
    def f(d):q=d*(1+.05*nz(d,2.2)+.02*nz(d,5));q.z*=.86;return q
    a=shaped('jelly',6,f,[mat('jelly',(.36,.86,.06),.04,Transmission_Weight=.55,IOR=1.33,Subsurface_Weight=.5,Subsurface_Radius=(.3,.5,.1),Emission_Color=(.25,.7,.05,1),Emission_Strength=.22,Coat_Weight=1.)]);r=[a]
    for x,y,z,s in ((.3,-.2,.25,.13),(-.35,.1,-.1,.10),(.05,.35,-.3,.08),(-.1,-.35,.35,.07)):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=s,location=(x,y,z));o=bpy.context.object;o.data.shade_smooth();o.data.materials.append(mat('air',(.9,1,.7),.05,Emission_Color=(.8,1,.4,1),Emission_Strength=.8));r.append(o)
    return r
# Liquid flying apart: blobs joined by metaballs, falling back at the end.
def burst():
    mb=D.metaballs.new('l');mb.resolution=.03;mb.render_resolution=.024;mb.threshold=.45;o=obj('l',mb);mb.materials.append(mat('liquid',(.62,.62,.62),.06,Coat_Weight=1.,Subsurface_Weight=.3,Subsurface_Radius=(.3,.3,.3)));random.seed(4);E=[]
    # Each arm of the splash is a strand: thick at the root, thin along its length, with a bead at the tip.
    for i in range(17):
        a=i*math.tau/17+random.uniform(-.15,.15);el=random.uniform(.1,1.35);d=Vector((math.cos(a)*math.cos(el),math.sin(a)*math.cos(el),math.sin(el)));sp=random.uniform(.55,1.05);L=11
        for k in range(L):u=(k+1)/L;E.append((mb.elements.new(),d,sp*(.30+.70*u),(.135*(1-u)**.8+.050+(.075 if k==L-1 else 0))*random.uniform(.9,1.1),u))
    for i in range(16):
        d=Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(.8,.7))).normalized();E.append((mb.elements.new(),d,random.uniform(.8,1.3),random.uniform(.05,.10),1.))
    core=[(mb.elements.new(),Vector((random.gauss(0,.2),random.gauss(0,.2),random.gauss(0,.08))),.36) for _ in range(8)]
    def step(i):
        t=(i+.8)/16*.80
        for e,d,sp,r,u in E:
            p=d*(.10+1.45*sp*(1-(1-t)**2.4));p.z+=-.45-1.35*t*t*(1.15-.35*u)+.25*t;e.co=p;e.radius=max(.001,r*2.0*(1.05-t*(1.35-.45*u)))
        for e,d,r in core:e.co=Vector((d.x*(1+4.5*t),d.y*(1+4.5*t),d.z-.45));e.radius=max(.001,r*(1.1-t*2.4))
    return [o],step
KINDS=dict(stone=(stone,(.5,.25)),moss=(moss,(.4,.3)),gear=(gear,(1.15,.3)),gem=(gem,(.18,.2)),feather=(feather,(.3,.5)),jelly=(jelly,(.2,.1)),burst=(burst,None))
c=D.cameras.new('c');c.type='ORTHO';q=D.objects.new('c',c);q.location=(0,-8,0);q.rotation_euler=(math.pi/2,0,0);sc.collection.objects.link(q);sc.camera=q
def area(loc,size,power,col):l=D.lights.new('l','AREA');l.size=size;l.energy=power;l.color=col;q=D.objects.new('l',l);q.location=loc;q.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(q)
area((-3,-4,5),2.5,440,(1,.96,.9));area((4.5,1.5,1.5),2.2,330,(.65,.8,1));area((0,-5,-3),4,60,(.6,.7,1))
w=D.worlds.new('w');sc.world=w;w.use_nodes=True;g=w.node_tree.nodes['Background'];g.inputs[0].default_value=(.42,.5,.75,1);g.inputs[1].default_value=.55
sc.render.engine='CYCLES';y=sc.cycles;y.samples=SPP;y.use_denoising=True;y.max_bounces=6;sc.render.film_transparent=True;sc.render.resolution_x=sc.render.resolution_y=SIZE;sc.view_settings.view_transform='Standard';sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA'
for name in (sys.argv[4].split(',') if len(sys.argv)>4 else KINDS):
    random.seed(11);t=time.time();make,tilt=KINDS[name];r=make();step=None
    if name=='burst':r,step=r;c.ortho_scale=3.1;sc.render.resolution_x=sc.render.resolution_y=SIZE*2
    else:
        c.ortho_scale=2.35;sc.render.resolution_x=sc.render.resolution_y=SIZE;hold=D.objects.new('hold',None);sc.collection.objects.link(hold)
        for o in r:o.parent=hold
    for i in range(16):
        if step:step(i)
        else:
            a=i*math.tau/16;base=Matrix.Rotation(tilt[1],4,'Y')@Matrix.Rotation(tilt[0],4,'X')
            hold.matrix_world=base@Matrix.Rotation(a,4,'Z' if name in('gear','gem','feather','jelly') else 'X')
        sc.render.filepath=f'{out}/{name}{i:02d}.png';bpy.ops.render.render(write_still=True)
    for o in r:o.hide_render=True
    print(name,round(time.time()-t),flush=True)
