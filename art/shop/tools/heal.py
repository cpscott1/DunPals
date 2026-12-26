"""Give a trainer's face a smooth surface under the same paint."""
import numpy as np,base64,json,sys,cv2
from collections import deque,defaultdict
def norm(a):return a/(np.linalg.norm(a,axis=-1,keepdims=True)+1e-12)
def patch(t,box):
    p,f,uv,im=t['n'],t['idx'],t['uv'],t['im'];h,w=im.shape[:2]
    _,W=np.unique(np.round(p,5),axis=0,return_inverse=True);W=W.ravel();B=np.array([[1/3]*3,[.6,.2,.2],[.2,.6,.2],[.2,.2,.6],[.45,.45,.1],[.1,.45,.45],[.45,.1,.45]])
    q=np.einsum('sk,tkd->tsd',B,uv[f])%1;c=im[(q[...,1]*h).astype(int)%h,(q[...,0]*w).astype(int)%w].astype(int);r,g,b=c[...,0],c[...,1],c[...,2]
    skin=((r>135)&(r>g+22)&(g>b-2)).mean(1);m=p[f].mean(1);fn=norm(np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]))
    inb=(abs(m[:,0])<box['x'])&(m[:,1]>box['lo'])&(m[:,1]<box['hi'])&(m[:,2]>box['z'])
    ok=inb&(skin>.5)&(fn[:,2]>-.35)
    for x0,x1,y0,y1 in box['paint']:                       # eyes, brows and lips are painted on the same surface
        ok|=inb&(m[:,0]>x0)&(m[:,0]<x1)&(m[:,1]>y0)&(m[:,1]<y1)&(fn[:,2]>.35)&(skin>=0)
    if 'cut' in box:ok&=~box['cut'](m,fn,skin,c)
    ok&=~(np.median(b-g,1)>25);up=~((m[:,1]>.80)&(fn[:,2]<.3))&~((m[:,1]<.752)&(m[:,2]<.030));ok&=up;inb=inb&up
    E=defaultdict(list);F=W[f]
    for i in np.where(ok)[0]:
        for a in range(3):E[tuple(sorted((F[i,a],F[i,(a+1)%3])))].append(i)
    s=np.argmin(np.where(ok,np.linalg.norm(m-box['seed'],axis=1),9));seen={s};Q=deque([s])
    while Q:
        i=Q.popleft()
        for a in range(3):
            for j in E[tuple(sorted((F[i,a],F[i,(a+1)%3])))]:
                if j not in seen:seen.add(j);Q.append(j)
    # hairline slivers between two patch triangles belong to the surface too
    while True:
        cnt=defaultdict(int);vs=set(F[list(seen)].ravel())
        for i in seen:
            for a in range(3):cnt[tuple(sorted((F[i,a],F[i,(a+1)%3])))]+=1
        add=[i for i in np.where(inb)[0] if i not in seen and set(F[i])<=vs and len(set(F[i]))==3 and sum(cnt[tuple(sorted((F[i,a],F[i,(a+1)%3])))]==1 for a in range(3))>=2]
        if not add:break
        seen|=set(add)
    return np.array(sorted(seen)),W
def vnorm(P,F):
    N=np.zeros_like(P);A,B,C=(P[F[:,k]] for k in range(3));fn=np.cross(B-A,C-A);u=norm(fn)
    for a,b,c,k in((A,B,C,0),(B,C,A,1),(C,A,B,2)):
        ang=np.arccos(np.clip((norm(b-a)*norm(c-a)).sum(1),-1,1));np.add.at(N,F[:,k],u*ang[:,None])
    return norm(N)
def adj(F,n):
    from scipy.sparse import coo_matrix
    e=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);M=coo_matrix((np.ones(len(e)),e.T),(n,n)).tocsr();M=((M+M.T)>0).astype(float);return M,np.asarray(M.sum(1)).ravel()
