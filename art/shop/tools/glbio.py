import numpy as np,json,struct
def write(path,p,n,t,f,img,mime='image/png',name='mesh',extra=None):
    B=bytearray();V=[];A=[]
    def view(b,target=None):
        while len(B)%4:B.append(0)
        v=dict(buffer=0,byteOffset=len(B),byteLength=len(b));B.extend(b);V.append({**v,**({'target':target} if target else {})});return len(V)-1
    p=np.asarray(p,'<f4');n=np.asarray(n,'<f4');t=np.asarray(t,'<f4');f=np.asarray(f,'<u4').ravel()
    A.append(dict(bufferView=view(p.tobytes(),34962),componentType=5126,count=len(p),type='VEC3',min=p.min(0).tolist(),max=p.max(0).tolist()));A.append(dict(bufferView=view(n.tobytes(),34962),componentType=5126,count=len(n),type='VEC3'));A.append(dict(bufferView=view(t.tobytes(),34962),componentType=5126,count=len(t),type='VEC2'));A.append(dict(bufferView=view(f.tobytes(),34963),componentType=5125,count=len(f),type='SCALAR'))
    iv=view(img);d=dict(asset=dict(version='2.0',generator='DunPals'),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(mesh=0,name=name)],meshes=[dict(primitives=[dict(attributes=dict(POSITION=0,NORMAL=1,TEXCOORD_0=2),indices=3,material=0)])],materials=[dict(pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicFactor=0,roughnessFactor=.85),doubleSided=True)],textures=[dict(source=0)],images=[dict(bufferView=iv,mimeType=mime)],accessors=A,bufferViews=V,**(extra or {}))
    while len(B)%4:B.append(0)
    d['buffers']=[dict(byteLength=len(B))];j=json.dumps(d,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
    open(path,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(j)+len(B))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(B),b'BIN\0')+bytes(B))
