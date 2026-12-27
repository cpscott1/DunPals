"""Put the finished heads into the built page, and make their far-away copies."""
from io3 import *
import cv2,re,meshoptimizer as mo
W0='/home/claude/build/w-talk/';NS='mentor Nia Seller Apprentice Astronomer Attendant Noelle Nick Holly Otto'.split()
def asset(n,old):
    z=np.load(f'faces/{n}_final.npz');t=mesh(n);b=lambda a:base64.b64encode(a.tobytes()).decode();v=(z['p']*t['H']+t['org']).astype('<f4');src=z['src'];k=src>=0;moved=np.abs(v[k]-t['v'][src[k]]).max(1)<2e-6;v[np.where(k)[0][moved]]=t['v'][src[k]][moved].astype('<f4')
    a=dict(old);J=z['j'];J=J.astype('u1' if len(base64.b64decode(old['rig'][0]))==len(t['v'])*4 else '<u2');f=z['f'].astype('<u2' if old.get('indexBytes')==2 else '<u4');a['mesh']=[b(v),b(z['N'].astype('<f4')),b(z['uv'].astype('<f4')),b(f)];a['rig']=[b(J),b(z['w'].astype('<f4'))]
    ok,q=cv2.imencode('.jpg',cv2.imread(f'faces/{n}_atlas.png'),[cv2.IMWRITE_JPEG_QUALITY,91,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444]);a['tex']='data:image/jpeg;base64,'+base64.b64encode(q.tobytes()).decode();return a,v,z['f'].astype(np.uint32),len(q)
def far(P,I,target=4600,err=.0144):
    # points that sit together are one point here, so the seams between pictures can simplify
    _,first,inv=np.unique(np.round(P,6),axis=0,return_index=True,return_inverse=True);out=np.zeros(I.size,np.uint32);e=np.zeros(1,np.float32);A=I.ravel().astype(np.uint32).copy();k=mo.simplify(out,A,np.ascontiguousarray(P,np.float32),len(A),len(P),12,target*3,err,0,e);return out[:k].reshape(-1,3),float(e[0])
if __name__=='__main__':
    p=W0+'DunPals.html';d=open(p,encoding='utf8',newline='').read();h='const studioAssets=';i=d.index(h)+len(h);j=d.index('\n',i);line=d[i:j];end=line[len(line.rstrip(';\r')):];A=json.loads(line.rstrip(';\r'));D=open(W0+'distance.js').read();D0=D
    for n in NS:
        A[n],v,f,q=asset(n,A[n]);F,e=far(v,f);b=base64.b64encode(F.astype('<u2').tobytes()).decode();D,c=re.subn(r"(?m)^ "+n+r":\[\d+,\d+,'[^']*'\]",lambda m:f" {n}:[{len(v)},{len(f)},'{b}']",D);assert c==1,n;print(n,len(v),len(f),'far',len(F),round(e,4),'pic KB',q//1000)
    d=d[:i]+json.dumps(A)+end+d[j:];assert d.count(D0)==1;d=d.replace(D0,D);open(W0+'distance.js','w').write(D);open(p,'w',encoding='utf8',newline='').write(d);print('page',len(d))