def texpos(t,tris,h,w,mg=1.2):
    """where on the body every painted pixel of these triangles sits"""
    M=np.full((h,w,3),np.nan,np.float32);T=np.full((h,w),-1);uv=t['uv']%1*[w,h];p=t['n']
    for i in tris:
        a,b,c=uv[t['idx'][i]];d=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
        if abs(d)<1e-6:continue
        lo=np.floor(np.minimum(np.minimum(a,b),c)).astype(int)-1;hi=np.ceil(np.maximum(np.maximum(a,b),c)).astype(int)+1;lo=np.maximum(lo,0);hi=np.minimum(hi,[w-1,h-1])
        X,Y=np.meshgrid(np.arange(lo[0],hi[0]+1),np.arange(lo[1],hi[1]+1));gx,gy=X+.5,Y+.5
        u=((gx-a[0])*(c[1]-a[1])-(gy-a[1])*(c[0]-a[0]))/d;v=((b[0]-a[0])*(gy-a[1])-(b[1]-a[1])*(gx-a[0]))/d;e=mg*np.sqrt(1/abs(d));m=(u>-e)&(v>-e)&(u+v<1+e)
        q=p[t['idx'][i]];M[Y[m],X[m]]=(q[0]+u[m][:,None]*(q[1]-q[0])+v[m][:,None]*(q[2]-q[0]));T[Y[m],X[m]]=i
    return M,T
def paint(t,im):
    im=im.astype(np.float32).copy();h,w=im.shape[:2];k=w/1536;sel,W=patch(t,HANA);f=t['idx'];m=t['n'][f].mean(1);S=np.zeros(len(f),bool);S[sel]=True
    hsv=lambda a:cv2.cvtColor(np.clip(a,0,255).astype(np.uint8),cv2.COLOR_RGB2HSV).astype(int)
    soft=lambda a,r:cv2.GaussianBlur(a.astype(np.float32),(0,0),r*k)[...,None]
    # ring around the nose: blend only the slow colour change, freckles stay
    M,_=texpos(t,sel,h,w);on=~np.isnan(M[...,0]);R=900;sc=R/.09;gx=((M[...,0]+.045)*sc);gy=((.835-M[...,1])*sc);ins=on&(gx>=0)&(gy>=0)&(gx<R-1)&(gy<R-1)
    acc=np.zeros((R,R,3),np.float32);n=np.zeros((R,R),np.float32);yi,xi=gy[ins].astype(int),gx[ins].astype(int);np.add.at(acc,(yi,xi),im[ins]);np.add.at(n,(yi,xi),1)
    G=lambda a,s:cv2.GaussianBlur(a,(0,0),s);yy,xx=np.mgrid[:R,:R];X=xx/sc-.045;Y=.835-yy/sc;rr=np.hypot(X,(Y-.790));ring=np.clip((rr-.0085)/.004,0,1)*np.clip((.030-rr)/.007,0,1)*np.clip((Y-.776)/.005,0,1)*np.clip((.814-Y)/.008,0,1)
    fine=G(acc,6)/(G(n,6)[...,None]+1e-6);wide=(~((rr>.0125)&(rr<.0225)))*1.*n;slow=G(acc*(wide/(n+1e-6))[...,None],42)/(G(wide.astype(np.float32),42)[...,None]+1e-6);dl=(slow-fine)*ring[...,None]
    im[ins]+=dl[yi,xi]
    # ears: hair colour and white flecks that bled onto the skin
    q=hsv(im)
    ear=[15697,15658,15702,15278,14510,14949,14595,14816,14284,14226,14185,13702,14123,15269,15564,14484,14227];M2,_=texpos(t,ear,h,w,.45);on=~np.isnan(M2[...,0]);H_,S_,V_=q[...,0],q[...,1],q[...,2]
    good=on&(V_>205)&(S_>60);tone=np.median(im[good],0);bad=on&(V_<178);a=np.maximum(soft(cv2.dilate(bad.astype(np.uint8),np.ones((3,3)))>0,1.5),bad[...,None])*on[...,None]
    deep=np.clip((.80-M2[...,1])/.02,0,1)*np.clip((-.004-M2[...,2])/.008,0,1);deep=np.nan_to_num(deep)[...,None];im=im*(1-a)+tone*(1-.13*deep)*a
    # bangs: skin colour that bled onto the hair
    B=np.random.default_rng(0).dirichlet([1,1,1],24);z=np.einsum('sk,tkd->tsd',B,t['uv'][f])%1;c=im[(z[...,1]*h).astype(int)%h,(z[...,0]*w).astype(int)%w];lf=((c[...,2]>c[...,1]+22)&(c[...,2]>105)).mean(1);dark=(c.max(2)<95).mean(1);top=t['n'][f][:,:,1].max(1)
    hair=np.where((m[:,1]>.835)&(top<.900)&(m[:,2]>.060)&(abs(m[:,0])<.085)&~S&(lf<.12))[0];M3,_=texpos(t,hair,h,w);on=~np.isnan(M3[...,0])&np.isnan(M[...,0]);green=(H_>35)&(H_<100)&(S_>18);lil=(H_>125)&(H_<165)&(V_>120)
    bad=on&(V_>84)&~green&~lil;L=im.mean(2,keepdims=True);a=soft(cv2.dilate(bad.astype(np.uint8),np.ones((3,3)))>0,1.0)*on[...,None];st=np.random.default_rng(4).normal(0,1,(h,w)).astype(np.float32);st=cv2.GaussianBlur(st,(0,0),1.6*k);st/=st.std();im=im*(1-a)+np.array([58,38,48])*(1+.10*st[...,None])*a
    return np.clip(im,0,255).astype(np.uint8)
