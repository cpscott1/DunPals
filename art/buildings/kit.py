"""Shared pieces for the hand-built houses: painted materials on one picture, and simple solid shapes that use them."""
import base64,json,math
from pathlib import Path
import numpy as np,cv2,mapbox_earcut as earcut
from shapely.geometry import Polygon,box as rect,MultiPolygon
HERE=Path(__file__).resolve().parent;V3=lambda *q:np.array(q,float)
rgb=lambda *c:np.array(c,'f4')
def noise(h,w,sx,sy,seed):
    r=np.random.default_rng(seed).standard_normal((max(2,int(h/sy)+2),max(2,int(w/sx)+2))).astype('f4');return cv2.resize(r,(w,h),interpolation=cv2.INTER_CUBIC)
grid=lambda h,w:[q.astype('f4') for q in (np.mgrid[0:h,0:w]/np.array([h,w]).reshape(2,1,1))]
# ---- materials: each returns an RGB float picture
def slate(base,seed,k=128,square=False):
    Y,X=grid(k,k);lit=.62+.50*np.clip((Y-.10)/.45,0,1)-.10*np.clip((Y-.7)/.3,0,1);lit*=1+.055*noise(k,k,9,60,seed)+.05*noise(k,k,40,30,seed+20);lit*=.70+.30*np.clip(np.minimum(X,1-X)/.07,0,1)
    e=np.clip((Y-.80)/.20,0,1) if square else np.hypot((X-.5)/.5,np.clip((Y-.56)/.44,0,2))
    lit*=1+.30*np.exp(-((e-(.55 if square else .86))/(.18 if square else .045))**2);lit*=1-.45*np.clip((e-(.80 if square else .93))/(.2 if square else .06),0,1)
    return np.clip(rgb(*base)*lit[...,None],0,255)
def pantile(base,seed,k=128):
    """A round-backed clay tile: bright along its crown, dark in the channel beside it."""
    Y,X=grid(k,k);lit=.58+.58*np.maximum(0,np.sin(np.pi*np.clip((X-.04)/.92,0,1)))**.75;lit*=.70+.36*np.clip((Y-.05)/.42,0,1);lit*=1+.045*noise(k,k,12,40,seed)+.035*noise(k,k,5,5,seed+9)
    lit*=1+.16*np.exp(-((Y-.90)/.035)**2);lit*=1-.42*np.clip((Y-.95)/.05,0,1);return np.clip(rgb(*base)*lit[...,None]**np.array([.85,1,1.05],'f4'),0,255)
def timber(base,seed,h=48,w=1024):
    rng=np.random.default_rng(seed);Y=np.linspace(0,1,h)[:,None];l=1+noise(h,w,150,3.2,seed+40)*.085+noise(h,w,60,1.6,seed+50)*.045+.045*np.sin(18*Y+2.2*noise(h,w,260,24,seed+60))
    l*=.60+.40*np.clip(np.minimum(Y,1-Y)/.10,0,1);l*=1+.20*np.exp(-((Y-.13)/.045)**2);im=np.ones((h,w,3),'f4')*rgb(*base)*l[...,None]
    for _ in range(5):
        x=rng.integers(40,w-160);y=rng.uniform(.25,.8)*h;n=rng.integers(60,150);cv2.polylines(im,[np.array([[x+i,y+1.3*math.sin(i/23)] for i in range(0,n,4)],np.int32)],False,tuple(float(q)*.55 for q in base),1,cv2.LINE_AA)
    return np.clip(im,0,255)
def plaster(base,seed,edge,k=256):
    Y,X=grid(k,k);im=np.ones((k,k,3),'f4')*rgb(*base)*(1+.018*noise(k,k,46,46,seed)+.010*noise(k,k,9,9,seed+10))[...,None]
    if edge:d=np.minimum(np.minimum(X,1-X),np.minimum(Y,1-Y));a=(.80+.20*np.clip(d/.085,0,1)**.7)*(1-.10*np.clip((.30-Y)/.30,0,1));im*=(a[...,None]**np.array([1,1.06,1.22],'f4'))
    return np.clip(im,0,255)
