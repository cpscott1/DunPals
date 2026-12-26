import json,base64,numpy as np,io
from PIL import Image
NAMES=['hana','kai','leo','maya','sora','zuri']
def load(n):
    o=json.load(open(f'm_{n}.json'));b=lambda s,t:np.frombuffer(base64.b64decode(s),t)
    v=b(o['mesh'][0],np.float32).reshape(-1,3).astype(float);uv=b(o['mesh'][2],np.float32).reshape(-1,2);idx=b(o['mesh'][3],np.uint16 if o['ib']==2 else np.uint32).reshape(-1,3)
    j=b(o['rig'][0],np.uint8 if len(base64.b64decode(o['rig'][0]))==len(v)*4 else np.uint16).reshape(-1,4);w=b(o['rig'][1],np.float32).reshape(-1,4)
    lo,hi=np.array(o['lo']),np.array(o['hi']);H=hi[1]-lo[1];org=np.array([(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2])
    im=np.array(Image.open(io.BytesIO(base64.b64decode(o['tex'].split(',')[1]))).convert('RGB'));h,ww=im.shape[:2]
    col=im[np.clip((uv[:,1]%1*h).astype(int),0,h-1),np.clip((uv[:,0]%1*ww).astype(int),0,ww-1)]
    return dict(o=o,v=v,n=(v-org)/H,H=H,org=org,uv=uv,idx=idx,j=j,w=w,col=col,im=im)
if __name__=='__main__':
    for n in NAMES:
        for s in ('','Stride'):
            t=load(n+s);p=t['n'];dom=t['j'][np.arange(len(p)),t['w'].argmax(1)];top=dom[p[:,1]>.93];hb=np.bincount(top).argmax();hd=p[dom==hb]
            print(n+s,'tex',t['im'].shape,'head',hb,'miny',hd[:,1].min().round(3),end=' ')
            for y in (.80,.84,.88,.92,.96):
                q=p[abs(p[:,1]-y)<.012];q=q[(abs(q[:,0])<.2)]
                print(y,*(np.percentile(q[:,0],[2,98]).round(3)),*(np.percentile(q[:,2],[2,98]).round(3)),end=' | ') if len(q)>5 else None
            print()