def unfold(t):
    """one folded sliver between the brows: bring its two corners together"""
    t=dict(t);n=t['n'].copy();a=np.linalg.norm(n-[.0084,.854,.0822],axis=1)<2e-4;b=np.linalg.norm(n-[.0106,.8607,.0817],axis=1)<2e-4;assert a.any() and b.any();n[a]=n[b][0];t['n']=n;return t
def heal(t,box,lev=4,relax=14):
    sel,W=patch(t,box);p=t['n'];f=t['idx'];N0=np.frombuffer(base64.b64decode(t['o']['mesh'][1]),np.float32).reshape(-1,3).copy()
    F=W[f[sel]];ids,G=np.unique(F,return_inverse=True);G=G.reshape(-1,3);first=np.zeros(W.max()+1,int);first[W]=np.arange(len(W));P=p[first[ids]];N=vnorm(P,G)
    M,d=adj(G,len(P));
    for _ in range(2):N=norm(N*.5+(M@N)/d[:,None]*.5)
    ec=defaultdict(int)
    for a,b,c in G:
        for e in((a,b),(b,c),(c,a)):ec[tuple(sorted(e))]+=1
    rim=lambda a,b:ec[tuple(sorted((a,b)))]!=2
    key={};V=[];fix=[];src=[];newf=[];tri=[]
    n=lev;bary=[(i,j,n-i-j) for i in range(n+1) for j in range(n+1-i)];at={b:k for k,b in enumerate(bary)}
    small=[]
    for i in range(n):
        for j in range(n-i):
            k=n-i-j;small.append(((i,j,k),(i+1,j,k-1),(i,j+1,k-1)))
            if i+j<n-1:small.append(((i+1,j,k-1),(i+1,j+1,k-2),(i,j+1,k-1)))
    def edge(a,b,s):      # a third of the way along a rounded edge
        if rim(a,b):return P[a]+(P[b]-P[a])*s
        X=P[a]*(1-s)+P[b]*s;A=(2*P[a]+P[b]-np.dot(P[b]-P[a],N[a])*N[a])/3;B=(2*P[b]+P[a]-np.dot(P[a]-P[b],N[b])*N[b])/3
        return (1-s)**3*P[a]+3*(1-s)**2*s*A+3*(1-s)*s*s*B+s**3*P[b]
    for ti,(a,b,c) in enumerate(G):
        vs=(a,b,c);L=[]
        for bc in bary:
            nz=[k for k in range(3) if bc[k]]
            if len(nz)==1:kk=('v',vs[nz[0]])
            elif len(nz)==2:
                u,v=sorted(nz,key=lambda k:vs[k]);kk=('e',vs[u],vs[v],bc[v])
            else:kk=('f',ti,bc)
            if kk not in key:
                key[kk]=len(V)
                if kk[0]=='v':V.append(P[kk[1]]);fix.append(any(rim(kk[1],o) for o in M[kk[1]].indices))
                elif kk[0]=='e':V.append(edge(kk[1],kk[2],kk[3]/n));fix.append(rim(kk[1],kk[2]))
                else:
                    s=np.array(bc)/n;x=s@P[[a,b,c]];pr=sum(s[k]*(x-np.dot(x-P[vs[k]],N[vs[k]])*N[vs[k]]) for k in range(3));V.append(x*.35+pr*.65);fix.append(False)
            L.append(key[kk])
        for s3 in small:newf.append([L[at[q]] for q in s3]);tri.append((ti,s3))
    V=np.array(V);X0=np.zeros_like(V);D0=np.zeros_like(V)
    for kk,i in key.items():
        if kk[0]=='v':X0[i]=P[kk[1]];D0[i]=N[kk[1]]
        elif kk[0]=='e':q=kk[3]/n;X0[i]=P[kk[1]]*(1-q)+P[kk[2]]*q;D0[i]=N[kk[1]]*(1-q)+N[kk[2]]*q
        else:q=np.array(kk[2])/n;X0[i]=q@P[G[kk[1]]];D0[i]=q@N[G[kk[1]]]
    D0=norm(D0);V=X0+((V-X0)*D0).sum(1,keepdims=True)*D0;fix=np.array(fix);NF=np.array(newf)
    # orientation as in the source
    ref=norm(np.cross(P[G[:,1]]-P[G[:,0]],P[G[:,2]]-P[G[:,0]]));fn=np.cross(V[NF[:,1]]-V[NF[:,0]],V[NF[:,2]]-V[NF[:,0]]);bad=(fn*ref[[q[0] for q in tri]]).sum(1)<0
    M2,d2=adj(NF,len(V));keep=box.get('keep',lambda P:np.ones(len(P)))(V)[:,None]
    for k in range(relax):                                 # Taubin: rounds the facets, keeps the size of the face
        for lam in(.5,-.52):D=(M2@V)/d2[:,None]-V;D[fix]=0;V=V+lam*(D*D0).sum(1,keepdims=True)*D0*keep
    flipped=bad.mean()>.5;NF2=NF[:,::-1] if flipped else NF;NN=vnorm(V,NF2)
    for _ in range(3):NN=norm(NN*.4+(M2@NN)/d2[:,None]*.6)
    if 'soft' in box:
        from scipy.spatial import cKDTree
        c=V[NF2].mean(1);fa=np.cross(V[NF2[:,1]]-V[NF2[:,0]],V[NF2[:,2]]-V[NF2[:,0]]);T=cKDTree(c);sg=box['soft'](V);S=[]
        for i,x in enumerate(V):
            k=np.array(T.query_ball_point(x,2.6*sg[i]) or [T.query(x)[1]]);g=np.exp(-((c[k]-x)**2).sum(1)/(2*sg[i]**2))*np.clip((norm(fa[k])*NN[i]).sum(1),0,1);S.append((fa[k]*g[:,None]).sum(0))
        S=np.array(S);NN=np.where(np.linalg.norm(S,axis=1,keepdims=True)>1e-14,norm(S),NN)
    # corners carry their own paint coordinates and bone weights
    pos=[];nor=[];uv=[];J=[];WW=[];ff=[];cache={}
    for (ti,s3),vv in zip(tri,NF):
        cor=f[sel[ti]];o=[]
        for bc,g in zip(s3,vv):
            s=np.array(bc)/n;u=s@t['uv'][cor];kk=(g,round(u[0],6),round(u[1],6))
            if kk not in cache:
                cache[kk]=len(pos);pos.append(V[g]);nor.append(NN[g]);uv.append(u);ww=defaultdict(float)
                for k in range(3):
                    for q in range(4):ww[int(t['j'][cor[k],q])]+=s[k]*t['w'][cor[k],q]
                top=sorted(ww.items(),key=lambda z:-z[1])[:4]+[(0,0)]*4;top=top[:4];sm=sum(z[1] for z in top);J.append([z[0] for z in top]);WW.append([z[1]/sm for z in top])
            o.append(cache[kk])
        ff.append(o[::-1] if flipped else o)
    keepf=np.ones(len(f),bool);keepf[sel]=False;k0=len(p);out=dict(t)
    out['n']=np.vstack([p,pos]);out['N']=np.vstack([N0,nor]).astype(np.float32);out['uv']=np.vstack([t['uv'],uv]).astype(np.float32);out['idx']=np.vstack([f[keepf],np.array(ff)+k0]).astype(np.uint32)
    out['j']=np.vstack([t['j'],np.array(J,t['j'].dtype)]);out['w']=np.vstack([t['w'],np.array(WW,np.float32)]).astype(np.float32);out['patch']=len(sel),len(ff);return out
