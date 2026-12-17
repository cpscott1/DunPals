from rig import *
import subprocess
v=doc['bufferViews'][doc['images'][doc['textures'][doc['materials'][pr['material']]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]['bufferView']];b=v.get('byteOffset',0)
Path('/tmp/mstride.png').write_bytes(buf[b:b+v['byteLength']])
subprocess.run(['sips','-Z','1024','-s','format','bmp','/tmp/mstride.png','--out','/tmp/mstride.bmp'],check=True,stdout=subprocess.DEVNULL)
bmp=Path('/tmp/mstride.bmp').read_bytes();off=struct.unpack_from('<I',bmp,10)[0];W,H=struct.unpack_from('<ii',bmp,18);B=bmp[28]//8
tex=np.frombuffer(bmp,np.uint8,W*H*B,off).reshape(H,W,B)[::-1,:,2::-1]
uv=read(attr['TEXCOORD_0'],2)
def render(P,angle):
 a=np.cos(angle);b=np.sin(angle);X,Y,Z=(P@np.array([[a,0,-b],[0,1,0],[b,0,a]])).T
 X=X*310+112;Y=325-Y*310
 img=np.full((342,224,3),[34,52,71],np.uint8);depth=np.full(img.shape[:2],-2.)
 for i,j,k in idx:
  l=max(0,int(min(X[i],X[j],X[k])));r=min(224,int(max(X[i],X[j],X[k]))+1)
  t=max(0,int(min(Y[i],Y[j],Y[k])));b=min(342,int(max(Y[i],Y[j],Y[k]))+1)
  if r<=l or b<=t:continue
  ax=X[j]-X[i];ay=Y[j]-Y[i];bx=X[k]-X[i];by=Y[k]-Y[i];det=ax*by-bx*ay
  if abs(det)<.01:continue
  xx=np.arange(l,r)-X[i];yy=np.arange(t,b)[:,None]-Y[i]
  u=(xx*by-yy*bx)/det;v=(yy*ax-xx*ay)/det
  zz=Z[i]+u*(Z[j]-Z[i])+v*(Z[k]-Z[i]);D=depth[t:b,l:r]
  ok=(u>=0)&(v>=0)&(u+v<=1)&(zz>D)
  if not ok.any():continue
  D[ok]=zz[ok];U,V=(uv[i]+u[ok,None]*(uv[j]-uv[i])+v[ok,None]*(uv[k]-uv[i])).T
  img[t:b,l:r][ok]=tex[(V*H).astype(int)%H,(U*W).astype(int)%W]
 return img
def save(im):
 H,W=im.shape[:2];data=im[::-1,:,::-1].tobytes()
 Path('/tmp/mposes.bmp').write_bytes(b'BM'+struct.pack('<IHHIIiiHHIIiiII',54+len(data),0,0,54,40,W,H,1,24,0,len(data),0,0,0,0)+data)
 subprocess.run(['sips','-s','format','png','/tmp/mposes.bmp','--out','/tmp/mposes.png'],stdout=subprocess.DEVNULL)
if __name__=='__main__':
 save(np.hstack([render(skin(*pose(t,r,m)),a) for t,r,m,a in [(0,0,0,0),(1.57,0,1,0),(1.57,0,1,1.57),(0,1,1,2.7),(4.71,1,1,1.57)]]))
