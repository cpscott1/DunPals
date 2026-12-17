ring=[[-155.48043823242188, 460.4662170410156, 84.25874328613281], [-154.76805114746094, 469.2808532714844, 80.7440414428711], [-154.20382690429688, 477.1070251464844, 75.43761444091797], [-155.62147521972656, 484.572509765625, 59.52836608886719], [-163.2721405029297, 489.1771240234375, 55.22325134277344], [-159.4916229248047, 486.2104187011719, 40.46269989013672], [-160.14755249023438, 478.71026611328125, 32.83913040161133], [-162.84719848632812, 472.21435546875, 33.73783493041992], [-160.35519409179688, 466.3441162109375, 35.32613754272461], [-156.58155822753906, 455.3037109375, 49.11008834838867], [-152.23025512695312, 452.6666259765625, 43.945838928222656], [-151.27235412597656, 445.1114196777344, 38.326663970947266], [-154.79733276367188, 433.2096252441406, 39.10444259643555], [-157.40570068359375, 428.8020324707031, 42.2261848449707], [-159.82553100585938, 423.9996337890625, 45.00603485107422], [-161.6478729248047, 421.7074279785156, 49.44805908203125], [-162.82467651367188, 422.09564208984375, 57.7231559753418], [-161.21372985839844, 424.9842529296875, 59.909507751464844], [-160.51095581054688, 425.68365478515625, 63.82838821411133], [-159.08657836914062, 427.7571105957031, 69.44429016113281], [-158.13002014160156, 430.90106201171875, 72.2381820678711], [-156.5959930419922, 435.41534423828125, 72.19441223144531], [-154.5884246826172, 439.8817138671875, 77.50746154785156], [-152.46163940429688, 444.4936828613281, 78.97920227050781], [-150.02598571777344, 451.2084655761719, 78.47220611572266], [-150.73880004882812, 456.4678039550781, 82.99374389648438]]
import bpy,bmesh,math,traceback
from mathutils import Vector, Quaternion
from pathlib import Path
base=Path('/Users/cameronperry/Downloads/meshy-roblox-mcp/rift')
out=base/'art/maya'
def run():
    scene=bpy.data.scenes.new('Maya hand study')
    bpy.context.window.scene=scene
    bpy.ops.import_scene.gltf(filepath=str(base/'trainers/rigged/maya.glb'),merge_vertices=True)
    body=next(o for o in scene.objects if o.type=='MESH')
    arm=next(o for o in scene.objects if o.type=='ARMATURE')
    arm.animation_data_clear()
    for bone in arm.pose.bones: bone.matrix_basis.identity()
    bpy.context.view_layer.update()
    scale=.00190110944
    def pt(x,y,z):return Vector((.000800925,-.0005231,-.95114744))+Vector((x,-z,y))*scale
    bm=bmesh.new()
    bm.from_mesh(body.data)
    bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.0000001)
    mat=bpy.data.materials.new('Maya palm')
    mat.diffuse_color=(.52,.205,.11,1)
    body.data.materials.append(mat)
    cloth=bpy.data.materials.new('Hip lining')
    cloth.diffuse_color=(.105,.087,.045,1)
    body.data.materials.append(cloth)
    mi=len(body.data.materials)-2
    points=[min(bm.verts,key=lambda v:(body.matrix_world@v.co-pt(*r)).length) for r in ring]
    edges=[bm.edges.get((a,b)) for a,b in zip(points,points[1:]+points[:1])]
    assert all(edges),str(edges.count(None))
    bmesh.ops.split_edges(bm,edges=edges)
    boundary=[e for e in bm.edges if e.is_boundary and any((v.co-p.co).length<1e-6 for v in e.verts for p in points)]
    assert len(boundary)==52,len(boundary)
    deform=bm.verts.layers.deform.verify()
    def bind(v,name):
        v[deform].clear()
        v[deform][body.vertex_groups[name].index]=1
    for e in boundary:
        if not e.is_boundary:continue
        group={e}
        for _ in ring:group.update([a for g in list(group) for v in g.verts for a in v.link_edges if a.is_boundary])
        assert len(group)==26
        verts={v for g in group for v in g.verts}
        hand=sum((u.co.x-v.co.x) for v in verts for ed in v.link_edges for u in [ed.other_vert(v)] if u not in verts)<0
        if hand:
            expand=verts.copy()
            for factor in (1,.68,.36,.12):
                for v in expand:
                    v.co+=body.matrix_world.inverted().to_3x3()@Vector((-.015,-.041,.005))*factor
                    bind(v,'RightHand')
                new={ed.other_vert(v) for v in expand for ed in v.link_edges}-verts
                verts.update(new);expand=new
        cap=bmesh.ops.holes_fill(bm,edges=list(group))['faces']
        for face in cap:face.material_index=mi if hand else mi+1
        bmesh.ops.triangulate(bm,faces=cap)
    assert all(e.is_manifold for e in bm.edges)
    bm.to_mesh(body.data)
    bm.free()
    bpy.ops.object.select_all(action='DESELECT')
    arm.select_set(True)
    bpy.context.view_layer.objects.active=arm
    bpy.ops.object.mode_set(mode='EDIT')
    bones=arm.data.edit_bones
    chains=[]
    for i,(label,start,end,radius) in enumerate([
        ('Thumb',(-184,477,86),(-160,496,116),8),
        ('Index',(-169,474,95),(-128,469,147),7.8),
        ('Middle',(-170,462,98),(-128,448,153),8),
        ('Ring',(-171,450,97),(-134,430,149),7.3),
        ('Little',(-173,439,91),(-146,415,136),6.5)]):
        a,b=pt(*start),pt(*end)
        count=2 if i==0 else 3
        coords=[a.lerp(b,j/count)+Vector((-.006,-.009,0))*math.sin(math.pi*j/count) for j in range(count+1)]
        parent=bones['RightHand']
        names=[]
        for j in range(count):
            bone=bones.new('Right'+label+str(j+1))
            bone.parent=parent
            bone.head=arm.matrix_world.inverted()@coords[j]
            bone.tail=arm.matrix_world.inverted()@coords[j+1]
            parent=bone
            names.append(bone.name)
        chains.append((coords,names,radius*scale))
    bpy.ops.object.mode_set(mode='OBJECT')
    for coords,names,r in chains:
        verts=[];faces=[];weights=[]
        axis=(coords[-1]-coords[0]).normalized()
        u=axis.cross(Vector((0,0,1))).normalized()
        w=axis.cross(u)
        steps=len(names)*4
        for j in range(steps+1):
            k=min(j//4,len(names)-1);s=j/4-k
            center=coords[k].lerp(coords[k+1],s)
            rad=r*(1-.18*j/steps)*(.55 if j==steps else 1)
            for l in range(10):
                angle=math.tau*l/10
                verts.append(center+rad*(math.cos(angle)*u+math.sin(angle)*w))
                weights.append(j/4)
                t=j*10+l;h=j*10+(l+1)%10
                if j:faces.append((t-10,h-10,h,t))
        faces.extend([tuple(reversed(range(10))),tuple(range(steps*10,steps*10+10))])
        mesh=bpy.data.meshes.new(names[0])
        mesh.from_pydata(verts,[],faces)
        obj=bpy.data.objects.new(names[0],mesh)
        scene.collection.objects.link(obj)
        mesh.materials.append(mat)
        for f in mesh.polygons:f.use_smooth=True
        groups=[obj.vertex_groups.new(name=n) for n in names]
        for j,t in enumerate(weights):
            for k,g in enumerate(groups):
                wt=max(0,1-abs(max(.5,min(t,len(names)-.5))-k-.5))
                if wt:g.add([j],wt,'REPLACE')
        obj.modifiers.new('Skin','ARMATURE').object=arm
        obj.modifiers.new('Round tips','SUBSURF').levels=1
    for frame,angle in [(1,0),(20,.14),(40,0)]:
        for coords,names,r in chains:
            for name in names:
                bone=arm.pose.bones[name]
                bone.rotation_mode='XYZ'
                bone.rotation_euler.x=angle
                bone.keyframe_insert(data_path='rotation_euler',frame=frame)
    scene.frame_end=40
    scene.frame_set(1)
    arm.hide_set(True)
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            space=area.spaces.active
            space.overlay.show_overlays=False
            space.shading.color_type='TEXTURE'
            view=space.region_3d
            view.view_rotation=Quaternion((1,0,0),math.pi/2)
            view.view_location=pt(0,500,0)
            view.view_distance=3.35
            view.view_perspective='ORTHO'
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'Maya-study.blend'))
    return str(len(arm.data.bones))+' bones'
try:
    result=run()
except Exception:
    result=traceback.format_exc()
(out/'study-log.txt').write_text(result)
