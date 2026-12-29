"""House call equipment: the island computer, its three screens, the signal post, its lamp, the cable and the mystery box."""
import sys;sys.path.insert(0,str(__import__('pathlib').Path(__file__).resolve().parents[1]/'buildings'))
import kit;from kit import *
from pathlib import Path
kit.HERE=Path(__file__).resolve().parent
T=2*math.pi
class B:
    def __init__(s,seed,size=(512,512)):
        s.k=k=Kit(size=size,seed=seed,unit=2.);k.woods=0;s.rng=np.random.default_rng(seed)
    def paint(s,**m):
        for n,im in m.items():s.k.add(n,im)
    def P(s,a,r,y):return V3(r*math.sin(a),y,r*math.cos(a))
    def stones(s,r0,r1,y0,y1,n,off,names,gap=.012,inner=.06,seg=2):
        """One course of separate curved blocks that leans from r0 to r1."""
        k,P=s.k,s.P
        for i in range(n):
            a0,a1=T*(i+off)/n+gap/r0,T*(i+1+off)/n-gap/r0;nm=names[int(s.rng.integers(len(names)))];j=.012*s.rng.uniform(-1,1);b0,b1=r0+j,r1+j;Y0,Y1=y0+gap*.5,y1-gap*.5;bev=.022
            for q in range(seg):
                a,b=a0+(a1-a0)*q/seg,a0+(a1-a0)*(q+1)/seg;u,v=q/seg,(q+1)/seg;m=(a+b)/2;N=[P(t,1,0) for t in (a,b,b,a)]
                k.face([P(a,b0,Y0),P(b,b0,Y0),P(b,b1,Y1-bev),P(a,b1,Y1-bev)],[k.at(nm,u,1),k.at(nm,v,1),k.at(nm,v,.14),k.at(nm,u,.14)],P(m,1,0),N)
                k.face([P(a,b1,Y1-bev),P(b,b1,Y1-bev),P(b,b1-bev,Y1),P(a,b1-bev,Y1)],[k.at(nm,u,.14),k.at(nm,v,.14),k.at(nm,v,.03),k.at(nm,u,.03)],P(m,.7,.7))
                k.face([P(a,b1-bev,Y1),P(b,b1-bev,Y1),P(b,b1-inner,Y1),P(a,b1-inner,Y1)],[k.at(nm,u,.2),k.at(nm,v,.2),k.at(nm,v,.6),k.at(nm,u,.6)],(0,1,0))
            for a,g in ((a0,-1),(a1,1)):k.face([P(a,b0,Y0),P(a,b1,Y1-bev),P(a,b1-inner,Y1),P(a,b0-inner,Y0)],[k.at(nm,.5,.9),k.at(nm,.5,.8),k.at(nm,.6,.8),k.at(nm,.6,.9)],P(a+g*T/4,1,0))
    def ring(s,prof,name,n=24,rep=6,c=(0,0,0),lo=.12,hi=.88):
        k=s.k;L=len(prof)-1;k.lathe(c,prof,n,lambda u,j,t:k.at(name,abs(((u*rep)%1)*2-1),lo+(hi-lo)*(j+t)/L))
    def tube(s,path,rad,name,n=8):
        """A smooth bent rod that changes thickness along its length."""
        k=s.k;p=np.array(path,float);t=np.gradient(p,axis=0);t/=np.linalg.norm(t,axis=1)[:,None];ref=V3(0,1,0) if abs(t[0][1])<.9 else V3(1,0,0);R=[]
        for q in t:x=np.cross(q,ref);x/=np.linalg.norm(x) or 1;y=np.cross(x,q);R.append((x,y));ref=y
        f=lambda i,a:R[i][0]*math.cos(a)+R[i][1]*math.sin(a)
        for i in range(len(p)-1):
            for j in range(n):
                a,b=T*j/n,T*(j+1)/n;q=[(i,a),(i,b),(i+1,b),(i+1,a)];pts=[p[m]+f(m,w)*rad[m] for m,w in q]
                sel=[0,1,2] if rad[i+1]<1e-6 else [0,2,3] if rad[i]<1e-6 else [0,1,2,3]
                k.face([pts[z] for z in sel],[k.at(name,abs(((j+(z in(1,2)))/n*2)-1),.1+.8*(q[z][0])/(len(p)-1)) for z in sel],f(i,(a+b)/2),[f(*q[z]) for z in sel])
    def slab(s,shape,at,right,up,d,name,scale):
        """A flat cut-out with thickness, such as a gear or a star."""
        k=s.k;w=Wall(k,at,right,np.cross(right,up));w.u=np.array(up,float);w.p=lambda x,y,q=0:w.o+w.r*x+w.u*y+w.n*q
        uv=lambda x,y:k.at(name,.5+x/scale,.5-y/scale);w.fill(shape,uv,d);w.n=-w.n;w.p=lambda x,y,q=0:w.o+w.r*x+w.u*y+w.n*q;w.fill(shape,uv,d);w.n=-w.n
        for loop in [shape.exterior,*shape.interiors]:
            c=list(loop.coords)
            for a,b in zip(c,c[1:]):
                e=np.subtract(b,a);m=(e[1],-e[0]);out=w.r*m[0]+w.u*m[1]
                if loop.is_ccw==(loop is not shape.exterior):out=-out
                k.face([w.o+w.r*x+w.u*y+w.n*z for (x,y),z in ((a,-d),(b,-d),(b,d),(a,d))],[k.at(name,.2,.85),k.at(name,.8,.85),k.at(name,.8,.6),k.at(name,.2,.6)],out)
    def crystal(s,base,lean,h,r,name,n=6,turn=0.):
        k=s.k;up=np.array(lean,float);up/=np.linalg.norm(up);x=np.cross(up,(0,0,1) if abs(up[2])<.9 else (1,0,0));x/=np.linalg.norm(x);z=np.cross(up,x);base=np.array(base,float)
        ps=[(r*.72,0),(r,h*.42),(r*.80,h*.72),(0,h)]
        for (r0,y0),(r1,y1) in zip(ps,ps[1:]):
            for i in range(n):
                a,b=T*(i+turn)/n,T*(i+1+turn)/n;f=lambda q,rr,y:base+(x*math.cos(q)+z*math.sin(q))*rr+up*y;m=(a+b)/2;t=.15+.7*((i*37%n)/n)
                q=[f(a,r0,y0),f(b,r0,y0),f(b,r1,y1),f(a,r1,y1)];w=[k.at(name,t,1-y0/h),k.at(name,min(1,t+.18),1-y0/h),k.at(name,min(1,t+.18),1-y1/h),k.at(name,t,1-y1/h)]
                if r1==0:q,w=q[:3],w[:3]
                k.face(q,w,x*math.cos(m)+z*math.sin(m)+up*.1)
    # ---- the shared shape
    def plinth(s,names,r=.80):
        s.stones(r,r-.015,0,.17,12,0,names,inner=.16);s.stones(r-.13,r-.145,.17,.33,10,.5,names,inner=.16);s.k.lathe((0,0,0),[(r-.05,.02),(r-.10,.16),(.5,.165),(.5,.325),(.2,.33)],20,lambda u,j,t:s.k.at(names[0],.5,.97))
    def bowl(s,out,inn,trim,y=1.80,r=.66,ribs=0):
        """A wide fire bowl with a rolled rim and a bed of coal."""
        k=s.k;s.ring([(.25,y-.02),(.30,y),(.44,y+.07),(.56,y+.17),(r-.035,y+.31),(r-.01,y+.40)],out,28,7)
        s.ring([(r-.02,y+.385),(r+.035,y+.395),(r+.055,y+.43),(r+.035,y+.465),(r-.03,y+.47),(r-.06,y+.45)],trim,28,7)
        s.ring([(r-.055,y+.455),(r-.09,y+.37),(r-.17,y+.30)],inn,28,7);k.lathe((0,0,0),[(r-.12,y+.31),(0,y+.36)],20,lambda u,j,t:k.at('coal',.5+.45*(1-t)*math.cos(T*u),.5+.45*(1-t)*math.sin(T*u)))
        for i in range(17):
            a=i*2.4;q=.09+.105*math.sqrt(i);c=s.P(a,min(q,r-.17),y+.335+.05*(1-q/.6));z=.062+.028*s.rng.random();n=5
            s.crystal(c-V3(0,.03,0),(s.rng.uniform(-.7,.7),1,s.rng.uniform(-.7,.7)),z*1.7,z,'coal',5,s.rng.random())
        for i in range(5):
            a=T*i/5+.4;p,q=s.P(a,r-.17,y+.34),s.P(a+2.6,.12,y+.62);s.tube([p,(p+q)/2+V3(0,.015,0),q],[.05,.046,.04],'log',7)
    def sockets(s,trim,y,r,lean=0.):
        """Two round frames on the front. The relics lock in here."""
        k=s.k
        for g in (-1,1):
            a=g*.74;n=s.P(a,1,0);c=s.P(a,r+.015,y);x=np.cross((0,1,0),n);M=np.array([x,n,np.cross(x,n)]).T*1.25;k.place(M,c)
            k.lathe((0,0,0),[(.155,-.06),(.165,.035),(.150,.060),(.125,.060),(.115,.020)],20,lambda u,j,t:k.at(trim,abs(u*4%2-1),.15+.6*(j+t)/4));k.lathe((0,0,0),[(.118,.022),(0,.018)],20,lambda u,j,t:k.at('hollow',.5,.5+.4*t));k.place()
    def save(s,name):
        p=np.array(s.k.P);lo,hi=p.min(0),p.max(0);m=max(-lo[0],hi[0],-lo[2],hi[2]);s.k.save(name,(-m,float(min(0,lo[1])),-m),(m,float(hi[1]),m),92)

