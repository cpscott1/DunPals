"""December 11 Cog Critter accessory, in normalized character coordinates."""
from math import cos, sin, tau
from array import array
from base64 import b64decode,b64encode

def fit_key(model):
    p,n,uv,idx=[array(t,b64decode(b)) for t,b in zip('fffI',model['mesh'])]
    h=model['hi'][1]-model['lo'][1]
    center=[(x+y)/2 for x,y in zip(model['lo'],model['hi'])]
    center[1]=model['lo'][1]
    # Find the isolated, undersized loop on the right rear shoulder.
    parent=list(range(len(p)//3))
    def root(i):
        while parent[i]!=i:
            parent[i]=parent[parent[i]]
            i=parent[i]
        return i
    seen={}
    for i in range(len(parent)):
        k=tuple(p[i*3:i*3+3])
        parent[i]=seen.setdefault(k,i)
    for i in range(0,len(idx),3):
        a,b,c=idx[i:i+3]
        parent[root(b)]=root(a)
        parent[root(c)]=root(a)
    parts={}
    for i in range(len(parent)):
        parts.setdefault(root(i),[]).append(i)
    old=[k for k,v in parts.items() if all(p[3*j]>center[0]+.07*h and p[3*j+2]<center[2]-.08*h for j in v)]
    if len(old)!=1: raise ValueError('Unexpected Cog Critter accessory layout')
    idx=array('I',(j for j in idx if root(j)!=old[0]))
    # Shaft slopes up toward the rear. Its loops lie in the side-view plane.
    def vertex(x,y,z,nx,ny,nz,tone):
        c,s=cos(.21),sin(.21)
        xyz=x,.48+y*c-z*s,-.132+y*s+z*c
        p.extend(center[i]+h*q for i,q in enumerate(xyz))
        n.extend((nx,ny*c-nz*s,ny*s+nz*c))
        uv.extend((-2,tone))
    def strip(rows,cols,func):
        start=len(p)//3
        for i in range(rows+1):
            for j in range(cols+1):
                func(i/rows,j*tau/cols)
                if i and j:
                    b=start+i*(cols+1)+j
                    idx.extend((b-cols-2,b-cols-1,b,b-cols-2,b,b-1))
    for z,Z,r,R,tone in [(0,-.045,.060,.060,.27),(-.045,-.055,.060,.046,.58),
                         (-.055,-.074,.046,.046,.36),(-.074,-.145,.028,.034,.48),
                         (-.145,-.166,.034,.056,.32),(-.166,-.211,.056,.051,.4),
                         (-.211,-.227,.051,0,.35)]:
        def shaft(t,a):
            radius=r+(R-r)*t
            vertex(radius*cos(a),radius*sin(a),z+(Z-z)*t,cos(a),sin(a),0,tone)
        strip(1,20,shaft)
    for side in (-1,1):
        def loop(t,a):
            b=t*tau
            radius=.049+.016*cos(a)
            vertex(.016*sin(a),side*.052+radius*cos(b),-.205+radius*sin(b),
                   sin(a),cos(a)*cos(b),cos(a)*sin(b),.44)
        strip(32,10,loop)
    model['mesh']=[b64encode(a.tobytes()).decode() for a in (p,n,uv,idx)]
