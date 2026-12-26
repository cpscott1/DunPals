import numpy as np,cv2,io,sys
sys.path.insert(0,'/home/claude/shop')
from PIL import Image
from glbview import views,sheet
import glbio,capmesh
d=np.load('fin.npz');W,N,mk=d['W'],d['WN'],d['mk'];pos,nor,tex,out=[d[k] for k in('pos','nor','tex','out')];S0=W.shape[0]
on=~np.isnan(W[...,0]);x,y,z=[np.nan_to_num(W[...,k],nan=9) for k in range(3)];im=np.array(Image.open('stall_final.png')).astype(np.float32);q=cv2.cvtColor(im.astype(np.uint8),cv2.COLOR_RGB2HSV).astype(int);H,S,V=[q[...,k] for k in range(3)]
rng=np.random.default_rng(6);nz=cv2.GaussianBlur(rng.normal(0,1,(S0,S0)).astype('f4'),(0,0),1.6);nz/=nz.std()
def lay(m,c,r=.7):
    a=np.maximum(cv2.GaussianBlur(m.astype('f4'),(0,0),r),m.astype('f4'))[...,None]*on[...,None];im[:]=im*(1-a)+c*a
grain=(1+.05*nz+.05*np.sin(y*420+4*np.sin(x*22)))[...,None]
gold=(H>10)&(H<34)&(S>95)&(V>112)
# counter: clear the broken painted sun off the panel
pan=on&(abs(x)<.155)&(y>-.4045)&(y<-.306)&(z<.150)&(z>.05);ref=on&(abs(x)>.13)&(abs(x)<.18)&(y>-.375)&(y<-.33)&(z<.150)&(z>.05)&~gold&(V<110);w0=np.median(im[ref],0);print('panel',pan.sum(),w0);lay(pan,w0*grain)
# board behind the roof sun, and the stray line under it
smudge=on&(abs(x)<.26)&(y>.27)&(z<.126)&cv2.dilate(gold.astype(np.uint8),np.ones((5,5))).astype(bool);line=on&(abs(x)<.10)&(y>.270)&(y<.2838)&gold&(z>.10);wd=np.array([96,56,33],'f4');lay(smudge|line,wd*grain);print('smudge',smudge.sum(),line.sum())
# awning: one set of stripes, lined up with the flaps

bc=np.random.default_rng(1).dirichlet([1,1,1],40);tp=np.einsum('sk,tkd->tsd',bc,tex[out])*S0;ti=np.clip(tp.astype(int),0,S0-1);hh,ss,vv=[c[ti[...,1],ti[...,0]] for c in(H,S,V)];tc=pos[out].mean(1)
ridx=(((hh<9)|(hh>170))&(ss>150)&(vv>100)|(ss<72)&(vv>165)).mean(1)
def tris(sel):
    m=np.zeros((S0,S0),np.uint8)
    for q_ in tex[out[sel]]*S0:cv2.fillConvexPoly(m,np.int32(np.round((q_-.5)*16)),1,cv2.LINE_8,4)
    return (cv2.dilate(m,np.ones((2,2)))>0)&on
aws=(ridx>.55)&(abs(tc[:,0])<.44)&(tc[:,1]>.1)&(tc[:,1]<.24)&(tc[:,2]>.19);aw=tris(aws);print('awning tris',aws.sum())
cus=np.array([-.4120,-.3530,-.2930,-.2326,-.1744,-.1151,-.0552,.0041,.0581,.1174,.1733,.2279,.2900,.3520,.4120]);k=np.interp(x,cus,np.arange(15));k=np.where(x<cus[0],-.01+0*k,np.where(x>cus[-1],14.01,k));st=np.clip(np.floor(k),0,13).astype(int);fr=k-np.floor(k)
red=np.array([196,22,30],'f4');cream=np.array([240,229,212],'f4');c=np.where((st%2==0)[...,None],red,cream);e=np.minimum(fr,1-fr);sh=(1-.13*np.exp(-(e/.035)**2)+.025*nz)*np.where(N[...,2]>.8,1,.97);lay(aw,c*sh[...,None],.5);print('awning',aw.sum())
# banners: gold trim all the way round
tg=((hh>72)&(hh<108)&(ss>70)|(hh>10)&(hh<34)&(ss>95)&(vv>125)).mean(1);px=abs(pos[out][:,:,0]).min(1);bs=(px>.372)&(tc[:,1]<.02)&(tc[:,1]>-.26)&(tc[:,2]>.085)&(tc[:,2]<.14)&(tg>(.35));bs|=(px>.40)&(tc[:,1]<-.17)&(tc[:,1]>-.262)&(tc[:,2]>.06)&(tc[:,2]<.16);print('banner tris',bs.sum());ban=tris(bs);teal=(H>72)&(H<108)&(S>70);dark=ban&~teal&~gold&((abs(N[...,2])<.75)|(V<120));lay(dark,np.array([226,172,58],'f4')*(1+.03*nz)[...,None]);print('banner trim',dark.sum());bx=np.abs(np.abs(x)-.4374);inner=ban&(N[...,2]>.7)&(bx<.049)&(y<-.02)&(y>-.115);zb=np.median(z[inner]);tcol=np.median(im[ban&teal&(y<-.11)],0);lay(inner,tcol*(1+.025*nz)[...,None]);print('banner face',inner.sum(),zb,np.percentile(z[inner],[1,99]),tcol)
lip=on&(abs(x)<.34)&(y>-.262)&(y<-.236)&(z>.10);print('lip',lip.sum(),np.histogram(y[lip],6));f1=np.median(im[lip&(N[...,2]>.7)],0) if (lip&(N[...,2]>.7)).any() else 0;f2=np.median(im[lip&(N[...,1]>.7)],0) if (lip&(N[...,1]>.7)).any() else 0;print(f1,f2)
# any teal or grey left on side ledges
left=on&(z<.095)&(y<.19)&(((H>60)&(H<115)&(S>30))|((S<60)&(V>60)));left=cv2.dilate(left.astype(np.uint8),np.ones((5,5))).astype(bool)&on&(z<.095)&(y<.19);lay(left,np.array([98,58,34],'f4')*grain,1.);print('ledge',left.sum())
im=np.clip(im,0,255)
# re-bleed edges of charts
src=im.copy();mm=on.copy()
for _ in range(8):
    ker=np.ones((3,3),np.float32);num=cv2.filter2D(src*mm[...,None],-1,ker);den=cv2.filter2D(mm.astype('f4'),-1,ker);nw=(den>0)&~mm;src[nw]=num[nw]/den[nw][:,None];mm|=nw