from shapely.geometry import box as rect,Point
from PIL import Image,ImageDraw
brass=ramp((255,214,122),(178,116,44),64,64,6);navy=ramp((58,92,140),(26,46,82),96,96,8);teal=ramp((64,150,148),(24,84,92),96,96,8);wood=ramp((176,116,74),(116,72,46),96,96,4)
def shade(im):return im
def body(s,x0,x1,y0,y1,z0,z1,name,b=.03):
    """A box with softened edges."""
    k=s.k;X=(x0,x0+b,x1-b,x1);Y=(y0,y0+b,y1-b,y1);Z=(z0,z0+b,z1-b,z1);c=V3((x0+x1)/2,(y0+y1)/2,(z0+z1)/2)
    def f(P,n):
        P=[V3(*p) for p in P];w=lambda p:k.at(name,.1+.8*(p[0]-x0+p[2]-z0)/(x1-x0+z1-z0),.9-.8*(p[1]-y0)/(y1-y0));k.face(P,[w(p) for p in P],n)
    for sx,x,xi in ((-1,x0,X[1]),(1,x1,X[2])):
        f([(x,Y[1],Z[1]),(x,Y[1],Z[2]),(x,Y[2],Z[2]),(x,Y[2],Z[1])],(sx,0,0))
        for sy,y,yi in ((-1,y0,Y[1]),(1,y1,Y[2])):f([(x,yi,Z[1]),(x,yi,Z[2]),(xi,y,Z[2]),(xi,y,Z[1])],(sx,sy,0))
        for sz,z,zi in ((-1,z0,Z[1]),(1,z1,Z[2])):f([(x,Y[1],zi),(x,Y[2],zi),(xi,Y[2],z),(xi,Y[1],z)],(sx,0,sz))
    for sy,y,yi in ((-1,y0,Y[1]),(1,y1,Y[2])):
        f([(X[1],y,Z[1]),(X[2],y,Z[1]),(X[2],y,Z[2]),(X[1],y,Z[2])],(0,sy,0))
        for sz,z,zi in ((-1,z0,Z[1]),(1,z1,Z[2])):f([(X[1],yi,z),(X[2],yi,z),(X[2],y,zi),(X[1],y,zi)],(0,sy,sz))
    for sz,z in ((-1,z0),(1,z1)):f([(X[1],Y[1],z),(X[2],Y[1],z),(X[2],Y[2],z),(X[1],Y[2],z)],(0,0,sz))
