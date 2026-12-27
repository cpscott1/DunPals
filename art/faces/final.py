"""Give a talking character a sharp face: tidy paint, new parts, and a high detail picture for the head."""
from kitview import *
from face2 import membrane,texel,smile,rr,SMILE,AREA
import gear
sys.path.insert(0,'/home/claude/talk/sr')
from sr import up4
from face2 import WW,smooth
sys.path.insert(0,'/home/claude/talk/sr')
BODY,CELL=1536,768
BOX={'hanaStride':(-.0875,.0875,.722,.897),'kaiStride':(-.0875,.0875,.700,.875),'leoStride':(-.0875,.0875,.703,.878),'mayaStride':(-.0875,.0875,.702,.877),'soraStride':(-.0875,.0875,.708,.883),'zuriStride':(-.0875,.0875,.762,.937),'Holly':(-.0875,.0875,.6815,.8565),'mentor':(-.0925,.0925,.735,.920),'Nick':(-.092,.092,.725,.909),'Otto':(-.105,.105,.70,.91),'Noelle':(-.0875,.0875,.725,.90),'Nia':(-.0875,.0875,.69,.865),'Seller':(-.0925,.0925,.735,.92),'Apprentice':(-.092,.092,.68,.864),'Astronomer':(-.09,.09,.71,.89),'Attendant':(-.09,.09,.75,.93)}
# freckles: the sharpener reads them as noise, so they are found first and dotted back in. Eye height and strength.
FRECK={'kaiStride':(.792,.80),'mayaStride':(.798,.82),'soraStride':(.8043,.86),'zuriStride':(.852,.84),'hanaStride':(.820,.88),'Attendant':(.836,.88)}
KIT=('mentor','Holly','Apprentice','leoStride','Nick','Astronomer')
def knit(n,t):
    """knitted things keep their own paint"""
    p,f=t['n'],t['idx'];h,w=t['im'].shape[:2];uv=t['uv'][f].mean(1)%1;c=t['im'][(uv[:,1]*h).astype(int)%h,(uv[:,0]*w).astype(int)%w].astype(int);y=p[f][:,:,1].mean(1);r,g,b=c.T
    return {'Nick':(g>r+6),'Attendant':(r-b>88)&(y>.872)&(r-g>38),'soraStride':(y>.872)&(abs(r-b)<22)&(r<110),'Otto':np.load('faces/Otto_scarf.npy') if n=='Otto' else None,'hanaStride':(g>r+3)&(y>.86)}.get(n,np.zeros(len(f),bool))
def dots(n,O,U,sc,box):
    ey,k=FRECK[n];S=O.shape[0];y,x=np.mgrid[:S,:S];X=(x+.5)/sc+box[0];Y=box[3]-(y+.5)/sc;L=O.astype(np.float32).mean(2);u=.00085*sc;d=cv2.GaussianBlur(L,(0,0),u*3.2)-cv2.GaussianBlur(L,(0,0),u*.55);flat=cv2.GaussianBlur(np.abs(L-cv2.GaussianBlur(L,(0,0),u*3.2)),(0,0),u*5)
    zone=(Y<ey-.0165)&(Y>ey-.047)&(abs(X)<.069)&~((abs(X)<.021)&(Y<ey-.030));zone&=~((abs(X)<.062)&(Y>ey-.0205));mx=cv2.dilate(d,np.ones((int(u*3)|1,int(u*3)|1)));pk=zone&(d>=mx)&(d>7.5)&(flat<9);ys,xs=np.where(pk);v=d[ys,xs];o=np.argsort(-v)[:46];A=np.zeros((S,S),np.float32);rg=np.random.default_rng(5)
    for i in o:q=np.clip(v[i]/20,.45,1);R=u*(.62+.42*q);A=np.maximum(A,q*np.exp(-(((x-xs[i])/R)**2+((y-ys[i])/(R*.86))**2)**1.4))
    print(n,'freckles',len(o));m=(1-(1-k)*1.55*A)[...,None];return (U*np.dstack([1-(1-k)*1.0*A,1-(1-k)*1.6*A,1-(1-k)*1.7*A])).clip(0,255).astype(np.uint8)
