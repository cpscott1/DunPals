import numpy as np,sys
from tr import load
import heal,glbtex
for n in sys.argv[1:]:
    d,B,p,im,pic=glbtex.read(n);t=load(n+'Stride');a=d['accessors'][p['attributes']['POSITION']];v=d['bufferViews'][a['bufferView']]
    P=np.frombuffer(bytes(B),'<f4',a['count']*3,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,3);print(n,pic.shape,im['mimeType'],len(P),len(t['v']),np.abs(P-t['v']).max() if len(P)==len(t['v']) else 'DIFF')
    head=np.where((t['n'][t['idx']][:,:,1].max(1)>.68))[0];h,w=pic.shape[:2];M,T=heal.texpos(t,head,h,w,1.0);np.savez(f'map_{n}.npz',M=M.astype('f4'),T=T.astype('i4'),pic=pic);print(len(head),(T>=0).mean())
