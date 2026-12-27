from grid import *
from face2 import membrane,texel
# view: turn, left, right, bottom. Then patches: outline in panel pixels (0 to 784), and what belongs there.
V={'mentor':[(0,-.1,.1,.74,[([(345,410),(395,410),(395,455),(345,455)],'skin'),([(337,370),(447,370),(447,398),(337,398)],'dark')]),(-.9,-.1,.1,.74,[([(230,297),(325,285),(372,275),(390,290),(378,299),(230,304)],'dark'),([(270,585),(350,585),(350,650),(270,630)],'edge'),([(590,350),(625,360),(628,450),(592,450)],'dark')]),(.9,-.1,.1,.74,[([(554,297),(459,285),(412,275),(394,290),(406,299),(554,304)],'dark'),([(425,600),(500,590),(500,640),(425,655)],'edge')])],
'Holly':[(.6,-.1,.1,.66,[([(440,585),(540,530),(556,545),(552,605),(460,655)],'dark')]),(-.9,-.1,.1,.66,[([(640,100),(784,100),(784,784),(255,784),(300,240)],'speck'),([(686,116),(712,118),(718,190),(700,184),(690,150)],'light')]),
 (.9,-.1,.1,.66,[([(0,100),(150,100),(480,240),(540,784),(0,784)],'speck'),([(68,136),(92,146),(98,206),(78,186)],'light')])],
'Seller':[(0,-.09,.09,.76,[([(60,452),(178,398),(200,400),(178,425),(100,462)],'skin'),([(168,370),(196,366),(190,396),(168,396)],'blue')])],
'Apprentice':[(.95,-.0328,.0572,.786,[([(150,120),(640,120),(784,250),(784,640),(620,660),(420,640),(160,560),(150,330),(130,240)],'brass')]),(.9,-.1,.1,.68,[([(482,322),(518,322),(531,476),(486,480)],'skin'),([(410,304),(446,312),(444,342),(414,337)],'skin'),([(408,385),(436,385),(430,450),(408,450)],'dark'),([(385,712),(400,680),(470,650),(538,620),(548,640),(470,690)],'dark')]),(-.9,-.1,.1,.68,[([(305,635),(420,680),(420,712),(300,665)],'dark')])],
'Astronomer':[(0,-.08,.08,.77,[([(36,505),(36,470),(90,452),(230,458),(300,468),(338,522),(330,545),(270,526),(200,494),(110,494)],'gold'),([(748,505),(748,470),(694,452),(554,458),(484,468),(446,522),(454,545),(514,526),(584,494),(674,494)],'gold')])],
'Noelle':[(.9,-.1,.1,.74,[([(388,388),(420,410),(431,455),(392,455)],'grey')])],
'Otto':[(0,-.1,.1,.72,[([(20,410),(70,410),(70,465),(20,465)],'pale')])]}
K=900/784
def run(n):
    t=load2(n);h,w=t['im'].shape[:2];head=np.where((t['n'][t['idx']][:,:,1].max(1)>.64))[0];M,Tm=texel(t,head,h,w);on=Tm>=0;P=t['n'];f=t['idx'];fn=np.cross(P[f[:,1]]-P[f[:,0]],P[f[:,2]]-P[f[:,0]]);im=t['im'].astype(np.float32)/255;Q=np.nan_to_num(M,nan=9).reshape(-1,3)
    for a,x0,x1,y0,ps in V[n]:
        B=(x0,x1,y0,y0+x1-x0);t['im']=(im*255+.5).clip(0,255).astype(np.uint8);O=view(t,a,B).astype(float)/255;O=np.pad(O,((0,max(0,900-O.shape[0])),(0,0),(0,0)),'edge');D=O.copy();H=np.zeros((900,900),bool)
        # depth picture, so only the surface you can see is touched
        q=turn(P,a);zz=np.repeat(((q[:,2]+.5)*200).clip(0,255)[:,None],3,1);z16=raster(q,np.stack([(q[:,2]+.3)/.6,np.full(len(q),.5)],1),f,None,np.repeat(np.repeat(np.linspace(0,255,256)[None,:,None],2,0),3,2).astype(np.uint8),B,900);z16=np.pad(z16[...,0],((0,max(0,900-z16.shape[0])),(0,0)),'edge')/255*.6-.3
        for pts,kind in ps:
            m=np.zeros((900,900),np.uint8);cv2.fillPoly(m,[np.round(np.array(pts)*K).astype(int)],1);m=m>0;r,g,b=O[...,0],O[...,1],O[...,2];v=O.max(2);sk=np.median(O[m&(r-b>.12)&(v>.5)],0) if (m&(r-b>.12)&(v>.5)).any() else None
            if kind=='speck':
                sk=np.array([.965,.75,.63]);bad=((np.abs(O-sk).max(2)>.30)|(r-b<.12)).astype(np.uint8);nn,lb,st,_=cv2.connectedComponentsWithStats(bad,connectivity=8);sm=np.where(st[:,4]<420)[0];h1=m&np.isin(lb,sm[sm>0]);xx=np.arange(900)/900*(x1-x0)+x0;yy=B[3]-np.arange(900)/900*(x1-x0);h1&=~((np.abs(xx-(-.087 if a>0 else .087))[None]<.034)&((yy>.733)&(yy<.77))[:,None])
            elif kind=='gilt':h1=m&(g>.42)&(r-b>.17)&(r>.52)&(r-g<.30)
            elif kind=='brassy':h1=m&(r-g<.115)&(r-b>.115)&(v>.30)
            elif kind=='brass':h1=m&(((r>.36)&(r-b>.10)&(r<.86)&(r-b<.50))|((r-b>.035)&(r>.22)))
            elif kind=='skin':h1=m
            elif kind=='dark':h1=m&(np.abs(O-sk).max(2)>.085)
            elif kind=='grey':h1=m&(np.abs(O-sk).max(2)>.07)
            elif kind=='pale':h1=m&((O-sk).max(2)>.06)|m&(np.abs(O-sk).max(2)>.10)
            elif kind=='gold':h1=m&(r<sk[0]-.07)&(r>b+.05)&(v>.28)
            elif kind=='blue':h1=m&(b>r+.03)
            elif kind=='light':h1=m&(v>.16)
            elif kind=='edge':h1=m&(((v>.24)&(v<.66))|((v>=.24)&(r-b<.2)))
            h1=(cv2.dilate(h1.astype(np.uint8),np.ones((5,5)))>0)
            if kind=='light':lim=cv2.dilate(m.astype(np.uint8),np.ones((3,3)))>0;h1&=lim
            if kind in('edge','brass','gilt','brassy'):
                _,L=cv2.distanceTransformWithLabels(h1.astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);T=np.zeros((L.max()+1,3));T[L[~h1]]=O[~h1];N2=T[L];D[h1]=cv2.GaussianBlur(np.where(h1[...,None],N2,O),(0,0),1.)[h1]
            elif kind=='skin' or True:
                base=np.where(h1[...,None],O,O)
                free=h1.copy()
                z=cv2.dilate(m.astype(np.uint8),np.ones((41,41)))>0;ring=z&~h1
                if kind=='light':good=O.max(2)<.16
                else:
                    ref=sk if sk is not None and kind not in('skin',) else np.median(O[ring&(r-b>.12)&(v>.5)],0);good=np.abs(O-ref).max(2)<(.13 if kind!='speck' else .3)
                good=cv2.erode(good.astype(np.uint8),np.ones((5,5)))>0;good&=~h1;gw=cv2.GaussianBlur(good.astype(float),(0,0),2.5)[...,None];soft=cv2.GaussianBlur(O*good[...,None],(0,0),2.5)/np.maximum(gw,1e-4);base=np.where(good[...,None],soft,O)
                ys,xs=np.where(h1)
                if not len(ys):continue
                y0_,y1_,x0_,x1_=max(ys.min()-45,0),ys.max()+46,max(xs.min()-45,0),xs.max()+46;sl=(slice(y0_,y1_),slice(x0_,x1_));D2=membrane(base[sl],~good[sl]);D[sl]=np.where(h1[sl][...,None],D2,D[sl])
            print(n,a,kind,h1.sum());H|=h1
        q=Q@np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]]);x=((q[:,0]-x0)/(x1-x0)*900).reshape(h,w).astype(np.float32);y=((B[3]-q[:,1])/(x1-x0)*900).reshape(h,w).astype(np.float32)
        G=cv2.remap(cv2.dilate(H.astype(np.uint8),np.ones((3,3))).astype(np.float32),x,y,cv2.INTER_LINEAR);Z=cv2.remap(cv2.dilate(z16.astype(np.float32),np.ones((3,3))),x,y,cv2.INTER_LINEAR);vis=on&(q[:,2].reshape(h,w)>Z-.006);nz=(fn@np.array([-np.sin(a),0,np.cos(a)]))[np.maximum(Tm,0)]>-1e-9 if 0 else np.ones((h,w),bool)
        G=G*vis*nz;c=cv2.remap(D.astype(np.float32),x,y,cv2.INTER_LINEAR);im=im*(1-G[...,None])+c*G[...,None]
    np.save(f'faces/{n}_clean.npy',(im*255+.5).clip(0,255).astype(np.uint8))
if __name__=='__main__':
    for n in sys.argv[1:] or V:
        if os.path.exists(f'faces/{n}_clean.npy'):os.remove(f'faces/{n}_clean.npy')
        run(n)
