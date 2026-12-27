"""Kai's short hair at the back, one clean surface shaped to his own head (the model is unfinished under his cap)."""
import numpy as np
from scipy.ndimage import gaussian_filter
PY=[-1.1,-.96,-.84,-.72,-.60,-.48,-.36,-.24,-.12,0,.12];PR=[.50,.545,.595,.675,.755,.825,.872,.893,.893,.862,.81]
profile=lambda y:np.interp(y,PY,PR)
def shell(t,frame,kind='cap'):
    o,r,R=frame('kai',kind);q=(t['n']-o)/r@R;f=t['idx'];C=t['col'].astype(int);dark=C.max(1)<100;f=f[dark[f].all(1)]
    B=np.random.default_rng(0).dirichlet([1,1,1],60);P=np.einsum('sk,tkd->tsd',B,q[f]).reshape(-1,3);d=np.linalg.norm(P*[1,0,1/1.06],axis=1);th=np.degrees(np.arctan2(P[:,0],P[:,2]/1.06))%360
    T=np.linspace(96,264,43);Y=np.linspace(.12,-1.0,29);i=np.round((th-96)/4).astype(int);j=np.round((.12-P[:,1])/.04).astype(int);m=(i>=0)&(i<43)&(j>=0)&(j<29)&(d<.90)&(d>.45);G=np.full((29,43),np.nan)
    for a,b,c in zip(j[m],i[m],d[m]):
        if not G[a,b]>=c:G[a,b]=c
    ok=~np.isnan(G);w=ok.astype(float);v=np.where(ok,G,0);s=gaussian_filter(v*w,1.6,mode='nearest')/np.maximum(gaussian_filter(w,1.6,mode='nearest'),1e-3);return T,Y,s,G
def mesh(t,frame):
    T=np.linspace(91,269,45)
    e=np.minimum(T-T[0],T[-1]-T)/14;e=np.clip(e,0,1);low=np.interp(np.abs(T-180),[0,40,60,74,89],[-.86,-.80,-.62,-.44,-.30])
    V=[];U=[];rows=14
    for k in range(rows):
        g=k/(rows-1);y=.10+(low-.10)*g;rr=profile(y);off=.012-.075*np.clip((g-.80)/.20,0,1)**1.5-.07*(1-e)**2;rr=rr+off;a=np.radians(T)
        V.append(np.stack([np.sin(a)*rr,y,np.cos(a)*rr*1.06],-1));U.append(np.stack([(796+216*np.linspace(0,1,len(T)))/1024,np.full(len(T),(360+80*g)/1024)],-1))
    V=np.array(V);n=len(T);f=[]
    for i in range(rows-1):
        for j in range(n-1):a,b,c,d=i*n+j,i*n+j+1,(i+1)*n+j,(i+1)*n+j+1;f+=[(a,c,b),(b,c,d)]
    v=V.reshape(-1,3);f=np.array(f);fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);m=v[f].mean(1);
    if ((fn*m*[1,0,1]).sum(1)>0).mean()<.5:f=f[:,::-1];fn=-fn
    N=np.zeros_like(v)
    for k in range(3):np.add.at(N,f[:,k],fn)
    N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12;return v,N,np.array(U).reshape(-1,2),f
if __name__=='__main__':
    import fit3
    from tr import load
    t=load('kaiStride');T,Y,s,G=shell(t,fit3.frame);np.set_printoptions(linewidth=220,precision=2)
    for k in range(0,29,3):print(f'{Y[k]:.2f}',s[k,::4],'raw',G[k,::6])
