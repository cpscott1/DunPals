import numpy as np,json,base64,io,sys,cv2
sys.path.insert(0,'mesh')
from PIL import Image
import fit3,capmesh
from tr import load,NAMES
from slim import slim
b64=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
def q16(P):
    lo=P.min(0);s=(P.max(0)-lo).max()/65535 or 1;return np.round((P-lo)/s).astype('<u2'),lo,s
def part(v,n,uv,f):
    q,lo,s=q16(v);assert len(v)<65536
    return dict(p=b64(q),o=[round(float(x),6) for x in lo],s=float(f'{s:.8g}'),n=b64(np.round(np.clip(n,-1,1)*127).astype('i1')),t=b64(np.round(np.clip(uv,0,1)*65535).astype('<u2')),i=b64(np.asarray(f).astype('<u2')),k=len(v),c=int(np.asarray(f).size))
webp=lambda im,q:(lambda b:(im.save(b,'WEBP',quality=q,method=6),'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode())[1])(io.BytesIO())
T={'cap':3600,'bean':5200,'buck':3400};R=dict(hats={},parts={},fit={})
for h in ('cap','bean','buck'):
    v,n,uv,f=capmesh.HATS[h][0]();r=(v,n,uv,f) if h=='buck' else slim(v,n,uv,f,T[h],.02,.35,.08);R['hats'][h]={**part(*r),'tex':webp(capmesh.HATS[h][1](),90)};print(h,len(f),'->',len(r[3]),'verts',len(r[0]))
v,n,uv,f=capmesh.lowtail(1.0);r=slim(v,n,uv,f,3600,.02,.2,.08);R['parts']['tail']=part(*r);print('tail',len(f),'->',len(r[3]))
v,n,uv,f=capmesh.nape();r=slim(v,n,uv,f,4200,.02,.2,.08);R['parts']['nape']=part(*r);print('nape',len(f),'->',len(r[3]))
def ball(dim,off,row=850):
    A,Bb=np.meshgrid(np.linspace(0,np.pi,13),np.linspace(0,2*np.pi,25),indexing='ij');u=np.stack([np.sin(A)*np.cos(Bb),np.cos(A),np.sin(A)*np.sin(Bb)],-1).reshape(-1,3)
    g=np.array([(i*25+j,i*25+j+1,i*25+j+26) for i in range(12) for j in range(24)]+[(i*25+j,i*25+j+26,i*25+j+25) for i in range(12) for j in range(24)]);g=np.vstack([g,g[:,::-1]]);return u*dim+off,u,np.broadcast_to([830/1024,row/1024],(len(u),2)),g
import kaiback
a=ball([.72,.42,.52],[0,-.12,-.24],400);b=kaiback.mesh(load('kaiStride'),fit3.frame);R['parts']['kai']=part(np.vstack([a[0],b[0]]),np.vstack([a[1],b[1]]),np.vstack([a[2],b[2]]),np.vstack([a[3],b[3]+len(a[0])]));a=ball([.70,.60,.52],[0,.02,-.26],200);b=capmesh.bob();b=slim(*b,3600,.02,.2,.08);R['parts']['hana']=part(np.vstack([a[0],b[0]]),np.vstack([a[1],b[1]]),np.vstack([a[2],b[2]]),np.vstack([a[3],b[3]+len(a[0])]))
err=0
for n in NAMES:
    t=load(n+'Stride');E=dict(verts=len(t['v']),tris=len(t['idx']),kinds={});h,w=t['im'].shape[:2]
    if n in fit3.HAIR:
        new=fit3.repaint(n,t);d=np.abs(new.astype(int)-t['im']).max(2)>3;a=cv2.dilate(d.astype(np.uint8),np.ones((5,5)))*255;y,x=np.where(a);box=[int(x.min()),int(y.min()),int(x.max())+1,int(y.max())+1];im=Image.fromarray(np.dstack([new,a]));E['paint']=dict(at=box[:2],size=w,tex=webp(im.crop(box),82));print(n,'paint',box,len(E['paint']['tex'])//1000,'KB')
    for k in ('cap','bean','buck'):
        pos,_=fit3.tuck(n,t,k);mv=np.where(np.abs(pos-t['v']).max(1)>1e-4)[0];q,lo,s=q16(pos[mv]);bits=np.zeros(len(pos),np.uint8);bits[mv]=1
        o,r,M=fit3.frame(n,k);e=dict(m=b64(np.packbits(bits,bitorder='little')),p=b64(q),o=[round(float(x),6) for x in lo],s=float(f'{s:.8g}'),c=len(mv),rot=[round(float(x),6) for x in M.ravel()],scale=round(float(r*t['H']),7),at=[round(float(x),6) for x in o*t['H']+t['org']])
        # tail scales by 1/k, the head backing with the hat itself
        if n=='maya':e['part']=['tail',round(1/fit3.SNUG[k],6)]
        if n=='sora':e['part']=['nape',round(1/fit3.SNUG[k],6)]
        if n in('kai','hana'):e['part']=[n,round(fit3.SNUG['cap']/fit3.SNUG[k],6)]
        ix,(p2,n2,u2,f2)=fit3.trim(n,t,pos)
        cut=np.where((ix==0).all(1)&~(t['idx']==0).all(1))[0]
        if len(cut):
            e['cut']=cut.tolist()
            if len(p2):e['skin']=part(p2,n2,u2,f2)
        E['kinds'][k]=e
    R['fit'][n]=E;print(n,{k:v['c'] for k,v in E['kinds'].items()},{k:len(v.get('cut',[])) for k,v in E['kinds'].items()})
s=json.dumps(R,separators=(',',':'));open('/home/claude/build/w-shop/art/shop/hats.json','w').write(s);print(len(s)/1e6,'MB')
import gzip;print(len(gzip.compress(s.encode()))/1e6,'MB gz')
