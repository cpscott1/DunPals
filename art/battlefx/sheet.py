"""Pack simulated fire and smoke, Blender pieces and light shapes into one sheet the game can draw from."""
import numpy as np,cv2,sys
from scipy.ndimage import shift
W=2048;S=np.zeros((2944,W,4),'f4')   # straight colour, alpha
mix=lambda a,b,t:a+(b-a)*t;ss=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def ramp(t,stops):
    out=np.zeros((*t.shape,3),'f4')
    for k in range(3):out[...,k]=np.interp(t,[s[0] for s in stops],[int(s[1][1+2*k:3+2*k],16)/255 for s in stops])
    return out
FIRE=[(0,'#7a1206'),(.18,'#d4330a'),(.40,'#ff7a14'),(.62,'#ffb52e'),(.82,'#ffe680'),(1,'#fffbe6')]
def warp(im,flow,t):
    h,w=im.shape[:2];g=np.mgrid[0:h,0:w].astype('f4');return cv2.remap(im,g[1]-flow[...,0]*t,g[0]-flow[...,1]*t,cv2.INTER_LINEAR)
def between(a,b,t):
    u=lambda q:(np.clip(q,0,1)*255).astype('u1');F=lambda p,q:cv2.calcOpticalFlowFarneback(u(p),u(q),None,.5,4,21,4,7,1.5,0)
    return mix(warp(a,F(a,b),t),warp(b,F(b,a),1-t),t)
# Fire: 24 simulated frames, the last 8 flow back into the first so 16 repeat without a jump.
f=np.load('fire.npy').astype('f4');heat=1-np.exp(-(np.clip(f,0,1)**1.35).sum(2)*.115);heat=heat[:,::-1]
heat=np.stack([cv2.resize(h[0:162,3:84],(128,256),interpolation=cv2.INTER_CUBIC) for h in heat]);loop=[heat[i] if i>=8 else between(heat[i+16],heat[i],(i+.5)/8) for i in range(16)]
yy,xx=np.mgrid[0:256,0:128].astype('f4')
for i,h in enumerate(loop):
    foot=ss(256-yy,0,46);wide=ss(64-abs(xx-63.5),2,16);h=np.clip(h*mix(.55,1,foot),0,1)*wide*ss(yy,0,26);round_=ss(1.12-np.hypot((xx-63.5)/40,np.clip(yy-206,0,99)/46),0,.35);h=h*round_
    S[0:256,i*128:i*128+128,:3]=ramp(np.clip(h*1.12-.06,0,1),FIRE);S[0:256,i*128:i*128+128,3]=ss(h,.05,.42)
def lit(d,k):
    # light falls from the upper left front; each layer is shaded by what is above it
    Z=d.shape[0];T=np.zeros_like(d);acc=np.zeros(d.shape[1:],'f4')
    for z in range(Z-1,-1,-1):T[z]=np.exp(-acc*k);acc=shift(acc+d[z],(.45,.55),order=1)
    return T
