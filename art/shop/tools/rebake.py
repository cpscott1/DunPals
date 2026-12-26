import numpy as np,io,json,subprocess,cv2,xatlas,open3d as o3d,sys
from PIL import Image
from glbview import glb,views,sheet
import glbio
TARGET=int(sys.argv[1]);SZ=1536
p,n,t,f,_,_=glb('model.glb');p=p.copy();im=np.array(Image.open('stall_tex.png').convert('RGB'))
z=p[:,2];k=.62;p[:,2]=np.where(z<.12,.12+(z-.12)*k,z);p[:,2]-=(p[:,2].min()+p[:,2].max())/2
_,i,inv=np.unique(np.round(p*2e4).astype(int),axis=0,return_index=True,return_inverse=True);inv=inv.ravel();P=p[i];F=inv[f];ok=(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2]);F=F[ok];print('welded',len(P),len(F))
json.dump(dict(p=P.ravel().tolist(),i=F.ravel().tolist()),open('/tmp/gt/in.json','w'))
open('/tmp/gt/s2.mjs','w').write("import {MeshoptSimplifier as S} from 'meshoptimizer';import fs from 'fs';await S.ready;const d=JSON.parse(fs.readFileSync('in.json'));const [r,e]=S.simplify(new Uint32Array(d.i),new Float32Array(d.p),3,%d,.03,['Prune']);fs.writeFileSync('out.json',JSON.stringify([...r]));console.log(r.length/3,e)"%(TARGET*3))
print(subprocess.run(['node','s2.mjs'],cwd='/tmp/gt',capture_output=True,text=True))
G=np.array(json.load(open('/tmp/gt/out.json'))).reshape(-1,3);u,inv=np.unique(G,return_inverse=True);P=P[u];G=inv.reshape(-1,3)
# shading: smooth inside 40 degrees, crisp edges beyond
fn=np.cross(P[G[:,1]]-P[G[:,0]],P[G[:,2]]-P[G[:,0]]);A=np.linalg.norm(fn,axis=1,keepdims=True);un=fn/(A+1e-12)
inc=[[] for _ in P]
for a,tri in enumerate(G):
    for v in tri:inc[v].append(a)
at=xatlas.Atlas();at.add_mesh(P.astype('f4'),G.astype('u4'));co=xatlas.ChartOptions();co.max_iterations=2;po=xatlas.PackOptions();po.resolution=SZ;po.padding=3;po.bruteForce=False;at.generate(co,po);vm,ix,uv=at[0];print('atlas',at.width,at.height,'charts',at.chart_count,'verts',len(vm),'use',at.utilization)
s=max(at.width,at.height)
# split vertices by crease
key={};pos=[];nor=[];tex=[];out=[]
for a,tri in enumerate(ix):
    o=[]
    for v in tri:
        src=vm[v];N=sum((fn[b] for b in inc[src] if un[b]@un[a]>.77),np.zeros(3));N/=np.linalg.norm(N)+1e-12;kk=(int(v),*np.round(N*30).astype(int))
        if kk not in key:key[kk]=len(pos);pos.append(P[src]);nor.append(N);tex.append(uv[v])
        o.append(key[kk])
    out.append(o)
pos,nor,tex,out=map(np.array,(pos,nor,tex,out));print('final verts',len(pos),'tris',len(out))
# carry the paint over: nearest painted point that faces the same way
sc=o3d.t.geometry.RaycastingScene();sc.add_triangles(o3d.core.Tensor(p.astype('f4')),o3d.core.Tensor(f.astype('u4')))
W=np.full((SZ,SZ,3),np.nan,np.float32);WN=np.zeros((SZ,SZ,3),np.float32);q=tex*SZ
for a,tri in enumerate(out):
    x,y,zv=q[tri];d=(y[0]-x[0])*(zv[1]-x[1])-(y[1]-x[1])*(zv[0]-x[0])
    if abs(d)<1e-7:continue
    lo=np.maximum(np.floor(np.min(q[tri],0)).astype(int)-1,0);hi=np.minimum(np.ceil(np.max(q[tri],0)).astype(int)+1,SZ-1);X,Y=np.meshgrid(np.arange(lo[0],hi[0]+1)+.5,np.arange(lo[1],hi[1]+1)+.5)
    U=((X-x[0])*(zv[1]-x[1])-(Y-x[1])*(zv[0]-x[0]))/d;V=((y[0]-x[0])*(Y-x[1])-(y[1]-x[1])*(X-x[0]))/d;e=.75/np.sqrt(abs(d));m=(U>-e)&(V>-e)&(U+V<1+e);yy,xx=(Y[m]-.5).astype(int),(X[m]-.5).astype(int);T=pos[tri];W[yy,xx]=T[0]+U[m][:,None]*(T[1]-T[0])+V[m][:,None]*(T[2]-T[0]);WN[yy,xx]=un[a]
