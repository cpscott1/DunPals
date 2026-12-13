"""Adapt the existing sculpt to resident proportions without altering its source."""
import numpy as np, json,struct
from pathlib import Path
here=Path(__file__).parent
raw=(here.parent/'output/models/dunpals/Mr-Cam-Refined.glb').read_bytes()
k=20+int.from_bytes(raw[12:16],'little')
doc=json.loads(raw[20:k]);buf=bytearray(raw[k+8:])
def attr(n):
 a=doc['accessors'][doc['meshes'][0]['primitives'][0]['attributes'][n]]
 return a,np.frombuffer(buf,'<f4',3*a['count'],doc['bufferViews'][a['bufferView']].get('byteOffset',0)).reshape(-1,3)
a,p=attr('POSITION');_,norm=attr('NORMAL')
h=np.ptp(p[:,1]);y=p[:,1].copy()/h
# Compress the cap and head as one unit. Extend the trouser legs above the shoes.
def warp(y):
 height=np.interp(y,[0,.109,.265,.355,.58,.646,1],[0,.085,.33,.431,.659,.716,1])
 scale=np.interp(y,[0,.10,.26,.43,.58,.65,1],[.78,.78,.74,.745,.76,.802,.802])
 return height,scale
height,scale=warp(y)
u,v=warp(y+.0001);l,r=warp(y-.0001)
norm[:,0]/=scale;norm[:,2]/=scale
norm[:,1]=(norm[:,1]*.0002-(v-r)*(p[:,0]*norm[:,0]+p[:,2]*norm[:,2])/h)/(u-l)
norm/=np.maximum(np.linalg.norm(norm,axis=1,keepdims=True),1e-8)
p[:,0]*=scale;p[:,2]*=scale;p[:,1]=height*h
a.update(min=p.min(0).tolist(),max=p.max(0).tolist())
j=json.dumps(doc).encode();j+=b' '*(-len(j)%4)
pack=lambda x:struct.pack('<I',x)
(here/'npc/mentor.glb').write_bytes(b'glTF'+pack(2)+pack(28+len(j)+len(buf))+pack(len(j))+b'JSON'+j+pack(len(buf))+b'BIN\0'+buf)
