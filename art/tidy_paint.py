"""Repack every embedded JPEG outside the locked Pal art without changing a single pixel. python3 tidy_paint.py DunPals.html"""
import base64,io,re,sys
import mozjpeg_lossless_optimization as moz
import numpy as np
from PIL import Image
p=sys.argv[1];d=open(p,encoding='utf8',newline='').read();n=len(d);seen={};pal=re.search(r'^const data=\{.*\};$',d,re.M);lo,hi=pal.span()
def small(m):
    if lo<=m.start()<hi:return m[0]
    if m[1] in seen:return seen[m[1]]
    raw=base64.b64decode(m[1]);out=moz.optimize(raw,copy=moz.COPY_MARKERS.NONE)
    if not out or len(out)>=len(raw) or not np.array_equal(np.asarray(Image.open(io.BytesIO(raw)).convert('RGB')),np.asarray(Image.open(io.BytesIO(out)).convert('RGB'))):seen[m[1]]=m[0]
    else:seen[m[1]]='data:image/jpeg;base64,'+base64.b64encode(out).decode()
    return seen[m[1]]
d=re.sub(r'data:image/jpeg;base64,([A-Za-z0-9+/=]{3000,})',small,d);open(p,'w',encoding='utf8',newline='').write(d);print(n,'to',len(d),len(seen),'pictures')
