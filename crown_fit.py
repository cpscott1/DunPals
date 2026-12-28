"""Clean up the Crown Regent's surface. The saved model in models/ is never changed.

His reference picture had part of a second staff at its right edge, so the model came with a
loose ball and holder floating by his left ear. A paper-thin flap also ran from his belly to his
left foot, and there was a pinhole behind his left wing. The points stay as they were. The paint
in art/boss is the same picture with one dark nick on the belly filled in."""
from base64 import b64decode,b64encode
from pathlib import Path
import struct
FLAP=.09  # A flap is two triangles on the same three points, longer than this (model heights).
def triangles(raw,size):return [t for t in struct.iter_unpack('<3'+('H' if size==2 else 'I'),raw)]
def clean(points,faces,height,listed=None):
    """Return the triangles to keep. `listed` is a lighter list over the same points."""
    where=[points[k] for k in range(len(points))];seen={};same=[seen.setdefault(tuple(round(v,5) for v in p),i) for i,p in enumerate(where)]
    parent=list(range(len(points)))
    def root(k):
        while parent[k]!=k:parent[k]=parent[parent[k]];k=parent[k]
        return k
    for i,s in enumerate(same):parent[i]=s
    for a,b,c in faces:parent[root(b)]=root(a);parent[root(c)]=root(a)
    count={}
    for f in faces:count[root(f[0])]=count.get(root(f[0]),0)+1
    body=max(count,key=count.get);twins={}
    for f in faces:twins.setdefault(tuple(sorted(same[k] for k in f)),[]).append(f)
    far=lambda f:max(sum((where[f[i]][j]-where[f[i-1]][j])**2 for j in range(3))**.5 for i in range(3))/height
    flap={k for k,v in twins.items() if len(v)>1 and far(v[0])>FLAP}
    keep=lambda f:root(f[0])==body and tuple(sorted(same[k] for k in f)) not in flap
    if listed is not None:return [f for f in listed if keep(f)]
    out=[f for f in faces if keep(f)]
    # Close what is still open. Each open edge is walked backward so the patch faces outward.
    edges={}
    for f in out:
        for i in range(3):edges[(same[f[i]],same[f[(i+1)%3]])]=(f[i],f[(i+1)%3])
    nxt={b:(a,edges[(a,b)][0]) for a,b in edges if (b,a) not in edges}
    while nxt:
        start=next(iter(nxt));loop=[];k=start
        while k in nxt:k,v=nxt.pop(k);loop.append(v)
        assert k==start and 3<=len(loop)<=8,'Unexpected opening'
        out+=[(loop[0],loop[i],loop[i+1]) for i in range(1,len(loop)-1)]
    return out
def fit_crown(model,listed=None):
    raw=b64decode(model['mesh'][0]);points=list(struct.iter_unpack('<3f',raw));size=model.get('indexBytes') or 4
    faces=triangles(b64decode(model['mesh'][3]),size);height=model['hi'][1]-model['lo'][1]
    light=None if listed is None else clean(points,faces,height,listed)
    good=clean(points,faces,height);removed=len(faces)-len(good)
    if removed>0:model['mesh'][3]=b64encode(b''.join(struct.pack('<3'+('H' if size==2 else 'I'),*f) for f in good)).decode()
    model['tex']='data:image/jpeg;base64,'+b64encode((Path(__file__).resolve().parent/'art/boss/CuddleCrown.jpg').read_bytes()).decode()
    return removed,len(points),len(good),light
