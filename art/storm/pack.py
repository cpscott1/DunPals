"""Run in this folder: sculpt.py, then light.py 2048 24 final.png (needs Blender as a Python module), then pack.py final.png."""
import numpy as np,sys
from PIL import Image
from scipy.ndimage import gaussian_filter as G
A='./';import os;os.makedirs(A,exist_ok=True)
im=Image.open(sys.argv[1]);a=np.asarray(im).astype('f4');a=a[...,:3].mean(-1);a/=65535 if a.max()>300 else 255
lo,hi=np.percentile(a,[.4,99.7]);a=np.clip((a-lo)/(hi-lo),0,1)
o=Image.fromarray((a*255).astype('u1')).resize((2048,2048),Image.LANCZOS)
o.save(A+'storm-light.jpg',quality=80,progressive=True)
h=np.load('hang.npy')   # row 0 = -y in Blender
h=G(h,8);n=144;s=np.asarray(Image.fromarray(h).resize((n,n),Image.BOX));s=np.clip(s/1.45,0,1);(s*255).astype('u1').tofile(A+'storm-hang.bin')
print(os.path.getsize(A+'storm-light.jpg'),s.max(),lo,hi)
