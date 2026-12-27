from flat import *
import sys
def load2(n):
    t=mesh(n)
    if os.path.exists(f'faces/{n}_mesh.npz'):z=np.load(f'faces/{n}_mesh.npz');t['n']=z['p'].astype(float);t['im']=z['im'];t['N']=z['N']
    else:
        t['N']=N0(t)
        if n!='Otto' and not n.endswith('Stride'):t['im']=glb(n)[4]
    if os.path.exists(f'faces/{n}_clean.npy'):t['im']=np.load(f'faces/{n}_clean.npy')
    return t
def view(t,a,box,S=900):return raster(turn(t['n'],a),t['uv'],t['idx'],t['N'],t['im'],box,S)
if __name__=='__main__':
    out=[]
    for a in sys.argv[2:]:
        n,y,x0,x1,y0=a.split(':');y,x0,x1,y0=map(float,(y,x0,x1,y0));B=(x0,x1,y0,y0+(x1-x0));O=cv2.resize(view(load2(n),y,B),(900,900)).copy()
        st=.01 if x1-x0<.13 else .02
        for v in np.arange(np.ceil(x0/st)*st,x1,st):
            X=int((v-x0)/(x1-x0)*900);O[::3,X]=(0,90,255);cv2.putText(O,f'{v*1000:.0f}',(X+2,12),0,.4,(0,0,255),1)
        for v in np.arange(np.ceil(y0/st)*st,B[3],st):
            Y=int((B[3]-v)/(x1-x0)*900);
            if 0<=Y<900:O[Y,::3]=(0,90,255);cv2.putText(O,f'{v*1000:.0f}',(2,Y-2),0,.4,(0,0,255),1)
        cv2.putText(O,f'{n} {y}',(300,30),0,.8,(255,0,0),2);out.append(O)
    k=3;out+= [np.zeros_like(out[0])]*(-len(out)%k);cv2.imwrite(sys.argv[1],np.vstack([np.hstack(out[i:i+k]) for i in range(0,len(out),k)])[...,::-1])