def block(im,x0,y0,x1,y1,c,light=1.2,dark=.72):
    """One stone or brick with a lit top edge and a dark lower edge."""
    c=np.asarray(c,'f4');q=lambda v:tuple(float(t) for t in np.clip(v,0,255));cv2.rectangle(im,(x0+2,y0),(x1-2,y1),q(c),-1);cv2.rectangle(im,(x0,y0+2),(x1,y1-2),q(c),-1);cv2.line(im,(x0+3,y0+1),(x1-3,y0+1),q(c*light),2,cv2.LINE_AA);cv2.line(im,(x0+1,y0+3),(x0+1,y1-3),q(c*(1+(light-1)*.5)),1,cv2.LINE_AA);cv2.line(im,(x0+3,y1-1),(x1-3,y1-1),q(c*dark),2,cv2.LINE_AA)
def bricks(colors,mortar,seed,k=384,rows=8,cols=4,gap=3):
    """Tiles without a seam in both directions."""
    rng=np.random.default_rng(seed);im=np.ones((k,k,3),'f4')*rgb(*mortar);h=k//rows;w=k//cols
    for r in range(rows):
        for c in range(cols):
            col=rgb(*colors[int(rng.integers(0,len(colors)))])*rng.uniform(.90,1.08);x=c*w+(r%2)*w//2
            for s in (0,-k):block(im,x+gap+s,r*h+gap,x+w-gap-1+s,(r+1)*h-gap-1,col,1.22,.70)
    g=noise(k,k,6,6,seed+1)*.045+noise(k,k,40,40,seed+2)*.03;return np.clip(im*(1+g)[...,None],0,255)
def stone(base,seed,h=128,w=128):
    im=np.ones((h,w,3),'f4')*rgb(*base)*.42;block(im,3,3,w-4,h-4,rgb(*base),1.16,.76);return np.clip(im*(1+.05*noise(h,w,7,7,seed)+.05*noise(h,w,32,32,seed+3))[...,None],0,255)
def boards(base,seed,h,w,n,straps=(),iron=(44,42,46)):
    im=np.zeros((h,w,3),'f4')
    for i in range(n):
        x0,x1=int(i*w/n),int((i+1)*w/n);m=x1-x0;X=np.linspace(0,1,m)[None];g=1+.10*noise(h,m,2.5,90,seed+i)+.05*noise(h,m,1.5,40,seed+30+i);g=g*(.55+.45*np.clip(np.minimum(X,1-X)/.10,0,1))*(1+.16*np.exp(-((X-.16)/.05)**2));im[:,x0:x1]=rgb(*base)*(.92+.05*(i%3))*g[...,None]
    for y in straps:
        y=int(y*h);cv2.rectangle(im,(0,y-10),(w,y+10),iron,-1);cv2.line(im,(0,y-9),(w,y-9),(92,90,96),2);cv2.line(im,(0,y+10),(w,y+10),(22,18,18),2)
        for x in range(16,w,32):cv2.circle(im,(x,y),5,(96,94,100),-1,cv2.LINE_AA);cv2.circle(im,(x-1,y-2),2,(170,168,172),-1,cv2.LINE_AA)
    return np.clip(im,0,255)
def pane(top,low,seed,h=200,w=128):
    Y,X=grid(h,w);t=np.clip(Y*1.05,0,1)[...,None];g=np.exp(-(((X-.5)/.42)**2+((Y-.42)/.45)**2))[...,None];return np.clip((rgb(*top)*(1-t)+rgb(*low)*t)*(.80+.32*g)*(1+.03*noise(h,w,26,26,seed))[...,None],0,255)
