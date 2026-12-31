"""Smooth the dents in the post office roof. Only the direction each roof point faces changes, so the shape stays the same."""
from kit import *
src=json.loads((HERE.parent/'post/PostOffice.json').read_text());b=base64.b64decode
P,N=(np.frombuffer(b(src['mesh'][i]),'<f4').reshape(-1,3).astype(float) for i in (0,1));N=N.copy();fixed=0
for g in (-1,1):
    roof=(P[:,0]*g>.10)&(P[:,1]>-.24)&(P[:,1]<.50)&(N[:,0]*g>.25)&(N[:,1]>.2)&(np.abs(N[:,2])<.75)&(np.abs(P[:,2]+.05)<.72)
    # How far out the roof runs at each height, then its true slope there.
    y=P[roof,1];x=P[roof,0]*g;bins=np.linspace(-.24,.50,19);mid=(bins[1:]+bins[:-1])/2;med=np.array([np.median(x[(y>=a)&(y<c)]) if ((y>=a)&(y<c)).sum()>3 else np.nan for a,c in zip(bins,bins[1:])]);ok=~np.isnan(med);fit=np.poly1d(np.polyfit(mid[ok],med[ok],3))
    near=np.zeros(len(P),bool);near[roof]=np.abs(x-fit(y))<.035;s=fit.deriv()(P[near,1]);n=np.c_[np.full(near.sum(),g*1.),-s,np.zeros(near.sum())];n/=np.linalg.norm(n,axis=1)[:,None]
    q=N[near]*.25+n*.75;N[near]=q/np.linalg.norm(q,axis=1)[:,None];fixed+=near.sum()
src['mesh'][1]=base64.b64encode(N.astype('<f4').tobytes()).decode();(HERE/'PostOffice.json').write_text(json.dumps(src,separators=(',',':')));print('PostOffice roof points smoothed',fixed)
