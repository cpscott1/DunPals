import numpy as np,json,subprocess
def slim(p,n,t,f,target,err=.02,uvw=.6,nw=.25,flags=()):
    # weld exact duplicates first
    k=np.round(np.c_[p*1e5,n*40,t*4096]).astype(np.int64);_,i,inv=np.unique(k,axis=0,return_index=True,return_inverse=True);inv=inv.ravel();p,n,t=p[i],n[i],t[i];f=inv[f];f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])]
    json.dump(dict(p=p.ravel().tolist(),a=np.c_[n,t].ravel().tolist(),i=f.ravel().tolist(),flags=list(flags)),open('/tmp/gt/in.json','w'))
    print(subprocess.run(['node','simp.mjs','in.json','out.json',str(target),str(err),str(uvw),str(nw)],cwd='/tmp/gt',capture_output=True,text=True))
    g=np.array(json.load(open('/tmp/gt/out.json'))['i']).reshape(-1,3);u,inv=np.unique(g,return_inverse=True);return p[u],n[u],t[u],inv.reshape(-1,3)
