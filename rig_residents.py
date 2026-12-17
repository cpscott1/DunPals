"""Fit an articulated humanoid skeleton to DunPals A-poses. Offline, uses numpy."""
from pathlib import Path
import numpy as np,json,struct,math
root=Path(__file__).parent/'npc'
dst=root/'rigged'
dst.mkdir(exist_ok=True)
pack=lambda n:struct.pack('<I',n)
def fit(name,sh,hip,aw):
 source=root/(name+'.glb')
 if root.name=='trainers' and name=='maya':
  clean=root.parent/'art/maya/Maya-clean.glb'
  if clean.exists():source=clean
 d=source.read_bytes()
 end=20+int.from_bytes(d[12:16],'little')
 doc=json.loads(d[20:end]);buf=bytearray(d[end+8:])
 pr=doc['meshes'][0]['primitives'][0];attr=pr['attributes']
 def read(k,dim,dt='<f4'):
  a=doc['accessors'][k];v=doc['bufferViews'][a['bufferView']]
  return np.frombuffer(buf,dt,dim*a['count'],v.get('byteOffset',0)).copy().reshape(-1,dim)
 p=read(attr['POSITION'],3)
 origin=(p.min(0)+p.max(0))/2;origin[1]=p[:,1].min();h=np.ptp(p[:,1])
 ind=read(pr['indices'],1,'<u2' if doc['accessors'][pr['indices']]['componentType']==5123 else '<u4').reshape(-1,3)
 is_trainer=root.name=='trainers'
 if is_trainer:
  from trainer_hands import FITS,free_hand,refine,articulate
  pos,norm,uv,ind=refine(name,(p-origin)/h,read(attr['NORMAL'],3),read(attr['TEXCOORD_0'],2),ind)
  p=pos*h+origin
 x,y,z=((p-origin)/h).T
 joints=[[0,hip,0],[0,hip+.09,0],[0,sh-.04,0],[0,sh+.06,0]]
 names=['Hips','Spine','Chest','Head'];parents=[-1,0,1,2]
 w=np.zeros((len(p),16))
 def smooth(d,span):
  u=np.clip(.5+d/span,0,1);return u*u*(3-2*u)
 head=smooth(y-sh-.058,.057)
 chest=smooth(y-sh+.08,.10)
 spine=smooth(y-hip-.046,.095)
 w[:,0]=1-spine;w[:,1]=spine*(1-chest);w[:,2]=spine*chest*(1-head);w[:,3]=head
 for i,side in enumerate([-1,1]):
  a=4+6*i
  hand=np.percentile(x*side,99.3)-.016
  elbow=(hand+aw)*.5
  mid=sh-.13; wrist=sh-.23
  if name=="mentor" and i:mid=.582;wrist=.511;hand=.121
  if name=="maya" and i:mid=.56;wrist=.625
  joints.extend([[side*aw,sh,0],[side*elbow,mid,0],[side*hand,wrist,.014],[side*.066,hip,0],[side*.075,hip*.54,.01],[side*.08,.08,0]])
  parents.extend([2,a,a+1,0,a+3,a+4])
  names.extend([('Right' if i==0 else 'Left')+part for part in ('Arm','ForeArm','Hand','UpLeg','Leg','Foot')])
  boundary=aw-.018+np.clip((sh-y)*.39,0,.088)
  if root.name=="trainers":boundary=aw-.01+np.clip((sh-y)*.15,0,.036)
  arm=smooth(side*x-boundary,.038)*smooth(sh+.023-y,.05)*smooth(y-wrist+.103,.045)
  if name=='mentor':
   arm=smooth(side*x-.112,.026)*smooth(.688-y,.048)*smooth(y-.226,.036)
   if i:arm*=smooth(y-.449,.04)
  if name=='Apprentice':
   arm=np.maximum(arm,smooth(side*x-.142,.025)*smooth(.46-y,.035)*smooth(y-.24,.04))
  if name=='Seller' and i==1:arm*=smooth(.103-z,.05)
  if name=='Astronomer':arm*=smooth(z+.065,.04)
  lower=smooth(hip-y,.105)*smooth(side*x,.045)*(1-arm)
  w[:,:4]*=(1-arm-lower)[:,None]
  fore=smooth(mid-y,.062);palm=smooth(wrist-y,.039)
  if name=="maya" and i:fore=smooth(x-.15,.04);palm=smooth(x-.193,.035)
  knee=smooth(hip*.54-y,.085);foot=smooth(.09-y,.052)
  w[:,a:a+6]=np.stack([arm*(1-fore),arm*fore*(1-palm),arm*palm,lower*(1-knee),lower*knee*(1-foot),lower*foot],1)
 # Weld split UV seams and diffuse across neighboring triangles.
 _,inv=np.unique(np.round(p/h,5),axis=0,return_inverse=True);inv=inv.ravel()
 edges=inv[ind];u=edges.ravel();v=np.roll(edges,1,axis=1).ravel()
 for _ in range(3):
  avg=np.zeros((inv.max()+1,16));np.add.at(avg,u,w[np.roll(ind,1,axis=1).ravel()]);np.add.at(avg,v,w[ind.ravel()])
  w=.55*w+.45*(avg/np.maximum(avg.sum(1,keepdims=True),1))[inv]
 if name=='hana':
  # Keep the boot rigid through its upper and blend into the shin above it.
  boot=1-smooth(y-.108,.055)
  w*=1-boot[:,None]
  w[np.arange(len(x)),np.where(x<0,9,15)]+=boot
 if is_trainer:
  wrist,seed,rest=np.array(FITS[name])
  joint=6 if wrist[0]<0 else 12
  joints[joint]=wrist.tolist()
  mask=free_hand(name,pos,ind)
  depth=(pos-wrist)@((seed-wrist)/np.linalg.norm(seed-wrist))
  if name!='maya':depth=wrist[1]-y
  bind=smooth(depth+.058,.055)*mask
  palm=smooth(depth,.038)
  w*=1-bind[:,None]
  w[:,joint]+=palm*bind;w[:,joint-1]+=(1-palm)*bind
  assert np.count_nonzero(bind>.99)>40,name
  w=articulate(name,pos,w,joint,joints,parents,names)
 ids=np.argsort(-w,axis=1)[:,:4];wt=np.take_along_axis(w,ids,axis=1);wt/=wt.sum(1,keepdims=True)
 assert np.isfinite(wt).all() and len(set(ids[wt>.1]))==len(joints), (name,wt.max(),set(ids[wt>.1]))
 def add(arr,kind,dt=5126):
  arr=np.asarray(arr,dtype='<f4' if dt==5126 else '<u4' if dt==5125 else 'u1')
  while len(buf)%4:buf.append(0)
  views=doc['bufferViews'];views.append(dict(buffer=0,byteOffset=len(buf),byteLength=arr.nbytes));buf.extend(arr.tobytes())
  acc=dict(bufferView=len(views)-1,componentType=dt,count=len(arr),type=kind)
  if kind=='SCALAR':acc.update(min=[float(arr.min())],max=[float(arr.max())])
  doc['accessors'].append(acc);return len(doc['accessors'])-1
 if is_trainer:
  attr.update(POSITION=add(p,'VEC3'),NORMAL=add(norm,'VEC3'),TEXCOORD_0=add(uv,'VEC2'))
  doc['accessors'][attr['POSITION']].update(min=p.min(0).tolist(),max=p.max(0).tolist())
  pr['indices']=add(ind.ravel().tolist(),'SCALAR',5125)
 attr.update(JOINTS_0=add(ids,'VEC4',5121),WEIGHTS_0=add(wt,'VEC4'))
 nodes=doc['nodes'];nodes[0]['skin']=0;doc['scenes'][0]['nodes'].append(1)
 bind=[]
 for k,j in enumerate(np.array(joints)*h+origin):
  parent=parents[k];local=j if parent<0 else j-(np.array(joints[parent])*h+origin)
  nodes.append(dict(name=names[k],translation=local.tolist()))
  if parent>=0:nodes[parent+1].setdefault('children',[]).append(k+1)
  M=np.eye(4);M[3,:3]=-j;bind.append(M)
 doc['skins']=[dict(name=name,skeleton=1,joints=list(range(1,len(joints)+1)),inverseBindMatrices=add(bind,'MAT4'))]
 doc['extras']=dict(pivots=joints,parents=parents)
 if is_trainer:doc['extras']['freeHand']=joint
 doc['animations']=[]
 for clip,tracks in [('Idle',[(2,0,[0,.027,0,-.02,0]),(3,1,[0,.07,0,-.07,0])]),('Greet',[(3,0,[0,.12,0,.08,0]),(4,0,[0,-.23,-.24,-.2,0]),(5,0,[0,-.96,-1.14,-.96,0]),(6,2,[0,.22,-.22,.22,0])])]:
  if name=='mentor' and clip=='Greet':
   tracks=[(3,0,[0,.10,.16,.10,0]),(4,0,[0,-.03,-.042,-.03,0]),(5,0,[0,-.04,-.066,-.04,0])]
  channels=[];samplers=[];times=add(np.linspace(0,3 if clip=='Idle' else 1.5,5),'SCALAR')
  for k,axis,angles in tracks:
   q=np.zeros((5,4));q[:,axis]=np.sin(np.array(angles)/2);q[:,3]=np.cos(np.array(angles)/2)
   channels.append(dict(sampler=len(samplers),target=dict(node=k+1,path='rotation')))
   samplers.append(dict(input=times,output=add(q,'VEC4'),interpolation='LINEAR'))
  doc['animations'].append(dict(name=clip,channels=channels,samplers=samplers))
 doc['buffers'][0]['byteLength']=len(buf);j=json.dumps(doc,default=float,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
 (dst/(name+'.glb')).write_bytes(b'glTF'+pack(2)+pack(28+len(j)+len(buf))+pack(len(j))+b'JSON'+j+pack(len(buf))+b'BIN\0'+buf)
 print(name,len(x),len(ind))
if __name__=='__main__':
 import sys
 if '--trainers' in sys.argv:
  root=Path(__file__).parent/'trainers'
  dst=root/'rigged'
  dst.mkdir(exist_ok=True)
  for name in 'hana kai leo maya sora zuri'.split():fit(name,.665,.425,.105)
 else:
  for cfg in [('mentor',.675,.437,.099),('Nia',.64,.425,.105),('Seller',.655,.415,.108),('Apprentice',.66,.43,.104),('Astronomer',.66,.43,.105),('Attendant',.653,.427,.107),('Noelle',.625,.405,.10),('Nick',.64,.398,.127),('Holly',.62,.396,.106)]:fit(*cfg)
