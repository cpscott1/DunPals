"""Tidy stray paint on the trainers: colour that landed on the wrong part. Eyes, brows, freckles and clothes stay."""
import numpy as np,cv2,sys,json,base64,io
from PIL import Image
from collections import defaultdict
from tr import load
def hsv(a):return [x.astype(int) for x in cv2.split(cv2.cvtColor(a,cv2.COLOR_RGB2HSV))]
def fill(im,bad,good,on,M,sig=(6,18,60),grain=.05,seed=1,tone=None):
    f=im.astype(np.float32);g=(good&~bad&on).astype(np.float32);out=None
    for s in sig:
        a=cv2.GaussianBlur(f*g[...,None],(0,0),s);w=cv2.GaussianBlur(g,(0,0),s)[...,None];v=a/np.maximum(w,1e-6);out=v if out is None else np.where(have,out,v);have=(w>.04) if out is v else have|(w>.04)
    base=np.median(im[good&on],0) if tone is None else np.array(tone);out=np.where(have,out,base)
    r=np.random.default_rng(seed).normal(0,1,bad.shape).astype(np.float32);r=cv2.GaussianBlur(r,(0,0),1.3);r/=r.std();out=out*(1+grain*r[...,None])
    a=np.maximum(cv2.GaussianBlur(bad.astype(np.float32),(0,0),1.0)*near(bad,M,5),bad)[...,None];return np.clip(f*(1-a)+out*a,0,255).astype(np.uint8)
grow=lambda m,k=5:cv2.dilate(m.astype(np.uint8),np.ones((k,k)))>0
def near(m,M,k=7,r=.0022):
    # widen a mask on the body, never across to another part that happens to sit beside it in the picture
    _,L=cv2.distanceTransformWithLabels((~m).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);P=np.zeros((L.max()+1,3),np.float32);P[L[m]]=M[m];g=grow(m,k)&~np.isnan(M[...,0]);return m|(g&(np.linalg.norm(np.nan_to_num(M,nan=9)-P[L],axis=2)<r))
def frac(T,m,n):   # share of every triangle that has colour m
    o=T>=0;return np.bincount(T[o],m[o],n)/np.maximum(np.bincount(T[o],minlength=n),1)
def biggest(t,tri,area):
    _,W=np.unique(np.round(t['n'],5),axis=0,return_inverse=True);F=W.ravel()[t['idx']];p={}
    def r(a):
        while p.setdefault(a,a)!=a:p[a]=p[p[a]];a=p[a]
        return a
    for i in tri:a,b,c=F[i];p[r(a)]=r(b);p[r(b)]=r(c)
    s=defaultdict(float);
    for i in tri:s[r(F[i][0])]+=area[i]
    k=max(s,key=s.get);return np.array([i for i in tri if r(F[i][0])==k])
