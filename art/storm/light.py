"""Light the sculpted storm in Blender (Cycles) as thick cloud that light sinks into, seen from straight below."""
import bpy,sys,numpy as np,time
from mathutils import Vector
SIZE,SPP,OUT=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
h=np.load('hang.npy');n=h.shape[0];ax=(np.arange(n)+.5)*14/n-7;X,Y=np.meshgrid(ax,ax)
v=np.stack([X,Y,-h],-1).reshape(-1,3).astype('f4');i=np.arange(n*n).reshape(n,n);f=np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]],-1).reshape(-1,4).astype('i4')
me=bpy.data.meshes.new('s');me.vertices.add(len(v));me.vertices.foreach_set('co',v.ravel());me.loops.add(f.size);me.loops.foreach_set('vertex_index',f.ravel());me.polygons.add(len(f));me.polygons.foreach_set('loop_start',np.arange(0,f.size,4,dtype='i4'));me.update(calc_edges=True);me.shade_smooth()
b=bpy.data.objects.new('s',me);sc.collection.objects.link(b)
m=bpy.data.materials.new('cloud');m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF'];I=p.inputs
I['Base Color'].default_value=(.90,.93,1,1);I['Roughness'].default_value=1;I['Specular IOR Level'].default_value=0;I['Subsurface Weight'].default_value=1;I['Subsurface Radius'].default_value=(1,1,1);I['Subsurface Scale'].default_value=.068;I['Subsurface Anisotropy'].default_value=.2;me.materials.append(m)
def area(loc,size,power,look):
    l=bpy.data.lights.new('l','AREA');l.size=size;l.energy=power;q=bpy.data.objects.new('l',l);q.location=loc;q.rotation_euler=(Vector(look)-Vector(loc)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(q)
l=bpy.data.lights.new('k','SUN');l.energy=2.5;l.angle=.30;q=bpy.data.objects.new('k',l);q.rotation_euler=Vector((.80,-.42,.36)).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(q)
area((.2,.1,-.62),.5,1.6,(0,0,5))
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.8,.9,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=.10
c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=14;q=bpy.data.objects.new('c',c);q.location=(0,0,-6);q.rotation_euler=(np.pi,0,0);sc.collection.objects.link(q);sc.camera=q
sc.render.engine='CYCLES';y=sc.cycles;y.device='CPU';y.samples=SPP;y.use_adaptive_sampling=True;y.adaptive_threshold=.03;y.use_denoising=True;y.denoiser='OPENIMAGEDENOISE';y.max_bounces=5
sc.render.resolution_x=sc.render.resolution_y=SIZE;sc.view_settings.view_transform='Standard'
r=sc.render.image_settings;r.file_format='PNG';r.color_mode='RGB';r.color_depth='16';sc.render.filepath=OUT
t=time.time();bpy.ops.render.render(write_still=True);print('took',round(time.time()-t),flush=True)
