"""Otto: a smooth chin under the moustache, clean skin beside the scarf, and tidy teeth."""
from grid import *
from face2 import texel,smooth
from scipy.spatial import cKDTree
def kind(c):r,g,b=c[...,0].astype(int),c[...,1].astype(int),c[...,2].astype(int);scarf=(r-b>132)&(g>110);grey=(abs(r-b)<30);skin=~scarf&~grey&(r-b>35)&(r>120);return scarf,grey,skin
def run():
    t=mesh('Otto');t['N']=N0(t);p=t['n'].copy();im=t['im'].copy();h,w=im.shape[:2];f=t['idx']
    # what each triangle is painted as
    M,T=texel(t,np.where((p[f][:,:,1].max(1)>.64)&(p[f][:,:,1].min(1)<.79)&(p[f][:,:,2].min(1)>-.02))[0],h,w);on=T>=0;sc,gr,sk=kind(im);K=len(f);n=np.maximum(np.bincount(T[on],minlength=K),1);F=lambda m:np.bincount(T[on],m[on],K)/n;fs,fg,fk=F(sc),F(gr),F(sk);m=p[f].mean(1)
    isk=(fk>.55)&(fs<.3);V=np.zeros(len(p),bool);V[f[isk]]=True;B=np.zeros(len(p),bool);B[f[(fs>.5)|(fg>.6)]]=True
    # same place, same point
    _,inv=np.unique(np.round(p,5),axis=0,return_inverse=True);inv=inv.ravel();Vw=np.bincount(inv,V)>0;Bw=np.bincount(inv,B)>0
    reg=(p[:,1]<.7365)&(p[:,1]>.655)&(abs(p[:,0])<.105)&(p[:,2]>.02)&Vw[inv]
    x,y,z=p[:,0],p[:,1],p[:,2];use=reg&~Bw[inv]&(t['N'][:,2]>.2);A=lambda X,Y:(lambda u,v:np.stack([np.ones_like(u),u*u,u**4,v,v*v,v**3,u*u*v],-1))(X/.07,(Y-.705)/.03);q=p[use];W_=np.ones(len(q));a=A(q[:,0],q[:,1])
    for _ in range(20):c=np.linalg.lstsq(np.vstack([a*W_[:,None],np.diag([0,.02,.3,.02,.1,.6,.3])]),np.concatenate([q[:,2]*W_,np.zeros(7)]),rcond=None)[0];e=abs(a@c-q[:,2]);W_=1/(1+(e/.003)**2)
    S=lambda X,Y:A(X,Y)@c;print('skin points',use.sum(),'fit',np.median(e).round(4),'move max',abs(S(x[reg],y[reg])-z[reg]).max().round(4))
    k=(1-smooth(.722,.7365,y[reg]))*(1-smooth(.070,.100,abs(x[reg])));dz=np.clip(S(x[reg],y[reg])-z[reg],-.012,.012);p[reg,2]=z[reg]+dz*k
    e_=.001;X,Y=x[reg],y[reg];g=np.stack([-(S(X+e_,Y)-S(X-e_,Y))/(2*e_),-(S(X,Y+e_)-S(X,Y-e_))/(2*e_),np.ones(len(X))],1);g/=np.linalg.norm(g,axis=1,keepdims=True);N=np.array(t['N'],float);Nk=N[reg]*(1-k[:,None])+g*k[:,None];own=V[reg]&~B[reg];r_=np.where(reg)[0][own];N[r_]=(Nk/np.linalg.norm(Nk,axis=1,keepdims=True))[own]
    # skin colour: slow average that ignores anything close to the scarf or the moustache
    zone=on&isk[np.maximum(T,0)]&(M[...,1]<.7335)&(M[...,2]>.0);src=on&(sc|gr)&(M[...,1]<.75);ys,xs=np.where(src);r0=np.random.default_rng(1).permutation(len(ys))[:40000];near=cKDTree(M[ys[r0],xs[r0]]);yz,xz=np.where(zone);d=near.query(M[yz,xz])[0];col=im[yz,xz].astype(float);med=np.median(col[(d>.006)],0);good=(d>.0055)&(np.abs(col-med).max(1)<38);G=np.where(good)[0];G=G[np.random.default_rng(2).permutation(len(G))[:20000]];tr=cKDTree(M[yz[G],xz[G]]);D,I=tr.query(M[yz,xz],k=60);ww=np.exp(-(D/np.maximum(D[:,-1:],.006))**2*2);avg=(col[G][I]*ww[...,None]).sum(1)/ww.sum(1)[:,None];kk=(1-smooth(.722,.7335,M[yz,xz][:,1]))[:,None];out=im.astype(float);out[yz,xz]=col*(1-kk)+avg*kk;im=out.clip(0,255).astype(np.uint8);print('skin texels',len(yz),'median',med)
    np.savez('faces/Otto_mesh.npz',p=p,N=N,im=im);np.save('faces/Otto_scarf.npy',fs>.35)
