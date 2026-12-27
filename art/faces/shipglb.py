"""Save the finished heads as the model files the game is built from, and prove the build would give the same result."""
from embed import *
import struct,sys
sys.path.insert(0,W0)
def glbout(n):
    d,B,p,im,_=glb(n);z=np.load(f'faces/{n}_final.npz');A=d['accessors'];at=p['attributes'];rd=lambda i:np.frombuffer(bytes(B),{5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'}[A[i]['componentType']],A[i]['count']*{'VEC2':2,'VEC3':3,'VEC4':4,'SCALAR':1}[A[i]['type']],d['bufferViews'][A[i]['bufferView']].get('byteOffset',0)).reshape(A[i]['count'],-1)
    page=json.load(open(f'faces/{n}_asset.json'));b=lambda k,t:np.frombuffer(base64.b64decode(k),t);src=z['src'];kit=src<0;J=rd(at['JOINTS_0'])[np.maximum(src,0)].copy();Wt=rd(at['WEIGHTS_0'])[np.maximum(src,0)].copy();J[kit]=z['j'][kit];Wt[kit]=z['w'][kit]
    new={at['POSITION']:b(page['mesh'][0],'<f4').reshape(-1,3),at['NORMAL']:b(page['mesh'][1],'<f4').reshape(-1,3),at['TEXCOORD_0']:b(page['mesh'][2],'<f4').reshape(-1,2),at['JOINTS_0']:J,at['WEIGHTS_0']:Wt,p['indices']:z['f'].astype('<u4').reshape(-1,1)}
    for k,a in new.items():A[k]['count']=len(a);A[k]['componentType']={'float32':5126,'uint8':5121,'uint16':5123,'uint32':5125}[a.dtype.name]
    byview={A[k]['bufferView']:a.tobytes() for k,a in new.items()};mat=d['materials'][p['material']];mat['pbrMetallicRoughness']={'baseColorTexture':{'index':0},'metallicFactor':0,'roughnessFactor':.85};[mat.pop(k,None) for k in('normalTexture','emissiveTexture','occlusionTexture','extensions')];iv=im['bufferView'];byview[iv]=base64.b64decode(page['tex'].split(',')[1]);drop={i['bufferView'] for i in d['images']}-{iv};d['images']=[dict(bufferView=iv,mimeType='image/jpeg')];d['textures']=[dict(source=0)];d.pop('samplers',None);d.setdefault('extras',{})['faceArt']=True
    N=bytearray();mp={};V=[]
    for i,v in enumerate(d['bufferViews']):
        if i in drop:continue
        while len(N)%4:N.append(0)
        o=v.get('byteOffset',0);x=byview.get(i,bytes(B[o:o+v['byteLength']]));v=dict(v,byteOffset=len(N),byteLength=len(x));mp[i]=len(V);V.append(v);N.extend(x)
    for a in A:a['bufferView']=mp[a['bufferView']]
    d['images'][0]['bufferView']=mp[iv];d['bufferViews']=V
    while len(N)%4:N.append(0)
    d['buffers']=[dict(byteLength=len(N))];j=json.dumps(d,separators=(',',':')).encode();j+=b' '*(-len(j)%4);open(PATH(n),'wb').write(struct.pack('<4sII',b'glTF',2,28+len(j)+len(N))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(N),b'BIN\0')+bytes(N));print(n,'MB',round((28+len(j)+len(N))/1e6,1))
def likebuild(n):
    from glb_normals import prepare;from asset_qa import check_skin;from mentor_fit import fit_mentor,fit_resident
    raw=prepare(open(PATH(n),'rb').read(),n);end=20+int.from_bytes(raw[12:16],'little');doc=json.loads(raw[20:end])
    def view(i):v=doc['bufferViews'][i];s=end+8+v.get('byteOffset',0);return raw[s:s+v['byteLength']]
    pr=doc['meshes'][0]['primitives'][0];at=pr['attributes'];E=lambda x:base64.b64encode(x).decode();pos,nor,uv,ix=[doc['accessors'][i] for i in(at['POSITION'],at['NORMAL'],at['TEXCOORD_0'],pr['indices'])];img=doc['images'][0]
    a=dict(mesh=[E(view(q['bufferView'])) for q in(pos,nor,uv,ix)],lo=pos['min'],hi=pos['max'],tex='data:'+img['mimeType']+';base64,'+E(view(img['bufferView'])));a.update(doc['extras']);print(' skin',check_skin(n,doc,at,view));a['rig']=[E(view(doc['accessors'][at[k]]['bufferView'])) for k in('JOINTS_0','WEIGHTS_0')]
    if n.endswith('Stride'):
        from stride_clips import extract;a['clips']=extract(doc,view)
    if n=='mentor':fit_mentor(a)
    elif a.get('armRest'):fit_resident(n,a)
    return a
if __name__=='__main__':
    d=open(W0+'DunPals.html',encoding='utf8',newline='').read();h='const studioAssets=';i=d.index(h)+len(h);A=json.loads(d[i:d.index('\n',i)].rstrip(';\r'))
    for n in NS:json.dump(A[n],open(f'faces/{n}_asset.json','w'))
    for n in NS:
        if n=='Otto':
            p=W0+'npc/Otto.json';o=json.load(open(p));t=dict(A['Otto']);print('Otto keys same',set(o)==set(t),[k for k in o if o[k]!=t[k]]);sm=o['mesh'][3]
            if o.get('indexBytes',4)!=t.get('indexBytes',4):print('index differs',o.get('indexBytes'))
            json.dump(t,open(p,'w'),separators=(',',':'));continue
        glbout(n);a=likebuild(n);t=A[n];f=lambda s,k:np.frombuffer(base64.b64decode(s),k);jj=[f(x['rig'][0],'u1').reshape(-1,4) for x in(a,t)];ww=[f(x['rig'][1],'<f4').reshape(-1,4) for x in(a,t)]
        print('  same mesh',a['mesh'][:3]==t['mesh'][:3],'tex',a['tex']==t['tex'],'lohi',a['lo']==t['lo'] and a['hi']==t['hi'],'faces',(f(a['mesh'][3],'<u4')==f(t['mesh'][3],'<u2')).all(),'joints',(jj[0]==jj[1]).mean().round(5),'weights',np.abs(ww[0]-ww[1]).max().round(5),'clips',a.get('clips')==t.get('clips'))
