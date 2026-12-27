"""Maya's skirt has a dark lining just inside it. Make the lining move with the fabric over it, and sit a little deeper,
so it cannot come through the back when a knee lifts high. Run after final.py; running it twice changes nothing."""
import numpy as np,cv2,os
from scipy.spatial import cKDTree
F='faces/mayaStride_final.npz';z=dict(np.load(F))
if 'lined' in z:raise SystemExit('already lined')
im=cv2.imread('faces/mayaStride_atlas.png');h,w=im.shape[:2];uv,p=z['uv'],z['p'].copy()
px=im[np.clip((uv[:,1]*h).astype(int),0,h-1),np.clip((uv[:,0]*w).astype(int),0,w-1)][:,::-1].astype(int);lum=px.sum(1)/3
r=(p[:,1]>.30)&(p[:,1]<.50)&(np.abs(p[:,0])<.2);green=r&(px[:,1]>px[:,0]+2)&(px[:,1]>px[:,2]+8)&(lum>45);dark=np.where(r&(lum<40)&(p[:,1]<.445))[0];G=np.where(green)[0]
n=len(p);W=np.zeros((n,16));np.add.at(W,(np.arange(n)[:,None],z['j'].astype(int)),z['w'])
d,i=cKDTree(p[G]).query(p[dark],k=6);k=1/(d+.0015);k/=k.sum(1,keepdims=True);new=(W[G[i]]*k[...,None]).sum(1)
o=np.argsort(-new,1)[:,:4];v=np.take_along_axis(new,o,1);v/=v.sum(1,keepdims=True);j,wt=z['j'].copy(),z['w'].copy();j[dark]=o;wt[dark]=v
c=np.array([0,0,p[G][:,2].mean()]);q=p[dark]-c;q[:,1]=0;l=np.linalg.norm(q,axis=1,keepdims=True);deep=np.clip(d[:,:1]/.006,0,1)*.0045;p[dark]-=q/np.maximum(l,.01)*deep
z.update(p=p,j=j,w=wt,lined=np.array(1));np.savez(F,**z);print('lining points',len(dark))
