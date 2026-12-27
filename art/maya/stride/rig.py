"""Run with Blender's bundled Python. Input is an untouched Meshy GLB."""
from pathlib import Path
import numpy as np, json, struct, base64
root=Path(__file__).parent
import os, sys
trainer=os.environ.get('DUNPALS_STRIDE','maya')
if trainer!='maya':
 root=root.parents[1]/'strides'
 config=json.loads((root/'fits.json').read_text())[trainer]
raw=(root/(trainer+'-source.glb')).read_bytes()
end=20+int.from_bytes(raw[12:16],'little')
doc=json.loads(raw[20:end]);buf=bytearray(raw[end+8:])
pr=doc['meshes'][0]['primitives'][0];attr=pr['attributes']
def read(k,dim,dt='<f4'):
 a=doc['accessors'][k];v=doc['bufferViews'][a['bufferView']]
 return np.frombuffer(buf,dt,dim*a['count'],v.get('byteOffset',0)+a.get('byteOffset',0)).copy().reshape(-1,dim)
p=read(attr['POSITION'],3)
origin=(p.min(0)+p.max(0))/2;origin[1]=p[:,1].min();h=np.ptp(p[:,1])
x,y,z=((p-origin)/h).T
if __name__=='__main__':
 print(doc['nodes'],len(p))
 for height in np.arange(.05,.76,.05):
  a=np.sort(x[abs(y-height)<.008])
  print(round(height,2),[(round(float(g.min()),3),round(float(g.max()),3)) for g in np.split(a,np.where(np.diff(a)>.026)[0]+1) if len(g)>1])
def add(arr,kind,dt=5126):
 arr=np.asarray(arr,dtype='<f4' if dt==5126 else 'u1')
 while len(buf)%4:buf.append(0)
 v=doc['bufferViews'];v.append(dict(buffer=0,byteOffset=len(buf),byteLength=arr.nbytes));buf.extend(arr.tobytes())
 a=dict(bufferView=len(v)-1,componentType=dt,count=len(arr),type=kind)
 if kind=='SCALAR':a.update(min=[float(arr.min())],max=[float(arr.max())])
 doc['accessors'].append(a);return len(doc['accessors'])-1
def ease(d,width):
 u=np.clip(.5+d/width,0,1);return u*u*(3-2*u)
def quat(rx=0,ry=0,rz=0):
 a,b,c=np.array([rx,ry,rz])/2
 i,j,k=np.sin([a,b,c]);l,m,n=np.cos([a,b,c])
 return [i*m*n-l*j*k,l*j*n+i*m*k,l*m*k-i*j*n,l*m*n+i*j*k]
joints=[[0,.426,.018],[0,.51,.018],[0,.603,.021],[0,.694,.019]]
parents=[-1,0,1,2]; names=['Pelvis','Spine','Chest','Head']
w=np.zeros((len(p),16))
neck=ease(y-.695,.034);chest=ease(y-.555,.1);spine=ease(y-.48,.08)
w[:,:4]=np.stack([1-spine,spine-chest,chest-neck,neck],1)
# Keep the telescope on the torso when the head turns or the arm waves.
if trainer=='Astronomer':
 tube=ease(-z-.074,.022)*ease(-x-.058,.036)*ease(y-.56,.06)
 w[:,:4]*=(1-tube[:,None])
 w[:,2]+=tube
spread=.49 if trainer=='maya' else config['angle']
for i,s in enumerate([-1,1]):
 a=4+i*6
 joints.extend([[s*.083,.644,.024],[s*.166,.557,.016],[s*.245,.492,.021],[s*.055,.426,.019],[s*.071,.222,.022],[s*.085,.082,.006]])
 parents.extend([2,a,a+1,0,a+3,a+4]);names.extend([('Right' if i==0 else 'Left')+n for n in ['Arm','Forearm','Hand','Thigh','Shin','Foot']])
 u=x*s
 arm=ease(u-(.095+.66*np.maximum(.58-y,0)),.038)*ease(.689-y,.038)*ease(y-.35,.04)
 if trainer!='maya':
  # The armpit gap widens toward the wrists. Keep loose clothing on the body.
  split=np.interp(y,[.35,.45,.5,.55,.6,.66],config['split'])
  arm=ease(u-split,.025)*ease(config['top']-y,.034)*ease(y-.32,.035)
  if trainer=='Astronomer':arm*=1-tube
  if trainer=='zuri' and s<0:
   arm*=ease(u-.182,.025)+ease(y-.557,.04)*(1-ease(u-.182,.025))
 elbow=ease((u-.166)*.72+(.557-y)*.69,.074)
 wrist=ease((u-.245)*.75+(.492-y)*.66,.035)
 leg=ease(u,.105)*ease(.427-y,.132)*(1-arm)
 if trainer=='zuri' and s<0:
  leg*=1-ease(u-.107,.04)*ease(y-.39,.04)
 knee=ease(.222-y,.085);foot=ease(.091-y,.042)
 w[:,:4]*=(1-arm-leg)[:,None]
 w[:,a:a+6]=np.stack([arm*(1-elbow),arm*(elbow-wrist),arm*wrist,leg*(1-knee),leg*(knee-foot),leg*foot],1)
