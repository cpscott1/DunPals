from grid import *;import kit
def tint(t):im=t['im'];h,w=im.shape[:2];return im[(t['uv'][:,1]*h).astype(int)%h,(t['uv'][:,0]*w).astype(int)%w].astype(int)
GEAR0=np.array([.0833,.8309,.0411])
def parts(n):return kit.glasses() if n=='mentor' else kit.phones() if n=='Holly' else kit.gear(GEAR0+kit.GN*.0090,BARPTS())
def BARPTS():
    t=mesh('Apprentice');q=turn(t['n'],.95);f=t['idx'];sc=5000;P=np.stack([q[:,0],q[:,1]],1);out=[]
    for x,y in((.0533,.8285),(.0515,.8225),(.0497,.8165),(.0480,.8105),(.0464,.8050)):
        A,B,C=P[f[:,0]],P[f[:,1]],P[f[:,2]];d=(B[:,0]-A[:,0])*(C[:,1]-A[:,1])-(B[:,1]-A[:,1])*(C[:,0]-A[:,0]);d=np.where(abs(d)<1e-12,1e-12,d);u=((x-A[:,0])*(C[:,1]-A[:,1])-(y-A[:,1])*(C[:,0]-A[:,0]))/d;v=((B[:,0]-A[:,0])*(y-A[:,1])-(B[:,1]-A[:,1])*(x-A[:,0]))/d;m=(u>=0)&(v>=0)&(u+v<=1);z=(q[f[:,0],2]+u*(q[f[:,1],2]-q[f[:,0],2])+v*(q[f[:,2],2]-q[f[:,0],2]))[m].max();out.append([x,y,z+.0012])
    return turn(np.array(out),-.95)
def tuck(n,t):
    """fold the worn out glasses or headphones inside the new parts. Nothing is cut, so the head stays closed"""
    p=t['n'].copy();c=tint(t)
    if n=='mentor':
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
def withkit(n,cut=True):
    t=load2(n);v,N,u,f=parts(n).out();im=t['im'];h,w=im.shape[:2];pic=(cv2.resize(kit.kitpic(),(w,w))*255).astype(np.uint8);F=t['idx']
    if cut:t['n']=tuck(n,t)
    return dict(n=np.vstack([t['n'],v]),N=np.vstack([t['N'],N]),uv=np.vstack([t['uv']*[1,.5],u*[1,.5]+[0,.5]]),idx=np.vstack([F,f+len(t['n'])]),im=np.vstack([im,pic]))
if __name__=='__main__':
    L=np.array([.35,.55,.76]);R=[]
    for n,cy,hw,Y in(('mentor',.84,.1,(0,.7,1.4,-.7)),('Holly',.83,.165,(0,.8,1.57,-.8))):
        t=withkit(n);row=[]
        for a in Y:
            q=turn(t['n'],a);NN=turn(t['N'],a);B=(-hw,hw,cy-hw*.8,cy+hw*.8);O=raster(q,t['uv'],t['idx'],NN,t['im'],B,640).astype(float);S=raster(q,t['uv'],t['idx'],NN,t['im'],B,640,shade=True).astype(float)/255*2-1;l=.74+.42*np.clip(S@L,0,1);row.append((O*l[...,None]).clip(0,255).astype(np.uint8))
        R.append(np.hstack(row))
    cv2.imwrite('kv.jpg',np.vstack(R)[...,::-1],[1,91])