im=src
# shelf planks stood in front of the shelves. set them behind, so there is room for hats
q_=pos[out];zz=q_[:,:,2];yy_=q_[:,:,1];c_=q_.mean(1);pl=(zz.min(1)>.028)&(zz.max(1)<.0815)&(abs(q_[:,:,0]).max(1)<.310)&(yy_.min(1)>-.2755)&(yy_.max(1)<.125)
u_=np.unique(out[pl]);oth=np.unique(out[~pl]);print('planks',pl.sum(),'shared',len(np.intersect1d(u_,oth)));
sh_=np.intersect1d(u_,oth);mp=np.arange(len(pos));pos=np.vstack([pos,pos[sh_]]);nor=np.vstack([nor,nor[sh_]]);tex=np.vstack([tex,tex[sh_]]);mp2=mp.copy();mp2[sh_]=np.arange(len(mp),len(mp)+len(sh_));out=out.copy();out[pl]=mp2[out[pl]];pos=pos.copy();pos[np.unique(out[pl]),2]-=.098
# raised counter sun, same emblem as the hats
free=~(cv2.dilate(on.astype(np.uint8),np.ones((3,3)))>0);I=cv2.integral(free.astype(np.uint8));sz=next(q for q in range(14,4,-1) if (lambda I2:(I2[q:,q:]-I2[:-q,q:]-I2[q:,:-q]+I2[:-q,:-q]>=q*q).sum()>q*q*9)(I));print("patch",sz);T=I[sz:,sz:]-I[:-sz,sz:]-I[sz:,:-sz]+I[:-sz,:-sz];uvk={}
for kk,cc in((3,(240,184,60)),(1,(255,217,122))):
    yy,xx=np.unravel_index(T.argmax(),T.shape);assert T.max()==sz*sz;im[yy:yy+sz,xx:xx+sz]=cc;free[yy:yy+sz,xx:xx+sz]=False;I=cv2.integral(free.astype(np.uint8));T=I[sz:,sz:]-I[:-sz,sz:]-I[sz:,:-sz]+I[:-sz,:-sz];uvk[kk]=((xx+sz/2)/S0,(yy+sz/2)/S0)
b=capmesh.B();capmesh.sun(b,lambda X,Y,off:np.stack([X*.262,-.4030+(Y-.205)*.196,.1335+off*.30+0*X],-1));[capmesh.sun(b,lambda X,Y,off,sg=sg:np.stack([sg*.4374+X*.098,-.0925+(Y-.205)*.125,zb+.0012+off*.13+0*X],-1)) for sg in(-1,1)];v,n,uv,f=b.done()
if ((np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])[:,2]).sum())<0:f=f[:,::-1];n=-n
uv=np.array([uvk[int(q[1]*1024//200)] for q in uv]);print('sun',v.min(0),v.max(0),len(f))
o=len(pos);pos=np.vstack([pos,v]);nor=np.vstack([nor,n]);tex=np.vstack([tex,uv]);out=np.vstack([out,f+o])
tx=im.astype(np.uint8);Image.fromarray(tx).save('stall_done.png');B=io.BytesIO();Image.fromarray(tx).save(B,'PNG');glbio.write('SunspireMarket.glb',pos,nor,tex,out,B.getvalue(),name='SunspireMarket');M=(pos.astype('f4'),nor.astype('f4'),tex.astype('f4'),out.astype('u4'),B.getvalue(),'image/png');print('tris',len(out))
a=views(M,[(0,0,7),(25,14,6)],center=(0,-.35,.1))+views(M,[(0,0,9)],center=(.44,-.12,.1))+views(M,[(0,0,4.5)],center=(0,.2,.1))+views(M,[(0,8),(40,15),(90,10),(135,25)]);sheet(a,4,'v.jpg')