def rast_ids(P2,z,f,S):
    """which triangle is in front at every pixel, and how many pixels each would cover"""
    Z=np.full((S,S),-9.);I=np.full((S,S),-1);cov=np.zeros(len(f),int);L=[None]*len(f)
    for k,t in enumerate(f):
        a,b,c=P2[t];d=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
        if d>=-1e-9:continue
        x0,y0=np.floor(np.minimum(np.minimum(a,b),c)).astype(int);x1,y1=np.ceil(np.maximum(np.maximum(a,b),c)).astype(int)
        if x0<1 or y0<1 or x1>S-2 or y1>S-2:continue
        X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));gx,gy=X+.5,Y+.5;u=((gx-a[0])*(c[1]-a[1])-(gy-a[1])*(c[0]-a[0]))/d;v=((b[0]-a[0])*(gy-a[1])-(b[1]-a[1])*(gx-a[0]))/d;m=(u>=-1e-6)&(v>=-1e-6)&(u+v<=1+1e-6);cov[k]=max(m.sum(),1);yy,xx=Y[m],X[m];zz=z[t[0]]+u[m]*(z[t[1]]-z[t[0]])+v[m]*(z[t[2]]-z[t[0]]);g=zz>Z[yy,xx];Z[yy[g],xx[g]]=zz[g];I[yy[g],xx[g]]=k;L[k]=(yy,xx,zz)
    seen=np.zeros(len(f),int);near=cv2.dilate(Z.astype(np.float32),np.ones((9,9)))   # stay clear of the edge of anything in front
    for k in np.where(cov>0)[0]:yy,xx,zz=L[k];seen[k]=((zz>=Z[yy,xx]-.0008)&(zz>=near[yy,xx]-.013)).sum()
    return cov,seen
def paint(t,p,tri,a,box,S,SS=4):
    """draw the chosen triangles from the big original painting, then sharpen"""
    q=turn(p,a);N=turn(t['N'],a);lo=240 if S>500 else 200;O=raster(q,t['uv'],tri,N,t['im'],box,lo*SS)[:lo*SS].copy();mk=raster(q,t['uv'],tri,N,np.zeros_like(t['im']),box,lo*SS)[:lo*SS,:,0]<100
    if O.shape[0]<lo*SS:O=np.pad(O,((0,lo*SS-O.shape[0]),(0,0),(0,0)),'edge');mk=np.pad(mk,((0,lo*SS-mk.shape[0]),(0,0)))
    _,L=cv2.distanceTransformWithLabels((~mk).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);T=np.zeros((L.max()+1,3),np.uint8);T[L[mk]]=O[mk];O=T[L];OO=O;O=cv2.resize(O,(lo,lo),interpolation=cv2.INTER_AREA);U=up4(O).astype(np.float32);U+=cv2.resize(cv2.GaussianBlur(O.astype(np.float32)-cv2.resize(U,(lo,lo),interpolation=cv2.INTER_AREA),(0,0),1.6),(lo*4,lo*4),interpolation=cv2.INTER_CUBIC);U=U.clip(0,255).astype(np.uint8);U=cv2.resize(U,(S,S),interpolation=cv2.INTER_AREA)
    if t.get('freck') and a==0 and S>500:U=dots(t['freck'],cv2.resize(OO,(S,S),interpolation=cv2.INTER_AREA),U,S/(box[1]-box[0]),box)
    return U
def capclean(t):
    """plain black crown. The logo is printed by the game, so the smeared copy underneath goes"""
    p=t['n'];f=t['idx'];h,w=t['im'].shape[:2];fn=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]);fn/=np.linalg.norm(fn,axis=1,keepdims=True)+1e-12;m=p[f].mean(1);tr=np.where((m[:,1]>.885)&(fn[:,1]>-.12)&(m[:,2]>-.02)&(p[f][:,:,1].min(1)>.876))[0];M,T=texel(t,tr,h,w);on=T>=0;v=t['im'].astype(int);c=v.max(2);bad=on&(M[...,1]>.8)&~((np.abs(M[...,0])<.076)&(M[...,1]<.897)&(M[...,2]<.082))&~((v[...,0]>v[...,2]+35)&(M[...,1]<.905))&~((v[...,1]>v[...,0]+18)&(fn[np.maximum(T,0),1]<.05)&(M[...,1]<.905))
    bad=cv2.dilate(bad.astype(np.uint8),np.ones((5,5)))>0;bad&=on;im=t['im'].copy();rng=np.random.default_rng(3).normal(0,.8,bad.sum());t['crown']=np.isin(np.arange(len(f)),tr)&(np.median(v[(t['uv'][f].mean(1)[:,1]*h).astype(int)%h,(t['uv'][f].mean(1)[:,0]*w).astype(int)%w],1)<400);im[bad]=np.clip(np.array([14,14,17])+rng[:,None],0,40);print('cap paint cleaned',bad.sum());t['im']=im