def foliage(dark,light,seed,k=160,size=(5,9)):
    rng=np.random.default_rng(seed);im=np.ones((k,k,3),'f4')*rgb(*dark)
    for _ in range(520):x,y=rng.uniform(0,k,2);cv2.ellipse(im,(int(x),int(y)),(int(rng.integers(*size)),3),rng.uniform(0,180),0,360,tuple(float(q) for q in rgb(*light)*rng.uniform(.65,1.25)),-1,cv2.LINE_AA)
    return np.clip(im,0,255)
def leaf(dark,light,k=96):
    """A leaf tip down the middle of the square, for leaves cut to shape."""
    Y,X=grid(k,k);im=rgb(*dark)*(1-Y)[...,None]+rgb(*light)*Y[...,None];im*=(1-.30*np.exp(-((X-.5)/.03)**2))[...,None]
    for i in range(1,6):
        for s in (-1,1):cv2.line(im,(k//2,int(i*k/6.5)),(k//2+s*k//2,int(i*k/6.5+k*.22)),tuple(float(q)*.80 for q in light),1,cv2.LINE_AA)
    return np.clip(im,0,255)
def ramp(a,b,h=64,w=64,seed=None):
    t=np.linspace(0,1,h)[:,None,None];im=np.broadcast_to(rgb(*a)*(1-t)+rgb(*b)*t,(h,w,3)).copy();return im if seed is None else np.clip(im*(1+.05*noise(h,w,14,10,seed))[...,None],0,255)
class Kit:
    def __init__(s,size=(1024,1024),seed=11,unit=1.):
        s.W,s.H=size;s.A=np.zeros((s.H,s.W,3),'f4');s.R={};s.rng=np.random.default_rng(seed);s.u=unit;s.P,s.N,s.U,s.F=[],[],[],[];s.woods=0;s.place();s.sky=np.zeros(s.W,int)
    def add(s,name,im):
        """Place a picture on the sheet in the lowest gap that fits."""
        h,w=im.shape[:2];x=min(range(0,s.W-w+1,8),key=lambda q:(s.sky[q:q+w].max(),q));y=int(s.sky[x:x+w].max());assert y+h<=s.H,('sheet is full at',name,y+h);s.A[y:y+h,x:x+w]=im;s.R[name]=(x,y,w,h);s.sky[x:x+w]=y+h
    def at(s,name,u,v):x,y,w,h=s.R[name];return ((x+1.5+np.clip(u,0,1)*(w-3))/s.W,(y+1.5+np.clip(v,0,1)*(h-3))/s.H)
    def wood(s,v,d,t):x,y,w,h=s.R[f'wood{v%s.woods}'];return ((x+4+((d/s.u)%1)*(w-8))/s.W,(y+2+(h-4)*np.clip(t,0,1))/s.H)
    def place(s,M=None,t=(0,0,0)):
        """Everything built after this is turned by M and moved by t. Call it empty to go back."""
        s.M=np.eye(3) if M is None else np.array(M,float);s.t=np.array(t,float);s.K=np.linalg.inv(s.M).T
    pick=lambda s:int(s.rng.integers(0,s.woods))
    def face(s,pts,uv,out,smooth=None):
        p=np.array(pts,float);n=np.zeros(3)
        for i in range(1,len(p)-1):n+=np.cross(p[i]-p[0],p[i+1]-p[0])
        n/=np.linalg.norm(n) or 1;flip=n@np.asarray(out,float)<0
        if flip:n=-n
        k=len(s.P);s.P.extend(p@s.M.T+s.t);s.U.extend(uv);q=np.array([n]*len(p) if smooth is None else smooth)@s.K.T;s.N.extend(q/(np.linalg.norm(q,axis=1)[:,None]+1e-12))
        for i in range(1,len(p)-1):s.F.append((k,k+i+1,k+i) if flip else (k,k+i,k+i+1))
    def beam(s,a,b,w,d,n,ends=True,v=None):
        a,b,n=(np.asarray(q,float) for q in (a,b,n));t=b-a;L=np.linalg.norm(t);t/=L;c=np.cross(n,t);c/=np.linalg.norm(c);v=s.pick() if v is None else v;o=s.rng.uniform(0,max(.01,s.u-L));q=c*w/2;m=n*d;W=s.wood
        s.face([a-q+m,b-q+m,b+q+m,a+q+m],[W(v,o,0),W(v,o+L,0),W(v,o+L,1),W(v,o,1)],n)
        for g in (1,-1):s.face([a+g*q,b+g*q,b+g*q+m,a+g*q+m],[W(v,o,.2),W(v,o+L,.2),W(v,o+L,.45),W(v,o,.45)],g*c)
        if ends:
            for p,g in ((a,-1),(b,1)):s.face([p-q,p+q,p+q+m,p-q+m],[W(v,o,.3),W(v,o,.7),W(v,o+.02*s.u,.7),W(v,o+.02*s.u,.3)],g*t)
    def box(s,lo,hi,uv,skip=''):
        x0,y0,z0=lo;x1,y1,z1=hi
        for k,pts,n in (('f',[(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)],(0,0,1)),('b',[(x1,y0,z0),(x0,y0,z0),(x0,y1,z0),(x1,y1,z0)],(0,0,-1)),('r',[(x1,y0,z1),(x1,y0,z0),(x1,y1,z0),(x1,y1,z1)],(1,0,0)),('l',[(x0,y0,z0),(x0,y0,z1),(x0,y1,z1),(x0,y1,z0)],(-1,0,0)),('t',[(x0,y1,z1),(x1,y1,z1),(x1,y1,z0),(x0,y1,z0)],(0,1,0)),('d',[(x0,y0,z0),(x1,y0,z0),(x1,y0,z1),(x0,y0,z1)],(0,-1,0))):
            if k not in skip:s.face(pts,uv(k,math.dist(pts[0],pts[1]),math.dist(pts[1],pts[2])),n)
    def woodbox(s,lo,hi,skip='',v=None):
        v=s.pick() if v is None else v;o=s.rng.uniform(0,.4*s.u);W=s.wood;s.box(lo,hi,lambda n,w,h:[W(v,o,1),W(v,o+w,1),W(v,o+w,0),W(v,o,0)] if w>=h else [W(v,o,1),W(v,o,0),W(v,o+h,0),W(v,o+h,1)],skip)
    def patch(s,lo,hi,name,skip=''):s.box(lo,hi,lambda n,w,h:[s.at(name,*q) for q in ((0,1),(1,1),(1,0),(0,0))],skip)
    def lathe(s,c,prof,n,uv,turn=0):
        """A round shape. prof lists (radius, height); uv(around, step, along). Sides are shaded smooth."""
        c=np.array(c,float);R=lambda i:(math.cos(2*math.pi*(i+turn)/n),math.sin(2*math.pi*(i+turn)/n))
        for j,((r0,y0),(r1,y1)) in enumerate(zip(prof,prof[1:])):
            sl=V3(y1-y0,r0-r1,0);sl/=np.linalg.norm(sl) or 1
            for i in range(n):
                (a,b),(d,e)=R(i),R(i+1);q=[c+(a*r0,y0,b*r0),c+(d*r0,y0,e*r0),c+(d*r1,y1,e*r1),c+(a*r1,y1,b*r1)];w=[uv(i/n,j,0),uv((i+1)/n,j,0),uv((i+1)/n,j,1),uv(i/n,j,1)];m=[V3(a*sl[0],sl[1],b*sl[0]),V3(d*sl[0],sl[1],e*sl[0])];m=[m[0],m[1],m[1],m[0]];x,z=R(i+.5);out=(x*sl[0],sl[1],z*sl[0])
                k=[0,2,3] if r0<1e-6 else [0,1,2] if r1<1e-6 else [0,1,2,3];s.face([q[t] for t in k],[w[t] for t in k],out,[m[t] for t in k])
    def slope(s,top,along,length,curve,tw,th,names,clear=None,lift=.13,square=False,bow=0.,jitter=.2,flip=1):
        """Overlapping tiles. `curve` is the roof line from the ridge down: a list of (out, down) steps from `top`."""
        top,along=np.asarray(top,float),np.asarray(along,float);side=np.cross(along,(0,1,0))*flip;C=np.array(curve,float);seg=np.linalg.norm(np.diff(C,axis=0),axis=1);cum=np.r_[0,np.cumsum(seg)];run=cum[-1]
        # `side` points away from the ridge; the caller picks its sign with the sign of `out`.
        P=lambda d:np.array([np.interp(d,cum,C[:,0]),np.interp(d,cum,C[:,1])])
        for r in range(math.ceil(run/th-1e-6)):
            s0,s1=r*th-.30*th,min(run+.15*th,(r+1)*th);p0,p1=P(max(0,s0)),P(min(run,s1));d=p1-p0;d/=np.linalg.norm(d);dn=side*d[0]+V3(0,-d[1],0);n=np.cross(along,dn);n=n if n[1]>0 else -n;o=top+side*p1[0]+V3(0,-p1[1],0)-dn*(min(run,s1)-s0) ;L=s1-s0;off=(r%2)*.5
            for c in range(-1,math.ceil(length/tw)+1):
                a0=(c+off)*tw;l0,l1=max(0,a0),min(length,a0+tw)
                if l1-l0<.10*tw:continue
                edge=(lambda a,t:max(a,clear((o+dn*(t*L))[1]))) if clear else (lambda a,t:a)
                if clear and l1<=edge(l0,.4)+.02*tw:continue
                nm=names[int(s.rng.integers(0,len(names)))];uv=lambda a,t:s.at(nm,(a-a0)/tw,t);h=lift*th*s.rng.uniform(1-jitter,1+jitter);pt=lambda a,t:o+along*a+dn*(t*L)+n*(.02*th+h*t+bow*tw*math.sin(math.pi*min(1,max(0,(a-a0)/tw))))
                if bow:
                    xs=[max(l0,min(l1,a0+tw*i/4)) for i in range(5)]
                    for a,b in zip(xs,xs[1:]):
                        if b-a<1e-6:continue
                        s.face([pt(a,0),pt(b,0),pt(b,1),pt(a,1)],[uv(a,0),uv(b,0),uv(b,1),uv(a,1)],n)
                        s.face([pt(a,1),pt(b,1),pt(b,1)-n*h*1.2,pt(a,1)-n*h*1.2],[uv(a,.97),uv(b,.97),uv(b,1),uv(a,1)],dn)
                else:
                    e=[(1,.93),(.5,1),(0,.93)] if square else [(1,.60),(.90,.80),(.72,.94),(.5,1),(.28,.94),(.10,.80),(0,.60)];q=[(min(l1,edge(a,t)),t) for a,t in [(l0,0),(l1,0)]+[(min(l1,max(l0,a0+x*tw)),t) for x,t in e]];s.face([pt(*k) for k in q],[uv(*k) for k in q],n)
    def roof(s,top,along,length,curve,thick,below,edge=True,v=None):
        """The solid roof under the tiles: boards below, and a wooden edge along the eaves."""
        top,along=np.asarray(top,float),np.asarray(along,float);side=np.cross(along,(0,1,0));q=[top+side*a+V3(0,-b,0) for a,b in curve];v=s.pick() if v is None else v
        for a,b in zip(q,q[1:]):
            n=np.cross(along,b-a);n/=np.linalg.norm(n);n=n if n[1]>0 else -n
            s.face([a-n*thick,a+along*length-n*thick,b+along*length-n*thick,b-n*thick],[s.at(below,*k) for k in ((0,0),(1,0),(1,1),(0,1))],-n);s.face([a,a+along*length,b+along*length,b],[s.at(below,*k) for k in ((0,0),(1,0),(1,1),(0,1))],n)
        if edge:
            d=b-a;d/=np.linalg.norm(d);s.face([b-n*thick,b+along*length-n*thick,b+along*length+n*thick*.2,b+n*thick*.2],[s.wood(v,0,.8),s.wood(v,length,.8),s.wood(v,length,.2),s.wood(v,0,.2)],d)
    def ridge(s,a,b,name,r,step):
        """Capping tiles along a ridge."""
        a,b=np.array(a,float),np.array(b,float);t=b-a;L=np.linalg.norm(t);t/=L;c=np.cross((0,1,0),t);k=max(1,round(L/step));prof=[(-1,-.92),(-.72,.12),(0,.54),(.72,.12),(1,-.92)]
        for i in range(k):
            p,q=a+t*L*i/k,a+t*(L*(i+1)/k+.08*step);g=r*(1+.07*(i%2));f=lambda o,w:o+c*w[0]*g+V3(0,w[1]*g,0)
            for j in range(4):x,y=prof[j],prof[j+1];s.face([f(p,x),f(q,x),f(q,y),f(p,y)],[s.at(name,*w) for w in ((0,abs(j-1.5)/2),(1,abs(j-1.5)/2),(1,abs(j-.5)/2),(0,abs(j-.5)/2))],c*(x[0]+y[0])/2+V3(0,.8,0))
            for o,g2 in ((p,-1),(q,1)):s.face([f(o,w) for w in prof],[s.at(name,.5,1)]*5,t*g2)
    def save(s,name,lo,hi,quality=90):
        p,n,u=(np.array(q,'<f4') for q in (s.P,s.N,s.U));f=np.array(s.F);key=np.concatenate([p.round(5),n.round(3),u.round(5)],1);_,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);f=inv.ravel()[f];f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])];p,n,u=p[first],n[first],u[first];n/=np.linalg.norm(n,axis=1)[:,None]
        e=np.linalg.norm(np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]),axis=1);f=f[e>1e-9*(np.ptp(p,0).max()**2)];assert len(p)<65536
        jpg=cv2.imencode('.jpg',cv2.cvtColor(np.clip(s.A,0,255).astype('u1'),cv2.COLOR_RGB2BGR),[1,quality])[1].tobytes();enc=lambda a:base64.b64encode(a.tobytes()).decode();print(name,len(p),'points',len(f),'triangles',len(jpg)//1000,'KB picture',p.min(0).round(2),p.max(0).round(2),'sheet used to',s.sky.max())
        (HERE/(name+'.json')).write_text(json.dumps(dict(mesh=[enc(p),enc(n),enc(u),enc(f.astype('<u2'))],lo=list(lo),hi=list(hi),tex='data:image/jpeg;base64,'+base64.b64encode(jpg).decode(),indexBytes=2),separators=(',',':')))
class Wall:
    """A flat wall. Points are (across, up); `right` runs to the right when you face it from outside."""
    def __init__(s,k,o,right,n):s.k=k;s.o,s.r,s.n=(np.array(q,float) for q in (o,right,n))
    def p(s,x,y,d=0):return s.o+s.r*x+V3(0,y,0)+s.n*d
    def tiled(s,shape,name,cw,ch,d=0,ox=0,oy=0):
        """Cover a shape with a repeating picture that is cw wide and ch high."""
        x0,y0,x1,y1=shape.bounds
        for i in range(math.floor((x0-ox)/cw),math.ceil((x1-ox)/cw)):
            for j in range(math.floor((y0-oy)/ch),math.ceil((y1-oy)/ch)):
                X,Y=ox+i*cw,oy+j*ch;g=shape.intersection(rect(X,Y,X+cw,Y+ch))
                for q in getattr(g,'geoms',[g]):
                    if q.geom_type!='Polygon' or q.area<1e-7:continue
                    s.fill(q,lambda x,y:s.k.at(name,(x-X)/cw,1-(y-Y)/ch),d)
    def fill(s,q,uv,d=0):
        loops=[list(q.exterior.coords)[:-1]]+[list(r.coords)[:-1] for r in q.interiors];pts=np.array([p for r in loops for p in r]);t=earcut.triangulate_float64(pts,np.cumsum([len(r) for r in loops]).astype(np.uint32)).reshape(-1,3)
        for f in t:s.k.face([s.p(*pts[i],d) for i in f],[uv(*pts[i]) for i in f],s.n)
    def fit(s,q,name,d=0):x0,y0,x1,y1=q.bounds;s.fill(q,lambda x,y:s.k.at(name,(x-x0)/(x1-x0),(y1-y)/(y1-y0)),d)
    def cell(s,x0,x1,y0,y1,name,d=0):s.k.face([s.p(x0,y0,d),s.p(x1,y0,d),s.p(x1,y1,d),s.p(x0,y1,d)],[s.k.at(name,a,b) for a,b in ((0,1),(1,1),(1,0),(0,0))],s.n)
    def beam(s,a,b,w,d,lift=0,**k):s.k.beam(s.p(*a,lift),s.p(*b,lift),w,d,s.n,**k)
    def side(s,a,b,d0,d1,uv,out):m=s.r*out[0]+V3(0,out[1],0);s.k.face([s.p(*a,d0),s.p(*b,d0),s.p(*b,d1),s.p(*a,d1)],uv,m)
    def band(s,inner,outer,d,lift=0,closed=False,v=None):
        n=len(inner);v=s.k.pick() if v is None else v;L=0;W=s.k.wood
        for i in range(n if closed else n-1):
            j=(i+1)%n;l=math.dist(outer[i],outer[j]);a,b,c,e=inner[i],inner[j],outer[j],outer[i];m=np.add(c,e)/2-np.add(a,b)/2
            s.k.face([s.p(*q,d+lift) for q in (a,b,c,e)],[W(v,L,1),W(v,L+l,1),W(v,L+l,0),W(v,L,0)],s.n);s.side(e,c,0,d+lift,[W(v,L,.3),W(v,L+l,.3),W(v,L+l,.5),W(v,L,.5)],m);s.side(a,b,0,d+lift,[W(v,L,.72),W(v,L+l,.72),W(v,L+l,.86),W(v,L,.86)],-m);L+=l
    def stones(s,inner,outer,d,names,depth=0):
        """An arch of cut stones between two outlines, one stone for each step. `depth` sets how far the inside goes back."""
        for i in range(len(inner)-1):
            a,b,c,e=inner[i],inner[i+1],outer[i+1],outer[i];nm=names[int(s.k.rng.integers(0,len(names)))];A=s.k.at;m=np.add(c,e)/2-np.add(a,b)/2
            s.k.face([s.p(*q,d) for q in (a,b,c,e)],[A(nm,0,1),A(nm,1,1),A(nm,1,0),A(nm,0,0)],s.n);s.side(e,c,0,d,[A(nm,0,.2),A(nm,1,.2),A(nm,1,.5),A(nm,0,.5)],m);s.side(a,b,-depth,d,[A(nm,0,.9),A(nm,1,.9),A(nm,1,.5),A(nm,0,.5)],-m)
    def block(s,x0,x1,y0,y1,d,names,lift=0):
        nm=names if isinstance(names,str) else names[int(s.k.rng.integers(0,len(names)))];A=s.k.at;f=[A(nm,0,1),A(nm,1,1),A(nm,1,0),A(nm,0,0)];s.cell(x0,x1,y0,y1,nm,lift+d);t=[A(nm,0,.3),A(nm,1,.3),A(nm,1,.6),A(nm,0,.6)]
        s.side((x0,y0),(x1,y0),lift,lift+d,t,(0,-1));s.side((x0,y1),(x1,y1),lift,lift+d,t,(0,1));s.side((x0,y0),(x0,y1),lift,lift+d,t,(-1,0));s.side((x1,y0),(x1,y1),lift,lift+d,t,(1,0))
def round_arch(cx,base,r,spring,n=10,rise=None):
    """Outline of an arched opening, from the lower left round to the lower right."""
    rise=rise or r;return [(cx-r,base)]+[(cx-r*math.cos(math.pi*i/n),spring+rise*math.sin(math.pi*i/n)) for i in range(n+1)]+[(cx+r,base)]

def turn(axis,a):
    c,s=math.cos(a),math.sin(a);return np.array(dict(x=[[1,0,0],[0,c,-s],[0,s,c]],y=[[c,0,s],[0,1,0],[-s,0,c]],z=[[c,-s,0],[s,c,0],[0,0,1]])[axis],float)
def star(cx,cy,r,inner=.45,n=5):return [(cx+(r if i%2==0 else r*inner)*math.sin(math.pi*i/n),cy+(r if i%2==0 else r*inner)*math.cos(math.pi*i/n)) for i in range(2*n)]
def sill_arch(cx,base,r,spring,n=6,rise=1.25):
    """A pointed arch."""
    q=[(cx-r,base)]+[(cx-r*math.cos(i/n*math.pi/2)**.85,spring+r*rise*math.sin(i/n*math.pi/2)) for i in range(n)]+[(cx,spring+r*rise*1.05)];return q+[(2*cx-x,y) for x,y in q[-2::-1]]

fold=lambda x:abs((x+1)%2-1)                         # repeats a picture back and forth, so there is never a jump

def read(name):
    """The points, directions, picture places, triangles and picture (RGB) of an original model in source/."""
    m=json.loads((HERE/f'source/{name}.json').read_text());b=base64.b64decode;g=lambda i,t,n:np.frombuffer(b(m['mesh'][i]),t).reshape(-1,n)
    return m,g(0,'<f4',3).copy(),g(1,'<f4',3).copy(),g(2,'<f4',2).copy(),g(3,'<u2' if m['indexBytes']==2 else '<u4',3).astype(int),cv2.cvtColor(cv2.imdecode(np.frombuffer(b(m['tex'].split(',',1)[1]),'u1'),1),cv2.COLOR_BGR2RGB)
def join(name,m,P,N,U,F,T,k,quality=90):
    """Save an original model with the kit's new parts added. Their picture goes under the old one."""
    h,w=T.shape[:2];S=np.zeros((h+k.H,w,3),'u1');S[:h]=T;S[h:,:k.W]=np.clip(k.A,0,255);U=U.copy();U[:,1]*=h/(h+k.H);u=np.array(k.U,'f4');u[:,0]*=k.W/w;u[:,1]=(h+u[:,1]*k.H)/(h+k.H)
    p,n,u=np.r_[P,np.array(k.P,'f4')].astype('<f4'),np.r_[N,np.array(k.N,'f4')].astype('<f4'),np.r_[U,u].astype('<f4');t=np.r_[F,np.array(k.F)+len(P)]
    # Leave out slivers with no size, and any point that nothing uses.
    e=np.linalg.norm(np.cross(p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]]),axis=1);t=t[(e>1e-8)&(np.linalg.norm(n[t],axis=2).min(1)>.5)];used,t=np.unique(t,return_inverse=True);t=t.reshape(-1,3);p,n,u=p[used],n[used],u[used];assert len(p)<65536
    jpg=cv2.imencode('.jpg',cv2.cvtColor(S,cv2.COLOR_RGB2BGR),[1,quality])[1].tobytes();enc=lambda a:base64.b64encode(a.tobytes()).decode()
    (HERE/(name+'.json')).write_text(json.dumps(dict(mesh=[enc(p),enc(n),enc(u),enc(t.astype('<u2'))],lo=m['lo'],hi=m['hi'],tex='data:image/jpeg;base64,'+base64.b64encode(jpg).decode(),indexBytes=2),separators=(',',':')));print(name,len(p),'points',len(t),'triangles',len(jpg)//1000,'KB picture')
