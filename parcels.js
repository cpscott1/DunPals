// Sunspire Post. Otto lifts a parcel from the belt onto the Courier's back, the Courier
// carries it to the brass lift outside the workshop, and trots back for the next one.
const postAt={x:3.25,z:-5.35},otto={id:'Otto',npc:'Otto',x:2.35,z:-4.1,h:1.62,yaw:.5,near:false,wave:-10},parcelLift={x:6.22,z:1.56};
// Flower beds stay off the lift and out of the dock.
function postLawn(x,z){return Math.hypot(x-parcelLift.x,z-parcelLift.z)>.8&&!(Math.abs(x-postAt.x)<1.6&&Math.abs(z-postAt.z)<1.6)}
let postMeshes=null;
function buildPost(){
 const plaster=[.95,.89,.76],timber=[.36,.21,.13],teal=[.13,.36,.35],tealD=[.09,.26,.27],brass=[.95,.71,.27],stone=[.80,.70,.55],stoneD=[.62,.53,.43],red=[.80,.24,.18],cream=[.98,.94,.84],glass=[1,.82,.38],parcel=[.72,.47,.27],strap=[.93,.82,.58],navy=[.10,.17,.28],dark=[.16,.12,.11];
 const J=(n)=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s)};let seed=1;
 const tri=(v,A,B,D,c,out)=>{let n=unit3([(B[1]-A[1])*(D[2]-A[2])-(B[2]-A[2])*(D[1]-A[1]),(B[2]-A[2])*(D[0]-A[0])-(B[0]-A[0])*(D[2]-A[2]),(B[0]-A[0])*(D[1]-A[1])-(B[1]-A[1])*(D[0]-A[0])]);
  if(out&&n[0]*out[0]+n[1]*out[1]+n[2]*out[2]<0)n=n.map(k=>-k);const l=.66+.44*Math.max(0,n[0]*-.35+n[1]*.72+n[2]*.6);
  for(const p of [A,B,D])v.push(...p,...c.map(k=>Math.min(1,k*l*(.86+.14*Math.min(1,Math.max(0,p[1]/1.1))))),.2)};
 const quad=(v,A,B,D,E,c,out)=>{tri(v,A,B,D,c,out);tri(v,A,D,E,c,out)};
 // box by center, optional turn about z (r) and y (q)
 const bx=(v,x,y,z,w,h,d,c,r=0,q=0,b=.018)=>{b=Math.min(b,w/3,h/3,d/3);const cr=Math.cos(r),sr=Math.sin(r),cq=Math.cos(q),sq=Math.sin(q);
  const T=(a,e,f)=>{let X=a*cr-e*sr,Y=a*sr+e*cr,Z=f;return [x+X*cq+Z*sq,y+Y,z-X*sq+Z*cq]},dir=(a,e,f)=>{const o=T(a,e,f);return [o[0]-x,o[1]-y,o[2]-z]};
  const W=w/2,H=h/2,D=d/2;
  for(const s of [-1,1]){
   quad(v,T(s*W,-H+b,-D+b),T(s*W,H-b,-D+b),T(s*W,H-b,D-b),T(s*W,-H+b,D-b),c,dir(s,0,0));
   quad(v,T(-W+b,s*H,-D+b),T(W-b,s*H,-D+b),T(W-b,s*H,D-b),T(-W+b,s*H,D-b),c,dir(0,s,0));
   quad(v,T(-W+b,-H+b,s*D),T(W-b,-H+b,s*D),T(W-b,H-b,s*D),T(-W+b,H-b,s*D),c,dir(0,0,s));
   for(const u of [-1,1]){const hi=c.map(k=>Math.min(1,k*1.13));
    quad(v,T(s*W,u*(H-b),-D+b),T(s*W,u*(H-b),D-b),T(s*(W-b),u*H,D-b),T(s*(W-b),u*H,-D+b),hi,dir(s,u,0));
    quad(v,T(s*W,-H+b,u*(D-b)),T(s*W,H-b,u*(D-b)),T(s*(W-b),H-b,u*D),T(s*(W-b),-H+b,u*D),hi,dir(s,0,u));
    quad(v,T(-W+b,s*H,u*(D-b)),T(W-b,s*H,u*(D-b)),T(W-b,s*(H-b),u*D),T(-W+b,s*(H-b),u*D),hi,dir(0,s,u))}}};
 const cyl=(v,x,y,z,r0,r1,h,c,n=20,cap=true)=>{for(let i=0;i<n;i++){const a=i*tau/n,b=(i+1)*tau/n,p=(r,g,k)=>[x+r*Math.cos(g),y+k,z+r*Math.sin(g)],o=[Math.cos((a+b)/2),.01,Math.sin((a+b)/2)];
  quad(v,p(r0,a,0),p(r0,b,0),p(r1,b,h),p(r1,a,h),c,o);if(cap){tri(v,[x,y+h,z],p(r1,a,h),p(r1,b,h),c,[0,1,0])}}};
 const arc=(v,x,y,z,r,t,d,a0,a1,c,n=16)=>{for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/n,b=a0+(a1-a0)*(i+1)/n,m=(a+b)/2,L=2*(r+t/2)*Math.sin((a1-a0)/n/2);bx(v,x+(r+t/2)*Math.cos(m),y+(r+t/2)*Math.sin(m),z,t,L*1.03,d,c,m,0,.008)}};
 const disc=(v,x,y,z,r,c,n=24)=>{for(let i=0;i<n;i++){const a=i*tau/n,b=(i+1)*tau/n;tri(v,[x,y,z],[x+r*Math.cos(a),y+r*Math.sin(a),z],[x+r*Math.cos(b),y+r*Math.sin(b),z],c,[0,0,1])}};
 const flat=(v,pts,z,c)=>{for(let i=1;i+1<pts.length;i++)tri(v,[...pts[0],z],[...pts[i],z],[...pts[i+1],z],c,[0,0,1])};
 const envelope=(v,x,y,z,w)=>{const h=w*.66;bx(v,x,y,z,w,h,.05,cream,0,0,.012);flat(v,[[x-w/2+.02,y+h/2-.02],[x,y-h*.08],[x+w/2-.02,y+h/2-.02]],z+.031,[.90,.82,.66]);for(const s of [-1,1])bx(v,x+s*w*.245,y+h*.2,z+.036,w*.6,.03,.014,timber,s*.64,0,.004);disc(v,x,y-h*.06,z+.045,w*.115,red);disc(v,x,y-h*.06,z+.05,w*.07,[.93,.42,.32])};
 const parcel_=(v,x,y,z,s,q=0,c=parcel)=>{bx(v,x,y+s*.41,z,s*1.1,s*.82,s*.9,c,0,q,.02);const g=(a,b)=>[x+a*Math.cos(q)+b*Math.sin(q),z-a*Math.sin(q)+b*Math.cos(q)];bx(v,x,y+s*.41,z,s*.13,s*.85,s*.93,strap,0,q,.006);bx(v,x,y+s*.41,z,s*1.13,s*.12,s*.93,strap,0,q,.006)};
 // Gable roof. ridge runs along z (front gable) or along x.
 const roof=(v,x,y,z,span,len,rise,along,c=teal,rows=7)=>{const S_=Math.hypot(span/2,rise),ang=Math.atan2(rise,span/2),cols=Math.round(len/.2);
  for(const s of [-1,1])for(let i=0;i<rows;i++)for(let j=0;j<=cols;j++){
   const t=(i+.5)/rows,off=(j-(i%2?.5:0))*len/cols-len/2+(i%2?0:len/cols/2),w=len/cols*.97;if(off+w/2>len/2+.02||off-w/2<-len/2-.02)continue;
   const a=s*span/2*(1-t),b=y+rise*t,col=c.map(k=>k*(.86+.3*J(seed++)));
   // shingle: thin box lying on slope
   const L=S_/rows*1.35,ux=-s*Math.cos(ang),uy=Math.sin(ang),n=[s*Math.sin(ang),Math.cos(ang)],lift=.02+.012*(rows-i)/rows;
   const P=(p,q,r)=>{const A=a+ux*p*L/2+n[0]*(r+lift+(p<0?.022:0)),B=b+uy*p*L/2+n[1]*(r+lift+(p<0?.022:0));return along==='z'?[x+A,B,z+off+q*w/2]:[x+off+q*w/2,B,z+A]};
   const o=along==='z'?[n[0],n[1],0]:[0,n[1],n[0]],f=along==='z'?[-ux,-uy,0]:[0,-uy,-ux];
   quad(v,P(-1,-1,0),P(-1,1,0),P(1,1,0),P(1,-1,0),col,o);quad(v,P(-1,-1,0),P(-1,1,0),P(-1,1,-.04),P(-1,-1,-.04),col.map(k=>k*.75),f)}
  const N=Math.round(len/.17);for(let j=0;j<N;j++){const o=(j+.5)*len/N-len/2;along==='z'?bx(v,x,y+rise+.045,z+o,.15,.07,len/N*.96,brass.map(k=>k*.92)):bx(v,x+o,y+rise+.045,z,len/N*.96,.07,.15,brass.map(k=>k*.92))}};
 const lantern=(v,x,y,z)=>{bx(v,x,y+.13,z,.15,.03,.15,timber);bx(v,x,y,z,.11,.2,.11,glass);bx(v,x,y-.12,z,.14,.03,.14,timber);cyl(v,x,y+.15,z,.07,.01,.08,tealD,8)};
 const windowT=(v,x,y,z,w,h)=>{bx(v,x,y,z,w+.1,h+.1,.05,timber);bx(v,x,y,z+.02,w,h,.05,glass);bx(v,x,y,z+.05,.025,h,.02,timber);bx(v,x,y,z+.05,w,.025,.02,timber);bx(v,x,y-h/2-.08,z+.05,w+.16,.05,.14,stoneD)};
 const awning=(v,x,y,z,w,d,n=8)=>{for(let i=0;i<n;i++){const X=x-w/2+(i+.5)*w/n,c=i%2?cream:red,W=w/n/2;quad(v,[X-W,y,z],[X+W,y,z],[X+W,y-.2,z+d],[X-W,y-.2,z+d],c,[0,1,.3]);quad(v,[X-W,y-.2,z+d],[X+W,y-.2,z+d],[X+W,y-.28,z+d],[X-W,y-.28,z+d],c,[0,0,1]);tri(v,[X-W,y-.28,z+d],[X+W,y-.28,z+d],[X,y-.34,z+d],c,[0,0,1])}};
 const base=(v,w,d,h=.1)=>{const n=Math.round(w/.3);bx(v,0,h/2-.02,0,w,h,d,stoneD,0,0,.03);for(let i=0;i<n;i++)for(let j=0;j<Math.round(d/.3);j++){const c=stone.map(k=>k*(.9+.2*J(seed++)));bx(v,-w/2+(i+.5)*w/n,h+.0,-d/2+(j+.5)*d/Math.round(d/.3),w/n*.95,.04,d/Math.round(d/.3)*.95,c,0,0,.012)}};
 const blocks=(v,w,d,y,h)=>{for(let r=0;r<2;r++)for(const [a,b,L] of [['x',1,w],['x',-1,w],['z',1,d],['z',-1,d]]){const n=Math.round(L/.26);for(let i=0;i<n;i++){const o=-L/2+(i+.5)*L/n,c=stone.map(k=>k*(.82+.26*J(seed++)));a==='x'?bx(v,o,y+(r+.5)*h/2,b*d/2,L/n*.95,h/2*.94,.12,c,0,0,.02):bx(v,b*w/2,y+(r+.5)*h/2,o,.12,h/2*.94,L/n*.95,c,0,0,.02)}}};
 const parts={};
 parts.dock=propMesh((_,v)=>{const w=2.5,d=1.7;base(v,2.6,1.95,.16);
  for(const x of [-1.15,1.15])for(const z of [-.8,.62]){bx(v,x,.95,z,.16,1.6,.16,timber);bx(v,x,.26,z,.26,.2,.26,stone);bx(v,x,1.7,z,.24,.1,.24,brass)}
  bx(v,0,1.0,-.82,2.3,1.5,.08,plaster);for(const x of [-.58,0,.58])bx(v,x,1.0,-.76,.08,1.5,.06,timber);
  // barrel roof in ribs
  const n=11;for(let i=0;i<n;i++){const a0=Math.PI*i/n,a1=Math.PI*(i+1)/n,R=1.36,c=teal.map(k=>k*(i%2?1.14:.9)),p=(a,z)=>[-R*Math.cos(a),1.72+.78*Math.sin(a),z];quad(v,p(a0,-1.05),p(a1,-1.05),p(a1,.9),p(a0,.9),c,[-Math.cos((a0+a1)/2),Math.sin((a0+a1)/2),0]);
   tri(v,[0,1.72,.72],p(a0,.72),p(a1,.72),plaster,[0,0,1]);const m=(a0+a1)/2;for(const z of [.9,-1.05])bx(v,-1.36*Math.cos(m),1.72+.78*Math.sin(m),z,.36,.1,.1,brass.map(k=>k*.95),Math.atan2(.78*Math.cos(m),1.36*Math.sin(m)))}
  bx(v,0,1.7,.72,2.7,.12,.12,timber);envelope(v,0,2.07,.8,.66);for(const s of [-1,1])for(let k=0;k<3;k++)bx(v,s*(.5+.13*k),2.13+.03*k-.05*k,.8,.26-.05*k,.055,.04,brass,s*(.35-.22*k));
  // shelves full of parcels
  for(const y of [.62,1.12])bx(v,0,y,-.6,2.1,.05,.36,timber);for(let i=0;i<6;i++){parcel_(v,-.88+i*.35,.65,-.6,.24+.05*J(i+3),.2*J(i),i%2?parcel:[.83,.64,.42]);if(i!==2)parcel_(v,-.88+i*.35,1.15,-.6,.2+.07*J(i+9),0,i%3?[.83,.64,.42]:[.55,.33,.24])}
  // Roller belt along the front edge. Its left end is where Otto lifts the next parcel.
  bx(v,-.175,.44,.75,1.85,.08,.46,timber);for(let i=0;i<10;i++)bx(v,-1.01+i*.185,.495,.75,.09,.07,.40,brass.map(k=>k*.8));for(const x of [-1.0,.65]){bx(v,x,.2,.62,.09,.42,.09,timber);bx(v,x,.2,.88,.09,.42,.09,timber)}
  parcel_(v,.5,.535,.75,.32,.05);parcel_(v,.02,.535,.75,.27,-.12,[.83,.64,.42]);
  lantern(v,-1.15,1.3,.78);lantern(v,1.15,1.3,.78);parcel_(v,-1.0,.18,.35,.33,.2,[.83,.64,.42]);parcel_(v,-1.0,.45,.33,.23,-.2);
 });
 // A square brass collar with a dark shaft, and the plate that rides in it.
 parts.collar=propMesh((_,v)=>{for(const s of [-1,1]){bx(v,s*.33,.03,0,.08,.07,.74,brass);bx(v,0,.03,s*.33,.74,.07,.08,brass);for(const q of [-1,1])bx(v,s*.33,.06,q*.33,.12,.08,.12,timber)}quad(v,[-.3,.014,-.3],[.3,.014,-.3],[.3,.014,.3],[-.3,.014,.3],dark,[0,1,0]);
  bx(v,.33,.42,-.33,.06,.8,.06,timber);bx(v,.33,.86,-.33,.34,.24,.05,plaster,0,.35);envelope(v,.342,.86,-.29,.24)});
 parts.plate=propMesh((_,v)=>{bx(v,0,-.03,0,.56,.05,.56,timber);for(let i=0;i<4;i++)bx(v,-.2+i*.133,.0,0,.11,.025,.54,[.55,.36,.22])});
 // The travelling parcel. One turned copy per small step of angle, made when first needed.
 const looks=[[.58,.34,.19],[.74,.50,.29],[.47,.26,.20]],turned=new Map();
 parts.box=(look,yaw)=>{
  const step=((Math.round(yaw/tau*2*40)%40)+40)%40,key=look*40+step;
  if(!turned.has(key))turned.set(key,propMesh((_,v)=>{const w=[];bx(w,0,.185,0,.44,.37,.40,looks[look],0,0,.03);bx(w,0,.255,0,.455,.02,.415,timber);for(const s of [-1,1]){bx(w,s*.12,.185,0,.05,.385,.42,strap,0,0,.008);bx(w,s*.12,.25,.212,.045,.06,.02,brass)}
   const a=step*Math.PI/40,c=C(a),s=S(a);for(let i=0;i<w.length;i+=7)v.push(w[i]*c+w[i+2]*s,w[i+1],-w[i]*s+w[i+2]*c,w[i+3],w[i+4],w[i+5],w[i+6])}));
  return turned.get(key)
 };
 return parts
}
// The road between the dock and the lift, as evenly spaced points.
const courierRoad=(()=>{
 let p=[[2.85,-4.1],[2.85,.3],[4.75,.42],[5.46,1.5]];
 for(let k=0;k<4;k++){const q=[p[0]];for(let i=0;i+1<p.length;i++){const [a,b]=[p[i],p[i+1]];q.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}q.push(p.at(-1));p=q}
 const d=[0];for(let i=1;i<p.length;i++)d.push(d[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));
 return {length:d.at(-1),at(f){const s=Math.max(0,Math.min(1,f))*d.at(-1);let i=1;while(i<d.length-1&&d[i]<s)i++;const k=(s-d[i-1])/(d[i]-d[i-1]);return [p[i-1][0]+(p[i][0]-p[i-1][0])*k,p[i-1][1]+(p[i][1]-p[i-1][1])*k]}}
})();
// Seconds in one round: load, carry, set down, come back.
const postTimes={load:4,road:courierRoad.length/1.25,drop:2.6},courierLap=postTimes.load+2*postTimes.road+postTimes.drop;
const roadYaw=f=>{const a=courierRoad.at(f-.02),b=courierRoad.at(f+.02);return Math.atan2(b[0]-a[0],b[1]-a[1])};
const backHeight=.605;
function delivery(t){
 const lap=Math.floor(t/courierLap),q=t-lap*courierLap,{load,road,drop}=postTimes,look=((lap%3)+3)%3;
 const out=q-load,down=out-road,home=down-drop,ease=k=>k*k*(3-2*k)*.35+k*.65;
 let f=0,yaw,motion=0,bow=0,sniff=0,box=null;
 if(out<0){
  // He turns past Otto, waits while the parcel goes on, then heads out.
  yaw=Math.PI+Math.PI*smooth(q,.1,1.1);bow=.55*S(Math.PI*smooth(q,2.35,3));
 }else if(down<0){f=ease(out/road);yaw=roadYaw(f);motion=Math.min(1,8*Math.min(out,road-out)/road)}
 else if(home<0){f=1;yaw=roadYaw(1)+Math.PI*(.32*smooth(down,.75,1.15)+.68*smooth(down,1.75,2.45));bow=S(Math.PI*smooth(down,.05,.75));sniff=smooth(down,1.1,1.3)*(1-smooth(down,1.6,1.8))}
 else{f=1-ease(home/road);yaw=roadYaw(f)+Math.PI;motion=Math.min(1,8*Math.min(home,road-home)/road)}
 const [x,z]=courierRoad.at(f),y=marketHeight(x,z);
 // Where this round's parcel is. Otto carries it himself until it rests on the Courier.
 if(out<0){if(q>=ottoGives)box={x,z,y:y+backHeight-.035*bow,yaw}}
 else if(down<0)box={x,z,y:y+backHeight+.012*Math.abs(S(t*9)),yaw};
 else{
  const s=home<0?smooth(down,.2,.72):1,sink=home<0?0:smooth(home,1,2.2);
  box=sink>=1?null:{x:x+(parcelLift.x-x)*s,z:z+(parcelLift.z-z)*s,y:y+(backHeight-.045*bow)*(1-s)+.03*s+.16*S(Math.PI*s)-.5*sink,yaw:roadYaw(1)*(1-s)};
 }
 const plate=home<0?0:-.5*smooth(home,1,2.2)*(1-smooth(home,2.7,3.6));
 return {...fighter('bonepup',0),npc:'Courier',x,z,y,yaw,motion,phase:t*9,pose:courierPose,bow,sniff,box:box&&{...box,look},plate,grounded:down>=.72&&home<1,load:q}
}
// He dips his front to take the weight or set it down, and gives the parcel a sniff.
const courierPose=(p,bones)=>bodyMotion(bones,0,1,[.035*p.bow+.03*p.sniff+(still()?0:.006*S(clock*9)*p.sniff),0,0],{tall:1-.1*p.bow});
// ---- Otto
const ottoTakes=.95,ottoGives=2.5;
// Two-bone reach. Returns the directions of the upper arm and forearm that put the palm on target.
function reachArm(m,s,goal){
 const b=4+s*6,p=m.pivots,side=s?1:-1,a=p[b],len=(i,j)=>Math.hypot(...[0,1,2].map(c=>p[j][c]-p[i][c])),l1=len(b,b+1),l2=len(b+1,b+2)+.04;
 const d=goal.map((v,i)=>v-a[i]),D=Math.min(l1+l2-.002,Math.hypot(...d)),n=unitVec(d),k=(l1*l1+D*D-l2*l2)/(2*D),r=Math.sqrt(Math.max(0,l1*l1-k*k));
 // The elbow hangs down and a little outward.
 const h=[side*.45,-1,-.15],dot=h[0]*n[0]+h[1]*n[1]+h[2]*n[2],o=unitVec(h.map((v,i)=>v-dot*n[i])),e=n.map((v,i)=>v*k+o[i]*r);
 return {up:unitVec(e),fore:unitVec(n.map((v,i)=>v*D-e[i]))}
}
const palmAt=(m,bones,s)=>{const b=6+s*6,p=m.pivots,d=unitVec([0,1,2].map(c=>p[b][c]-p[b-1][c])),q=[0,1,2].map(c=>p[b][c]+d[c]*.04);return [0,1,2].map(i=>bones[b*16+i]*q[0]+bones[b*16+4+i]*q[1]+bones[b*16+8+i]*q[2]+bones[b*16+12+i])};
// q is seconds into the round. Heights are where his hands hold the parcel.
function ottoPose(m,q){
 const reach=smooth(q,.45,ottoTakes),lift=smooth(q,ottoTakes,1.3),give=smooth(q,1.95,ottoGives),off=smooth(q,ottoGives+.08,ottoGives+.5);
 const w=reach*(1-off),y=(.70+.20*lift-.12*give)/otto.h,z=(.335+.015*give)/otto.h,wide=(.235+.05*(1-reach)+.06*off)/otto.h;
 const pat=smooth(q,3.0,3.2)*(1-smooth(q,3.6,3.9)),tap=still()?0:.025*S(q*19)*pat;
 const arms=[0,1].map(s=>{const hold=reachArm(m,s,[(s?1:-1)*wide,y,z]);return {...hold,w}});
 if(pat>0){const p=reachArm(m,1,[.02,(.78+tap)/otto.h,.37/otto.h]);arms[1]={...p,w:pat}}
 return {arms,bend:.10*w+.08*pat,nod:.12*w+.14*pat}
}
function ottoYaw(q){
 // Rest facing the plaza, turn to the belt, then to the Courier, then back.
 const rest=.5;return rest+(Math.PI-rest)*smooth(q,0,.55)-Math.PI/2*smooth(q,1.25,1.85)-(Math.PI/2-rest)*smooth(q,3.9,4.6)
}
function ottoNow(){
 const m=studioAssets.Otto,a=team[0],q=routeTime%courierLap,busy=q<4.6,talking=conversationFocus?.p===otto;
 const g=busy?ottoPose(m,q):{arms:[null,null]};
 let yaw=ottoYaw(q);
 if(talking)yaw=otto.yaw;
 else if(!busy){
  // Between parcels he looks at whoever walks up, and waves once.
  const d=distance(a,otto),want=d<3?Math.atan2(a.x-otto.x,a.z-otto.z):.5;
  if(d<2.6&&!otto.near)otto.wave=clock;otto.near=d<2.6;
  otto.look=(otto.look??.5)+Math.atan2(S(want-(otto.look??.5)),C(want-(otto.look??.5)))*.1*smooth(q,4.6,5.2)*(1-smooth(q,courierLap-.6,courierLap));
  if(q>courierLap-.8)otto.look=.5+(otto.look-.5)*.86;
  yaw=otto.look;
  const u=clock-otto.wave;if(u>0&&u<1.9){const k=smooth(u,0,.35)*(1-smooth(u,1.5,1.9)),b=still()?0:S(u*11);g.arms=[null,{up:[.62,.42,.35],fore:[.22+.2*b,.96,.2],w:k}]}
 }else otto.look=.5;
 return {g,yaw,q,holding:q>=ottoTakes&&q<ottoGives}
}
function drawOtto(){
 const m=studioAssets.Otto;if(!readyModel(m))return;
 const {g,yaw}=ottoNow();
 lab.showHuman('Otto',otto.x,otto.z,otto.h,clock,yaw,0,0,0,0,g);
 if(!conversationFocus&&promptTarget!==otto&&distance(team[0],otto)<3.1)lab.badge('Otto',otto.x,otto.z,otto.h+.2)
}
// The parcel in Otto's hands sits between his palms, then settles onto the Courier.
function heldParcel(){
 const m=studioAssets.Otto,q=routeTime%courierLap;
 const belt={x:otto.x,z:otto.z-.5,y:.535,yaw:0};
 if(q>=ottoGives)return q>postTimes.load+1.2?belt:null;
 if(q<ottoTakes||!readyModel(m))return belt;
 const {g,yaw}=ottoNow(),bones=armPose(m,clock,g),[l,r]=[palmAt(m,bones,0),palmAt(m,bones,1)],mid=l.map((v,i)=>(v+r[i])/2*otto.h),ahead=mid[2]+.165;
 const hand={x:otto.x+mid[0]*C(yaw)+ahead*S(yaw),z:otto.z-mid[0]*S(yaw)+ahead*C(yaw),y:mid[1]-.18,yaw},pip=delivery(routeTime);
 const mix=(p,o,k)=>({x:p.x+(o.x-p.x)*k,z:p.z+(o.z-p.z)*k,y:p.y+(o.y-p.y)*k,yaw});
 return q<1.2?mix(belt,hand,smooth(q,ottoTakes,1.2)):mix(hand,{x:pip.x,z:pip.z,y:pip.y+backHeight},smooth(q,2.2,ottoGives))
}
// Drawn with the ground, so characters stand in front of it and shadows fall on it.
function drawPost(){
 if(lab.active)return;
 const near=Math.hypot(cam.x-postAt.x,cam.z-postAt.z)<24;if(!near)return;
 postMeshes??=buildPost();
 putProp(postMeshes.dock,postAt.x,.02,postAt.z);putProp(postMeshes.collar,parcelLift.x,.01,parcelLift.z);
 if(!exploring||ending){putProp(postMeshes.plate,parcelLift.x,.03,parcelLift.z);return}
 const pip=delivery(routeTime);
 putProp(postMeshes.plate,parcelLift.x,.03+pip.plate,parcelLift.z);
 // The next parcel rolls to the end of the belt while the Courier is away.
 const lap=Math.floor(routeTime/courierLap),q=routeTime-lap*courierLap,held=heldParcel(),show=(b,look)=>putProp(postMeshes.box(look,b.yaw),b.x,b.y,b.z);
 if(held){const next=q>=ottoGives,roll=next?1-smooth(q,postTimes.load+1.2,postTimes.load+2.4):0;show({...held,x:held.x+.45*roll},((next?lap+1:lap)%3+3)%3)}
 if(pip.box&&(!conversationFocus||pip.grounded))show(pip.box,pip.box.look)
}
function meetOtto(){
 const first=!progress.has('metOtto');mark('metOtto');
 const route=()=>talk('Otto','It is a loop. Load a parcel, carry it, set it down, come back. We repeat those four steps while there are parcels on the shelf.',[['What if the shelf is empty?',()=>talk('Otto','Then the check fails and the loop stops. That is when we both get a snack.',[['What is in the box?',inside]])]]);
 const inside=()=>talk('Otto','Springs and gears for Mr. Cam, mostly. The lift by his door lowers each parcel into the workshop.',[['How does the route work?',route]]);
 talk('Otto',first?'Welcome to Sunspire Post! I’m Otto. I load the parcels and my Courier runs them to Mr. Cam’s Workshop. Best partner I ever had.':'Another fine day for parcels! Mind the Courier. He never slows down for anybody.',[['How does the route work?',route],['What is in the box?',inside]])
}
