import json,struct,io,shutil,numpy as np,base64
from PIL import Image
import heal,compass
from tr import load
src='/home/claude/dunpals/art/strides/hana-stride.glb'
b=open(src,'rb').read();n=struct.unpack('<I',b[12:16])[0];d=json.loads(b[20:20+n]);B=bytearray(b[28+n:]);p=d['meshes'][0]['primitives'][0];V=d['bufferViews']
im=d['images'][d['textures'][d['materials'][p['material']]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']];v=V[im['bufferView']];pic=np.array(Image.open(io.BytesIO(bytes(B[v['byteOffset']:v['byteOffset']+v['byteLength']]))).convert('RGB'));print('paint',pic.shape,im['mimeType'])
shutil.copy('orig_hanaStride.json','m_hanaStride.json');t=load('hanaStride')
a=d['accessors'];rd=lambda i,k,dt:np.frombuffer(bytes(B),dt,a[i]['count']*k,V[a[i]['bufferView']].get('byteOffset',0)+a[i].get('byteOffset',0)).reshape(-1,k)
P=rd(p['attributes']['POSITION'],3,'<f4');assert np.allclose(P,t['v'],atol=1e-6),'order'
t['im']=pic;t=heal.unfold(t);h=heal.heal(t,heal.HANA);h['im']=heal.paint(t,pic);h['col']=np.vstack([t['col'],np.full((len(h['n'])-len(t['col']),3),200,t['col'].dtype)]);h=compass.fit(h)
used=np.zeros(len(h['n']),bool);used[h['idx']]=1;m=np.cumsum(used)-1;pos=(h['n']*t['H']+t['org'])[used].astype('<f4');idx=m[h['idx']].astype('<u4')
def put(arr,acc,ct=None,target=None):
    raw=arr.tobytes()
    while len(B)%4:B.append(0)
    V.append(dict(buffer=0,byteOffset=len(B),byteLength=len(raw)));B.extend(raw);x=a[acc];x['bufferView']=len(V)-1;x['byteOffset']=0;x['count']=arr.size if x['type']=='SCALAR' else len(arr)
    if ct:x['componentType']=ct
A=p['attributes'];put(pos,A['POSITION']);a[A['POSITION']].update(min=pos.min(0).tolist(),max=pos.max(0).tolist());put(h['N'][used].astype('<f4'),A['NORMAL']);put(h['uv'][used].astype('<f4'),A['TEXCOORD_0']);put(idx,p['indices'],5125)
jt=a[A['JOINTS_0']]['componentType'];put(h['j'][used].astype('<u1' if jt==5121 else '<u2'),A['JOINTS_0']);wt=a[A['WEIGHTS_0']]['componentType'];assert wt==5126;put(h['w'][used].astype('<f4'),A['WEIGHTS_0'])
q=io.BytesIO();Image.fromarray(h['im']).save(q,'PNG' if 'png' in im['mimeType'] else 'JPEG',**({} if 'png' in im['mimeType'] else dict(quality=97)));raw=q.getvalue()
while len(B)%4:B.append(0)
V.append(dict(buffer=0,byteOffset=len(B),byteLength=len(raw)));B.extend(raw);im['bufferView']=len(V)-1
# compact: keep only views still in use
useV=sorted({x['bufferView'] for x in a}|{x['bufferView'] for x in d['images']});N=bytearray();mp={}
for i in useV:
    x=V[i]
    while len(N)%4:N.append(0)
    o=x.get('byteOffset',0);mp[i]=len(mp);x['_']=bytes(B[o:o+x['byteLength']]);x['byteOffset']=len(N);N.extend(x.pop('_'))
d['bufferViews']=[V[i] for i in useV]
for x in a+d['images']:x['bufferView']=mp[x['bufferView']]
while len(N)%4:N.append(0)
d['buffers']=[dict(byteLength=len(N))];j=json.dumps(d,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
out=struct.pack('<4sII',b'glTF',2,28+len(j)+len(N))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(N),b'BIN\0')+bytes(N);open('/home/claude/build/w-shop/art/strides/hana-stride.glb','wb').write(out);print(len(b),'->',len(out),'verts',len(pos),'tris',len(idx))
print('bounds',pos.min(0),t['o']['lo'],pos.max(0),t['o']['hi'])
# the copy the game embeds: 1536 jpeg, like build.py makes
h2=dict(h);im15=np.array(Image.fromarray(h['im']).resize((1536,1536),Image.LANCZOS));heal.save(h2,'hanaStride',im15)