def build(n):
    rest0=load2(n)['n'].copy();new=n in gear.DIAL;t=gear.dress(n) if new else load2(n);worn=t.get('tucked',np.zeros(len(rest0),bool));t['j']=np.array(t['j']);kitn=None
    if n=='mentor':capclean(t)
    t['freck']=n if n in FRECK else None;p=t['n'];kn=knit(n,t)
    if n in KIT:
        p0=t['n'].copy();p=tuck(n,t)
        if n in kit.SPEC:bare(n,t,p0)
        g=t['tucked'][t['idx']];mix=np.where(g.any(1)&~g.all(1))[0];h,w=t['im'].shape[:2];M,T=texel(t,mix,h,w);on=T>=0;im=t['im'].copy()
        if n=='Holly':im[on]=(15,33,29)
        elif n!='mentor':pass
        else:
            v=im.max(2);b=on&(v<112)&((np.abs(M[...,0])<.036)|(np.abs(M[...,0])<.080)&(M[...,1]<.834));im[b]=(176,116,74)
        t['im']=im
    f=t['idx'];uv=t['uv'];H=p[:,1]>.64
    # charts: straight on, a second layer for what sits behind, and both sides
    B=BOX[n];w=B[1]-B[0];cx=0;hh=.21 if n!='Holly' else .235;y0=B[2]-.012;charts=[('front',0,B,CELL,0,0,.50),('left',1.15,None,384,0,768,.42),('right',-1.15,None,384,384,768,.42),('under',0,B,384,0,1152,.42)]
    fn=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]);fn/=np.linalg.norm(fn,axis=1,keepdims=True)+1e-12;left=(p[f][:,:,1].min(1)>B[2]-.02);out=[];side=np.zeros((CELL*2,CELL,3),np.uint8);W2=BODY+CELL;H2=BODY
    t['tucked']=(t['tucked']|worn) if n in KIT else worn;left&=~t['tucked'][f].all(1)
    if n=='mentor':left&=~t['crown']
    left&=~kn
    if os.path.exists(f'faces/{n}_hands_off.npy'):left&=~np.load(f'faces/{n}_hands_off.npy')
    for nm,a,b,S,ox,oy,lim in charts:
        q=turn(p,a)
        if b is None:s=q[left[...,None].repeat(3,1).ravel() if 0 else np.unique(f[left])];c=(np.percentile(s[:,0],3)+np.percentile(s[:,0],97))/2;b=(c-hh/2,c+hh/2,y0,y0+hh)
        cand=np.where(left&(turn(fn,a)[:,2]>lim))[0];sc=S/(b[1]-b[0]);P2=np.stack([(q[:,0]-b[0])*sc,(b[3]-q[:,1])*sc],1);cov,seen=rast_ids(P2,q[:,2],f[cand],S);ok=cand[(cov>0)&(seen>=cov)]
        if len(ok)<4:continue
        pic=paint(t,p,f[ok],a,b,S)
        if nm=='front' and n in SMILE:   # the resting smile is drawn, so draw it at full size
            y,x=np.mgrid[:S,:S];X=(x+.5)/sc+b[0];Y=b[3]-(y+.5)/sc;zz=np.load(f'faces/{n}_skin.npz');bs=cv2.resize(zz['base'].astype(np.float32),None,fx=1,fy=1);xi=((X-zz['B'][0])/WW*900-.5).astype(np.float32);yi=((zz['B'][3]-Y)/WW*900-.5).astype(np.float32);base=cv2.remap(bs,xi,yi,cv2.INTER_LINEAR);hm=cv2.remap(cv2.GaussianBlur(cv2.erode(zz['hole'].astype(np.uint8),np.ones((9,9))).astype(np.float32),(0,0),3),xi,yi,cv2.INTER_LINEAR);near=1-smooth(1.0,1.25,np.maximum(np.abs(X)/(SMILE[n]['w']+.0035),np.abs(Y-SMILE[n]['y']+SMILE[n]['low']/2)/(SMILE[n]['low']/2+.006)));k=(hm if n=='Otto' else hm*near)[...,None];pic=(np.clip(pic/255.*(1-k)+smile(n,X,Y,base,.00009)*k,0,1)*255+.5).astype(np.uint8)
        side[oy:oy+S,ox:ox+S]=pic;nu=np.stack([(BODY+ox+P2[:,0])/W2,(oy+P2[:,1])/H2],1);out.append((ok,nu));left[ok]=False;print(n,nm,len(ok),flush=True)
    atlas=np.zeros((H2,W2,3),np.uint8);atlas[:BODY,:BODY]=cv2.resize(t['im'],(BODY,BODY),interpolation=cv2.INTER_AREA);atlas[:,BODY:]=side
    F2=f.copy();V=[np.arange(len(p))];U=[uv*[BODY/W2,1.]];k=len(p)
    for ok,nu in out:u,i=np.unique(f[ok],return_inverse=True);V.append(u);U.append(nu[u]);F2[ok]=i.reshape(-1,3)+k;k+=len(u)
    V=np.concatenate(V);U=np.vstack(U);SRC=V.copy();P,N=p[V],t['N'][V];J,Wt=t['j'][V],t['w'][V]
    if n in KIT:
        v,nn,u,ff=parts(n).out()
        if n=='Nick':v,nn,u,ff=backing(dict(t,n=p),v,nn,u,ff,(-.013,.013),(.834,.8485))
        if n=='mentor':   # skin behind the rims where the old frame used to touch his cheeks
            from scipy.interpolate import RBFInterpolator
            fr=(t['N'][:,2]>.3)&(p[:,2]>.035)&~t['tucked']&(abs(p[:,0])<.075)&(p[:,1]>.79)&(p[:,1]<.85);g=np.unique(np.round(p[fr],4),axis=0);g=g[np.unique(np.round(g[:,:2],3),axis=0,return_index=True)[1]];R=RBFInterpolator(g[:,:2],g[:,2],smoothing=1e-4,neighbors=40)
            for s_ in(-1,1):
                X_,Y_=np.meshgrid(np.linspace(.0165,.037,12),np.linspace(.8125,.8205,5));q_=np.stack([s_*X_.ravel(),Y_.ravel()],1);P_=np.column_stack([q_,R(q_)-.0070]);N_=np.tile([0,.12,.99],(len(P_),1));U_=np.tile([.5,(4*24+12)/384],(len(P_),1));F_=kit.fix(P_,N_,kit.grid_faces(5,12,False,False));ff=np.vstack([ff,F_+len(v)]);v=np.vstack([v,P_]);nn=np.vstack([nn,N_]);u=np.vstack([u,U_])
        atlas[1152:1536,BODY+384:]=(kit.kitpic()*255+.5).astype(np.uint8);dom=t['j'][np.arange(len(p)),t['w'].argmax(1)];hd=np.bincount(dom[p[:,1]>.86]).argmax();U=np.vstack([U,(u*384+[BODY+384,1152])/[W2,H2]]);F2=np.vstack([F2,ff+len(P)]);P=np.vstack([P,v]);N=np.vstack([N,nn]);j=np.zeros((len(v),4),J.dtype);j[:]=hd;ww=np.zeros((len(v),4),np.float32);ww[:,0]=1;J=np.vstack([J,j]);Wt=np.vstack([Wt,ww]);SRC=np.concatenate([SRC,np.full(len(v),-1)])
    tag=np.array(['']*len(P),dtype='U10')
    if new:
        atlas[1152:1536,BODY+384:]=(gear.swatches(kit.kitpic())*255+.5).astype(np.uint8)
        for (v,nn,u,ff),name in gear.pieces(n,t):
            j,ww=gear.bones(t,rest0,t['j'],t['w'],v,not(name=='compass' and n in gear.HANG and len(v)<400));U=np.vstack([U,(u*384+[BODY+384,1152])/[W2,H2]]);F2=np.vstack([F2,ff+len(P)]);P=np.vstack([P,v]);N=np.vstack([N,nn]);J=np.vstack([J,j]);Wt=np.vstack([Wt,ww]);SRC=np.concatenate([SRC,np.full(len(v),-1)]);tag=np.concatenate([tag,np.full(len(v),name)])
    # drop points nothing uses any more
    us,i=np.unique(F2,return_inverse=True);F2=i.reshape(-1,3);np.savez(f'faces/{n}_final.npz',p=P[us],N=N[us],uv=U[us],j=J[us],w=Wt[us],f=F2,src=SRC[us],tag=tag[us]);cv2.imwrite(f'faces/{n}_atlas.png',atlas[...,::-1]);print(n,'done',len(us),len(F2),flush=True)
if __name__=='__main__':
    for n in sys.argv[1:]:build(n)
