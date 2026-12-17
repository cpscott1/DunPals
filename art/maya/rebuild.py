ring=[[-155.48043823242188, 460.4662170410156, 84.25874328613281], [-154.76805114746094, 469.2808532714844, 80.7440414428711], [-154.20382690429688, 477.1070251464844, 75.43761444091797], [-155.62147521972656, 484.572509765625, 59.52836608886719], [-163.2721405029297, 489.1771240234375, 55.22325134277344], [-159.4916229248047, 486.2104187011719, 40.46269989013672], [-160.14755249023438, 478.71026611328125, 32.83913040161133], [-162.84719848632812, 472.21435546875, 33.73783493041992], [-160.35519409179688, 466.3441162109375, 35.32613754272461], [-156.58155822753906, 455.3037109375, 49.11008834838867], [-152.23025512695312, 452.6666259765625, 43.945838928222656], [-151.27235412597656, 445.1114196777344, 38.326663970947266], [-154.79733276367188, 433.2096252441406, 39.10444259643555], [-157.40570068359375, 428.8020324707031, 42.2261848449707], [-159.82553100585938, 423.9996337890625, 45.00603485107422], [-161.6478729248047, 421.7074279785156, 49.44805908203125], [-162.82467651367188, 422.09564208984375, 57.7231559753418], [-161.21372985839844, 424.9842529296875, 59.909507751464844], [-160.51095581054688, 425.68365478515625, 63.82838821411133], [-159.08657836914062, 427.7571105957031, 69.44429016113281], [-158.13002014160156, 430.90106201171875, 72.2381820678711], [-156.5959930419922, 435.41534423828125, 72.19441223144531], [-154.5884246826172, 439.8817138671875, 77.50746154785156], [-152.46163940429688, 444.4936828613281, 78.97920227050781], [-150.02598571777344, 451.2084655761719, 78.47220611572266], [-150.73880004882812, 456.4678039550781, 82.99374389648438]]
import bpy,bmesh,math,traceback
from mathutils import Vector as V
from pathlib import Path
out=Path('/Users/cameronperry/Downloads/meshy-roblox-mcp/rift/art/maya')
def run():
    C=bpy.context
    scene=bpy.data.scenes.new('Maya • relaxed hand')
    C.window.scene=scene
    bpy.ops.import_scene.gltf(filepath=str(out.parent.parent/'trainers/rigged/maya.glb'),merge_vertices=True)
    body=next(o for o in scene.objects if o.type=='MESH' and len(o.data.vertices)>5000)
    arm=next(o for o in scene.objects if o.type=='ARMATURE')
    arm.animation_data_clear()
    for b in arm.pose.bones:b.matrix_basis.identity()
    C.view_layer.update()
    scale=.00190110944
    origin=V((.000800925,-.0005231,-.95114744))
    def pt(x,y,z):return origin+V((x,-z,y))*scale
    def pos(v):
        x,z,y=(body.matrix_world@v.co-origin)/scale
        return V((x,y,-z))
    bm=bmesh.new()
    bm.from_mesh(body.data)
    bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.0000001)
    points=[min(bm.verts,key=lambda v:(body.matrix_world@v.co-pt(*r)).length) for r in ring]
    edges=[bm.edges.get((a,b)) for a,b in zip(points,points[1:]+points[:1])]
    bmesh.ops.split_edges(bm,edges=edges)
    border={e for e in bm.edges if e.is_boundary}
    assert len(border)==52,len(border)
    group={next(iter(border))}
    for _ in ring:group.update([a for g in list(group) for v in g.verts for a in v.link_edges if a.is_boundary])
    def side(es):
        vs={v for e in es for v in e.verts}
        return sum(pos(a.other_vert(v)).x-pos(v).x for v in vs for a in v.link_edges if a.other_vert(v) not in vs)
    hand=min([group,border-group],key=side)
    cloth=border-hand
    lining=bpy.data.materials.new('Olive lining')
    lining.diffuse_color=(.10,.081,.047,1)
    body.data.materials.append(lining)
    def cap(edges):
        faces=bmesh.ops.holes_fill(bm,edges=list(edges))['faces']
        for f in faces:f.material_index=len(body.data.materials)-1
        bmesh.ops.triangulate(bm,faces=faces)
    cap(cloth)
    old={v for e in hand for v in e.verts}
    frontier=old.copy()
    while frontier:
        frontier={e.other_vert(v) for v in frontier for e in v.link_edges}-old
        frontier={v for v in frontier if (pos(v)-V((-190,482,46))).dot(V((.6,-.7,.6)))>7}
        old.update(frontier)
    assert 30<len(old)<320,len(old)
    bmesh.ops.delete(bm,geom=list(old),context='VERTS')
    bmesh.ops.delete(bm,geom=[e for e in bm.edges if e.is_wire],context="EDGES")
    for _ in range(12):
        bad=[v for v in bm.verts if sum(e.is_boundary for e in v.link_edges)>2]
        if not bad:break
        bmesh.ops.delete(bm,geom=bad,context="VERTS")
        bmesh.ops.delete(bm,geom=[e for e in bm.edges if e.is_wire],context="EDGES")
    border=[e for e in bm.edges if e.is_boundary]
    center=bm.verts.new(sum((e.verts[0].co for e in border),V())/len(border))
    weights=bm.verts.layers.deform.verify()
    center[weights][body.vertex_groups['RightHand'].index]=1
    cuff=bpy.data.materials.new('Coral cuff')
    cuff.diffuse_color=(.52,.135,.094,1)
    body.data.materials.append(cuff)
    for e in border:
        loop=e.link_loops[0]
        bm.faces.new((loop.link_loop_next.vert,loop.vert,center)).material_index=len(body.data.materials)-1
    assert all(e.is_manifold for e in bm.edges),[tuple(pos(e.verts[0])) for e in bm.edges if not e.is_manifold][:6]
    bm.to_mesh(body.data);bm.free()
    bpy.ops.object.select_all(action='DESELECT')
    arm.select_set(True);C.view_layer.objects.active=arm
    bpy.ops.object.mode_set(mode='EDIT')
    bones=arm.data.edit_bones
    vertices=[];faces=[];paths=[]
    def loft(rows,label=None):
        centers=[pt(*row[:3]) for row in rows]
        base=len(vertices)
        for i,(_,_,_,width,thickness) in enumerate(rows):
            axis=(centers[min(i+1,len(rows)-1)]-centers[max(i-1,0)]).normalized()
            side=axis.cross(V((0,0,1))).normalized()
            up=side.cross(axis)
            for j in range(16):
                a=j*math.tau/16
                vertices.append(centers[i]+scale*(side*thickness*math.cos(a)+up*width*math.sin(a)))
                k=base+16*i+j;l=base+16*i+(j+1)%16
                if i:faces.append((k-16,k,l,l-16))
        faces.extend([tuple(range(base,base+16)),tuple(reversed(range(len(vertices)-16,len(vertices))))])
        if label:
            parent=bones['RightHand']
            for j in range(2 if label=='Thumb' else 3):
                bone=bones.new('Right'+label+str(j+1))
                bone.parent=parent
                bone.head=arm.matrix_world.inverted()@centers[j+1]
                bone.tail=arm.matrix_world.inverted()@centers[j+2]
                paths.append((bone.name,centers[j+1],centers[j+2],j))
                parent=bone
    loft([(-198,488,36,17,14),(-190,478,52,23,18),(-182,469,70,26,17),(-173,462,90,29,15),(-160,455,111,28,12),(-151,451,122,23,9),(-146,449,127,15,5)])
    for name,a,b,c,d,e,r in [
        ('Index',(-168,474,105),(-155,474,121),(-141,473,136),(-128,467,145),(-119,462,150),7.0),
        ('Middle',(-166,462,106),(-154,459,123),(-138,454,140),(-124,448,150),(-114,442,154),7.2),
        ('Ring',(-167,450,104),(-155,444,122),(-141,438,138),(-128,432,148),(-121,427,153),7.2),
        ('Little',(-170,440,99),(-160,431,114),(-149,425,129),(-140,421,140),(-135,416,145),6.2)]:
        tip=V(e)+(V(e)-V(d)).normalized()*3
        loft([(*p,r*t,r*t*.87) for p,t in zip([a,b,c,d,e,tip],[1.2,1.02,.88,.82,.69,.38])],name)
    loft([(-185,473,74,12,11),(-174,481,87,10,10),(-159,485,102,8,8),(-146,484,114,6,6),(-142,482,117,2,2)],'Thumb')
    bpy.ops.object.mode_set(mode='OBJECT')
    mesh=bpy.data.meshes.new('Continuous hand')
    mesh.from_pydata(vertices,[],faces)
    obj=bpy.data.objects.new('Right hand',mesh)
    scene.collection.objects.link(obj)
    arm.select_set(False);obj.select_set(True);C.view_layer.objects.active=obj
    mat=bpy.data.materials.new('Maya skin')
    mat.diffuse_color=(.555,.226,.119,1);mat.roughness=.75
    mesh.materials.append(mat)
    mesh.remesh_voxel_size=.0021
    bpy.ops.object.voxel_remesh()
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.vertices_smooth(factor=.8,repeat=9)
    bpy.ops.object.mode_set(mode='OBJECT')
    bpy.ops.object.shade_smooth()
    mesh=obj.data
    groups={name:obj.vertex_groups.new(name=name) for name in ['RightHand']+[p[0] for p in paths]}
    for v in mesh.vertices:
        scores=[]
        for name,a,b,j in paths:
            axis=b-a
            t=(v.co-a).dot(axis)/axis.length_squared
            dist=(v.co-a-axis*max(0,min(1,t))).length/scale
            scores.append((math.exp(-.036*dist**2),name))
        palm=max(0,min(1,(121-(origin.y-v.co.y)/scale)/14))
        if v.co.z>pt(0,480,0).z:palm=max(0,min(1,(89-(origin.y-v.co.y)/scale)/10))
        scores.sort(reverse=True)
        total=sum(s for s,n in scores[:3])
        groups['RightHand'].add([v.index],palm,'REPLACE')
        for score,name in scores[:3]:
            groups[name].add([v.index],(1-palm)*score/max(total,1e-36),'REPLACE')
    import numpy as np
    w=np.zeros((len(mesh.vertices),len(groups)))
    for v in mesh.vertices:
        for g in v.groups:w[v.index,g.group]=g.weight
    a,b=np.array([tuple(e.vertices) for e in mesh.edges]).T
    a,b=np.r_[a,b],np.r_[b,a]
    for _ in range(6):
        avg=np.zeros_like(w)
        np.add.at(avg,a,w[b])
        w=.25*w+.75*avg/np.bincount(a)[:,None]
    obj.vertex_groups.clear()
    gs=[obj.vertex_groups.new(name=n) for n in groups]
    for i,row in enumerate(w):
        top=row.argsort()[-4:]
        for k in top:
            if row[k]>0:gs[k].add([i],float(row[k]/row[top].sum()),'REPLACE')
    obj.modifiers.new('Rig','ARMATURE').object=arm
    obj.modifiers.new('Preview','DECIMATE').ratio=.22
    for frame,angle in [(1,0),(20,.075),(40,0)]:
        for name,a,b,j in paths:
            bone=arm.pose.bones[name]
            bone.rotation_mode='XYZ';bone.rotation_euler.x=angle*(j+1)*.45
            bone.keyframe_insert(data_path='rotation_euler',frame=frame)
    scene.frame_end=40;scene.frame_set(1);arm.hide_set(True)
    return str((len(old),len(arm.data.bones),len(mesh.vertices)))
try:result=run()
except Exception:result=traceback.format_exc()
(out/'rebuild-log.txt').write_text(result)