def clean(n):
    z=np.load(f'map_{n}.npz');M,T,im=z['M'],z['T'],z['pic'].copy();t=load(n+'Stride');K=len(t['idx']);on=T>=0;X,Y,Z=(np.nan_to_num(M[...,i],nan=9) for i in range(3));H,S,V=hsv(im);TT=np.maximum(T,0);src=im.copy()
    cr=np.cross(t['n'][t['idx'][:,1]]-t['n'][t['idx'][:,0]],t['n'][t['idx'][:,2]]-t['n'][t['idx'][:,0]]);area=np.linalg.norm(cr,axis=1);tri=lambda m:frac(T,m,K)[TT]
    dark={'kai':V<95,'leo':V<105,'maya':V<80,'sora':V<75,'zuri':V<110}[n]&on;hair=tri(dark);mid={'leo':185,'sora':215,'maya':185,'kai':150,'zuri':150}[n]
    skin=on&(H>2)&(H<19)&(S>55)&(V>mid*.85);sk=tri(skin);fnn=cr/(np.linalg.norm(cr,axis=1,keepdims=True)+1e-12);nz=fnn[:,2][TT];face=(Z>.045)&(abs(X)<.075)&(Y<.865);head=on&(Y>.725);log={}
    def hairfill(im,bad,k):bad=near(bad&on,M) if bad.any() else bad;log[k]=int(bad.sum());return fill(im,bad,dark&(hair>.8),on,M,grain=.10)
    def skinfill(im,bad,k):bad=near(bad&on,M) if bad.any() else bad;log[k]=int(bad.sum());return fill(im,bad,skin,on,M,sig=(9,24,70),grain=.008)
    if n=='kai':
        blue=(H>85)&(H<120)&(S>45);white=(S<60)&(V>140);c=on&(blue|white)&(Y>.735);cf=frac(T,c,K);cand=np.where(cf>.5)[0];tm=t['n'][t['idx']].mean(1);cand=cand[(tm[cand,2]<.045)&(tm[cand,1]>.735)];cap=np.zeros(K,bool);cap[biggest(t,cand,area)]=True;C=cap[TT]&on
        pale=on&~C&(blue|((S<95)&(V>95)))&(Y>.77)&~((Z>.045)&(Y<.84))
        tan=on&~C&(Y>.755)&(Y<.81)&(Z<-.045)&(V>66)&(abs(X)<.075)
        im=hairfill(im,pale,'white flecks in curls');im=hairfill(im,tan&~pale,'tan patch under brim')
        # his cap: back panel plain white, side panels plain blue
        f=im.astype(np.float32);B=np.median(im[C&(S>105)],0);W=np.median(im[C&(-.866*X-.5*Z>.072)&(Y>.82)&(S<25)&(V>232)],0);a=np.clip((S-20)/88,0,1);u=-.866*X-.5*Z
        left=np.interp(Y,[.795,.812,.82,.83,.84,.85,.86,.87,.88,.895],[-.079,-.0735,-.072,-.070,-.066,-.061,-.0555,-.050,-.046,-.041])
        brim=np.interp(u,[-.075,-.06,-.03,0,.04,.08],[.8135,.8085,.8015,.7985,.7975,.8035])
        fn=np.cross(t['n'][t['idx'][:,1]]-t['n'][t['idx'][:,0]],t['n'][t['idx'][:,2]]-t['n'][t['idx'][:,0]]);d=(fn@np.array([.5,0,-.866])/(np.linalg.norm(fn,axis=1)+1e-12))[TT]
        back=C&(u>left+.0016)&(u<.070)&(Y>brim+.0022)&(d>.1);w=cv2.GaussianBlur(back.astype(np.float32),(0,0),1.2)*back*np.clip((.070-u)/.02,0,1);Vf=f.max(2);det=np.clip(Vf/np.maximum(cv2.GaussianBlur(Vf*back,(0,0),9)/np.maximum(cv2.GaussianBlur(back.astype(np.float32),(0,0),9),1e-3),1),.94,1.05);f=f*(1-w[...,None])+(W*det[...,None])*w[...,None];log['cap back']=int((back&(a>.15)).sum())
        side=C&~back&(Y>.80);ab=np.clip((cv2.GaussianBlur(a.astype(np.float32)*side,(0,0),4)/np.maximum(cv2.GaussianBlur(side.astype(np.float32),(0,0),4),1e-3)-.22)/.2,0,1);w=ab*np.clip((a-.15)/.15,0,1)*(1-a)*side;f+=w[...,None]*(B-W);log['cap side']=int((w>.1).sum())
        im=np.clip(f,0,255).astype(np.uint8)
    if n=='leo':
        top=np.interp(X,[.03,.045,.056,.068],[.8432,.8415,.8385,.8315]);bad=(sk>.45)&(X>.036)&(X<.080)&(Y>top)&(Y<.872)&(Z>.0)&((V<205)|(S<75)|(H>19));im=skinfill(im,bad,'above brow')
        bad=(sk>.45)&(abs(X)>.02)&(Y>.8222)&(Y<.8262)&(Z>.02)&(V<205);im=skinfill(im,bad,'over glasses')
        bad=(sk>.35)&(Z<.012)&(abs(X)>.028)&(Y>.728)&(Y<.800)&(V<208)&(V>88)&(S<165)&((nz<.0)|(Y<.758));im=skinfill(im,bad,'behind ears')
    if n=='sora':
        bad=(hair>.85)&(V>88)&~((H>90)&(H<115)&(S>70))&(Y>.70)&~face;im=hairfill(im,bad,'skin on hair')
        bad=(hair>.40)&(X<-.055)&(Z>-.019)&(Z<-.005)&(Y>.787)&(Y<.816)&(V>75);im=hairfill(im,bad,'behind right ear')
        bad=(sk>.6)&~face&(Y>.70)&(Z<.05)&(V<185)&(V>78)&(S<95);im=skinfill(im,bad,'grey on skin')
        bad=(sk>.6)&(X<-.05)&(Y>.838)&(Y<.862)&(V<200);im=skinfill(im,bad,'temple')
    if n=='maya':
        cream=on&(S<115)&(V>125)&(H<34)&(Y>.78);cf=frac(T,cream,K);cand=np.where(cf>.5)[0];cap=np.zeros(K,bool);cap[biggest(t,cand,area)]=True;C=cap[TT]&on;coral=((H<9)|(H>170))&(S>115)
        bad=on&~C&~((H<12)|(H>165))&(hair>.45)&(V>80)&((S<105)|(H>19))&(Y>.70)&~face;im=hairfill(im,bad,'cream in hair')
        bad=on&~C&(cf[TT]>.4)&(Y>.70)&~face&(Z<.03);im=hairfill(im,bad,'loose cream pieces')
        bad=(sk>.6)&~face&(Z<.025)&(Y>.70)&(Y<.785)&(V<178);im=skinfill(im,bad,'neck')
    if n=='zuri':
        bun=(abs(X)>.034)&(Z<-.032)&(Y<.832)&(Y>.742);bad=bun&(V>98)&(hair>.12)&~((H<10)&(S<120));im=hairfill(im,bad,'gold on buns')
        bad=bun&(V>98)&(H>11)&(S>75)&(hair<=.12)&(abs(X)>.055);im=hairfill(im,bad,'gold on buns 2')
    im[~on]=src[~on];print(n,log);return im,src,t
