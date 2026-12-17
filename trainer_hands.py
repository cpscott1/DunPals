"""Hand fitting in normalized trainer space. The originals stay untouched."""
import numpy as np

# Wrist, free palm seed, and center of the hand resting against the outfit.
FITS={
 'hana': ((-.169,.397,-.065),(-.17,.36,-.06),(.062,.461,.08)),
 'kai':  ((.162,.407,.035),(.173,.35,.04),(-.124,.44,.085)),
 'leo':  ((.153,.425,.036),(.163,.36,.04),(-.12,.416,.075)),
 'maya': ((.151,.587,.141),(.193,.635,.15),(-.154,.462,.075)),
 'sora': ((.152,.413,.016),(.16,.36,.015),(-.121,.452,.068)),
 'zuri': ((.169,.451,.038),(.178,.396,.035),(-.089,.588,.106))
}

def free_hand(name,pos,tri):
 # Separate fingers from nearby trousers by following welded mesh edges.
 wrist,seed,_=np.array(FITS[name])
 x,y,z=pos.T
 zone=(x*np.sign(wrist[0])>.086)&(y>.27)&(y<wrist[1]+.09)
 if name=='maya':zone=(x>.083)&(y>.54)&(z>.075)
 _,inv=np.unique(np.round(pos,5),axis=0,return_inverse=True)
 inv=inv.ravel()
 adj={}
 for face in inv[tri[zone[tri].all(axis=1)]]:
  for i in face:adj.setdefault(i,set()).update(face)
 start=inv[np.argmin(np.linalg.norm(pos-seed,axis=1))]
 seen={start};todo=[start]
 while todo:
  for j in adj.get(todo.pop(),()):
   if j not in seen:seen.add(j);todo.append(j)
 return np.isin(inv,list(seen))