b=np.load('blast.npy').astype('f4')
def cell(r,i,rgb,a):S[r+256*(i//8):r+256*(i//8)+256,256*(i%8):256*(i%8)+256]=np.dstack([np.clip(rgb,0,1),np.clip(a,0,1)])
big=lambda q:cv2.resize(q.astype('f4'),(256,256),interpolation=cv2.INTER_CUBIC)
yy,xx=np.mgrid[0:256,0:256].astype('f4');rim=ss(127.5-np.maximum(abs(xx-127.5),abs(yy-127.5)),0,14)
for i,(fu,sm) in enumerate(b):
    T=lit(sm,.05);dens=sm*.13;front=np.exp(-(np.cumsum(dens,1)-dens));w=front*(1-np.exp(-dens));A=w.sum(1);L=(w*(.30+.95*T)).sum(1)/np.maximum(A,1e-4);H=(w*np.clip(fu*1.25,0,1)).sum(1)/np.maximum(A,1e-4)
    A,L,H=[big(q[::-1]) for q in (A,L,H)];A=ss(A,.03,.80)*rim;L=np.clip(L,0,1.2)
    soft=cv2.GaussianBlur(L,(0,0),9);L=np.clip(L+(L-soft)*1.3,0,1.2)
    cell(768,i,np.repeat(np.clip(.06+L*.80,0,1)[...,None],3,2),A)
    t=np.clip(H*1.05*(.55+.55*L),0,1);smoke=np.dstack([.20+.30*L,.15+.24*L,.19+.25*L]);k=ss(t,.10,.42)[...,None];cell(256,i,mix(smoke,ramp(t,FIRE),k),A)
def png(n):p=cv2.imread(n,cv2.IMREAD_UNCHANGED).astype('f4')/255;return np.dstack([p[...,2],p[...,1],p[...,0],p[...,3]])
D=sys.argv[1] if len(sys.argv)>1 else 'final'
for i in range(16):
    q=png(f'{D}/burst{i:02d}.png');lum=q[...,:3].mean(-1);cell(1280,i,np.repeat(np.clip(.12+lum*1.12,0,1)[...,None],3,2),q[...,3])
    for k,n in enumerate(('stone','moss','gear','gem','feather','jelly')):S[2048+128*k:2176+128*k,128*i:128*i+128]=png(f'{D}/{n}{i:02d}.png')
# Claw sweep: three crescents that open from one end to the other and thin away.
for i in range(8):
    t=(i+.6)/8;a=np.zeros((256,256),'f4');core=a.copy()
    for k,(o,r) in enumerate(((-34,150),(0,162),(34,150))):
        X,Y=xx-127.5+o*.35,yy-127.5+o;R=np.hypot(X+70,Y+96);th=np.arctan2(Y+96,X+70);u=np.clip((th-.02)/1.36,0,1);head=min(1,t*1.75);tail=max(0,t*1.9-.92);on=ss(u,tail-.02,tail+.30)*(1-ss(u,head-.05,head+.01));wd=(9.5*np.clip(np.sin(np.pi*np.clip(u,0,1)),0,1)**.8+.6)*(1-.55*t);z=abs(R-r)/np.maximum(wd,.5);a=np.maximum(a,on*ss(1.9-z,0,1.5)*.75);core=np.maximum(core,on*ss(1-z,0,.6))
    c=mix(np.array([.58,.42,1.]),np.array([1.,.97,1.]),core[...,None]);S[1792:2048,256*i:256*i+256]=np.dstack([c,np.clip(np.maximum(a,core),0,1)*rim])
y,x=np.mgrid[0:128,0:128].astype('f4');x-=63.5;y-=63.5;r=np.hypot(x,y)/63.5
def misc(i,a,c=1):S[2816:2944,128*i:128*i+128]=np.dstack([np.full((128,128,3),c,'f4') if np.isscalar(c) else c,np.clip(a,0,1)])
misc(0,ss(1-r,0,1)**1.6)                                                    # soft glow
z=(r-.76)/.10;misc(1,np.exp(-z*z)+.30*np.exp(-((r-.60)/.16)**2),(.72+.28*np.exp(-z*z*3))[...,None].repeat(3,2))   # sound ring
g=np.maximum(np.exp(-abs(x)/3.0)*np.exp(-(y/22)**2),np.exp(-abs(y)/3.0)*np.exp(-(x/22)**2));misc(2,g*1.3+np.exp(-(r*7)**2)) # twinkle
misc(3,np.exp(-(y/5.5)**2)*ss(x+62,0,96)*ss(60-x,0,10))                     # streak
misc(4,np.exp(-(r/.30)**2)*1.2)                                             # ember
z=(r-.86)/.05;h=np.exp(-((x+24)**2+(y+28)**2)/90)+.6*np.exp(-((x-26)**2+(y-30)**2)/60);misc(5,(np.exp(-z*z)*.85+.20*r**3*(r<.9)+.10*(r<.9)+h),mix(np.array([.62,.86,1.]),np.array([1.,1.,1.]),np.clip(h+np.exp(-z*z)*.5,0,1)[...,None])) # bubble
# Rift Rumble pieces
X,Y=x+18,y;R=np.hypot(X,Y);th=np.arctan2(Y,X);k=np.clip((th+1.5)/3.,0,1);sn=np.clip(np.sin(np.pi*k),0,1);wd=30*sn**.8*(.30+.70*k)+.01;z=(R-(60-wd))/wd;misc(6,(z>0)*ss(z,0,.75)*ss(1.05-z,0,.09)*(sn>.02),mix(np.array([.78,.88,1.]),np.array([1.,1.,1.]),np.clip(z,0,1)[...,None]))   # kick crescent
for i,n in ((7,'star'),(8,'heart'),(9,'petal'),(10,'plate')):S[2816:2944,128*i:128*i+128]=png(f'extra/{n}.png')
z=(r-.80);misc(11,np.where(z<0,np.exp(z*7.5),np.exp(-(z/.055)**2)))              # shock wave, sharp outside and soft inside
misc(12,np.ones_like(r))                                                    # plain, for dimming what is behind
w=np.zeros_like(x)
for a in np.linspace(0,1,260):
    q=a*8.2;rad=4+54*a;px,py=rad*np.cos(q)*.95,rad*np.sin(q)*.72;w=np.maximum(w,np.exp(-((x-px)**2+(y-py)**2)/(2*(1.2+4.2*np.sin(np.pi*a)**.8)**2))*np.sin(np.pi*min(1,a*1.02))**.5)
misc(13,w*.95)                                                              # curl of wind
# spread edge colour under transparent pixels so nothing gets a dark fringe
a=S[...,3:];blur=lambda q:cv2.GaussianBlur(q,(0,0),3);pre=blur(S[...,:3]*a);w=blur(a[...,0])[...,None];S[...,:3]=np.where(a>.02,S[...,:3],pre/np.maximum(w,1e-4))
im=(np.clip(S,0,1)*255+.5).astype('u1');cv2.imwrite('sheet.png',im[...,[2,1,0,3]])
from PIL import Image;import os
Image.fromarray(im).save('battle-fx.webp',quality=84,alpha_quality=88,method=6);print(os.path.getsize('battle-fx.webp'))
bg=np.array([.20,.24,.42]);v=S[...,:3]*S[...,3:]+bg*(1-S[...,3:]);Image.fromarray((np.clip(v,0,1)*255).astype('u1')).resize((1400,2012)).save('sheet.jpg',quality=88)