def store(n,im,t):
    o=json.load(open(f'orig/m_{n}Stride.json'));raw=base64.b64decode(o['tex'].split(',')[1]);w=Image.open(io.BytesIO(raw)).size[0];q=97;p=Image.fromarray(im).resize((w,w),Image.LANCZOS) if w!=im.shape[1] else Image.fromarray(im)
    # only the repaired pixels change; everything else keeps the shipped picture
    old=np.array(Image.open(io.BytesIO(raw)).convert('RGB'));src=np.load(f'map_{n}.npz')['pic'];d=np.abs(im.astype(int)-src).max(2)>2;d=cv2.resize(grow(d,3).astype(np.uint8),(w,w),interpolation=cv2.INTER_AREA)>0;out=np.where(d[...,None],np.array(p),old)
    while True:
        b=io.BytesIO();Image.fromarray(out).save(b,'JPEG',quality=q,subsampling=0,optimize=True)
        if len(b.getvalue())<=len(raw)*1.01 or q<80:break
        q-=1
    o['tex']='data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode();json.dump(o,open(f'm_{n}Stride.json','w'));print(n,w,'q',q,len(raw),'->',len(b.getvalue()))
if __name__=='__main__':
    from grid import view;B=(-.1,.1,.72,.9)
    VW={'leo':(0,40,-120,120),'sora':(40,-90,-130,110),'maya':(30,-90,-130,130),'kai':(0,-90,-120,150),'zuri':(-150,180,-100,150)}
    for n in sys.argv[1:]:
        im,src,t=clean(n);np.save(f'clean_{n}.npy',im);store(n,im,t);cv2.imwrite(f'g_{n}.jpg',np.vstack([np.hstack([view(n,a,B,im,800) for a in VW[n][i:i+2]]) for i in(0,2)])[...,::-1])
