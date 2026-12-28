"""Make the Sunspire chest that opens, from the post office trunk.

The trunk (art/post/PostTrunk.json) is one closed shell. This cuts it along the lid line that is already painted
on it, closes both cut edges with wood, and adds a lined inside, a cushion, two hinges and the Sunspire charm.
Three joints: 0 the box, 1 the lid on its hinge, 2 the charm. Run: python3 art/chest/build_chest.py"""
import base64,io,json,math
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from shapely.geometry import LineString,Polygon,box
from shapely.ops import polygonize,unary_union
import mapbox_earcut as earcut
HERE=Path(__file__).resolve().parent;LID=.195;BACK=-.555
src=json.loads((HERE.parent/'post/PostTrunk.json').read_text());b=base64.b64decode
P,N,UV=(np.frombuffer(b(src['mesh'][i]),'<f4').reshape(-1,(3,3,2)[i]).astype(float) for i in range(3));F=np.frombuffer(b(src['mesh'][3]),'<u2').reshape(-1,3).astype(int)
old=Image.open(io.BytesIO(b(src['tex'].split(',',1)[1]))).convert('RGB');W,H0=old.size;H=H0+192
# The old picture on top, and one new strip below it: lining, wood edge, cushion, gold, gem.
tex=Image.new('RGB',(W,H),'#5a3420');tex.paste(old,(0,0));d=ImageDraw.Draw(tex)
def strip(x0,x1,paint):
    im=Image.new('RGB',(x1-x0,192));paint(im,ImageDraw.Draw(im),x1-x0);tex.paste(im,(x0,H0))
