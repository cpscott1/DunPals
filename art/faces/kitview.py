from grid import *;import kit
def tint(t):im=t['im'];h,w=im.shape[:2];return im[(t['uv'][:,1]*h).astype(int)%h,(t['uv'][:,0]*w).astype(int)%w].astype(int)
GEAR0=np.array([.0833,.8309,.0411])
def parts(n):return kit.frames(n) if n in kit.SPEC else kit.glasses() if n=='mentor' else kit.phones() if n=='Holly' else kit.gear(GEAR0+kit.GN*.0090,BARPTS())
def BARPTS():
    t=mesh('Apprentice');q=turn(t['n'],.95);f=t['idx'];sc=5000;P=np.stack([q[:,0],q[:,1]],1);out=[]
    for x,y in((.0533,.8285),(.0515,.8225),(.0497,.8165),(.0480,.8105),(.0464,.8050)):
        A,B,C=P[f[:,0]],P[f[:,1]],P[f[:,2]];d=(B[:,0]-A[:,0])*(C[:,1]-A[:,1])-(B[:,1]-A[:,1])*(C[:,0]-A[:,0]);d=np.where(abs(d)<1e-12,1e-12,d);u=((x-A[:,0])*(C[:,1]-A[:,1])-(y-A[:,1])*(C[:,0]-A[:,0]))/d;v=((B[:,0]-A[:,0])*(y-A[:,1])-(B[:,1]-A[:,1])*(x-A[:,0]))/d;m=(u>=0)&(v>=0)&(u+v<=1);z=(q[f[:,0],2]+u*(q[f[:,1],2]-q[f[:,0],2])+v*(q[f[:,2],2]-q[f[:,0],2]))[m].max();out.append([x,y,z+.0012])
    return turn(np.array(out),-.95)
EYES={'Astronomer':(.041,.814,.0245,.0150),'leoStride':(.0405,.8015,.0240,.0160)}
def press(P,N,c,g):
    """lay the old frame flat, a hair under the skin, so nothing is stretched between his face and the new glasses"""
    from scipy.interpolate import RBFInterpolator
    N=np.asarray(N,float);skin=~g&(c[:,0]-c[:,2]>34)&(c[:,0]>c[:,1]+18);ax=abs(P[:,0]);q=P[g].copy();sx=np.where(q[:,0]<0,-1,1.)
    u=lambda a:a[np.unique(np.round(a[:,:2],3),axis=0,return_index=True)[1]]
    A=~g&(N[:,2]>.25)&(P[:,2]>.055)&(ax<.078)&(P[:,1]>.795)&(P[:,1]<.885);F=RBFInterpolator(u(P[A])[:,:2],u(P[A])[:,2],smoothing=1e-5,neighbors=24)
    B=skin&(np.abs(N[:,0])>.35)&(ax>.055)&(P[:,2]>-.02)&(P[:,2]<.095)&(P[:,1]>.80)&(P[:,1]<.875);b=u(np.stack([P[B,1],P[B,2],ax[B]],1));S=RBFInterpolator(b[:,:2],b[:,2],smoothing=1e-5,neighbors=16)
    fr=np.abs(q[:,0])<.060;q[fr,2]=np.minimum(F(q[fr,:2])-.0008,q[fr,2]+.002);q[~fr,2]=np.minimum(q[~fr,2],.0835);q[~fr,0]=sx[~fr]*(S(q[~fr][:,1:])-.0008).clip(.050,.088);return q
