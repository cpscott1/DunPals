"""New slates for the whole workshop roof. The old one was a single blurred picture with no separate tiles.

The old roof is measured first, so the new rows follow its sag, its wavy eaves and its hips. Then it is taken off."""
import ctypes,subprocess,tempfile
from kit import *
so=Path(tempfile.mkdtemp())/'r.so';subprocess.run(['gcc','-O3','-shared','-fPIC',str(HERE/'rast.c'),'-o',str(so),'-lm'],check=True);R_=ctypes.CDLL(str(so))
def cast(p,F,W,H):
    """The highest surface at each place of a W by H grid."""
    p=np.ascontiguousarray(p,'f4');F=np.ascontiguousarray(F,'i4');z=np.full(W*H,-1e9,'f4');i=np.full(W*H,-1,'i4');b=np.zeros(2*W*H,'f4');g=lambda a:a.ctypes.data_as(ctypes.c_void_p);R_.rast(g(p),g(F),len(F),W,H,0,g(z),g(i),g(b));return z.reshape(H,W)
def fill(row):
    """Bridge the gaps in a line of numbers."""
    ok=~np.isnan(row);return np.interp(np.arange(len(row)),np.where(ok)[0],row[ok]) if ok.sum()>1 else row
def soft(a,k):return cv2.GaussianBlur(a.astype('f4'),(0,0),k,borderType=cv2.BORDER_REPLICATE)
NAMES=[f'slate{v}' for v in range(6)];EDGE=[(1,.72),(.74,.98),(.26,.98),(0,.72)]
def lay(k,S,rows,cols,clamp=lambda u,t:u,wide=1.,stagger=.5):
    """Rows of slates on a surface. S(u,t) gives a point and its direction; u runs along the row, t from the top down."""
    for r in range(rows):
        t0,t1=(r-.28)/rows,(r+1.10)/rows if r<rows-1 else 1.;n=cols(r) if callable(cols) else cols;o=(r%2)*stagger
        for c in range(-1,n+1):
            nm=NAMES[int(k.rng.integers(0,6))];lift=k.rng.uniform(.0065,.0085);q=[]
            for x,y in [(0,0),(1,0)]+EDGE:t=max(0,t0+(t1-t0)*y);u=(c+o+x)/n*wide;v=clamp(u,t);q.append((v,t,x,y))
            if max(a[0] for a in q)-min(a[0] for a in q)<.05*wide/n:continue
            P3,U2,D=[],[],np.zeros(3)
            for v,t,x,y in q:p,d=S(v,t);P3.append(p+d*(.0015+lift*y));U2.append(k.at(nm,v/wide*n-c-o,.02+.98*y));D+=d
            k.face(P3,U2,D)