def refine(name,pos,norm,uv,tri):
 # Project edge midpoints onto the two tangent planes. Keep UV seams closed
 # by averaging normals at coincident positions, and split adjacent faces too.
 wrist,seed,rest=np.array(FITS[name])
 active=free_hand(name,pos,tri)
 patch=(active&(np.linalg.norm(pos-seed,axis=1)<.087))|(np.linalg.norm(pos-rest,axis=1)<.076)
 _,inv=np.unique(np.round(pos,5),axis=0,return_inverse=True)
 inv=inv.ravel()
 def unit(v):return v/np.maximum(np.linalg.norm(v,axis=1,keepdims=True),1e-7)
 avg=np.zeros((inv.max()+1,3));np.add.at(avg,inv,norm)
 avg=unit(avg)[inv]
 edges=np.concatenate([tri[:,[0,1]],tri[:,[1,2]],tri[:,[2,0]]])
 # Refine the longest edges first on the higher density scans.
 score=np.linalg.norm(pos[edges[:,0]]-pos[edges[:,1]],axis=1)
 select=patch[edges].all(axis=1)
 lengths={}
 for (a,b),v in zip(inv[edges[select]],score[select]):lengths[tuple(sorted((a,b)))]=v
 keep=set(sorted(lengths,key=lengths.get,reverse=True)[:min(1250,(19990-len(tri))//2)])
 pairs=np.unique(np.sort([e for e in edges if tuple(sorted(inv[e])) in keep],axis=1),axis=0)
 a,b=pairs.T
 delta=pos[b]-pos[a]
 def proj(n):return n*np.sum(delta*n,axis=1,keepdims=True)
 mid=(pos[a]+pos[b])*.5+.10*(proj(avg[b])-proj(avg[a]))
 ix={tuple(edge):len(pos)+j for j,edge in enumerate(pairs)}
 faces=[]
 for a,b,c in tri:
  ab,bc,ca=[ix.get(tuple(sorted(edge))) for edge in [(a,b),(b,c),(c,a)]]
  if ab is bc is ca is None:faces.append((a,b,c));continue
  if None not in (ab,bc,ca):
   faces.extend([(a,ab,ca),(ab,b,bc),(ca,bc,c),(ab,bc,ca)]);continue
  while ab is None or ca is not None:
   a,b,c=b,c,a;ab,bc,ca=bc,ca,ab
  faces.append((a,ab,c))
  if bc is None:faces.append((ab,b,c))
  else:faces.extend([(ab,b,bc),(ab,bc,c)])
 a,b=pairs.T
 return (np.vstack((pos,mid)),np.vstack((norm,unit(norm[a]+norm[b]))),
         np.vstack((uv,(uv[a]+uv[b])*.5)),np.array(faces))

# Knuckle and fingertip landmarks in thousandths of model height, thumb first.
DIGITS={
 'maya':[
 ((153,647,148),(149,688,142)),((176,653,147),(220,695,140)),
 ((187,646,151),(241,680,152)),((193,635,154),(242,664,158)),((199,623,154),(238,640,161))],
 'hana':[
 ((-161,379,-38),(-154,350,-30)),((-181,363,-52),(-168,317,-48)),
 ((-178,362,-67),(-159,318,-68)),((-173,363,-83),(-153,326,-83)),((-167,366,-97),(-146,338,-96))],
 'kai':[
 ((151,373,55),(132,338,59)),((177,352,60),(148,307,55)),((183,351,43),(152,303,33)),
 ((181,351,27),(150,312,12)),((175,352,13),(151,323,4))],
 'leo':[
 ((131,372,56),(116,339,63)),((161,349,55),(137,315,49)),((165,348,42),(134,316,33)),
 ((163,350,29),(135,325,21)),((158,354,16),(140,335,13))],
 'sora':[
 ((140,375,34),(125,342,43)),((168,363,44),(144,312,32)),((171,362,30),(141,311,11)),
 ((169,363,15),(139,323,3)),((160,364,0),(138,337,-5))],
 'zuri':[
 ((155,412,57),(142,378,64)),((181,390,51),(156,343,41)),((185,390,36),(157,347,27)),
 ((188,391,22),(162,357,19)),((184,392,10),(166,362,13))]
}

def articulate(name,pos,w,wrist,joints,parents,names):
 # Blend across adjacent phalanges without assigning nearby clothes or the palm.
 lines=np.array(DIGITS[name])/1000
 base=lines[:,0];direction=lines[:,1]-base
 t=((pos[:,None,:]-base)*direction).sum(2)/(direction**2).sum(1)
 delta=pos[:,None,:]-base-np.clip(t,0,1)[:,:,None]*direction
 dist2=(delta**2).sum(2)
 def smooth(x):
  u=np.clip(x,0,1)
  return u*u*(3-2*u)
 confidence=np.exp(-(dist2-dist2.min(1,keepdims=True))/.000038)
 confidence/=confidence.sum(1,keepdims=True)
 amount=confidence*smooth((t+.11)/.31)*smooth((.022-np.sqrt(dist2))/.010)*w[:,wrist,None]
 w=np.pad(w,((0,0),(0,14)))
 w[:,wrist]=np.maximum(0,w[:,wrist]-amount.sum(1))
 for digit,label in enumerate(['Thumb','Index','Middle','Ring','Little']):
  parent=wrist
  remaining=amount[:,digit]
  stops=[0,.54] if digit==0 else [0,.45,.73]
  for k,f in enumerate(stops):
   index=len(joints)
   joints.append((base[digit]+direction[digit]*f).tolist())
   names.append(('Left' if wrist==12 else 'Right')+label+str(k+1))
   parents.append(parent);parent=index
   passed=remaining*smooth((t[:,digit]-stops[k+1]+.15)/.30) if k+1<len(stops) else 0
   w[:,index]=remaining-passed
   remaining=passed
 assert np.all(w[:,16:].max(0)>.05),(name,w[:,16:].max(0))
 return w