def tip(a,at):
    c,q=math.cos(a),math.sin(a);return np.array([[1,0,0],[0,c,-q],[0,q,c]]),V3(*at)
# ---- The island computer: a stone foot, a turned wooden post, and a brass-trimmed screen that leans back.
s=B(1);s.paint(brass=brass,navy=navy,teal=teal,wood=wood,s0=stone((206,190,172),1,96,96),s1=stone((190,176,162),2,96,96),key=ramp((255,246,224),(214,196,164),48,48),dark=ramp((30,40,62),(16,24,42),48,48))
s.stones(.40,.385,0,.13,8,0,['s0','s1'],inner=.12);s.k.lathe((0,0,0),[(.35,.02),(.28,.125),(.10,.13)],16,lambda u,j,t:s.k.at('s0',.5,.9))
s.ring([(.20,.12),(.21,.17),(.15,.21),(.115,.30),(.10,.48),(.12,.60),(.18,.66),(.19,.70)],'wood',18,4);s.ring([(.155,.20),(.17,.215),(.155,.235)],'brass',18,4);s.ring([(.105,.49),(.13,.505),(.105,.52)],'brass',18,4)
k=s.k;M,o=tip(.42,(0,.74,.20));k.place(M,o);body(s,-.40,.40,-.045,.035,-.18,.18,'wood');body(s,-.42,.42,-.055,-.02,-.20,.20,'brass',.012)
for r in range(3):
    for q in range(8):body(s,-.325+q*.083,-.325+q*.083+.068,.03,.058,-.125+r*.083,-.125+r*.083+.068,'key' if (r,q)!=(2,7) else 'brass',.012)