def teeth():
    from face2 import frontpic,XY,membrane
    t=load2('Otto');O,B=frontpic(t,t['n'],t['N'],.744);X,Y=XY(B,O.shape);v=O.max(2);sat=v-O.min(2);tz=(Y<.7580-.53*abs(X))&(Y>.7345)&(abs(X)<.036);hair=(sat<.20)&(v>.33)&~tz;hair=cv2.morphologyEx(hair.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5)))>0;fat=cv2.dilate(hair.astype(np.uint8),np.ones((13,13)))>0
    hole=(((abs(X)/.036)**4+((Y-.7480)/.0165)**4)<1)&~hair;free=hole|fat;base=membrane(np.where(free[...,None],0,cv2.GaussianBlur(O,(0,0),1.)),free);np.savez('faces/Otto_skin.npz',base=base,hole=hole,B=np.array(B))
    # the same clean mouth goes onto every layer of paint there, not only the one in front
    from face2 import smile,WW,S as S_
    art=np.where(hole[...,None],smile('Otto',X,Y,base),O);f=t['idx'];p=t['n'];im=t['im'];h,w=im.shape[:2];q=p[f];tri=np.where((abs(q[:,:,0]).max(1)<.045)&(q[:,:,1].max(1)<.764)&(q[:,:,1].min(1)>.728)&(q[:,:,2].min(1)>.02))[0];M,T=texel(t,tri,h,w);on=T>=0;c=im.astype(int);gr=((c.max(2)-c.min(2)<48)&(c.max(2)<222)&(c.max(2)>85));gt=(np.bincount(T[on],gr[on],len(f))/np.maximum(np.bincount(T[on],minlength=len(f)),1)>.5)
    # pieces on the underside of the moustache are whisker all over, never half skin
    fn=np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]);fn/=np.linalg.norm(fn,axis=1,keepdims=True)+1e-12;zone=np.zeros(len(f),bool);zone[tri]=True;gt|=zone&(q[:,:,1].mean(1)>.744)&(fn[:,1]<-.45)&((fn[:,2]<0)|((fn[:,2]<.6)&(q[:,:,2].mean(1)>.107)));gt&=zone
    gt=gt[np.maximum(T,0)]&on;src=gt&gr&(c.max(2)<200);sy,sx=np.where(src);hy,hx=np.where(gt&~cv2.erode(src.astype(np.uint8),np.ones((3,3))).astype(bool));fill=im[sy,sx][cKDTree(M[sy,sx]).query(M[hy,hx],k=12)[1]].mean(1)
    xi=np.nan_to_num((M[...,0]-B[0])/WW*S_-.5,nan=-9).astype(np.float32);yi=np.nan_to_num((B[3]-M[...,1])/WW*S_-.5,nan=-9).astype(np.float32);full=(((abs(X)/.036)**4+((Y-.7480)/.0165)**4)<1);A=cv2.remap(np.where(full[...,None],smile('Otto',X,Y,base),O).astype(np.float32),xi,yi,cv2.INTER_LINEAR);k=(cv2.remap(cv2.erode(full.astype(np.uint8),np.ones((5,5))).astype(np.float32),xi,yi,cv2.INTER_LINEAR)*on*~gt)[...,None];z=dict(np.load('faces/Otto_mesh.npz'));z['im']=((im/255*(1-k)+A*k).clip(0,1)*255+.5).astype(np.uint8);z['im'][hy,hx]=fill.astype(np.uint8);print('whisker texels filled',len(hy));np.savez('faces/Otto_mesh.npz',**z);print('mouth texels',int((k>.5).sum()))
if __name__=='__main__':
    run();teeth();t=load2('Otto')
    import look
    R=[np.hstack([cv2.resize(look.draw(t['n'],t['N'],t['uv'],t['idx'],t['im'],a,(-.1,.1,.655,.805),800),(800,600)) for a in(0,.6,-.6)])];cv2.imwrite('ot.jpg',np.vstack(R)[...,::-1],[1,93])
