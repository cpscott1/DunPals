import sys;sys.path[:0]=['/home/claude/talk','/home/claude/build/w-talk/art/shop/tools']
import json,struct,io,numpy as np,base64
from PIL import Image
import importlib.util
sp=importlib.util.spec_from_file_location('trT','/home/claude/talk/tr.py');trT=importlib.util.module_from_spec(sp);sp.loader.exec_module(trT)
W='/home/claude/build/w-talk/art/strides/'
PATH=lambda n:W[:-8]+'maya/stride/Maya-stride.glb' if n=='mayaStride' else W+n.replace('Stride','')+'-stride.glb'
import os;os.chdir('/home/claude/talk')
def mesh(n):return trT.load(n)
def glb(n):
    import subprocess;b=subprocess.run(['git','show','01092d8:'+PATH(n)[len('/home/claude/build/w-talk/'):]],cwd='/home/claude/build/w-talk',capture_output=True,check=True).stdout;k=struct.unpack('<I',b[12:16])[0];d=json.loads(b[20:20+k]);B=bytearray(b[28+k:]);p=d['meshes'][0]['primitives'][0]
    im=d['images'][d['textures'][d['materials'][p['material']]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']];v=d['bufferViews'][im['bufferView']]
    return d,B,p,im,np.array(Image.open(io.BytesIO(bytes(B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]))).convert('RGB'))