M,o=tip(-.13,(0,1.12,-.04));k.place(M,o);body(s,-.46,.46,-.36,.34,-.10,.085,'navy',.055);body(s,-.49,.49,.315,.375,-.125,.11,'brass',.02);body(s,-.49,.49,-.395,-.335,-.125,.11,'brass',.02)
for g in (-1,1):body(s,g*.465-.022,g*.465+.022,-.35,.33,-.11,.10,'brass',.012);s.k.lathe((g*.32,-.29,.07),[(0,-.02),(.022,-.012),(.026,0),(.022,.012),(0,.02)],8,lambda u,j,t:s.k.at('brass',.5,.3))
s.slab(rect(-.385,-.255,.385,.285),(0,.0,.080),(1,0,0),(0,1,0),.012,'dark',1.)
s.tube([(.30,.36,-.02),(.31,.47,-.02),(.35,.56,-.02)],[.014,.012,.010],'brass',6);s.k.lathe((.355,.575,-.02),[(0,-.03),(.026,-.015),(.030,0),(.026,.015),(0,.03)],8,lambda u,j,t:s.k.at('teal',.5,.3));k.place()
s.save('CallDesk')
# ---- Its screens. The picture alone tells the state: no signal, trouble, or all well.
def screen(kind):
    W,H=288,200;im=Image.new('RGB',(W*3,H*3));d=ImageDraw.Draw(im);bg={'Off':(24,32,50),'Bad':(92,52,24),'Good':(20,92,84)}[kind];ink={'Off':(120,140,170),'Bad':(255,196,84),'Good':(150,255,214)}[kind];d.rectangle((0,0,W*3,H*3),fill=bg)
    for y in range(0,H*3,12):d.line((0,y,W*3,y),fill=tuple(min(255,int(v*1.13)+3) for v in bg),width=3)
    cx,cy=W*3//2,H*3//2-24
    if kind=='Off':
        d.rounded_rectangle((cx-190,cy-52,cx-40,cy+52),18,outline=ink,width=20);d.line((cx-290,cy,cx-190,cy),fill=ink,width=20)
        for q in (-26,26):d.line((cx-40,cy+q,cx+6,cy+q),fill=ink,width=18)
        d.rounded_rectangle((cx+80,cy-52,cx+190,cy+52),18,outline=ink,width=20);d.line((cx+190,cy,cx+290,cy),fill=ink,width=20)
    elif kind=='Bad':
        d.polygon([(cx,cy-150),(cx+170,cy+140),(cx-170,cy+140)],outline=ink);
        for q in range(9):d.polygon([(cx,cy-150+q*3),(cx+170-q*2.6,cy+140-q*1.5),(cx-170+q*2.6,cy+140-q*1.5)],outline=ink)
        d.rounded_rectangle((cx-14,cy-54,cx+14,cy+52),14,fill=ink);d.ellipse((cx-17,cy+74,cx+17,cy+108),fill=ink)
    else:
        d.ellipse((cx-150,cy-150,cx+150,cy+150),outline=ink,width=22);d.line((cx-74,cy+4,cx-20,cy+62,cx+84,cy-60),fill=ink,width=30,joint='curve')
    for q in range(3):
        w=[210,150,180][q] if kind!='Off' else 0
        if w:d.rounded_rectangle((60,H*3-96+q*26,60+w,H*3-84+q*26),6,fill=tuple(int(a*.55+b*.45) for a,b in zip(ink,bg)))
    return im.resize((W,H),Image.LANCZOS)
