from flat import *
import sys
from scipy.sparse import coo_matrix,csr_matrix
from scipy.sparse.linalg import spsolve
AREA.pop('Noelle');AREA['mayaStride']=(.7425,.0375,.0215)
def basis(x,y,cy):u=x/.04;v=(y-cy)/.03;return np.stack([np.ones_like(u),u*u,v,v*v,u*u*v,u**4*.5],-1)
def flatten(n,t):
    p=t['n'].copy();r=rr(n,p);wh=whisk(n,t);cy=AREA[n][0];N=N0(t).copy()
    ring=~wh&(p[:,2]>.045)&(r>.93)&(r<1.7)&(N[:,2]>.35)&(p[:,1]<cy+.0235);q=np.unique(np.round(p[ring],4),axis=0);A=basis(q[:,0],q[:,1],cy);w=np.ones(len(q))
    for _ in range(15):
        c=np.linalg.lstsq(np.vstack([A*w[:,None],np.diag([0,0,0,.05,.3,.3])]),np.concatenate([q[:,2]*w,np.zeros(6)]),rcond=None)[0];e=abs(A@c-q[:,2]);w=1/(1+(e/.003)**2)
    f=lambda g:basis(g[:,0],g[:,1],cy)@c
    if n=='mayaStride':
        # keep her lips and chin standing forward, so she has a real profile from the side
        f0=f;f=lambda g:f0(g)+(.0105*np.exp(-((g[:,1]-.7275)/.016)**2)+.0045*np.exp(-((g[:,1]-.753)/.008)**2))*np.exp(-(g[:,0]/.027)**2)
    sel=~wh&(r<1.28)&(p[:,2]>.03);s=f(p[sel]);w=1-smooth(.95,1.27,r[sel])
    if n=='mayaStride':w=w*(1-smooth(.7575,.7620,p[sel,1])) # the nose stays as it was
    d=p[sel,2]-s
    print(n,len(q),'fit err',np.median(e).round(4),'coef',c.round(4),'moved',sel.sum(),'d',d.min().round(3),d.max().round(3));z=s+.03*d;p[sel,2]=p[sel,2]*(1-w)+z*w
    e=.001;g=p[sel];ex,ey=np.array([e,0,0]),np.array([0,e,0]);m=np.stack([-(f(g+ex)-f(g-ex))/(2*e),-(f(g+ey)-f(g-ey))/(2*e),np.ones(len(g))],1);m/=np.linalg.norm(m,axis=1,keepdims=True)
    k=N[sel]*(1-w[:,None])+m*w[:,None];N[sel]=k/np.linalg.norm(k,axis=1,keepdims=True);return p,N,sel
def membrane(O,hole):
    """fill the hole with the smoothest colour that meets its edge"""
    H,W=hole.shape;idx=-np.ones((H,W),int);ys,xs=np.where(hole);idx[ys,xs]=np.arange(len(ys));K=len(ys);R=[];C=[];V=[];b=np.zeros((K,3))
    dg=np.zeros(K)
    for dy,dx in((0,1),(0,-1),(1,0),(-1,0)):
        y,x=ys+dy,xs+dx;ok=(y>=0)&(x>=0)&(y<H)&(x<W);i=np.where(ok)[0];y,x=y[ok],x[ok];dg[i]+=1;j=idx[y,x];a=j>=0;R+=list(i[a]);C+=list(j[a]);V+=[-1.]*a.sum();b[i[~a]]+=O[y[~a],x[~a]]
    A=csr_matrix((V+list(dg),(R+list(range(K)),C+list(range(K)))),shape=(K,K));out=O.copy();s=np.stack([spsolve(A,b[:,k]) for k in range(3)],1);out[ys,xs]=s;return out
# resting smiles: half width, corner height, sag of the top edge, depth of the bottom, teeth height, lip colour, lip thickness (upper, lower)
SMILE=dict(Otto=dict(w=.0168,y=.7480,sag=.0006,low=.0098,teeth=.0050,lip=(.79,.44,.34),up=.0010,lo=.0026,inn=(.45,.16,.14),tongue=(.75,.36,.32)),
 mayaStride=dict(w=.0278,y=.7560,sag=.0052,low=.0172,teeth=.0066,lip=(.77,.36,.29),up=.0040,lo=.0082,inn=(.40,.12,.12),tongue=(.70,.30,.28)),
 Holly=dict(w=.0335,y=.7345,sag=.0016,low=.0232,teeth=.0068,lip=(.93,.50,.45),up=.0011,lo=.0024,inn=(.43,.10,.12),tongue=(.90,.40,.38)),
 Nick=dict(w=.0350,y=.7862,sag=.0050,low=.0165,teeth=.0066,lip=(.56,.24,.17),up=.0026,lo=.0050,inn=(.30,.08,.07),tongue=(.62,.24,.21)))
