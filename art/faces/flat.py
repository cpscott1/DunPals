"""Smooth the sculpted grins. The cavity, teeth and lips are pressed onto one gentle muzzle surface, and the paint on them is redrawn."""
from io3 import *
import cv2,heal
from scipy.interpolate import RBFInterpolator
from heal_look import raster
smooth=lambda a,b,x:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1))
# center y, half width, half height of the area to press flat
AREA=dict(Holly=(.7185,.043,.0235),Nick=(.7765,.046,.0185),Noelle=(.7625,.044,.0195))
def rr(n,p,g=1.):cy,cw,ch=AREA[n];return ((abs(p[...,0])/(cw*g))**2.6+(abs(p[...,1]-cy)/(ch*g))**2.6)**(1/2.6)
def whisk(n,t):
    """vertices that belong to whiskers: grey, unsaturated, in front of the face"""
    if n!='Nick':return np.zeros(len(t['n']),bool)
    c=t['col'].astype(int);p=t['n'];grey=(c.max(1)-c.min(1)<38)&(c.max(1)>95);teeth=(p[:,1]<.7905-.05*abs(p[:,0]))&(p[:,1]>.7625+.18*abs(p[:,0]))&(abs(p[:,0])<.0385);return grey&~teeth
def front(t,n):
    """front layer only: vertices visible from straight ahead"""
    p=t['n'];return p[:,2]>.02
def flatten(n,t):
    p=t['n'].copy();r=rr(n,p);fr=front(t,n);wh=whisk(n,t);ring=fr&~wh&(r>1.0)&(r<1.75)&(N0(t)[:,2]>.25);cy=AREA[n][0]
    q=p[ring];u,i=np.unique(np.round(q,4),axis=0,return_index=True);q=q[i]
    f=RBFInterpolator(q[:,:2]*[1,1.3],q[:,2],kernel='thin_plate_spline',smoothing=2e-5,degree=2)
    sel=fr&~wh&(r<1.22)&(p[:,2]>.03);s=f(p[sel,:2]*[1,1.3]);w=1-smooth(.96,1.2,r[sel]);d=p[sel,2]-s;print(n,'ring',len(q),'moved',sel.sum(),'depth range',d.min().round(4),d.max().round(4))
    z=s+.05*d;p[sel,2]=p[sel,2]*(1-w)+z*w
    e=.001;N=N0(t).copy();g=p[sel,:2];dx=(f((g+[e,0])*[1,1.3])-f((g-[e,0])*[1,1.3]))/(2*e);dy=(f((g+[0,e])*[1,1.3])-f((g-[0,e])*[1,1.3]))/(2*e);m=np.stack([-dx,-dy,np.ones_like(dx)],1);m/=np.linalg.norm(m,axis=1,keepdims=True)
    k=N[sel]*(1-w[:,None])+m*w[:,None];N[sel]=k/np.linalg.norm(k,axis=1,keepdims=True)
    return p,N,sel
def N0(t):return np.frombuffer(base64.b64decode(t['o']['mesh'][1]),np.float32).reshape(-1,3)
def turn(p,a):c,s=np.cos(a),np.sin(a);return np.stack([p[:,0]*c-p[:,2]*s,p[:,1],p[:,0]*s+p[:,2]*c],1)
def show(t,p,N,im,cy,yaws=(0,.7,-.7),h=.045,S=640,shade=True):
    row=[]
    for a in yaws:
        q=turn(p,a);cx=q[(abs(p[:,0])<.01)&(abs(p[:,1]-cy)<.01)&(p[:,2]>.03)][:,0].mean();B=(cx-.07,cx+.07,cy-h,cy+h);row.append(raster(q,t['uv'],t['idx'],turn(N,a),im,B,S))
        if shade:row.append(raster(q,t['uv'],t['idx'],turn(N,a),im,B,S,shade=True))
    return np.hstack(row)
if __name__=='__main__':
    R=[]
    for n in AREA:
        t=mesh(n);p,N,sel=flatten(n,t);R+=[show(t,t['n'],N0(t),t['im'],AREA[n][0]),show(t,p,N,t['im'],AREA[n][0])]
    cv2.imwrite('flat.jpg',np.vstack(R)[...,::-1])
