import bpy, bmesh, json, struct
from math import sin, cos, pi, tau
from pathlib import Path
root=Path(__file__).parent
class Sculpture:
    def __init__(self):
        self.xyz, self.rgb, self.faces = [], [], []
    def point(self,x,y,z,c,light=1):
        self.xyz.append((x,y,z))
        self.rgb.append(tuple(max(0,min(255,round(v*light))) for v in c)+(255,))
        return len(self.xyz)-1
    def export(self,name):
        chunks, views, accessors = [],[],[]
        for data,fmt,kind,typ in [(self.xyz,'3f',5126,'VEC3'),(self.rgb,'4B',5121,'VEC4'),(self.faces,'3H',5123,'SCALAR')]:
            raw=b''.join(struct.pack('<'+fmt,*p) for p in data)
            views.append(dict(buffer=0,byteOffset=sum(map(len,chunks)),byteLength=len(raw)))
            chunks.append(raw+b'\0'*(-len(raw)%4))
            acc=dict(bufferView=len(views)-1,componentType=kind,type=typ,count=len(data)*(3 if kind==5123 else 1))
            if kind==5126:
                acc.update(min=list(map(min,zip(*data))),max=list(map(max,zip(*data))))
            if kind==5121: acc['normalized']=True
            accessors.append(acc)
        buf=b''.join(chunks)
        doc=dict(asset=dict(version='2.0',generator='DunPals Blender'),scene=0,scenes=[dict(nodes=[0])],
                 nodes=[dict(mesh=0,name=name)],meshes=[dict(primitives=[dict(attributes=dict(POSITION=0,COLOR_0=1),indices=2)])],
                 accessors=accessors,bufferViews=views,buffers=[dict(byteLength=len(buf))])
        j=json.dumps(doc).encode()
        j+=b' '*(-len(j)%4)
        (root/(name+'.glb')).write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(j)+len(buf),len(j),b'JSON')+j+struct.pack('<I4s',len(buf),b'BIN\0')+buf)
        print(name,len(self.faces))

bpy.ops.wm.read_factory_settings(use_empty=True)
stone='e4c399'
cream='f6dfb5'
gold='ecad50'
light='ffdc83'
teal='25787a'
dark='284054'
bronze='905333'
clay='bb7850'

def loft(rows,col):
    n=len(rows[0])
    start=len(verts)
    verts.extend((x,-z,y) for row in rows for x,y,z in row)
    faces.append(tuple(range(start,start+n)))
    for j in range(len(rows)-1):
        for i in range(n):
            a=start+n*j+i
            b=start+n*j+(i+1)%n
            faces.append((a,b,b+n,a+n))
    faces.append(tuple(range(len(verts)-n,len(verts))))
    colors.extend([col]*(len(faces)-len(colors)))

verts,faces,colors=[],[],[]
def finish(name):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    palette=list(dict.fromkeys(colors))
    for p,c in zip(mesh.polygons,colors): p.material_index=palette.index(c)
    bm=bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    bm.to_mesh(mesh)
    bm.free()
    mesh.update()
    mesh.calc_loop_triangles()
    out=Sculpture()
    lookup={}
    for t in mesh.loop_triangles:
        assert t.area>1e-10,(name,t.index)
        n=t.normal
        shade=round(.81+.17*n.z-.12*n.x-.08*n.y,2)
        col=bytes.fromhex(palette[t.material_index])
        tri=[]
        for k in t.vertices:
            x,y,z=mesh.vertices[k].co
            key=(k,col,shade)
            if key not in lookup: lookup[key]=out.point(x,z,-y,col,shade)
            tri.append(lookup[key])
        out.faces.append(tri)
    out.export(name)
    verts.clear()
    faces.clear()
    colors.clear()

def turn(x,z,profile,c,n=16):
    loft([[(x+r*cos(i*tau/n),y,z+r*sin(i*tau/n)) for i in range(n)] for y,r in profile],c)

def tile(path,y,h,c,b=.012):
    x,z=[sum(v)/len(path) for v in zip(*path)]
    loft([[(x+(u-x)*s,t,z+(v-z)*s) for u,v in path]
          for t,s in [(y,1),(h-b,1),(h,.965)]],c)

def block(x,z,w,d,y,h,c,angle=0,b=.012):
    path=[]
    for i in range(4):
        for a in (i*pi/2+.61,(i+1)*pi/2-.61):
            u=w*.5*max(-1,min(1,cos(a)*1.32))
            v=d*.5*max(-1,min(1,sin(a)*1.32))
            path.append((x+u*cos(angle)-v*sin(angle),z+u*sin(angle)+v*cos(angle)))
    tile(path,y,h,c,b)

def course(r,R,y,h,count,palette,gap=.002):
    for i in range(count):
        a=i*tau/count
        angles=[a+gap+(tau/count-2*gap)*j/4 for j in range(5)]
        tile([(rad*cos(t),rad*sin(t)) for rad,arc in [(r,angles),(R,angles[::-1])] for t in arc],
             y,h,palette[i%len(palette)],min(.009,(h-y)*.35))

