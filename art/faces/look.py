from grid import *
LT=np.array([.35,.55,.76])
def draw(p,N,uv,f,im,a,B,S=1000,ss=2):
    """linear filtered picture with the game's lighting"""
    q=turn(p,a);NN=turn(N,a);h,w=im.shape[:2]
    # draw positions of paint, then sample smoothly
    enc=raster_uv(q,uv,f,NN,B,S*ss);U,V,l,m=enc;c=cv2.remap(im,(U*w-.5).astype(np.float32),(V*h-.5).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE).astype(float)*l[...,None];c[~m]=232;return cv2.resize(c.clip(0,255).astype(np.uint8),(S,int(S*(c.shape[0]/c.shape[1]))),interpolation=cv2.INTER_AREA)
def raster_uv(p,uv,f,N,box,S):
    x0,x1,y0,y1=box;sc=S/(x1-x0);H=int((y1-y0)*sc);Z=np.full((H,S),-9.);O=np.zeros((H,S,3));P=np.stack([(p[:,0]-x0)*sc,(y1-p[:,1])*sc],1);li=.74+.42*np.clip(N@LT,0,None)
    for t in f:
        a,b,c=P[t];d=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
        if d>=0:continue
        mx0=max(int(min(a[0],b[0],c[0])),0);mx1=min(int(max(a[0],b[0],c[0]))+2,S);my0=max(int(min(a[1],b[1],c[1])),0);my1=min(int(max(a[1],b[1],c[1]))+2,H)
        if mx0>=mx1 or my0>=my1:continue
        X,Y=np.meshgrid(np.arange(mx0,mx1),np.arange(my0,my1));u=((X-a[0])*(c[1]-a[1])-(Y-a[1])*(c[0]-a[0]))/d;v=((b[0]-a[0])*(Y-a[1])-(b[1]-a[1])*(X-a[0]))/d;q=1-u-v;m=(u>=-1e-6)&(v>=-1e-6)&(q>=-1e-6);z=q*p[t[0],2]+u*p[t[1],2]+v*p[t[2],2];m&=z>Z[Y,X]
        if not m.any():continue
        y,x=Y[m],X[m];Z[y,x]=z[m];k=np.stack([q[m],u[m],v[m]],1);O[y,x,:2]=k@uv[t];O[y,x,2]=k@li[t]
    return O[...,0],O[...,1],O[...,2],Z>-8
def final(n):z=np.load(f'faces/{n}_final.npz');return z['p'],z['N'],z['uv'],z['f'],cv2.imread(f'faces/{n}_atlas.png')[...,::-1]
def before(n):t=mesh(n);return t['n'],N0(t),t['uv'],t['idx'],t['im']
if __name__=='__main__':
    n,hw,cy=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]);Y=[float(v) for v in sys.argv[5].split(',')];S=int(sys.argv[6]);R=[]
    for g in((before(n),final(n)) if len(sys.argv)>7 else (final(n),)):R.append(np.hstack([draw(*g,a,(-hw+o,hw+o,cy-hw,cy+hw),S) for a in Y for o in [0]]))
    cv2.imwrite(sys.argv[4],np.vstack(R)[...,::-1],[1,93])
