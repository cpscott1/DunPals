ring=[[-155.48043823242188, 460.4662170410156, 84.25874328613281], [-154.76805114746094, 469.2808532714844, 80.7440414428711], [-154.20382690429688, 477.1070251464844, 75.43761444091797], [-155.62147521972656, 484.572509765625, 59.52836608886719], [-163.2721405029297, 489.1771240234375, 55.22325134277344], [-159.4916229248047, 486.2104187011719, 40.46269989013672], [-160.14755249023438, 478.71026611328125, 32.83913040161133], [-162.84719848632812, 472.21435546875, 33.73783493041992], [-160.35519409179688, 466.3441162109375, 35.32613754272461], [-156.58155822753906, 455.3037109375, 49.11008834838867], [-152.23025512695312, 452.6666259765625, 43.945838928222656], [-151.27235412597656, 445.1114196777344, 38.326663970947266], [-154.79733276367188, 433.2096252441406, 39.10444259643555], [-157.40570068359375, 428.8020324707031, 42.2261848449707], [-159.82553100585938, 423.9996337890625, 45.00603485107422], [-161.6478729248047, 421.7074279785156, 49.44805908203125], [-162.82467651367188, 422.09564208984375, 57.7231559753418], [-161.21372985839844, 424.9842529296875, 59.909507751464844], [-160.51095581054688, 425.68365478515625, 63.82838821411133], [-159.08657836914062, 427.7571105957031, 69.44429016113281], [-158.13002014160156, 430.90106201171875, 72.2381820678711], [-156.5959930419922, 435.41534423828125, 72.19441223144531], [-154.5884246826172, 439.8817138671875, 77.50746154785156], [-152.46163940429688, 444.4936828613281, 78.97920227050781], [-150.02598571777344, 451.2084655761719, 78.47220611572266], [-150.73880004882812, 456.4678039550781, 82.99374389648438]]
import bpy,bmesh,math,traceback
from mathutils import Vector as V
from pathlib import Path
out=Path('/Users/cameronperry/Downloads/meshy-roblox-mcp/rift/art/maya')
def run():
    C=bpy.context
    scene=bpy.data.scenes.new('Maya • fuller wave')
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
    # Trim the raised hand at its cuff, leaving the sleeve UVs untouched.
    wave=[v for v in bm.verts if (lambda x,y,z: x>108 and z>100 and .60*(x-151)+.80*(y-587)>6)(*pos(v))]
    assert 100<len(wave)<650,len(wave)
    bmesh.ops.delete(bm,geom=wave,context='VERTS')
    for _ in range(10):
        bmesh.ops.delete(bm,geom=[e for e in bm.edges if e.is_wire],context='EDGES')
        bad=[v for v in bm.verts if sum(e.is_boundary for e in v.link_edges)>2]
        if not bad:break
        bmesh.ops.delete(bm,geom=bad,context='VERTS')
    border=[e for e in bm.edges if e.is_boundary]
    inv=body.matrix_world.inverted()
    for v in {v for e in border for v in e.verts}:
        r=pos(v)-V((150,587,140))
        axis=V((.617,.787,.055)).normalized()
        r-=axis*r.dot(axis)
        v.co=inv@pt(*(V((150,587,140))+r.normalized()*23+axis*5))
    center=bm.verts.new(sum((e.verts[0].co for e in border),V())/len(border))
    weights=bm.verts.layers.deform.verify()
    center[weights][body.vertex_groups['LeftHand'].index]=1
    cuff=bpy.data.materials.new('Coral cuff')
    cuff.diffuse_color=(.52,.135,.094,1)
    body.data.materials.append(cuff)
    for e in border:
        loop=e.link_loops[0]
        bm.faces.new((loop.link_loop_next.vert,loop.vert,center)).material_index=len(body.data.materials)-1

    assert all(e.is_manifold for e in bm.edges)
    bm.to_mesh(body.data);bm.free()
    bpy.ops.object.select_all(action='DESELECT')
    arm.select_set(True);C.view_layer.objects.active=arm
    skin=bpy.data.materials.new('Maya skin • hands')
    skin.diffuse_color=(.54,.215,.112,1)
    skin.roughness=.7
    def model(side):
        hip=side=='Right'
        wrist=side+'Hand'
        X=V((-.24,-.965,-.10) if hip else (.787,-.617,0)).normalized()
        Y=V((.69,-.26,.69) if hip else (.617,.787,.055)).normalized()
        Z=X.cross(Y).normalized()
        X=Y.cross(Z).normalized()
        if hip:Z.negate()
        def world(x,y,z):
            if hip:
                # Wrap the resting fingers over the outside curve of the hip.
                t=max(0,y-53)
                point=V((-192,479,49))+X*x+Y*y+Z*z+V((.0019*t*t,0,-.0025*t*t))+V((-12,0,12))*math.sin(max(0,y)*math.pi/132)+V((0,0,46))*min(1,max(0,(y-2)/93))
            else:
                # Blend outward from the original cuff, keeping the webbing clear.
                u=max(0,min(1,(y-5)/35))
                u=u*u*(3-2*u)
                f=max(0,min(1,(y-61)/22))
                width=1+u*(.113-.06*f)*min(1,34/max(1,abs(x)))
                point=V((150,587,140))+X*(x*width)+Y*y+Z*(z*(1+.24*u))
            return pt(*point)
        verts=[];faces=[];weights=[];paths=[]
        def add(x,y,z,weight=None):
            verts.append(world(x,y,z));weights.append(weight or {wrist:1})
            return len(verts)-1
        def bridge(a,b):
            assert len(a)==len(b)
            for i in range(len(a)):faces.append((a[i-1],a[i],b[i],b[i-1]))
        # Palm cross-sections. Four shared web edges, separate pads and dorsal arch.
        rows=[]
        for j,(y,width,depth,offset) in enumerate([(-11,18,15,0),(5,18.5,14,0),(20,24,14,0),(38,29,12,0),(52,30,10,0),(61,30,9,0)]):
            row={}
            for i in range(9):
                for k in (-1,0,1):
                    if k==0 and i not in (0,8) and not (j==5 and i%2==0):continue
                    u=(i-4)/4
                    arch=(1-.32*u*u)
                    base=(1 if k==1 else 0)*math.exp(-((u+.57)**2)*8-((y-28)/22)**2)*6
                    yy=y+([1,2,1,4,1,0,-3,-5,-9][i] if j==5 else 0)
                    row[i,k]=add(width*u+offset,yy,k*depth*arch+base+u*u*3)
            if rows:
                for i in range(8):
                    for k in (-1,1):faces.append((rows[-1][i,k],rows[-1][i+1,k],row[i+1,k],row[i,k]))
                for i in (0,8):
                    if i==0 and j in (2,3):continue
                    for k in (-1,0):faces.append((rows[-1][i,k],rows[-1][i,k+1],row[i,k+1],row[i,k]))
            rows.append(row)
        faces.append(tuple([rows[0][i,-1] for i in range(9)]+[rows[0][8,0]]+[rows[0][i,1] for i in reversed(range(9))]+[rows[0][0,0]]))
        circle=[(-.80,-.80),(0,-1.08),(.80,-.80),(1.08,0),(.80,.80),(0,1.08),(-.80,.80),(-1.08,0)]
        def close(r):
            mid=len(verts)
            verts.append(sum((verts[n] for n in r),V())/8);weights.append(weights[r[0]])
            for i in (0,2,4,6):faces.append((r[i],r[i+1],r[(i+2)%8],mid))
        for d,(label,length,radius) in enumerate([('Index',50,7.6),('Middle',56,7.9),('Ring',48,7.5),('Little',37,6.7)]):
            if hip:length*=.84
            i=2*d
            prev=[rows[-1][i+a,k] for a,k in [(0,-1),(1,-1),(2,-1),(2,0),(2,1),(1,1),(0,1),(0,0)]]
            name=side+label
            spread=([-3,-1,2,6] if hip else [-14,-4,6,19])[d]
            def axis(t):
                return (-22.5+15*d+spread*t,61+[1,2,-1,-6][d]+length*t,1+(.5*d)+(-2*t+ (5 if hip else 9)*t*t))
            paths.append((name,[world(*axis(t)) for t in [0,.43,.74,1]]))
            for t,factor in [(.10,1),(.29,.91),(.4,1),(.46,.97),(.57,.85),(.71,.91),(.77,.86),(.88,.79),(.96,.72),(1,.31)]:
                a,b,c=axis(t)
                m=min(1,max(0,(t-.32)/.22));n=min(1,max(0,(t-.64)/.20))
                weight={name+'1':1-m,name+'2':m-n,name+'3':n}
                if t==.10:weight={wrist:.32,name+'1':.68}
                r=min(7.05,radius*.92)*factor
                if not hip:r*=1+.105*min(1,t/.35)
                loop=[add(a+u*r,b-u*r*spread/length,c+w*r*.90,weight) for u,w in circle]
                bridge(prev,loop);prev=loop
            close(prev)
        # The thenar pad replaces four side quads. Rotate the thumb toward the palm.
        prev=[rows[j][0,k] for j,k in [(1,-1),(2,-1),(3,-1),(3,0),(3,1),(2,1),(1,1),(1,0)]]
        thumb=side+'Thumb'
        centers=[(-30,22,4,13.8),(-37,26,8,12.5),(-44,31,11,10.1),(-50,37,13,8.6),(-55,42,14,8.7),(-61,46,15,7.7),(-67,49,16,6.5),(-71,50,17,2.8)]
        if hip:centers=[(-30,24,3,13),(-34,31,6,12),(-37,39,9,10),(-39,46,12,9),(-40,53,15,8.7),(-41,60,18,7.8),(-42,67,20,6.2),(-43,71,21,3.1)]
        paths.append((thumb,[world(*centers[j][:3]) for j in (0,4,7)]))
        for j,(a,b,c,r) in enumerate(centers):
            ang=([.06,.3,.62,.94,1.19,1.37,1.42,1.45] if hip else [.04,.26,.55,.75,.76,.59,.36,.22])[j]
            p=[.75,.38,.08,0,0,0,0,0][j];q=[0,0,0,.18,.55,.93,1,1][j]
            if not hip:r*=1.055
            loop=[add(a+u*r*math.sin(ang),b+u*r*math.cos(ang),c+w*r*.86,{wrist:p,thumb+'1':1-p-q,thumb+'2':q}) for u,w in circle]
            bridge(prev,loop);prev=loop
        close(prev)
        mesh=bpy.data.meshes.new(side+' hand • quads')
        mesh.from_pydata(verts,[],faces)
        cage=bmesh.new();cage.from_mesh(mesh)
        assert all(e.is_manifold for e in cage.edges)
        bmesh.ops.recalc_face_normals(cage,faces=list(cage.faces))
        if cage.calc_volume(signed=True)<0:bmesh.ops.reverse_faces(cage,faces=list(cage.faces))
        cage.to_mesh(mesh);cage.free()
        bpy.ops.object.mode_set(mode='EDIT')
        bones=arm.data.edit_bones
        for name,path in paths:
            parent=bones[wrist]
            for j,(a,b) in enumerate(zip(path,path[1:])):
                key=name+str(j+1)
                bone=bones.get(key) or bones.new(key)
                bone.use_connect=False;bone.parent=parent
                bone.head=arm.matrix_world.inverted()@a;bone.tail=arm.matrix_world.inverted()@b
                bone.align_roll(arm.matrix_world.inverted().to_3x3()@(world(0,0,1)-world(0,0,0)))
                parent=bone
        bpy.ops.object.mode_set(mode='OBJECT')
        obj=bpy.data.objects.new(side+' hand',mesh);scene.collection.objects.link(obj)
        mesh.materials.append(skin)
        # Dorsal nail beds follow the same subdivision and joint weights as the tips.
        nail=bpy.data.materials.new(side+' • nail beds')
        nail.diffuse_color=(.635,.298,.207,1)
        nail.roughness=.44
        mesh.materials.append(nail)
        for poly in mesh.polygons:
            indices=list(poly.vertices)
            if len(indices)!=4:continue
            for start in [123+81*d for d in range(4)]+[447]:
                local=[i-start for i in indices]
                if min(local)>=0 and all(i%8 in (0,1,2) for i in local) and min(local)//8 in ((4,5) if start==447 else (6,7)) and max(local)//8<=((6 if start==447 else 8)):
                    poly.material_index=1

        for poly in mesh.polygons:poly.use_smooth=True
        groups={}
        for i,wt in enumerate(weights):
            for name,value in wt.items():
                if value<=0:continue
                if name not in groups:groups[name]=obj.vertex_groups.new(name=name)
                groups[name].add([i],value,'REPLACE')
        obj.modifiers.new('Joints','ARMATURE').object=arm
        sub=obj.modifiers.new('Soft contours','SUBSURF');sub.levels=2;sub.render_levels=2
        for f,angle in [(1,0),(20,.055 if hip else .145),(40,0)]:
            for name,path in paths:
                for j in range(len(path)-1):
                    pb=arm.pose.bones[name+str(j+1)]
                    pb.rotation_mode='XYZ';pb.rotation_euler.x=angle*(.55 if j==0 else 1)
                    pb.keyframe_insert(data_path='rotation_euler',frame=f)
        return len(verts)
    first=model('Left')
    second=model('Right')
    scene.frame_end=40;scene.frame_set(1);arm.hide_set(True)
    from mathutils.bvhtree import BVHTree
    report=[]
    for frame in [1,10,20,30,40]:
        scene.frame_set(frame)
        graph=C.evaluated_depsgraph_get()
        def surface(o):
            m=o.evaluated_get(graph).data
            vs=[o.matrix_world@v.co for v in m.vertices]
            fs=[tuple(f.vertices) for f in m.polygons]
            return BVHTree.FromPolygons(vs,fs),vs,fs
        surface_body=surface(body)[0]
        for o in scene.objects:
            if not o.name.startswith(('Right hand','Left hand')):continue
            tree,vs,fs=surface(o)
            hit=tree.overlap(surface_body)
            xyz=[(vs[fs[i][0]]-origin)/scale for i,j in hit]
            report.append((len([1 for a,b in tree.overlap(tree) if a<b and set(fs[a]).isdisjoint(fs[b])]),frame,o.name,len(hit),[(round(min(v[k] for v in xyz)),round(max(v[k] for v in xyz))) for k in range(3)] if xyz else []))
    scene.frame_set(1)
    return str((first,second,len(arm.data.bones),report))
try:result=run()
except Exception:result=traceback.format_exc()
(out/'fullness-log.txt').write_text(result)