def tuck(n,t):
    """fold the worn out glasses or headphones inside the new parts. Nothing is cut, so the head stays closed"""
    p=t['n'].copy();c=tint(t)
    if n in kit.SPEC:
        from scipy.spatial import cKDTree
        q=dict(kit.SPEC[n]);L=np.vstack(kit.frames(n).lines)
        if q.get('fwd'):L=L-np.array([0,0,1.])*(L[:,2:]>.0925)*q['fwd'];q['z']=(q['z'][0]-q['fwd'],)+q['z'][1:]
        d,i=cKDTree(L).query(p);r,g_,b=c[:,0],c[:,1],c[:,2]
        own={'leoStride':(c.max(1)<165)&(r>b+8),'Nick':(r>140)&(g_>105)&(r-b>45),'Astronomer':((r>85)&(g_>75)&(r-b>25)&(r-g_<34))|((c.max(1)-c.min(1)<40)&(r>120))}[n]
        front=p[:,2]>q['z'][0]-.022;arm=(abs(p[:,0])>.066)&~front
        ax,y_,zz=abs(p[:,0]),p[:,1],p[:,2];lim={'leoStride':[(.026,.0845),(.040,.080)],'Nick':[(.050,.0915),(.060,.084)],'Astronomer':[(.030,.1005),(.045,.088)]}[n];det=np.zeros(len(p),bool)   # old frame that stands clear of the face
        for x0,z0 in lim:det|=(ax>x0)&(ax<.095)&(zz>z0)&(y_>q['cy']-q['hh']-.008)&(y_<q['cy']+q['hh']+.006)
        side=(ax>.066)&(zz<q['z'][0]-.012)&(zz>-.02)&(abs(y_-q['arm'][3][1])<.024)&own
        g=det|(side&(d<(.0095 if n=='leoStride' else .022)))|(own&(d<(.0135 if n=='Astronomer' else .0085))&(front|arm))|((d<{'leoStride':.0068,'Nick':.0040,'Astronomer':.0020}[n])&front)|(arm&(d<(.0062 if n=='leoStride' else .0040)))
        g&=~((abs(p[:,0])<.066)&(p[:,2]<q['z'][0]-.022)&~det)
        if n=='Nick':g&=~((ax<.027)&(y_<.8465)&(zz>q['z'][0]-.03)&(d>.0022))   # that gold is only painted on his nose
        arm_=np.array(q['arm']);o_=np.argsort(arm_[:,2]);ax_=np.interp(zz,arm_[o_,2],arm_[o_,0]);ay_=np.interp(zz,arm_[o_,2],arm_[o_,1]);g|=(n=='Astronomer')&(zz>.026)&(zz<q['z'][0]-.004)&(ax>ax_-.0055)&(abs(y_-ay_)<.013)
        eye=EYES.get(n);g&=~(((ax-eye[0])/eye[2])**2+((y_-eye[1])/eye[3])**2<1) if eye else True
        if n=='Astronomer':g&=~((y_>.8245)&(ax<.071));g&=~((y_>.8235)&(ax>.071)&(zz<q['z'][0]-.012)&(d>.0045))
        w=p[g]-L[i[g]];w/=np.maximum(np.linalg.norm(w,axis=1,keepdims=True)/.0009,1);p[g]=L[i[g]]+w
        if n=='Nick':p[g]=press(t['n'],t['N'],c,g)
        ok=~g&(t['N'][:,2]>.25)&(t['n'][:,2]>.03);Nn=np.array(t['N'],float);Nn[g]=Nn[ok][cKDTree(t['n'][ok]).query(t['n'][g])[1]];t['N']=Nn   # light the stretched skin like its neighbours
    elif n=='mentor':
        from scipy.spatial import cKDTree
        L=np.vstack(kit.glasses().lines);d,i=cKDTree(L).query(p);dark=(c.max(1)<85)&(c[:,2]>=c[:,0]-10);side=abs(p[:,0])>.0755
        g=(p[:,1]>.805)&(p[:,1]<.8725)&(p[:,2]>-.030)&((dark&(d<.019))|(side&(d<.0105))|((d<.0095)&(p[:,2]>.0585)&~((abs(p[:,0])<.03)&(p[:,1]<.832))));g|=side&(d<.0135)&(p[:,1]>.846);g&=~((abs(p[:,0])<.07)&(p[:,2]<.047));eye=((abs(p[:,0])-.0415)/.0255)**2+((p[:,1]-.8405)/.0205)**2<1;g&=~eye;g&=~((abs(p[:,0])<.036)&(p[:,1]<.838)&(c[:,0]>c[:,2]+38));q=p[g]-L[i[g]];q/=np.maximum(np.linalg.norm(q,axis=1,keepdims=True)/.0018,1);p[g]=L[i[g]]+q
    elif n=='Apprentice':
        C=GEAR0;d=(p-C)@kit.GN;r=np.linalg.norm((p-C)-d[:,None]*kit.GN,axis=1);g=(r<.0285)&(d>-.0040);g|=(r<.0285)&(d>-.0095)&(c[:,0]>105)&(c[:,0]-c[:,2]>38)&(c[:,0]<215);k=np.minimum(1,.017/np.maximum(r,1e-6));q=(p-C)-d[:,None]*kit.GN;p[g]=C+q[g]*k[g][:,None]+np.clip(d[g],-.006,.003)[:,None]*kit.GN
    else:
        y0=.7655;r=np.hypot(p[:,1]-y0,p[:,2]);red=(c[:,0]>60)&(c[:,1]<60)&(c[:,2]<80);gold=(c[:,0]>110)&(c[:,1]>80)&(c[:,2]<160)&(c[:,1]<c[:,0]-10);x=abs(p[:,0]);sx=np.sign(p[:,0])
        g=(p[:,1]<.834)&(((red|gold)&(x>.1015)&(r<.0555))|(red&(x>.095)&(r<.070)&(abs(p[:,2])<.052)&~((p[:,2]>.036)&(p[:,1]>.79)))|(x>.105)&(r<.046)|(gold&(x>.126)&(x<.152)&(p[:,1]>.735)&(r<.088)))
        k=np.minimum(1,.036/np.maximum(r,1e-6));p[g,1]=y0+(p[g,1]-y0)*k[g];p[g,2]=p[g,2]*k[g];p[g,0]=sx[g]*np.clip(x[g],.104,.150)
    if n=='Holly':   # the old band goes inside the new one
        from scipy.spatial import cKDTree
        L=kit.band(200,.0075);P=t['n'];d,i=cKDTree(L[:,:2]).query(P[:,:2]);b=(P[:,1]>.834)&(abs(P[:,2]+.002)<.044)&(d<.021)&(red|gold|((d<.012)&(c.max(1)<130)&(abs(P[:,2]+.0025)<.036)))&~((c[:,1]>c[:,0]+12)&(c[:,1]>70))&~((P[:,1]>.930)&(P[:,0]>.025)&(P[:,0]<.125)&(P[:,2]>.0235))&~((c[:,0]>150)&(c[:,1]<75));q=P[b,:2]-L[i[b],:2];q/=np.maximum(np.linalg.norm(q,axis=1,keepdims=True)/.0025,1);p[b,:2]=L[i[b],:2]+q;p[b,2]=np.clip(P[b,2],-.030,.025);g=g|b
    t['tucked']=g;print(n,'tucked',g.sum());return p