def smile(n,x,y,c,aa=.00022):
    s=SMILE[n];u=x/s['w'];a=np.sqrt(np.clip(1-u*u,0,1));top=s['y']-s['sag']*(1-u*u);bot=s['y']-s['low']*(1-abs(u)**2.3)**.92 if 0 else s['y']-s['low']*np.clip(1-abs(u)**2.4,0,1)**.85
    sm=lambda v,k=aa:np.clip(.5-v/(2*k),0,1)
    ins=np.where(abs(u)<1,np.maximum(y-top,bot-y),np.hypot((abs(u)-1)*s['w'],y-s['y']));lipu=np.where(y>(top+bot)/2,s['up'],s['lo'])*(.22+.78*a);L=np.array(s['lip'])
    k=(1-smooth(lipu*.55,lipu*1.05,ins))[...,None]*.95;hi=(smooth(.25,.6,(bot-y)/s['lo'])*(1-smooth(.6,.95,(bot-y)/s['lo'])))[...,None]*(y<bot)[...,None]*.10;c=c*(1-k)+(L+hi*(1-L))*k
    t=((y-bot)/(np.maximum(top-bot,1e-5)));col=np.array(s['inn'])[None]*(np.ones(x.shape)[...,None]);ty=(y-(s['y']-s['low']*1.02))/(s['low']*.52);tx=x/(s['w']*.62);tg=1-smooth(.86,1.04,np.hypot(tx,ty));shade=(.82+.22*np.clip(ty,0,1))[...,None];col=col*(1-tg[...,None])+np.array(s['tongue'])*shade*tg[...,None]
    te=top-s['teeth']*np.clip(1-abs(u)**3,0,1)**.6;tm=sm(te-y);T=np.array([.965,.95,.925])*(1-.10*smooth(.75,1,abs(u)))[...,None]*(1-.10*sm(top-y-.0009,.0007))[...,None];col=col*(1-tm[...,None])+T*tm[...,None]
    i=sm(ins)[...,None];return c*(1-i)+col*i
S=900;WW=.13
def frontpic(t,p,N,cy):
    B=(-WW/2,WW/2,cy-.05,cy+.05);return raster(p,t['uv'],t['idx'],N,t['im'],B,S).astype(float)/255,B
def XY(B,sh):y,x=np.mgrid[:sh[0],:sh[1]];return (x+.5)/S*WW+B[0],B[3]-(y+.5)/S*WW
def texel(T,tri,h,w):
    # margins first, then the insides, so one island's margin never lands on another
    M,Tm=heal.texpos(T,tri,h,w,1.5);M0,T0=heal.texpos(T,tri,h,w,.02);k=T0>=0;M[k]=M0[k];Tm[k]=T0[k];return M,Tm
def repaint(n,t,p,N,im):
    """paint the smile onto every texel of the pressed area by where it sits on the face"""
    O,B=frontpic(t,p,N,AREA[n][0]);X,Y=XY(B,O.shape);P0=np.stack([X,Y,0*X],-1);s=SMILE[n];hole=(rr(n,P0)<(.97 if n=='Holly' else .9))
    if n=='Nick':
        c=(O*255).astype(int);grey=(c.max(2)-c.min(2)<38)&(c.max(2)>95);near=(Y<.7905-.05*abs(X))&(Y>.7625+.18*abs(X))&(abs(X)<.0385);W=cv2.dilate((grey&~near).astype(np.uint8),np.ones((9,9)))>0;hole&=~W
        lab=((abs(X)/.043)**4+((Y-.7765)/.0165)**4)<1;hole=lab&~W;hair=cv2.dilate((grey&~near).astype(np.uint8),np.ones((13,13)))>0
    # keep only edge colours that are skin
    free=hole|hair if n=='Nick' else hole;base=membrane(np.where(free[...,None],O,cv2.GaussianBlur(O*(~free)[...,None],(0,0),1.5)/np.maximum(cv2.GaussianBlur((~free).astype(float),(0,0),1.5),1e-3)[...,None]),free);base=np.where(hole[...,None],base,O);art=np.where(hole[...,None],smile(n,X,Y,base),O)
    h,w=im.shape[:2];tri=t['idx'];q=p[tri];r=rr(n,q);inm=(r.min(1)<1.02)&(q[:,:,2].min(1)>.02);T=dict(t);T['n']=p;M,Tm=texel(T,np.where(inm)[0],h,w);on=(Tm>=0)
    xi=((M[...,0]-B[0])/WW*S-.5);yi=((B[3]-M[...,1])/WW*S-.5);xi,yi=np.nan_to_num(xi,nan=-9).astype(np.float32),np.nan_to_num(yi,nan=-9).astype(np.float32)
    # clean interpolation, minus texels that sit on whiskers
    A=cv2.remap(art.astype(np.float32),xi,yi,cv2.INTER_LINEAR);Hm=cv2.remap(cv2.erode(hole.astype(np.uint8),np.ones((3,3))).astype(np.float32),xi,yi,cv2.INTER_LINEAR)*on
    if n=='Nick':
        wt=whisk(n,t)[tri].mean(1)>.6;Hm*=~wt[np.maximum(Tm,0)]
    out=im/255.*(1-Hm[...,None])+A*Hm[...,None];return (out.clip(0,1)*255+.5).astype(np.uint8),base,hole
if __name__=='__main__':
    R=[]
    for n in sys.argv[1:] or AREA:
        t=mesh(n);p,N,sel=flatten(n,t);pic=t['im'] if n.endswith('Stride') else glb(n)[4];t['im']=pic;im,base,hole=repaint(n,t,p,N,pic);np.savez(f'faces/{n}_mesh.npz',p=p,N=N,im=im);np.savez(f'faces/{n}_skin.npz',base=base,hole=hole,B=np.array((-WW/2,WW/2,AREA[n][0]-.05,AREA[n][0]+.05)));R+=[show(t,p,N,im,AREA[n][0])]
    cv2.imwrite('flat.jpg',np.vstack(R)[...,::-1])