def slate_roof(k,P,N,U,F,T):
    """Returns the triangles to keep, after adding the new roof to the kit."""
    c=U[F].mean(1);h,w=T.shape[:2];s=np.stack([T[np.clip((q[:,1]*h).astype(int),0,h-1),np.clip((q[:,0]*w).astype(int),0,w-1)].astype(int) for q in [c]+[U[F[:,i]]*.6+c*.4 for i in range(3)]]);col=np.median(s,0)
    teal=(col[:,2]>col[:,0]+18)&(col[:,1]>col[:,0]+8);e=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);n=e/(np.linalg.norm(e,axis=1)[:,None]+1e-12);C=P[F].mean(1);drop=np.zeros(len(F),bool)
    # ---- the long roof, as a height for every (x, z)
    g=900;main=teal&(C[:,1]<.16)&(C[:,1]>-.50)&(C[:,0]>-.63);z=cast(np.c_[(P[:,0]+1)*g,(P[:,2]+.5)*g,P[:,1]],F[main],2*g,g);z=np.where(z<-5,np.nan,z)
    X=lambda x:int(round((x+1)*g));Z=lambda y:int(round((y+.5)*g));eave=lambda x,s:None
    front=np.full(2*g,np.nan);rear=front.copy()
    for x in range(X(-.60),X(.912)):
        v=np.where(~np.isnan(z[:,x]))[0]
        if len(v):front[x]=v.max()/g-.5;rear[x]=v.min()/g-.5
    z[Z(.402):,:]=np.nan;front=np.minimum(front,.400);z[:,X(-.115):X(.160)]=np.nan;z[Z(-.17):Z(.115),X(.580):X(.770)]=np.nan   # dormers and chimney
    y=np.full_like(z,np.nan)
    for r in range(Z(-.45),Z(.405)):
        if (~np.isnan(z[r])).sum()>40:y[r]=fill(z[r])
    for x in range(X(-.62),X(.93)):y[:,x]=fill(y[:,x])
    y=soft(np.nan_to_num(y,nan=-.45),7)
    def height(x,q):a,b=np.clip((x+1)*g,1,2*g-2),np.clip((q+.5)*g,1,g-2);i,j=int(a),int(b);a-=i;b-=j;return float((y[j,i]*(1-a)+y[j,i+1]*a)*(1-b)+(y[j+1,i]*(1-a)+y[j+1,i+1]*a)*b)
    def at_(x,q):d=.012;v=V3(height(x-d,q)-height(x+d,q),2*d,height(x,q-d)-height(x,q+d));return V3(x,height(x,q),q),v/np.linalg.norm(v)
    RZ=-.026;front=soft(fill(front)[None],9)[0];rear=soft(fill(rear)[None],9)[0]
    for e_ in (front,rear):e_[X(.84):]=e_[X(.80):X(.84)].mean()
    # The hips: lines from the ridge down to each corner.
    HR=lambda q,s:np.interp(abs(q-RZ),[.075,.335],[.735,.897]);HL=lambda q,s:np.interp(abs(q-RZ),[.10,.40],[-.365,-.535])
    def path(p,m=28):
        """Even steps down the roof along a line of points."""
        q=np.array([at_(*a)[0] for a in p]);l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))];return lambda t:np.interp(t*l[-1],l,np.arange(len(p)))
    for s,edge in ((1,front),(-1,rear)):
        cache={}
        def down(x):
            k_=round(x*200)
            if k_ not in cache:q=np.linspace(RZ,edge[X(min(.905,max(-.59,k_/200)))]-s*.009,28);f=path([(k_/200,v) for v in q]);cache[k_]=(q,f)
            q,f=cache[k_];return lambda t:float(np.interp(f(t),np.arange(28),q))
        A0,A1=-.60,.92
        def S(u,t):
            x=A0+u;a=math.floor(x*200)/200;b=x*200-math.floor(x*200);q=down(a)(t)*(1-b)+down(a+.005)(t)*b;return at_(x,q)
        def clamp(u,t):q=down(min(.9,max(-.58,A0+u)))(t);return min(HR(q,s)+.010-A0,max(HL(q,s)-.012-A0,u))
        lay(k,S,11,23,clamp,A1-A0)
    # The end that faces out, under the chimney pipe, and the two short pieces beside the tower.
    ex=.905;q=np.linspace(.708,ex,28);f=path([(v,RZ) for v in q])
    lay(k,lambda u,t:at_(float(np.interp(f(t),np.arange(28),q)),RZ-.36+u),11,11,lambda u,t:(lambda x:min(RZ+m-(RZ-.36),max(RZ-m-(RZ-.36),u)) if (m:=np.interp(x,[.735,.897],[.085,.345])) else u)(float(np.interp(f(t),np.arange(28),q))),.72)
    for s in (1,-1):
        q2=np.linspace(-.40,-.606,20);f2=path([(v,RZ+s*.31) for v in q2])
        def cl(u,t):x=float(np.interp(f2(t),np.arange(20),q2));m=np.interp(-x,[.365,.535,.606],[.10,.40,.41]);return min(u,max(m+.012,.2)-.08) if u>(lo:=np.interp(-x,[.40,.45,.606],[.16,.215,.275])-.08) else lo
        lay(k,lambda u,t:at_(float(np.interp(f2(t),np.arange(20),q2)),RZ+s*(.08+u)),7,6,cl,.34)
    # A solid layer under the slates.
    xs,qs=np.linspace(-.58,.900,75),np.linspace(0,1.,10)
    for s,edge in ((1,front),(-1,rear)):
        G=[[at_(x,RZ+(edge[X(x)]-RZ)*v) for v in qs] for x in xs]
        for i in range(len(xs)-1):
            for j in range(9):c4=[G[i][j],G[i+1][j],G[i+1][j+1],G[i][j+1]];k.face([p-d*.007 for p,d in c4],[k.at('below',.5,.5)]*4,(0,1,0),[d for p,d in c4])
    drop|=main&(n[:,1]>-.3)
    # Scraps of the old ridge that were painted brown.
    strip=(C[:,0]>-.38)&(C[:,0]<.592)&(np.abs(C[:,2]-RZ)<.085);top=np.array([height(*c[[0,2]])-.022 if q_ else 9 for c,q_ in zip(C,strip)]);drop|=strip&(C[:,1]>top)
    # Dark scraps of the old roof, found by where they are: on or above the new surface, inside the eaves.
    for i in np.where(~drop)[0]:
        x_,y_,z_=C[i]
        if not(-.33<x_<.90) or y_>.16:continue
        j=X(x_);inset=.030 if not(-.12<x_<.16) else 0.
        if not(rear[j]+inset<z_<front[j]-inset):continue
        blue=col[i,2]>col[i,0]+2;dorm=-.13<x_<.17
        if (blue or not dorm) and y_>height(x_,z_)-.035 and not (col[i,0]>150 and col[i,2]>90):drop[i]=True
    # Caps along the ridge and the front hips.
    r=np.linspace(-.40,.603,16);k_r=[at_(x,RZ)[0]+V3(0,.006,0) for x in r]
    for a,b in zip(k_r,k_r[1:]):k.ridge(a,b+(b-a)*.05,'cap',.020,.08)
    for s in (1,-1):
        p=[at_(float(HL(RZ+s*m,s)),RZ+s*m)[0]+V3(0,.006,0) for m in np.linspace(.06,.41,7)]
        for a,b in zip(p,p[1:]):k.ridge(a,b+(b-a)*.05,'cap',.022,.08)
        p=[at_(float(HR(RZ+s*m,s)),RZ+s*m)[0]+V3(0,.005,0) for m in np.linspace(.085,.330,8)]
        for a,b in zip(p,p[1:]):k.ridge(a,b+(b-a)*.05,'cap',.024,.08)
    # ---- the chimney: cut stones, a cap, and a copper pot; then the copper pipe that loops over the roof end
    old=(C[:,0]>.575)&(C[:,1]>-.45)&(np.abs(C[:,2]-RZ)<.30);above=np.array([C[i,1]>height(C[i,0],C[i,2])-.03 if old[i] else False for i in range(len(F))]);drop|=above
    cx,hx,hz=.657,.055,.060
    for j in range(7):
        y0_=-.27+.049*j
        for i,(w_,h_) in enumerate(((Wall(k,(cx,0,RZ+hz),(1,0,0),(0,0,1)),hx),(Wall(k,(cx,0,RZ-hz),(-1,0,0),(0,0,-1)),hx),(Wall(k,(cx+hx,0,RZ),(0,0,-1),(1,0,0)),hz),(Wall(k,(cx-hx,0,RZ),(0,0,1),(-1,0,0)),hz))):
            m_=(.014,-.018)[(j+i)%2]
            for a,b in ((-h_-.003,m_),(m_,h_+.003)):w_.block(a+.0012,b-.0012,y0_+.0012,y0_+.0478,.005,['stone0','stone1','stone2'])
            w_.cell(-h_,h_,y0_,y0_+.049,'mortar')
    k.patch((cx-hx-.014,.073,RZ-hz-.014),(cx+hx+.014,.098,RZ+hz+.014),'stone1')
    # Lead flashing seals the foot of the chimney.
    yx=lambda x,z:height(x,z)+.014
    for g_ in (-1,1):
        z_=RZ+g_*(hz+.004);a=V3(cx-hx-.012,yx(cx-hx,z_),z_);b=V3(cx+hx+.012,yx(cx+hx,z_),z_);k.ridge(a,b,'lead',.017,.2)
    y_=max(yx(cx+hx+.004,RZ+g_*.05) for g_ in (-1,1));k.ridge(V3(cx+hx+.004,y_,RZ-hz-.012),V3(cx+hx+.004,y_,RZ+hz+.012),'lead',.022,.2)
    cu=lambda u,j,t:k.at('copper',fold(u*4),.15+.7*t)
    k.lathe((cx,0,RZ),[(.050,.098),(.052,.108),(.044,.114),(.043,.185),(.053,.192),(.053,.208),(.044,.212)],16,cu);k.lathe((cx,0,RZ),[(.044,.212),(.036,.206),(0,.200)],16,lambda u,j,t:k.at('under',.5,.5))
    foot=lambda s:at_(float(HR(RZ+s*.150,s)),RZ+s*.150)[0]
    a_,b_=foot(1),foot(-1);tx=cx+hx+.030;ty=-.005
    ctl=[b_-V3(0,.02,0),b_+V3(-.004,.030,.006),V3(tx+.012,(b_[1]+ty)/2,RZ-.095),V3(tx,ty-.045,RZ-.066),V3(tx,ty-.006,RZ-.036),V3(tx,ty,RZ),V3(tx,ty-.006,RZ+.036),V3(tx,ty-.045,RZ+.066),V3(tx+.012,(a_[1]+ty)/2,RZ+.095),a_+V3(-.004,.030,-.006),a_-V3(0,.02,0)]
    pts=[]
    for i in range(1,len(ctl)-2):
        for t in np.linspace(0,1,5)[:-1]:p0,p1,p2,p3=ctl[i-1:i+3];pts.append(.5*(2*p1+(p2-p0)*t+(2*p0-5*p1+4*p2-p3)*t*t+(3*p1-p0-3*p2+p3)*t**3))
    pts=[ctl[0]]+pts+[ctl[-2],ctl[-1]]
    def tube(pts,r_,name,m=10):
        T_=np.gradient(np.array(pts),axis=0);T_/=np.linalg.norm(T_,axis=1)[:,None];R0=[]
        for p,t in zip(pts,T_):e=np.cross(t,(1,0,0));e/=np.linalg.norm(e);f_=np.cross(t,e);R0.append([(e*math.cos(2*math.pi*i/m)+f_*math.sin(2*math.pi*i/m)) for i in range(m)])
        for i in range(len(pts)-1):
            for j in range(m):q_=(j+1)%m;d=[R0[i][j],R0[i][q_],R0[i+1][q_],R0[i+1][j]];o=[pts[i],pts[i],pts[i+1],pts[i+1]];k.face([a+b*r_ for a,b in zip(o,d)],[k.at(name,fold(i/6+v),fold(2*(j+w_)/m)) for v,w_ in ((0,0),(0,1),(1/6,1),(1/6,0))],sum(d),d)
    tube(pts,.0165,'copper')
    for p in (a_,b_):k.lathe(p,[(.034,-.022),(.034,.012),(.027,.020),(.018,.022)],14,lambda u,j,t:k.at('brass',fold(u*4),.2+.25*(j+t)))
    for i in (len(pts)//2-9,len(pts)//2+9):d=pts[i+1]-pts[i];d/=np.linalg.norm(d);tube([pts[i]-d*.007,pts[i]+d*.007],.0205,'brass')
    # ---- dormers
    for s in (1,-1):
        zf=.398 if s>0 else -.435;zb=RZ+s*.10;L=abs(zf-zb);top=-.112
        for sg in (1,-1):k.slope((.020,top,zf),(0,0,-s),L,[(0,0),(.055,.058),(.112,.148)],.060,.052,NAMES,flip=sg,lift=.14)
        k.roof((.020,top,zf),(0,0,-s),L,[(0,0),(.055,.058),(.112,.148)],.008,'under',edge=False);k.roof((.020,top,zb),(0,0,s),L,[(0,0),(.055,.058),(.112,.148)],.008,'under',edge=False);k.ridge((.020,top+.006,zf),(.020,top+.006,zb),'cap',.017,.10)
        for sg in (1,-1):
            for (a0,b0),(a1,b1) in (((0,0),(.055,.058)),((.055,.058),(.112,.148))):k.beam((.020+sg*a0,top-b0-.006,zf-s*.003),(.020+sg*a1,top-b1-.006,zf-s*.003),.018,.007,(0,0,s),v=0)
    # ---- round roofs: the tower, and the hoods of the bay windows
    def round_(tri,cx,cz,y0,y1,rows,wide,a0=0,a1=2*math.pi,even=None,inset=0):
        W,H=1440,500;p=P-(cx,0,cz);ang=np.arctan2(p[:,0],p[:,2])%(2*math.pi);rad=np.hypot(p[:,0],p[:,2]);t=F[tri];q=ang[t];wrap=np.ptp(q,axis=1)>math.pi;q=np.where(wrap[:,None]&(q<math.pi),q+2*math.pi,q);m=len(t);v=np.zeros((2*m*3,3),'f4');v[:3*m]=np.c_[q.ravel()/(2*math.pi)*W,((P[t][...,1].ravel()-y0)/(y1-y0))*H,rad[t].ravel()];v[3*m:]=v[:3*m]-(W,0,0)
        f=np.arange(6*m).reshape(-1,3);g_=cast(v,f,W,H);g_=np.where(g_<0,np.nan,g_)
        if even:                                          # the same on every side, so small dormers do not count
            st=np.stack([np.roll(g_,int(W*i/even),1) for i in range(even)]);g_=np.nanpercentile(st,30,axis=0)
        for j in range(H):g_[j]=fill(g_[j]) if (~np.isnan(g_[j])).sum()>5 else g_[j]
        for i in range(W):g_[:,i]=fill(g_[:,i])
        g_=soft(np.c_[g_[:,-60:],g_,g_[:,:60]],4)[:,60:-60]
        def rr(a,y):return .003+float(g_[int(np.clip((y-y0)/(y1-y0)*H,0,H-1)),int(a/(2*math.pi)*W)%W])
        ys=np.linspace(y1,y0,40);m=np.array([np.median(g_[int(np.clip((v-y0)/(y1-y0)*H,0,H-1)),int(a0/(2*math.pi)*W):max(int(a0/(2*math.pi)*W)+1,int(a1/(2*math.pi)*W))]) for v in ys]);l=np.r_[0,np.cumsum(np.hypot(np.diff(m),np.diff(ys)))]
        yy=lambda t:float(np.interp(t*l[-1],l,ys))
        def S(u,t):
            a=a0+u;h_=yy(t);P_=lambda a,h_:V3(cx+rr(a,h_)*math.sin(a),h_,cz+rr(a,h_)*math.cos(a));p=P_(a,h_);b=max(y0,min(y1,h_));d=np.cross(P_(a+.09,b)-P_(a-.09,b),P_(a,min(y1,b+.02))-P_(a,max(y0,b-.02)));d/=np.linalg.norm(d) or 1
            return p,d if d@V3(math.sin(a),.3,math.cos(a))>0 else -d
        span=a1-a0;full=span>6.2
        lay(k,S,rows,lambda r_:max(6 if full else 3,round(span*m[int(39*(r_+.6)/rows)]/wide)),(lambda u,t:u) if full else (lambda u,t:min(span,max(0,u))),span)
        for i in range(24 if full else 8):
            nn=24 if full else 8
            for j in range(6):
                c4=[S(span*(i+a)/nn,(j+b)/6) for a,b in ((0,0),(1,0),(1,1),(0,1))];k.face([p-d*.010 for p,d in c4],[k.at('below',.5,.5)]*4,sum(d for p,d in c4),[d for p,d in c4])
        return rr
    up=teal&(C[:,1]>.30);tcx,tcz=(P[F[up]].reshape(-1,3).min(0)+P[F[up]].reshape(-1,3).max(0))[[0,2]]/2
    rr=round_(up,tcx,tcz,.328,.713,10,.064,even=8);p=C-(tcx,0,tcz);rad=np.hypot(p[:,0],p[:,2]);ang=np.arctan2(p[:,0],p[:,2])%(2*math.pi);hood=(np.abs((np.degrees(ang)-45+45)%90-45)<19)&(C[:,1]>.355)&(C[:,1]<.475);near=np.array([up[i] and rad[i]<rr(ang[i],min(.712,max(.327,C[i,1])))+(.004 if hood[i] else .026) for i in range(len(F))]);k.lathe((tcx,0,tcz),[(.165,.300),(.215,.316),(rr(.4,.329)-.004,.329)],24,lambda u,j,t:k.at('wood0',fold(u*4),.3+.2*j));drop|=near&(n[:,1]>-.2)|up&(C[:,1]<.345)&(n[:,1]>-.6)
    for side in (-1,1):
        bay=teal&(C[:,1]<-.485)&(C[:,1]>-.592)&(C[:,2]>.20)&(np.abs(C[:,0]-side*.32)<.18);print('bay',side,int(bay.sum()),P[F[bay]].reshape(-1,3).min(0).round(3),P[F[bay]].reshape(-1,3).max(0).round(3))
        if bay.sum()<20:continue
        b=P[F[bay]].reshape(-1,3);cx=(b[:,0].min()+b[:,0].max())/2;cz=.24;y0,y1=b[:,1].min()+.004,b[:,1].max()-.004
        round_(bay,cx,cz,y0,y1,3,.056,2*math.pi-1.25,2*math.pi+1.25);drop|=bay&(n[:,1]>.05)
    print('old roof triangles taken off',int(drop.sum()),'tower middle',tcx,tcz);return F[~drop]