idx=read(pr['indices'],1,'<u2').reshape(-1,3)
_,inv=np.unique(np.round(p/h,5),axis=0,return_inverse=True);inv=inv.ravel()
u=inv[idx.ravel()];v=inv[np.roll(idx,1,axis=1).ravel()]
for _ in range(3):
 avg=np.zeros((inv.max()+1,16));np.add.at(avg,u,w[np.roll(idx,1,axis=1).ravel()]);np.add.at(avg,v,w[idx.ravel()])
 w=.6*w+.4*(avg/np.maximum(avg.sum(1,keepdims=True),1))[inv]
# Reshape the open scan in wrist coordinates. Leave the cuff and thumb base
# fixed, then curl the distal fingers toward the palm and soften the splay.
u=np.abs(x)
depth=(u-.245)*.75+(.492-y)*.66
sideways=(u-.245)*.66-(.492-y)*.75
hand=ease(depth-.03,.048)*ease(u-.243,.042)*ease(.54-y,.04)
# NPC hands already have a relaxed bend in the source sculpt.
if trainer!='maya' and config.get('resident'):hand*=.15
finger=hand*(1-ease(z-.054,.018))
length=np.maximum(depth-.061,0)
angle=length*13
along=finger*(np.sin(angle)/13-length-.12*depth)-.07*hand*depth
inward=finger*((1-np.cos(angle))/13-.16*(sideways+.012))
p[:,0]+=h*np.sign(x)*(.75*along-.66*inward)
p[:,1]+=h*(-.66*along-.75*inward)
p[:,2]-=h*hand*(z-.018)*.20
# Recompute the altered surface normals across welded texture seams.
norm=read(attr['NORMAL'],3)
tri=p[idx];face=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0])
acc=np.zeros((inv.max()+1,3))
for col in idx.T:np.add.at(acc,inv[col],face)
N=acc[inv];N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
mask=(hand>0)&(np.linalg.norm(N,axis=1)>.9)
norm[mask]=N[mask]
for key,values in [('POSITION',p),('NORMAL',norm)]:
 a=doc['accessors'][attr[key]];v=doc['bufferViews'][a['bufferView']]
 offset=v.get('byteOffset',0)+a.get('byteOffset',0)
 buf[offset:offset+values.nbytes]=values.tobytes()
 if key=='POSITION':a.update(min=p.min(0).tolist(),max=p.max(0).tolist())
ids=np.argsort(-w,axis=1)[:,:4];wt=np.take_along_axis(w,ids,axis=1);wt/=wt.sum(1,keepdims=True)
assert np.isfinite(wt).all() and wt.min()>=0
attr.update(JOINTS_0=add(ids,'VEC4',5121),WEIGHTS_0=add(wt,'VEC4'))
nodes=doc['nodes'];nodes[0]['skin']=0;doc['scenes'][0]['nodes'].append(1)
bind=[];J=np.array(joints)*h+origin
for k,j in enumerate(J):
 parent=parents[k];local=j if parent<0 else j-J[parent]
 nodes.append(dict(name=names[k],translation=local.tolist()))
 if parent>=0:nodes[parent+1].setdefault('children',[]).append(k+1)
 M=np.eye(4);M[3,:3]=-j;bind.append(M)
doc['skins']=[dict(skeleton=1,joints=list(range(1,17)),inverseBindMatrices=add(bind,'MAT4'))]
doc['extras']=dict(pivots=joints,parents=parents,sourceTask='01a2822e-dfce-74ee-b4b5-c9000f8b01e9')
if trainer!='maya':doc['extras']['sourceTask']=config['task']
if trainer!='maya' and config.get('resident'):
 doc['extras']['armRest']=spread
