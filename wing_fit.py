"""Seat the hidden wing bases inside Shadow Puff without moving the tips."""
from array import array
from base64 import b64decode,b64encode
def seat_wings(model):
    p=array('f',b64decode(model['mesh'][0]))
    idx=array('I',b64decode(model['mesh'][3]))
    h=model['hi'][1]-model['lo'][1]
    center=[(a+b)*.5 for a,b in zip(model['lo'],model['hi'])]
    center[1]=model['lo'][1]
    parent=list(range(len(p)//3))
    seen={}
    def root(k):
        while parent[k]!=k:
            parent[k]=parent[parent[k]]
            k=parent[k]
        return k
    for i in range(len(parent)):
        parent[i]=seen.setdefault(tuple(p[3*i:3*i+3]),i)
    for i in range(0,len(idx),3):
        a,b,c=idx[i:i+3]
        parent[root(b)]=root(a)
        parent[root(c)]=root(a)
    pieces={}
    for i in range(len(parent)):
        pieces.setdefault(root(i),[]).append(i)
    found=0
    for part in pieces.values():
        ys=[(p[3*k+1]-center[1])/h for k in part]
        if min(ys)<.5 or max(ys)<.95:continue
        found+=1
        sign=1 if p[3*part[0]]>center[0] else -1
        for k in part:
            distance=sign*((p[3*k]-center[0])/h+.027)
            t=max(0,min(1,(.49-distance)/.205))
            w=t*t*(3-2*t)
            p[3*k]-=sign*h*.096*w
            p[3*k+1]-=h*.053*w
            p[3*k+2]+=h*.055*w
            span=max(0,min(1,(distance-.25)/.37))
            p[3*k+2]-=h*(.08*span+.067*4*span*(1-span))
    assert found==2
    model['mesh'][0]=b64encode(p.tobytes()).decode()
    # Reassign body faces that sampled the original baked pink markings.
    import json
    from pathlib import Path
    faces=json.loads(Path(__file__).with_name('shadow-material.json').read_text())
    n=array('f',b64decode(model['mesh'][1]))
    uv=array('f',b64decode(model['mesh'][2]))
    copies={}
    for face in faces:
        for j in range(3*face,3*face+3):
            k=idx[j]
            if k not in copies:
                copies[k]=len(p)//3
                p.extend(p[3*k:3*k+3])
                n.extend(n[3*k:3*k+3])
                uv.extend((.502575,.762694))
            idx[j]=copies[k]
    model['mesh']=[b64encode(v.tobytes()).decode() for v in (p,n,uv,idx)]