def bare(n,t,p0):
    """clean the surface behind the glasses: old frame paint takes the colour of the nearest real skin or hair"""
    from scipy.spatial import cKDTree
    from face2 import texel
    q=kit.SPEC[n];P,f=p0,t['idx'];m=P[f].mean(1);cy=q['cy'];near=(abs(m[:,0])<.105)&(abs(m[:,1]-cy)<q['hh']+.024)&(m[:,2]>-.012);tr=np.where(near)[0];h,w=t['im'].shape[:2];M,T=texel(dict(t,n=P),tr,h,w);on=T>=0;im=t['im'].astype(int);r,g,b=im[...,0],im[...,1],im[...,2];v=im.max(2)
    any_=t['tucked'][f].any(1)[np.maximum(T,0)]&on;gold={'Nick':(g>116)&(r-b>62)&(r>150)&(r-g<68),'Astronomer':(r-g<30)&(r-b>48)&(v>85)&((abs(M[...,0])>.064)|(M[...,1]<.797)|(abs(M[...,0])<.022))&(M[...,1]<.829)}.get(n,np.zeros((h,w),bool))
    fr=M[...,2]>.03;any_&=(M[...,2]>.055) if n!='Nick' else True;TT=np.maximum(T,0);K_=len(f);tot=np.maximum(np.bincount(T[on],minlength=K_),1);greyT=(np.bincount(T[on],((r-b<34)&(v>120))[on],K_)/tot>.30)[TT]&on&(n=='Nick')&(M[...,2]<.062);any_&=~greyT;skin=(r-b>(66 if n=='Astronomer' else 38))&(r>g+22)&(v>{'Nick':100,'Astronomer':165,'leoStride':190}[n]);bad=on&(any_|gold);bad=(cv2.dilate(bad.astype(np.uint8),np.ones((5,5)))>0)&on;ey=EYES.get(n)
    if ey:bad&=~(((abs(M[...,0])-ey[0])/ey[2])**2+((M[...,1]-ey[1])/ey[3])**2<1)
    if n=='Nick':
        x_,y_,z_=abs(M[...,0]),M[...,1],M[...,2];grey=(r-b<40)&on;part=t['tucked'][f].all(1)[TT]
        gf=np.bincount(T[on],grey[on],K_)/tot;lock=(gf>.5)[TT]&on   # a triangle that is mostly grey is hair, not a fleck on his skin
        spot=cv2.dilate((grey&~lock&(y_>.830)&(y_<.8575)&(z_>.044)&(z_<.082)&(x_>.058)).astype(np.uint8),np.ones((7,7)))>0;spot&=~lock;bad|=spot&on&(y_<.8585);greyT=greyT&~bad|(greyT&~spot&bad)
        bad&=~(cv2.dilate((grey&(y_>.857)&(z_>.060)&(x_>.025)&~part).astype(np.uint8),np.ones((3,3)))>0)|(y_<.857)
    good=on&~bad&(skin|~fr);yy,xx=np.where(good);k=np.random.default_rng(0).permutation(len(yy))[:60000];tree=cKDTree(M[yy[k],xx[k]]);by,bx=np.where(bad);d,i=tree.query(M[by,bx],k=10);W=1/(d+.0008);col=t['im'][yy[k],xx[k]].astype(float)
    # beside hair take the single nearest colour, on the face a soft average
    gb=greyT[by,bx];gy,gx=np.where(greyT&(r-b<30)&(v>120)&on) if gb.any() else ([0],[0]);
    c=(col[i]*W[...,None]).sum(1)/W.sum(1)[:,None];side=~fr[by,bx];c[side]=col[i[side,0]]
    if gb.any():c[gb]=t['im'][gy,gx][cKDTree(M[gy,gx]).query(M[by[gb],bx[gb]])[1]]
    o=t['im'].copy();o[by,bx]=c.clip(0,255).astype(np.uint8);t['im']=o;print(n,'bare',len(by))
    if n=='Nick':   # one even skin tone round the lenses; his eyes, brows, nose and beard stay as painted
        sm=lambda a,b,x:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1));c=o.astype(float);x_,y_,z_=np.nan_to_num(abs(M[...,0])),np.nan_to_num(M[...,1]),np.nan_to_num(M[...,2]);v=c.max(2);eye_=np.hypot((x_-.0385)/.0300,(y_-.8385)/.0165)
        hair=on&(c[...,0]-c[...,2]<40)&(lock|~((y_<.8575)&(z_>.044)&(z_<.082)));hy,hx=np.where(hair&(v>70));zone=on&~hair&(x_>.024)&(z_>.036)&(y_>.808)&(y_<.872);zy,zx=np.where(zone);Z=M[zy,zx]
        hd=cKDTree(M[hy,hx][::7]).query(Z)[0];k=sm(.024,.036,x_[zy,zx])*sm(.036,.046,z_[zy,zx])*sm(.808,.822,y_[zy,zx])*(1-sm(.862,.872,y_[zy,zx]))*sm(.0015,.0045,hd)*sm(.92,1.12,eye_[zy,zx])
        C=c[zy,zx];md=np.median(C,0);G=np.where((np.abs(C-md).max(1)<26)&(hd>.004)&(eye_[zy,zx]>1.05))[0];G=G[np.random.default_rng(4).permutation(len(G))[:15000]];D,I=cKDTree(Z[G]).query(Z,k=120);W=np.exp(-(D/np.maximum(D[:,-1:],.008))**2*1.5);av=(C[G][I]*W[...,None]).sum(1)/W.sum(1)[:,None];o=c.copy();o[zy,zx]=C*(1-k[:,None])+av*k[:,None];t['im']=o.clip(0,255).astype(np.uint8);print('even skin',len(zy),md)