def save(t,name,im=None):
    e=lambda a,ty:base64.b64encode(np.ascontiguousarray(a,ty).tobytes()).decode();o=dict(t['o']);v=t['n']*t['H']+t['org']
    # drop vertices nobody uses any more
    used=np.zeros(len(v),bool);used[t['idx']]=1;m=np.cumsum(used)-1
    o['mesh']=[e(v[used],'f4'),e(t['N'][used],'f4'),e(t['uv'][used],'f4'),e(m[t['idx']],'u4')];o['rig']=[e(t['j'][used],'u1' if t['j'].dtype==np.uint8 else 'u2'),e(t['w'][used],'f4')];o['ib']=4
    if im is not None:
        ok,b=cv2.imencode('.jpg',im[...,::-1],[1,94]);o['tex']='data:image/jpeg;base64,'+base64.b64encode(b).decode()
    json.dump(o,open(f'm_{name}.json','w'));print(name,'patch tris',t['patch'],'total tris',len(t['idx']),'verts',used.sum())
def soft(V):
    near=lambda x,y,r:np.exp(-(((V[:,0]-x)**2+(V[:,1]-y)**2)/(2*r*r)))
    return .0135-.0095*np.clip(near(0,.788,.013)+near(0,.764,.011)+near(-.02,.764,.008)+near(.02,.764,.008),0,1)
