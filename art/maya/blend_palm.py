import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
C=bpy.context
arm=next(o for o in C.scene.objects if o.type=='ARMATURE')
C.scene.frame_set(1)
digits=[o for o in C.scene.objects if o.name.startswith('Right') and o.type=='MESH']
assert len(digits)==5
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=20,location=(-.316,-.183,-.076))
p=C.object
p.name='Palm and fingers'
p.scale=(.056,.036,.058)
p.rotation_euler.z=-.58
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
p.data.materials.append(digits[0].data.materials[0])
p.vertex_groups.new(name='RightHand').add(list(range(len(p.data.vertices))),1,'REPLACE')
for d in digits:d.select_set(True)
bpy.ops.object.join()
verts=[v.co.copy() for v in p.data.vertices]
weights=[[(g.group,g.weight) for g in v.groups] for v in p.data.vertices]
names=[g.name for g in p.vertex_groups]
faces=[list(f.vertices) for f in p.data.polygons]
tree=BVHTree.FromPolygons(verts,faces)
p.data.remesh_voxel_size=.003
bpy.ops.object.voxel_remesh()
p.vertex_groups.clear()
groups=[p.vertex_groups.new(name=n) for n in names]
for v in p.data.vertices:
    hit,normal,i,dist=tree.find_nearest(v.co)
    for j in faces[i]:
        for g,w in weights[j]:groups[g].add([v.index],w/len(faces[i]),'ADD')
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.mesh.vertices_smooth(factor=.75,repeat=7)
bpy.ops.object.mode_set(mode='OBJECT')
bpy.ops.object.shade_smooth()
p.modifiers.new('Wrist and fingers','ARMATURE').object=arm
p.modifiers.new('Preview reduction','DECIMATE').ratio=.14
C.scene.frame_set(20)