for kind in ('Off','Bad','Good'):
    s=B(1,(512,256));s.k.add('pic',np.asarray(screen(kind)))
    M,o=tip(-.13,(0,1.12,-.04));s.k.place(M,o);k=s.k;z=.0945
    k.face([V3(-.36,-.232,z),V3(.36,-.232,z),V3(.36,.262,z),V3(-.36,.262,z)],[k.at('pic',0,1),k.at('pic',1,1),k.at('pic',1,0),k.at('pic',0,0)],(0,0,1));k.place();s.save('CallScreen'+kind)
# ---- The signal post. Its lamp shows whether the cable is carrying anything.
s=B(2);s.paint(brass=brass,teal=teal,s0=stone((206,190,172),1,96,96),s1=stone((190,176,162),2,96,96),dark=ramp((40,52,76),(22,30,50),48,48))
s.stones(.30,.29,0,.12,7,0,['s0','s1'],inner=.10);s.k.lathe((0,0,0),[(.26,.02),(.20,.115),(.05,.12)],14,lambda u,j,t:s.k.at('s0',.5,.9))
s.ring([(.15,.11),(.155,.17),(.10,.22),(.075,.36),(.062,.90),(.07,1.18),(.12,1.24),(.13,1.28)],'teal',16,4)
for y in (.215,.62,1.20):s.ring([(.065+.045*(y<.3),y-.025),(.10+.035*(y<.3),y),(.065+.045*(y<.3),y+.025)],'brass',16,4)
body(s,-.10,.10,.40,.56,.04,.14,'dark',.018);body(s,-.075,.075,.425,.535,.135,.15,'brass',.006)
s.ring([(.10,1.27),(.155,1.29),(.155,1.32),(.10,1.33)],'brass',16,4)
for i in range(4):a=T*(i+.5)/4;s.tube([s.P(a,.135,1.31),s.P(a,.15,1.44),s.P(a,.125,1.58)],[.013]*3,'brass',6)
s.ring([(.15,1.57),(.17,1.585),(.165,1.61),(.09,1.69),(.03,1.72),(.022,1.77)],'teal',16,4);s.k.lathe((0,1.79,0),[(0,-.03),(.03,-.015),(.034,0),(.03,.015),(0,.035)],10,lambda u,j,t:s.k.at('brass',.5,.3));s.save('CallPost')
for kind,a,b in (('Off',(84,98,118),(48,58,78)),('On',(214,255,226),(58,226,150))):
    s=B(3,(128,128));s.paint(glass=ramp(a,b,48,48));s.k.lathe((0,1.45,0),[(0,-.125),(.06,-.115),(.095,-.07),(.105,0),(.095,.07),(.06,.105),(0,.115)],14,lambda u,j,t:s.k.at('glass',.5,.95-.9*(j+t)/6));s.save('CallLamp'+kind)
