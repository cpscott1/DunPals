from kitview import *
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
def comps(t):
    _,i=np.unique(np.round(t['n'],5),axis=0,return_inverse=True);i=i.ravel();f=i[t['idx']];K=i.max()+1;e=np.vstack([f[:,[0,1]],f[:,[1,2]]]);return connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(K,K)),False)[1][i]
if __name__=='__main__':
    for n,L in dict(kai=[(.048,.63,.02),(0,.88,.1)],leo=[(.058,.632,.02)],maya=[(.057,.868,.018),(0,.87,.1)],sora=[(.057,.4,.02),(.057,.44,.02),(.063,.908,.022)],zuri=[(.08,.446,.026),(.077,.495,.015),(.08,.785,.02),(-.08,.785,.02)]).items():
        t=load2(n+'Stride');p=t['n'];c=comps(t);print(n,'pieces',c.max()+1)
        for x,y,r in L:
            m=(np.hypot(p[:,0]-x,p[:,1]-y)<r)&(p[:,2]>(-.05 if y>.7 else .02));print('  at',x,y,'verts',m.sum(),'z',p[m,2].min().round(3),p[m,2].max().round(3),[(int(k),int((c[m]==k).sum()),int((c==k).sum()),p[c==k].min(0).round(3).tolist(),p[c==k].max(0).round(3).tolist()) for k in np.unique(c[m])][:9])