def backing(t,v,N,u,f,xr,yr,tone=4,back=.0025):
    """a little skin behind a spot where the old frame was joined to the face"""
    from scipy.interpolate import RBFInterpolator
    p=t['n'];fr=(t['N'][:,2]>.2)&~t['tucked']&(p[:,2]>.05)&(p[:,0]>xr[0]-.02)&(p[:,0]<xr[1]+.02)&(p[:,1]>yr[0]-.02)&(p[:,1]<yr[1]+.02);g=p[fr];g=g[np.unique(np.round(g[:,:2],3),axis=0,return_index=True)[1]];R=RBFInterpolator(g[:,:2],g[:,2],smoothing=1e-4);X,Y=np.meshgrid(np.linspace(*xr,7),np.linspace(*yr,5));q=np.stack([X.ravel(),Y.ravel()],1);P=np.column_stack([q,R(q)-back]);n=np.tile([0,.25,.97],(len(P),1));U=np.tile([.5,(tone*24+12)/384],(len(P),1));F=kit.fix(P,n,kit.grid_faces(5,7,False,False));return np.vstack([v,P]),np.vstack([N,n]),np.vstack([u,U]),np.vstack([f,F+len(v)])
def withkit(n,cut=True):
    t=load2(n);v,N,u,f=parts(n).out();im=t['im'];h,w=im.shape[:2];pic=(cv2.resize(kit.kitpic(),(w,w))*255).astype(np.uint8);F=t['idx']
    if cut:
        p0=t['n'].copy();t['n']=tuck(n,t)
        if n in kit.SPEC:bare(n,t,p0);im=t['im']
    if n=='Nick':v,N,u,f=backing(t,v,N,u,f,(-.013,.013),(.834,.8485))
    return dict(n=np.vstack([t['n'],v]),N=np.vstack([t['N'],N]),uv=np.vstack([t['uv']*[1,.5],u*[1,.5]+[0,.5]]),idx=np.vstack([F,f+len(t['n'])]),im=np.vstack([im,pic]))
if __name__=='__main__':
    L=np.array([.35,.55,.76]);R=[]
    for n,cy,hw,Y in(('leoStride',.80,.1,(0,.7,1.4,-.7)),('Nick',.84,.1,(0,.7,1.4,-.7)),('Astronomer',.81,.1,(0,.7,1.4,-.7))):
        t=withkit(n);row=[]
        for a in Y:
            q=turn(t['n'],a);NN=turn(t['N'],a);B=(-hw,hw,cy-hw*.8,cy+hw*.8);O=raster(q,t['uv'],t['idx'],NN,t['im'],B,640).astype(float);S=raster(q,t['uv'],t['idx'],NN,t['im'],B,640,shade=True).astype(float)/255*2-1;l=.74+.42*np.clip(S@L,0,1);row.append((O*l[...,None]).clip(0,255).astype(np.uint8))
        R.append(np.hstack(row))
    cv2.imwrite('kv.jpg',np.vstack(R)[...,::-1],[1,91])
