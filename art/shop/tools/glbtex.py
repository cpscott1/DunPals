import json,struct,io,numpy as np
from PIL import Image
S='/home/claude/build/w-shop/art/'
PATH={n:S+f'strides/{n}-stride.glb' for n in('hana','kai','leo','sora','zuri')};PATH['maya']=S+'maya/stride/Maya-stride.glb'
def read(n,git=True):
    import subprocess
    p=PATH[n];b=subprocess.run(['git','show','9a3556a:'+p[len('/home/claude/build/w-shop/'):]],cwd='/home/claude/build/w-shop',capture_output=True).stdout if git else open(p,'rb').read()
    k=struct.unpack('<I',b[12:16])[0];d=json.loads(b[20:20+k]);B=bytearray(b[28+k:]);p=d['meshes'][0]['primitives'][0]
    im=d['images'][d['textures'][d['materials'][p['material']]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']];v=d['bufferViews'][im['bufferView']]
    pic=np.array(Image.open(io.BytesIO(bytes(B[v['byteOffset']:v['byteOffset']+v['byteLength']]))).convert('RGB'));return d,B,p,im,pic
