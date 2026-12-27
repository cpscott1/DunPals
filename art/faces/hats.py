"""Carry every hat fit over to the re-pictured trainers. Same hats, same hair moves, new point numbering."""
from io3 import *
def b64(a):return base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
def convert(H):
    for n in 'hana kai leo maya sora zuri'.split():
        F=H['fit'][n];z=np.load(f'faces/{n}Stride_final.npz');src=z['src'];old=F['verts'];t=mesh(n+'Stride');assert old==len(t['n']);k_=src>=0;P=(z['p']*t['H']+t['org'])
        F['verts']=len(src);F['tris']=len(z['f'])
        if 'paint' in F:assert F['paint']['size']==1536;F['paint']['size']=2304
        for h,k in F['kinds'].items():
            bits=np.unpackbits(np.frombuffer(base64.b64decode(k['m']),np.uint8),bitorder='little')[:old].astype(bool);q=np.frombuffer(base64.b64decode(k['p']),'<u2').reshape(-1,3);row=np.full(old,-1);row[bits]=np.arange(bits.sum());hit=np.zeros(len(src),bool);hit[k_]=bits[src[k_]]
            # a point the face work moved (old glasses, the grin) stays where the face work put it
            away=np.zeros(len(src),bool);away[k_]=np.abs(P[k_]-t['v'][src[k_]]).max(1)>3e-4;clash=(hit&away).sum();hit&=~away;b=np.zeros(len(src),np.uint8);b[hit]=1;k['m']=b64(np.packbits(b,bitorder='little'));k['p']=b64(q[row[src[hit]]]);k['c']=int(hit.sum())
            # the 'skin' pieces are painted from the hat's own picture, so they stay as they are
            print(n,h,'moved points',k['c'],'left to the face',clash)
    return H
if __name__=='__main__':
    W0='/home/claude/build/w-talk/';import subprocess
    raw=subprocess.run(['git','show','01092d8:art/shop/hats.json'],cwd=W0,capture_output=True,check=True).stdout.decode();H=convert(json.loads(raw));open(W0+'art/shop/hats.json','w').write(json.dumps(H,separators=(',',':')))
