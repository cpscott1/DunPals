"""Put the tidied paint back into the walking models. Shape, bones and animation are untouched."""
import json,struct,io,numpy as np
from PIL import Image
import glbtex
for n in('kai','leo','maya','sora','zuri'):
    d,B,p,im,pic=glbtex.read(n);v=d['bufferViews'][im['bufferView']];q=io.BytesIO();Image.fromarray(np.load(f'clean_{n}.npy')).save(q,'JPEG',quality=96,subsampling=0);raw=q.getvalue()
    views=d['bufferViews'];N=bytearray()
    for i,x in enumerate(views):
        while len(N)%4:N.append(0)
        o=x.get('byteOffset',0);b=raw if i==im['bufferView'] else bytes(B[o:o+x['byteLength']]);x['byteOffset']=len(N);x['byteLength']=len(b);N.extend(b)
    while len(N)%4:N.append(0)
    d['buffers']=[dict(byteLength=len(N))];j=json.dumps(d,separators=(',',':')).encode();j+=b' '*(-len(j)%4);out=struct.pack('<4sII',b'glTF',2,28+len(j)+len(N))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(N),b'BIN\0')+bytes(N);open(glbtex.PATH[n],'wb').write(out)
    a=glbtex.read(n,False);print(n,len(out),np.abs(a[4].astype(int)-np.load(f'clean_{n}.npy')).mean().round(2))