def lining(im,q,w):
    for y in range(192):k=1-.50*(y/191);q.line((0,y,w,y),fill=tuple(int(c*k) for c in (38,138,132)))
    for i in range(-8,16):
        q.line((i*32,0,i*32+192,192),fill=(22,92,92),width=2);q.line((i*32+192,0,i*32,192),fill=(22,92,92),width=2)
    for i in range(0,w//16+1):
        for j in range(0,13):
            if (i+j)%2==0:q.ellipse((i*16-2,j*16-2,i*16+2,j*16+2),fill=(188,158,84))
def wood(im,q,w):
    rng=np.random.default_rng(4);a=np.zeros((192,w,3));a[:]=(126,76,42)
    for x in range(w):a[:,x]*=.86+.22*math.sin(x*.55+2*math.sin(x*.13))**2
    a*=1+.05*rng.standard_normal((192,1,1));im.paste(Image.fromarray(np.clip(a,0,255).astype('u1')))
def flat(c,edge):
    def paint(im,q,w):
        for y in range(192):k=y/191;q.line((0,y,w,y),fill=tuple(int(u+(v-u)*k) for u,v in zip(c,edge)))
    return paint
strip(0,256,lining);strip(256,384,wood);strip(384,512,flat((250,236,210),(206,176,140)));strip(512,640,flat((255,224,112),(206,140,36)));strip(640,768,flat((150,255,236),(20,150,150)))
uvs=lambda x,y:(x/W,(H0+y)/H)                       # a point in the strip, in pixels
LINE=lambda u,v:uvs(8+240*(u%1.0001),6+180*v);WOOD=lambda u,v:uvs(262+116*(u%1.0001),20+150*(v%1.0001));CUSH=lambda k:uvs(448,8+176*k);GOLD=lambda k:uvs(576,8+176*k);GEM=lambda k:uvs(704,8+176*k)
UV[:,1]*=H0/H
V=[];T=[]                                           # vertex rows: position, normal, uv, joint
def tri(a,c,e):T.append((len(V),len(V)+1,len(V)+2));V.extend((a,c,e))
def face(points,uv,joint,flip=False,smooth=None):
    p=[np.asarray(q,float) for q in points];n=np.cross(p[1]-p[0],p[2]-p[0]);n/=np.linalg.norm(n) or 1
    if flip:n=-n
    k=len(V);V.extend((q,n if smooth is None else smooth[i],uv[i],joint) for i,q in enumerate(p))
    for i in range(1,len(p)-1):T.append((k,k+i+1,k+i) if flip else (k,k+i,k+i+1))
# 1. Cut every triangle that crosses the lid line.
cut=[]
for f in F:
    q=[(P[i],N[i],UV[i]) for i in f];up=[v[0][1]>LID for v in q]
    if all(up) or not any(up):
        for v in q:V.append((*v,int(up[0])))
        T.append((len(V)-3,len(V)-2,len(V)-1));continue
    sides={True:[],False:[]};ends=[]
    for i in range(3):
        a,c=q[i],q[(i+1)%3];sides[up[i]].append(a)
        if up[i]!=up[(i+1)%3]:
            t=(LID-a[0][1])/(c[0][1]-a[0][1]);m=tuple(x+(y-x)*t for x,y in zip(a,c));sides[True].append(m);sides[False].append(m);ends.append(m[0][[0,2]])
    cut.append(ends)
    for s,poly in sides.items():
        k=len(V);V.extend((*v,int(s)) for v in poly)
        for i in range(1,len(poly)-1):T.append((k,k+i,k+i+1))
# 2. Close the cut with a wooden rim around the opening.
rings=list(polygonize(unary_union([LineString([tuple(np.round(p,5)) for p in e]) for e in cut if np.linalg.norm(e[0]-e[1])>1e-5])));outline=unary_union([r.buffer(0) for r in rings]).buffer(.002)
X,ZF,ZB=.74,.43,-.43;hole=box(-X,ZB,X,ZF);rim=outline.difference(hole)
print('cut pieces',len(rings),'outline',[round(v,3) for v in outline.bounds],'rim',round(rim.area,3))
for g in (rim.geoms if hasattr(rim,'geoms') else [rim]):
    loops=[list(g.exterior.coords)[:-1]]+[list(r.coords)[:-1] for r in g.interiors];pts=np.array([p for r in loops for p in r]);ends=np.cumsum([len(r) for r in loops]).astype(np.uint32)
    for f in earcut.triangulate_float64(pts,ends).reshape(-1,3):
        q=[(pts[i][0],LID,pts[i][1]) for i in f];up=np.cross(np.subtract(q[1],q[0]),np.subtract(q[2],q[0]))[1]>0;uv=[WOOD(.5+.9*x[0] if abs(x[2])>.4 else .5+.9*x[2],.5+x[2]) for x in q]
        face(q,uv,0,flip=not up);face(q,uv,1,flip=up)
# 3. The lined inside of the box and of the lid. Walls lean in a little toward the far side.
def inside(y,joint,lean):
    a=[(-X,ZB),(X,ZB),(X,ZF),(-X,ZF)];c=[(x*lean,z*lean) for x,z in a];n=6
    for i in range(4):
        (x0,z0),(x1,z1),(u0,w0),(u1,w1)=a[i],a[(i+1)%4],c[i],c[(i+1)%4];wide=abs(x1-x0)>.5;reach=(1,.6)[not wide]
        q=[(x0,LID,z0),(x1,LID,z1),(u1,y,w1),(u0,y,w0)];mid=np.mean(q,0);out=np.cross(np.subtract(q[1],q[0]),np.subtract(q[2],q[0]));face(q,[LINE(0,0),LINE(reach,0),LINE(reach,1),LINE(0,1)],joint,flip=out@(np.array([0,mid[1],0])-mid)<0)
    q=[(c[0][0],y,c[0][1]),(c[1][0],y,c[1][1]),(c[2][0],y,c[2][1]),(c[3][0],y,c[3][1])];up=np.cross(np.subtract(q[1],q[0]),np.subtract(q[2],q[0]))[1]>0
    face(q,[LINE(0,.55),LINE(1,.55),LINE(1,1),LINE(0,1)],joint,flip=up!=(joint==0))
inside(-.44,0,.96);inside(.47,1,.90)
# 4. A plump cushion with a dip where the charm rests.
def cushion():
    n,m=28,9;rows=[]
    for j in range(m):
        r=j/(m-1);row=[]
        for i in range(n):
            a=2*math.pi*i/n;c,s=math.cos(a),math.sin(a);k=(abs(c)**5+abs(s)**5)**(-1/5);x,z=.69*k*c*r,.385*k*s*r
            y=-.16*(1)+.13*(1-r**6)-.075*math.exp(-(r*3)**2)-.20*(r>.999);row.append((x,y-.02,z))
        rows.append(row)
    nm=lambda j,i:(lambda v:v/np.linalg.norm(v))(np.cross(np.subtract(rows[max(1,j)][(i+1)%n],rows[max(1,j)][i-1]),np.subtract(rows[max(0,j-1)][i],rows[min(m-1,j+1)][i])))
    for j in range(m-1):
        for i in range(n):
            q=[rows[j][i],rows[j][(i+1)%n],rows[j+1][(i+1)%n],rows[j+1][i]];s=[nm(j,i),nm(j,(i+1)%n),nm(j+1,(i+1)%n),nm(j+1,i)];s=[v if v[1]>0 else -v for v in s]
            k=[j/(m-1)]*2+[(j+1)/(m-1)]*2;tri_=[0,2,3] if j==0 else [0,1,2,3];face([q[t] for t in tri_],[CUSH(.05+.9*k[t]**3) for t in tri_],0,smooth=[s[t] for t in tri_])
cushion()
# 5. Solid brass and gold shapes.
def drum(at,axis,r,l,n,uv,joint):
    ax=np.eye(3)[axis];u,v=np.eye(3)[(axis+1)%3],np.eye(3)[(axis+2)%3];at=np.array(at)
    ring=[u*math.cos(2*math.pi*i/n)+v*math.sin(2*math.pi*i/n) for i in range(n)]
    for i in range(n):
        a,c=ring[i],ring[(i+1)%n];face([at-ax*l+a*r,at-ax*l+c*r,at+ax*l+c*r,at+ax*l+a*r],[uv(.75),uv(.75),uv(.2),uv(.2)],joint,smooth=[a,c,c,a])
    face([at+ax*l+a*r for a in ring],[uv(.35)]*n,joint);face([at-ax*l+a*r for a in ring],[uv(.6)]*n,joint,flip=True)
for x in (-.40,.40):
    for j,o in ((0,-.075),(1,0),(0,.075)):drum((x+o,LID,BACK-.02),0,.045,.035,10,GOLD,j)
def slab(outline_,z0,z1,uv,joint,crown=0):
    n=len(outline_)
    for s,z in ((1,z1),(-1,z0)):
        for i in range(n):
            (x0,y0),(x1,y1)=outline_[i],outline_[(i+1)%n];q=[(0,CY,z+s*crown),(x0,y0+CY,z),(x1,y1+CY,z)];face(q,[uv(.1),uv(.55),uv(.55)],joint,flip=s<0)
    for i in range(n):
        (x0,y0),(x1,y1)=outline_[i],outline_[(i+1)%n];face([(x0,y0+CY,z0),(x1,y1+CY,z0),(x1,y1+CY,z1),(x0,y0+CY,z1)],[uv(.9),uv(.9),uv(.6),uv(.6)],joint)
CY=.02                                              # the charm's middle, just above the cushion
rays=[];n=12
for i in range(n):
    a=2*math.pi*i/n;r=.335 if i%2==0 else .27
    for o,k in ((-.15,.185),(0,r),(.15,.185)):rays.append((k*math.sin(a+o),k*math.cos(a+o)))
slab(rays,-.028,.028,GOLD,2,.012);slab([(.175*math.sin(2*math.pi*i/24),.175*math.cos(2*math.pi*i/24)) for i in range(24)],-.05,.05,GOLD,2,.010)
def gem(s):
    m,k=5,14
    pt=lambda j,i:(lambda r,h:(r*math.sin(2*math.pi*i/k),CY+r*math.cos(2*math.pi*i/k),s*(.055+h)))(.105*math.sin(j/(m-1)*math.pi/2),.075*math.cos(j/(m-1)*math.pi/2))
    for j in range(m-1):
        for i in range(k):
            q=[pt(j,i),pt(j,i+1),pt(j+1,i+1),pt(j+1,i)];q=q if j else [q[0],q[2],q[3]];u=[.05+.8*abs(x[1]-CY-.105)/.21 for x in q];o=np.cross(np.subtract(q[1],q[0]),np.subtract(q[2],q[0]))[2]*s<0;face(q,[GEM(min(1,x)) for x in u],2,flip=o)
gem(1);gem(-1)
pos=np.array([v[0] for v in V],'<f4');nor=np.array([v[1] for v in V],'<f4');uv=np.array([v[2] for v in V],'<f4');J=np.zeros((len(V),4),'u1');J[:,0]=[v[3] for v in V];wt=np.zeros((len(V),4),'<f4');wt[:,0]=1;idx=np.array(T,'<u2');assert len(V)<65536
key=np.concatenate([pos.round(5),nor.round(3),uv.round(5),J[:,:1]],1);_,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);idx=inv.ravel()[idx].astype('<u2');pos,nor,uv,J,wt=(a[first] for a in (pos,nor,uv,J,wt))
idx=idx[(idx[:,0]!=idx[:,1])&(idx[:,1]!=idx[:,2])&(idx[:,0]!=idx[:,2])]
buf=io.BytesIO();tex.save(buf,'JPEG',quality=88,optimize=True);e=lambda a:base64.b64encode(a.tobytes()).decode()
lo,hi=src['lo'],src['hi'];tall=hi[1]-lo[1]
out=dict(mesh=[e(pos),e(nor),e(uv),e(idx)],lo=lo,hi=hi,tex='data:image/jpeg;base64,'+base64.b64encode(buf.getvalue()).decode(),indexBytes=2,rig=[e(J),e(wt)],
  hinge=[0,round((LID-lo[1])/tall,5),round((BACK-.02-(lo[2]+hi[2])/2)/tall,5)],charm=[round(-(lo[0]+hi[0])/2/tall,5),round((CY-lo[1])/tall,5),round(-(lo[2]+hi[2])/2/tall,5)])
(HERE/'SunChest.json').write_text(json.dumps(out,separators=(',',':')));tex.save('/tmp/chesttex.png');np.savez('/tmp/chest.npz',P=pos,N=nor,UV=uv,F=idx.astype(int),J=J[:,0])
print(len(pos),'points',len(idx),'triangles',len(buf.getvalue())//1000,'KB picture',out['hinge'],out['charm'])