on=~np.isnan(W[...,0]);Q=W[on];QN=WN[on];ofn=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]);ofn/=np.linalg.norm(ofn,axis=1,keepdims=True)+1e-12
# rays along the surface, both ways; closest hit wins, facing agreement preferred
best=np.full(len(Q),9.);tid=np.zeros(len(Q),int);b1=np.zeros((len(Q),2),np.float32)
for h in(.02,.006):
    r=np.c_[Q+QN*h,-QN].astype('f4');c=sc.cast_rays(o3d.core.Tensor(r));th=c['t_hit'].numpy();g=c['primitive_ids'].numpy();hit=np.isfinite(th);d=np.where(hit,abs(th-h),9);gi=np.where(hit,g,0).astype(int);ag=(ofn[gi]*QN).sum(1);d=d+np.where(ag>.3,0,.05);m=d<best;best[m]=d[m];tid[m]=gi[m];b1[m]=c['primitive_uvs'].numpy()[m]
c=sc.compute_closest_points(o3d.core.Tensor(Q.astype('f4')));far=best>.018;tid[far]=c['primitive_ids'].numpy()[far].astype(int);b1[far]=c['primitive_uvs'].numpy()[far];print('texels',len(Q),'by nearest',far.sum())
uvs=t[f[tid]];st=uvs[:,0]*(1-b1.sum(1))[:,None]+uvs[:,1]*b1[:,:1]+uvs[:,2]*b1[:,1:];st=st%1*im.shape[0]-.5
col=cv2.remap(im,st[:,0].astype('f4').reshape(1,-1)[:, :32000] if 0 else st[:,0].astype('f4').reshape(-1,1)[:32000] if 0 else np.zeros((1,1),'f4'),np.zeros((1,1),'f4'),cv2.INTER_LINEAR) if 0 else None
x0=np.clip(np.floor(st).astype(int),0,im.shape[0]-2);fr=np.clip(st-x0,0,1)[:,:,None];I=im.astype(np.float32);col=(I[x0[:,1],x0[:,0]]*(1-fr[:,0])+I[x0[:,1],x0[:,0]+1]*fr[:,0])*(1-fr[:,1])+(I[x0[:,1]+1,x0[:,0]]*(1-fr[:,0])+I[x0[:,1]+1,x0[:,0]+1]*fr[:,0])*fr[:,1]
O=np.zeros((SZ,SZ,3),np.float32);O[on]=col;mk=on.copy()
for _ in range(12):   # bleed outwards
    kk=np.ones((3,3),np.float32);num=cv2.filter2D(O*mk[...,None],-1,kk);den=cv2.filter2D(mk.astype(np.float32),-1,kk);nw=(den>0)&~mk;O[nw]=num[nw]/den[nw][:,None];mk|=nw
O[~mk]=(90,51,29);tx=np.clip(O,0,255).astype(np.uint8);Image.fromarray(tx).save('stall_final.png')
np.savez_compressed('fin.npz',W=W,WN=WN,mk=mk,pos=pos,nor=nor,tex=tex,out=out)
b=io.BytesIO();Image.fromarray(tx).save(b,'PNG');glbio.write('SunspireMarket.glb',pos,nor,tex,out,b.getvalue(),name='SunspireMarket')
sheet(views((pos.astype('f4'),nor.astype('f4'),tex.astype('f4'),out.astype('u4'),b.getvalue(),'image/png'),[(0,12),(40,15),(90,10),(135,25),(180,10),(35,20,3.2),(-40,15),(0,0,3.2)]),4,'v.jpg')
