import numpy as np,io,sys,json,subprocess
sys.path.insert(0,'/home/claude/shop')
from PIL import Image
import capmesh,glbio,xatlas
from glbview import glb,views,sheet
from slim import slim
p,n,t,f,ib,mt=glb('SunspireMarket.glb');c=p[f].mean(1);fn=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]);A=np.linalg.norm(fn,axis=1);up=(fn[:,1]/A>.9)&(abs(c[:,0])<.29)&(c[:,1]>-.3)&(c[:,1]<.15)
import collections
r=collections.defaultdict(float)
for y,a in zip(c[up,1],A[up]):r[round(float(y),2)]+=a/2
tops=sorted([(round(v,4),k) for k,v in r.items() if v>.003]);print(tops)
for _,k in tops:
    s=up&(abs(c[:,1]-k)<.006);q=p[f[s]].reshape(-1,3);print(k,q.min(0).round(3),q.max(0).round(3))
S={'cap':.056,'bean':.055,'buck':.056};ROW={'cap':(-.0105,.030,.06),'bean':(-.1555,.034,.100),'buck':(-.262,.080,.18)};TG={'cap':700,'bean':760,'buck':660}
AT=Image.new('RGB',(1024,1024));PV=[];NV=[];TV=[];FV=[];k=0
for i,h in enumerate(('cap','bean','buck')):
    v,nn,uv,g=capmesh.HATS[h][0]();tx=capmesh.HATS[h][1]().resize((512,512),Image.LANCZOS);ox,oy=(i%2)*.5,(i//2)*.5;AT.paste(tx,(int(ox*1024),int(oy*1024)))
    if h=='bean':   # plain round pom reads the same at shelf size
        sel=(v[g][:,:,1].min(1)<1.04)|(np.linalg.norm(v[g].mean(1)-[0,1.27,0],axis=1)>.40);g=g[sel];a=np.linspace(0,np.pi,7);b=np.linspace(0,2*np.pi,11);P=np.array([[[.235*np.sin(x)*np.cos(y),1.27+.235*np.cos(x),.235*np.sin(x)*np.sin(y)] for y in b] for x in a]).reshape(-1,3)
        q=[(r*11+c,r*11+c+1,r*11+c+12) for r in range(6) for c in range(10)]+[(r*11+c,r*11+c+12,r*11+c+11) for r in range(6) for c in range(10)];q=np.array(q);fl=capmesh.FL(0)
        ns=475;sg=np.unique(g[-ns:],return_inverse=True);g=g[:-ns];sv,snn,su=v[sg[0]],nn[sg[0]],uv[sg[0]];sr=slim(sv,snn,su,sg[1].reshape(-1,3),170,.9,.02,.01)
        used,inv=np.unique(g,return_inverse=True);g=inv.reshape(-1,3);v,nn,uv=v[used],nn[used],uv[used];o=len(v);g2=q+o
        v2=np.vstack([v,P]);n2=np.vstack([nn,(P-[0,1.27,0])/.235]);u2=np.vstack([uv,np.tile(fl,(len(P),1))]);a_,b_,c_=slim(v,nn,uv,g,TG[h]-120,.5,.35,.05)[:3],0,0
        r=slim(v,nn,uv,g,TG[h]-120,.5,.35,.05);o=len(r[0]);v,nn,uv,g=np.vstack([r[0],P]),np.vstack([r[1],(P-[0,1.27,0])/.235]),np.vstack([r[2],np.tile(fl,(len(P),1))]),np.vstack([r[3],q[:,::-1]+o]);o2=len(v);v,nn,uv,g=np.vstack([v,sr[0]]),np.vstack([nn,sr[1]]),np.vstack([uv,sr[2]]),np.vstack([g,sr[3]+o2])
    else:v,nn,uv,g=slim(v,nn,uv,g,TG[h],.5,.35,.05)
    y,zc,lo=ROW[h];s=S[h]
    if h=='cap':
        e=-.24;X=np.array([[1,0,0],[0,np.cos(e),-np.sin(e)],[0,np.sin(e),np.cos(e)]]);v=v@X.T;nn=nn@X.T;lo=-v[:,1].min()
    for j,xx in enumerate((-.165,0,.165)):
        a=(.22,0,-.22)[j];R=np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]]);PV.append((v@R.T)*s+[xx,y+lo*s,zc]);NV.append(nn@R.T);TV.append(uv*.5+[ox,oy]);FV.append(g+k);k+=len(v)
P,N_,T,F=map(np.vstack,(PV,NV,TV,FV));print('shelf hats',len(F),'tris',len(P),'verts')
B=io.BytesIO();AT.save(B,'PNG');glbio.write('SunspireHats.glb',P,N_,T,F,B.getvalue(),name='SunspireHats')
a=views((P.astype('f4'),N_.astype('f4'),T.astype('f4'),F.astype('u4'),B.getvalue(),'image/png'),[(0,5,3.5),(35,15,3.5)],center=(0,-.1,.05))
# combined look: merge atlases side by side
im=Image.open(io.BytesIO(ib)).convert('RGB').resize((1024,1024));W=Image.new('RGB',(2048,1024));W.paste(im,(0,0));W.paste(AT,(1024,0));b2=io.BytesIO();W.save(b2,'PNG')
M=(np.vstack([p,P]).astype('f4'),np.vstack([n,N_]).astype('f4'),np.vstack([t*[.5,1],T*[.5,1]+[.5,0]]).astype('f4'),np.vstack([f,F+len(p)]).astype('u4'),b2.getvalue(),'image/png')
sheet(a+views(M,[(0,8,2),(32,14,1.9),(-32,14,1.9),(0,5,3.6)]),3,'v.jpg',860)
im=views(M,[(28,13,1.85)])[0];im.save('hero.png')