doc['animations']=[]
def compose(left,right):
 # Hamilton product, xyzw. Apply the right-hand rotation first.
 a,b=np.array(left),np.array(right)
 return [*(a[3]*b[:3]+b[3]*a[:3]+np.cross(a[:3],b[:3])),a[3]*b[3]-a[:3]@b[:3]]
def pose(t,r,moving):
 f=np.sin(t)*moving;g=np.cos(t)*moving
 q=[quat(0,.068*f),quat(-.04-.105*r),quat(0,-.145*f),quat(.035+.08*r,.077*f)]
 for s in [-1,1]:
  swing=s*f;lift=max(0,-s*g)*moving
  thigh=swing*(.39+.20*r)-.16*lift
  knee=.055+lift*(.64+.45*r)
  # Lower the A-pose first, then swing in the body's forward plane.
  # Counter the chest twist so the hands don't sweep across the skirt.
  rest=quat(rz=-s*spread)
  pitch=.07+.24*r-swing*(.29+.115*r)
  shoulder=compose(quat(ry=.077*f),compose(quat(pitch),rest))
  # Express the elbow hinge and wrist follow-through in the lowered arm's local coordinates.
  bend=-.16-.50*r-.035*swing
  elbow=compose(quat(rz=s*spread),compose(quat(bend),rest))
  wrist=quat(rz=-s*.105)
  q.extend([shoulder,elbow,wrist,quat(thigh),quat(knee),quat(-thigh-.62*knee)])
 return q,J[0]+h*np.array([.009*f,(.009+.007*r)*np.cos(2*t)*moving+.003*np.sin(t)*(1-moving),0])
def skin(q,tr):
 mats=[]
 for k,(a,b,c,d) in enumerate(q):
  A=np.eye(4);A[:3,:3]=[[1-2*b*b-2*c*c,2*a*b-2*c*d,2*a*c+2*b*d],[2*a*b+2*c*d,1-2*a*a-2*c*c,2*b*c-2*a*d],[2*a*c-2*b*d,2*b*c+2*a*d,1-2*a*a-2*b*b]]
  A[:3,3]=tr if k==0 else J[k]-J[parents[k]]
  mats.append(A if k==0 else mats[parents[k]]@A)
 M=np.array(mats)@np.transpose(bind,(0,2,1))
 T=np.sum(M[ids]*wt[:,:,None,None],1)
 return (np.einsum('ijk,ik->ij',T[:,:3,:3],p)+T[:,:3,3]-origin)/h
pack=lambda n:struct.pack('<I',n)
# The walk plants each shoe on the ground. See walk.py, which can also refresh just this track.
sys.path.insert(0,str(Path(__file__).parent))
import walk as gait
doc['extras']['walkCycle']=gait.CYCLE
planted=gait.walk(joints,gait.soles((p-origin)/h,ids,wt,joints),spread)
for name,duration,r,moving in [('Idle',3,0,0),('Walk',1,0,1),('Run',.68,1,1)]:
 frames=[pose(t,r,moving) for t in np.linspace(0,2*np.pi,49)]
 if name=='Walk':frames=[(q,J[0]+h*step) for q,step in planted]
 for frame,(q,tr) in enumerate(frames):
  if name=='Walk':break
  # Align the lowest sole to ground, allowing flight at running mid-stride.
  lift=.025*r*max(0,np.sin(frame*np.pi/24)**2-.48)/.52
  tr[1]+=h*(lift-skin(q,tr)[:,1].min())
 channels=[];samplers=[];times=add(np.linspace(0,duration,49),'SCALAR')
 for k in range(17):
  values=[q[k] if k<16 else tr for q,tr in frames]
  channels.append(dict(sampler=k,target=dict(node=k+1 if k<16 else 1,path='rotation' if k<16 else 'translation')))
  samplers.append(dict(input=times,output=add(values,'VEC4' if k<16 else 'VEC3'),interpolation='LINEAR'))
 doc['animations'].append(dict(name=name,channels=channels,samplers=samplers))
doc['buffers'][0]['byteLength']=len(buf)
j=json.dumps(doc,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
(root/('Maya-stride.glb' if trainer=='maya' else trainer+'-stride.glb')).write_bytes(b'glTF'+pack(2)+pack(28+len(j)+len(buf))+pack(len(j))+b'JSON'+j+pack(len(buf))+b'BIN\0'+buf)