# ---- The cable, plugged in and pulled loose. It runs along x from the computer (0) to the post (2.1).
def cable(loose):
    s=B(4,(256,256));s.paint(cord=ramp((250,170,70),(196,104,34),64,64,3),brass=brass,plug=ramp((66,80,110),(34,42,64),48,48));E=1.62 if loose else 1.98
    p=[(.10+(E-.10)*t,.036+.0*t,.10*math.sin(t*5.2)*math.sin(math.pi*t)**.5+(.34*max(0,t-.62)**1.2/.38 if loose else 0)) for t in np.linspace(0,1,30)]
    if not loose:p+=[(2.02,.08,.02),(2.05,.22,.06),(2.07,.40,.12),(2.08,.47,.16)]
    s.tube(p,[.034]*len(p),'cord',8);e=V3(*p[-1]);d=e-V3(*p[-2]);d/=np.linalg.norm(d)
    s.tube([e-d*.01,e+d*.03,e+d*.13],[.05,.062,.058],'plug',8);s.tube([e+d*.13,e+d*.19],[.034,.030],'brass',6)
    for q in (.10,):s.tube([(q-.10,.036,0),(q+.05,.036,0)],[.056,.05],'plug',8)
    s.save('CallCable'+('Loose' if loose else 'In'))
cable(False);cable(True)
# ---- The mystery box: small, purple, far too cheerful.
s=B(6);s.paint(case=ramp((150,96,206),(82,44,136),96,96,7),brass=brass,dark=ramp((44,28,70),(26,16,46),48,48),pink=ramp((255,190,240),(244,96,200),48,48),star=ramp((255,236,140),(250,186,54),48,48))
body(s,-.30,.30,.05,.38,-.20,.20,'case',.05);body(s,-.32,.32,.0,.065,-.22,.22,'brass',.02);body(s,-.24,.24,.10,.33,.18,.212,'dark',.012)
for g in (-1,1):
    s.k.lathe((g*.10,.235,.205),[(0,-.045),(.032,-.03),(.045,0),(.032,.03),(0,.045)],10,lambda u,j,t:s.k.at('pink',.5,.4));s.tube([(g*.20,.36,0),(g*.24,.55,0),(g*.31,.72,0)],[.020,.016,.013],'brass',7);s.k.lathe((g*.315,.745,0),[(0,-.045),(.038,-.022),(.045,0),(.038,.022),(0,.045)],10,lambda u,j,t:s.k.at('pink',.5,.4))
s.tube([(-.075,.155,.214),(-.03,.137,.216),(.03,.137,.216),(.075,.155,.214)],[.011]*4,'pink',6)
s.slab(Polygon([((.095 if i%2==0 else .045)*math.sin(T*i/10),(.095 if i%2==0 else .045)*math.cos(T*i/10)) for i in range(10)]),(.0,.385,.0),(1,0,0),(0,0,-1),.012,'star',.25);s.save('CallBox')