HANA=dict(soft=soft,x=.092,lo=.728,hi=.895,z=.0,seed=np.array([0,.775,.08]),paint=[(-.078,-.012,.800,.866),(.012,.078,.800,.866),(-.04,.04,.752,.775)],
    cut=lambda m,fn,skin,c:((c[...,0].mean(1)<c[...,2].mean(1)+14)&(skin<.3)&(c.max((1,2))<150)&(m[:,1]>.845)))
if __name__=='__main__':
    import shutil;shutil.copy('orig_hanaStride.json','m_hanaStride.json')
    from tr import load
    t=unfold(load('hanaStride'));sel,W=patch(t,HANA);h=heal(t,HANA);h['im']=paint(t,t['im'])
    import compass;h['col']=np.vstack([t['col'],np.full((len(h['n'])-len(t['col']),3),200,t['col'].dtype)]);h=compass.fit(h);save(h,'hanaStride',h['im'])
    import heal_look as L
    B=(-.1,.1,.72,.9);N0=np.frombuffer(base64.b64decode(t['o']['mesh'][1]),np.float32).reshape(-1,3)
    vis=L.raster(t['n'],t['uv'],t['idx'][sel],N0,t['im'],B,900,wire=True)
    cv2.imwrite('h.jpg',np.hstack([vis,L.raster(h['n'],h['uv'],h['idx'],h['N'],h['im'],B,900),L.raster(h['n'],h['uv'],h['idx'],h['N'],h['im'],B,900,shade=True)])[...,::-1])
