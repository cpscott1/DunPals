"""A few single pieces for Rift Rumble: gold star, heart, petal and rune shield. usage: extras.py outdir size samples"""
import re,sys,math,os
s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'props.py')).read();i=s.index('for name in (sys.argv[4]')
exec(s[:i])
def puffy(name,pts,h,m,bev=.16):
    c=D.curves.new(name,'CURVE');c.dimensions='2D';c.fill_mode='BOTH';sp=c.splines.new('POLY');sp.points.add(len(pts)-1)
    for q,(x,y) in zip(sp.points,pts):q.co=(x,y,0,1)
    sp.use_cyclic_u=True;c.extrude=h;c.bevel_depth=bev;c.bevel_resolution=6;c.offset=-bev;o=obj(name,c);c.materials.append(m);o.rotation_euler=(math.pi/2,0,0);return [o]
def star():
    p=[];n=5
    for i in range(n*2):r=.56 if i%2 else 1.05;a=i*math.pi/n+math.pi/2;p.append((r*math.cos(a),r*math.sin(a)))
    return puffy('star',p,.06,mat('gold',(1,.62,.06),.22,.35,Emission_Color=(1,.55,.05,1),Emission_Strength=.25,Coat_Weight=1.),.20)
def heart():
    q=[(.062*16*math.sin(t)**3,.062*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))+.10) for t in [k*math.tau/720 for k in range(720)]];R={}
    for x,y in q:R[round(math.degrees(math.atan2(y,x)))%360]=math.hypot(x,y)
    def f(d):
        flat=math.hypot(d.x,d.z);a=math.degrees(math.atan2(d.z,d.x))%360;k=int(a);r=[R.get((k+e)%360,.9) for e in range(-2,4)];r=sum(r)/6
        g=(1-abs(d.y)**2.2)**.5;return Vector((d.x/max(flat,1e-4)*r*g,d.y*.42,d.z/max(flat,1e-4)*r*g))
    return [shaped('heart',6,f,[mat('heart',(1,.14,.40),.16,0,Emission_Color=(1,.1,.4,1),Emission_Strength=.22,Coat_Weight=1.)])]
def petal():
    v,f=[],[];n,k=26,10
    for i in range(n+1):
        u=i/n;w=.50*math.sin(math.pi*u**.75)**.75 if 0<u<1 else .01
        for j in range(-k,k+1):a=j/k;v.append((a*w,-.28*(1-a*a)*math.sin(math.pi*u)+.30*u*u,-1+2*u-.10*(abs(a)<.25)*(u>.9)))
    W=2*k+1
    for i in range(n):
        for j in range(W-1):a=i*W+j;f.append((a,a+1,a+W+1,a+W))
    me=D.meshes.new('petal');me.from_pydata(v,[],f);me.update();me.shade_smooth();return [obj('petal',me,mat('petal',(1,.42,.70),.35,Emission_Color=(1,.25,.55,1),Emission_Strength=.25,Sheen_Weight=.5,Coat_Weight=.6))]
def plate():
    p=[(1.02*math.cos(i*math.tau/6),1.02*math.sin(i*math.tau/6)) for i in range(6)];r=puffy('plate',p,.05,mat('plate',(.06,.42,.40),.3,.2,Emission_Color=(.1,.9,.75,1),Emission_Strength=.18,Coat_Weight=1.),.07);g=mat('line',(.6,1,.95),.3,Emission_Color=(.45,1,.9,1),Emission_Strength=3.)
    for q,cyc in (([(.80*math.cos(i*math.tau/6),.80*math.sin(i*math.tau/6)) for i in range(6)],True),([((.05+.11*t)*math.cos(t*1.0),(.05+.11*t)*math.sin(t*1.0)) for t in [k*.22 for k in range(23)]],False)):
        c=D.curves.new('l','CURVE');c.dimensions='3D';c.bevel_depth=.035;sp=c.splines.new('POLY');sp.points.add(len(q)-1)
        for a,(x,y) in zip(sp.points,q):a.co=(x,y,.13,1)
        sp.use_cyclic_u=cyc;o=obj('l',c,);c.materials.append(g);o.rotation_euler=(math.pi/2,0,0);r.append(o)
    return r
c.ortho_scale=2.35;sc.render.resolution_x=sc.render.resolution_y=SIZE
for name,make,turn in (('star',star,(.10,.22)),('heart',heart,(.08,.2)),('petal',petal,(.1,.25)),('plate',plate,(.05,.15))):
    random.seed(3);r=make();hold=D.objects.new('hold',None);sc.collection.objects.link(hold)
    for o in r:o.parent=hold
    hold.rotation_euler=(turn[0],0,turn[1]);sc.render.filepath=f'{out}/{name}.png';bpy.ops.render.render(write_still=True)
    for o in r:o.hide_render=True
