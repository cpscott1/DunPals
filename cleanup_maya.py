"""Local hand cleanup for the original Maya GLB. Run before rig_residents.py."""
from pathlib import Path
import json
import numpy as np

root = Path(__file__).resolve().parent
dst = root / 'art/maya'
dst.mkdir(parents=True, exist_ok=True)
raw = bytearray((root/'trainers/maya.glb').read_bytes())
end = 20 + int.from_bytes(raw[12:16], 'little')
doc = json.loads(raw[20:end])
prim, = doc['meshes'][0]['primitives']

def array(key, dim):
    a = doc['accessors'][key]
    view = doc['bufferViews'][a['bufferView']]
    assert 'byteStride' not in view
    offset = end+8+view.get('byteOffset',0)+a.get('byteOffset',0)
    return np.frombuffer(raw, {5126:'<f4',5125:'<u4',5123:'<u2'}[a['componentType']],
                         a['count']*dim, offset).reshape(-1,dim)

attr = prim['attributes']
p = array(attr['POSITION'],3)
n = array(attr['NORMAL'],3)
uv = array(attr['TEXCOORD_0'],2)
idx = array(prim['indices'],1).reshape(-1,3)
origin = (p.min(0)+p.max(0))/2
origin[1] = p[:,1].min()
height = np.ptp(p[:,1])
original, ids = np.unique(p.astype(float),axis=0,return_inverse=True)
ids = ids.ravel()
v = (original-origin)/height
faces = ids[idx]
edges, count = np.unique(np.sort(np.vstack([faces[:,[i,(i+1)%3]] for i in range(3)]),1),axis=0,return_counts=True)
assert np.all(count==2)
a,b = np.vstack([edges,edges[:,::-1]]).T
degree = np.bincount(a)
def ramp(t):
    t = np.clip(t,0,1)
    return t*t*(3-2*t)

x,y,z = v.T
wave = ramp((x-.13)/.02)*ramp((y-.62)/.025)*ramp((z-.104)/.025)
hip = ramp(1-np.linalg.norm((v-[-.154,.462,.075])/[.041,.045,.035],axis=1))
q = v.copy()
for step in [.18,-.15]:
    avg = np.stack([np.bincount(a,w[b])/degree for w in q.T],1)
    q += step*(wave+.55*hip)[:,None]*(avg-q)
# Spread the distal fingers continuously across their shared webbing.
q[:,1] += wave*ramp((x-.195)/.045)*.003*np.tanh((y-.672)/.012)

def normals(points):
    u,w,t = points[faces].transpose(1,0,2)
    cross = np.cross(w-u,t-u)
    accum = np.zeros_like(points)
    for k in faces.T:
        np.add.at(accum,k,cross)
    return cross,accum/np.maximum(np.linalg.norm(accum,axis=1,keepdims=True),1e-14)

q[(v==v.max(0))|(v==v.min(0))] = v[(v==v.max(0))|(v==v.min(0))]
p[:] = (q*height+origin)[ids]
q = (p[np.unique(ids,return_index=True)[1]].astype(float)-origin)/height
f0,m0 = normals(v)
f1,m1 = normals(q)
assert np.all((f0*f1).sum(1)>0)
assert len(np.unique(p,axis=0))==len(v)
assert np.array_equal(p.min(0),original.min(0)) and np.array_equal(p.max(0),original.max(0))
delta = (m1-m0)[ids]
mask = np.any(delta!=0,axis=1)
adjusted = n[mask]+delta[mask]
n[mask] = adjusted/np.linalg.norm(adjusted,axis=1,keepdims=True)
mat = doc['materials'][prim['material']]['pbrMetallicRoughness']
im = doc['images'][doc['textures'][mat['baseColorTexture']['index']]['source']]
view = doc['bufferViews'][im['bufferView']]
start = end+8+view.get('byteOffset',0)
tex = 'maya-color.'+im['mimeType'].split('/')[-1]
(dst/tex).write_bytes(raw[start:start+view['byteLength']])
(dst/'Maya-clean.mtl').write_text('newmtl Maya\nKd 1 1 1\nmap_Kd '+tex+'\n')
with (dst/'Maya-clean.obj').open('w') as out:
    out.write('mtllib Maya-clean.mtl\no Maya\n')
    for tag,data in [('v',q),('vt',np.c_[uv[:,0],1-uv[:,1]]),('vn',n)]:
        np.savetxt(out,data,fmt=tag+' '+' '.join(['%.10g']*data.shape[1]))
    out.write('usemtl Maya\n')
    for tri in idx:
        out.write('f '+' '.join(f'{ids[i]+1}/{i+1}/{i+1}' for i in tri)+'\n')
(dst/'Maya-clean.glb').write_bytes(raw)
print(len(faces),len(v),np.count_nonzero(wave),np.count_nonzero(hip),np.linalg.norm(q-v,axis=1).max())
