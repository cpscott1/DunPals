// Sunspire Post. Otto lifts a parcel from the belt onto the Courier's back, the Courier
// carries it to the brass lift outside the workshop, and trots back for the next one.
const postAt={x:10,z:-5.2,h:3.485},otto={id:'Otto',npc:'Otto',x:9.3,z:-3.88,h:1.62,yaw:.5,near:false,wave:-10},parcelLift={x:6.22,z:1.56};
// The post office has its own paved shoulder of the island, off the north-east cliff. It is
// open only while exploring, so battles keep the court they were tuned for.
const postPlot={x:10,z:-4.75,r:2.52,wall:2.45,from:-3.35,to:1};
const postRim=Array.from({length:44},(_,i)=>{
 const a=i*Math.PI/22,c=Math.cos(a),g=2.96+.5*Math.max(0,Math.sin(a))+.13*Math.sin(3*a+1)+.10*Math.sin(5*a),k=Math.max(0,Math.min(1,(-c-.1)/.5));
 return [postPlot.x+(1+.3*k)*g*c,Math.min(postPlot.z+g*Math.sin(a),-1.95)]
});
function onPlot(x,z){
 if(x<5.6||x>13.4||z>-1.95||z<-8.2)return false;
 let inside=false;
 for(let i=0,j=postRim.length-1;i<postRim.length;j=i++){const [a,b]=postRim[i],[c,d]=postRim[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside}
 return inside
}
const onPostPlot=(x,z)=>exploring&&onPlot(x,z);
// Flower beds and saplings stay off the lift and the terrace.
function postLawn(x,z){return Math.hypot(x-parcelLift.x,z-parcelLift.z)>.8&&!(x>6.5&&z<-1.9&&z>-7.6)}
const postBoxAt={x:11.5,z:-4.1,yaw:-.3};
let postMeshes=null;
function buildPost(){
 const plaster=[.95,.89,.76],timber=[.36,.21,.13],tealD=[.09,.26,.27],brass=[.95,.71,.27],red=[.80,.24,.18],cream=[.98,.94,.84],strap=[.93,.82,.58],navy=[.10,.17,.28],dark=[.16,.12,.11];
 const J=(n)=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s)};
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
 const disc=(v,x,y,z,r,c,n=24)=>{for(let i=0;i<n;i++){const a=i*tau/n,b=(i+1)*tau/n;tri(v,[x,y,z],[x+r*Math.cos(a),y+r*Math.sin(a),z],[x+r*Math.cos(b),y+r*Math.sin(b),z],c,[0,0,1])}};
 const flat=(v,pts,z,c)=>{for(let i=1;i+1<pts.length;i++)tri(v,[...pts[0],z],[...pts[i],z],[...pts[i+1],z],c,[0,0,1])};
 const envelope=(v,x,y,z,w)=>{const h=w*.66;bx(v,x,y,z,w,h,.05,cream,0,0,.012);flat(v,[[x-w/2+.02,y+h/2-.02],[x,y-h*.08],[x+w/2-.02,y+h/2-.02]],z+.031,[.90,.82,.66]);for(const s of [-1,1])bx(v,x+s*w*.245,y+h*.2,z+.036,w*.6,.03,.014,timber,s*.64,0,.004);disc(v,x,y-h*.06,z+.045,w*.115,red);disc(v,x,y-h*.06,z+.05,w*.07,[.93,.42,.32])};
 const parts={};
 const grass=[.60,.96,.75],grassD=[.13,.42,.38],pale=[1.0,.92,.74],tealL=[.14,.48,.46],gold=[.91,.67,.30],rockC=[.34,.31,.31],{x:cx,z:cz}=postPlot;
 parts.terrace=propMesh((_,v)=>{
  // Grass shoulder with a wavy rim, flat where it meets the bridge, on a faceted cliff.
  const m=postRim.length,rim=i=>postRim[i%m];
  for(let i=0;i<m;i++){const [a,b]=rim(i),[c,d]=rim(i+1),q=(i+.5)*tau/m;
   tri(v,[cx,.004,cz],[a,.004,b],[c,.004,d],grass.map(k=>k*1.0),[0,1,0]);
   quad(v,[a,.004,b],[c,.004,d],[c,-.10,d],[a,-.10,b],grassD,[Math.cos(q),0,Math.sin(q)])}
  const n=22,ring=(k,i)=>{const f=[1,.93,.74,.42,.08][k],y=[-.08,-.75,-1.7,-2.8,-3.7][k],[x,z]=rim((i%n)*2),j=k?(.88+.24*J((i%n)*3+k*17)):.985;return [cx+(x-cx)*f*j,y-(k?.28*J(i%n+k*9):0),cz+(z-cz)*f*j]};
  for(let k=0;k<4;k++)for(let i=0;i<n;i++){const q=(i+.5)*tau/n,c=rockC.map(t=>t*(.78+.5*J(i+k*31)));tri(v,ring(k,i),ring(k,i+1),ring(k+1,i+1),c,[Math.cos(q),-.2,Math.sin(q)]);tri(v,ring(k,i),ring(k+1,i+1),ring(k+1,i),c.map(t=>t*.9),[Math.cos(q),-.2,Math.sin(q)])}
  // Round paved terrace: the same stone, teal line and gold rim as the plaza and the workshop.
  const pave=(r0,r1,y,count,c,gap=.02)=>{for(let i=0;i<count;i++){const a=(i+gap)*tau/count,b=(i+1-gap)*tau/count,P=(r,t)=>[cx+r*Math.cos(t),y,cz+r*Math.sin(t)],col=c.map(k=>k*(.93+.12*J(i*7+r0*31)));const S_=Math.max(1,Math.round((b-a)/.14));for(let s=0;s<S_;s++){const p=a+(b-a)*s/S_,q=a+(b-a)*(s+1)/S_;quad(v,P(r0,p),P(r0,q),P(r1,q),P(r1,p),col,[0,1,0])}}};
  pave(0,2.52,.012,1,[.60,.53,.42],0);pave(.02,.75,.02,6,pale,.012);pave(.77,1.42,.02,12,pale,.012);pave(1.44,2.1,.02,18,pale,.012);pave(2.12,2.18,.022,1,tealL,0);pave(2.20,2.44,.02,26,[.86,.73,.55],.025);pave(2.44,2.52,.024,1,gold,0);
  // Low stone parapet round the open side, capped like the bridges.
  const N=20,{from:a0,to:a1,wall:R}=postPlot;for(let i=0;i<N;i++){const q=a0+(a1-a0)*(i+.5)/N,L=R*(a1-a0)/N;bx(v,cx+R*Math.cos(q),.17,cz+R*Math.sin(q),.17,.32,L*1.03,pale.map(k=>k*(.88+.1*J(i+90))),0,-q,.02);bx(v,cx+R*Math.cos(q),.35,cz+R*Math.sin(q),.23,.05,L*1.05,gold,0,-q,.01)}
  for(const q of [a0,a1]){const x=cx+R*Math.cos(q),z=cz+R*Math.sin(q);cyl(v,x,0,z,.23,.19,.16,navy,8);cyl(v,x,.16,z,.17,.12,.42,tealL,8);cyl(v,x,.58,z,.18,.18,.05,gold,8);cyl(v,x,.63,z,.11,.13,.22,[.62,.97,.88],8);cyl(v,x,.85,z,.21,.05,.16,tealD,8);cyl(v,x,1.01,z,.045,.01,.10,gold,8)}
 });
 // The dark shaft the lift platform sinks into.
 parts.shaft=propMesh((_,v)=>quad(v,[-.36,.04,-.36],[.36,.04,-.36],[.36,.04,.36],[-.36,.04,.36],dark,[0,1,0]));
 return parts
}
// The road from the post office to the lift. It hugs the low edge of the market ramp, clear of the bridge wall.
const courierRoad=(()=>{
 let p=[[9.82,-3.88],[9.8,-2.7],[7.5,-2.85],[6.68,-2.3],[6.72,-.6],[6.3,.15],[4.75,-.05],[4.65,.8],[5.46,1.5]];
 for(let k=0;k<4;k++){const q=[p[0]];for(let i=0;i+1<p.length;i++){const [a,b]=[p[i],p[i+1]];q.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}q.push(p.at(-1));p=q}
 const d=[0];for(let i=1;i<p.length;i++)d.push(d[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));
 return {length:d.at(-1),at(f){const s=Math.max(0,Math.min(1,f))*d.at(-1);let i=1;while(i<d.length-1&&d[i]<s)i++;const k=(s-d[i-1])/(d[i]-d[i-1]);return [p[i-1][0]+(p[i][0]-p[i-1][0])*k,p[i-1][1]+(p[i][1]-p[i-1][1])*k]}}
})();
// Seconds in one round: load, carry, set down, come back.
const postTimes={load:4,road:courierRoad.length/1.25,drop:2.6},courierLap=postTimes.load+2*postTimes.road+postTimes.drop;
const roadYaw=f=>{const a=courierRoad.at(f-.02),b=courierRoad.at(f+.02);return Math.atan2(b[0]-a[0],b[1]-a[1])};
const backHeight=.605;
// He builds up to his trot, holds it, and slows down again. Returns distance covered and speed, both 0 to 1.
const trotEase=.1;
function trot(k){
 k=Math.max(0,Math.min(1,k));const e=trotEase,f=k<e?k*k/(2*e):k>1-e?1-e-(1-k)*(1-k)/(2*e):k-e/2;
 return [f/(1-e),Math.min(1,k/e,(1-k)/e)]
}
// Steps match the ground he covers, using the same stride as a Bone Pup that follows a trainer.
const stepsFor=metres=>metres*2*Math.PI/1.08,turnSteps=2*Math.PI*1.5;
// Height under his front and back feet. The difference tips him on the ramps.
const footing=(x,z,yaw)=>{const s=Math.sin(yaw)*.2,c=Math.cos(yaw)*.2;return [marketHeight(x+s,z+c),marketHeight(x-s,z-c)]};
// Where the parcel rides, carried by his moving body so the two never drift apart.
function onHisBack(p){
 const m=p.pose(p,pose(p,clock)),h=adventurePalHeight,b=backHeight/h,ahead=h*(m[6]*b+m[14]);
 return {x:p.x+ahead*S(p.yaw),z:p.z+ahead*C(p.yaw),y:p.y+h*(m[5]*b+m[13]),yaw:p.yaw}
}
function delivery(t){
 const lap=Math.floor(t/courierLap),q=t-lap*courierLap,{load,road,drop}=postTimes,look=((lap%3)+3)%3,L=courierRoad.length;
 const out=q-load,down=out-road,home=down-drop;
 let f=0,yaw,motion=0,bow=0,sniff=0,box=null,phase=0,bend=0;
 // Turning on the spot takes small steps too.
 const turning=(k,a,b)=>{phase+=turnSteps*smooth(k,a,b);motion=Math.max(motion,.5*S(Math.PI*Math.max(0,Math.min(1,(k-a)/(b-a)))))};
 const along=(k,back)=>{const [d,v]=trot(k),g=back?1-d:d,a=roadYaw(g-.015),b=roadYaw(g+.015);f=g;motion=Math.max(motion,.85*v);yaw=roadYaw(g)+(back?Math.PI:0);bend=(back?-1:1)*Math.atan2(S(b-a),C(b-a))*v;phase+=stepsFor(L*d)};
 if(out<0){
  // He turns past Otto, waits while the parcel goes on, then heads out.
  yaw=Math.PI+Math.PI*smooth(q,.1,1.1);turning(q,.1,1.1);bow=.55*S(Math.PI*smooth(q,2.35,3))
 }else if(down<0){phase=turnSteps;along(out/road,false)}
 else if(home<0){
  phase=turnSteps+stepsFor(L);f=1;yaw=roadYaw(1)+Math.PI*smooth(down,1.55,2.5);turning(down,1.55,2.5);
  bow=S(Math.PI*smooth(down,.05,.75));sniff=smooth(down,.85,1.05)*(1-smooth(down,1.35,1.55))
 }else{phase=2*turnSteps+stepsFor(L);along(home/road,true)}
 const [x,z]=courierRoad.at(f),[front,rear]=footing(x,z,yaw),y=(front+rear)/2,calm=still();
 // If a trainer blocks him he stands and waits instead of freezing mid-step.
 const wait=smooth(routeWait,.02,.14)*(1-smooth(routeWait,.33,.36));
 const pup={...fighter('bonepup',0),npc:'Courier',x,z,y,yaw,motion:motion*(1-wait),phase,onFoot:true,pose:courierPose,bow,sniff,
  bank:calm?0:Math.max(-1,Math.min(1,bend*1.6)),pitch:-Math.atan2(front-rear,.4)*(calm?.5:.85),grounded:down>=.72&&home<1,load:q};
 // Where this round's parcel is. Otto carries it himself until it rests on the Courier.
 if(out<0){if(q>=ottoGives)box=onHisBack(pup)}
 else if(down<0)box=onHisBack(pup);
 else{
  const s=home<0?smooth(down,.2,.72):1,sink=home<0?0:smooth(home,1,2.2),from=s<1?onHisBack(pup):{x,z,y};
  box=sink>=1?null:{x:from.x+(parcelLift.x-from.x)*s,z:from.z+(parcelLift.z-from.z)*s,y:from.y*(1-s)+.1*s+.2*S(Math.PI*s)-.62*sink,yaw:roadYaw(1)*(1-s)};
 }
 const plate=home<0?0:-.62*smooth(home,1,2.2)*(1-smooth(home,2.7,3.6));
 return {...pup,box:box&&{...box,look},plate}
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
 const w=reach*(1-off),y=(.62+.28*lift-.12*give)/otto.h,z=(.335+.05*(1-lift)+.015*give)/otto.h,wide=(.235+.05*(1-reach)+.06*off)/otto.h;
 const pat=smooth(q,3.0,3.2)*(1-smooth(q,3.6,3.9)),tap=still()?0:.025*S(q*19)*pat;
 const arms=[0,1].map(s=>{const hold=reachArm(m,s,[(s?1:-1)*wide,y,z]);return {...hold,w}});
 if(pat>0){const p=reachArm(m,1,[.02,(.78+tap)/otto.h,.37/otto.h]);arms[1]={...p,w:pat}}
 return {arms,bend:(.10+.12*(1-lift))*w+.08*pat,nod:.12*w+.14*pat}
}
function ottoYaw(q){
 // Rest facing the plaza, turn to the belt, then to the Courier, then back.
 const rest=.5;return rest+(Math.PI-rest)*smooth(q,0,.55)-Math.PI/2*smooth(q,1.25,1.85)-(Math.PI/2-rest)*smooth(q,3.9,4.6)
}
function ottoNow(){
 const m=studioAssets.Otto,a=team[0],q=routeTime%courierLap,busy=q<4.6,talking=conversationFocus?.p===otto;
 const g=busy?ottoPose(m,q):{arms:[null,null]};
 let yaw=ottoYaw(q);
 if(talking){
  yaw=otto.yaw;
  // The delivery waits while he talks. He rests the parcel on the counter and frees his hands.
  if(speaks(otto))return {g:speakerPose('Otto'),yaw,q,holding:false}
 }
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
 const m=studioAssets.Otto;if(!readyModel(m,closeBy(otto.x,otto.z,otto.h)))return;
 const {g,yaw}=ottoNow();
 lab.showHuman('Otto',otto.x,otto.z,otto.h,clock,yaw,0,0,0,0,g);
 if(!conversationFocus&&promptTarget!==otto&&distance(team[0],otto)<3.1)lab.badge('Otto',otto.x,otto.z,otto.h+.2)
}
// The parcel in Otto's hands sits between his palms, then settles onto the Courier.
function heldParcel(){
 const m=studioAssets.Otto,q=routeTime%courierLap;
 const belt={x:otto.x,z:otto.z-.52,y:.43,yaw:0};
 if(q>=ottoGives)return q>postTimes.load+1.2?belt:null;
 if(q<ottoTakes||speaks(otto)||!readyModel(m,closeBy(otto.x,otto.z,otto.h)))return belt;
 const {g,yaw}=ottoNow(),bones=armPose(m,clock,g),[l,r]=[palmAt(m,bones,0),palmAt(m,bones,1)],mid=l.map((v,i)=>(v+r[i])/2*otto.h),ahead=mid[2]+.165;
 const hand={x:otto.x+mid[0]*C(yaw)+ahead*S(yaw),z:otto.z-mid[0]*S(yaw)+ahead*C(yaw),y:mid[1]-.18,yaw},pip=delivery(routeTime);
 const mix=(p,o,k)=>({x:p.x+(o.x-p.x)*k,z:p.z+(o.z-p.z)*k,y:p.y+(o.y-p.y)*k,yaw});
 return q<1.2?mix(belt,hand,smooth(q,ottoTakes,1.2)):mix(hand,onHisBack(pip),smooth(q,2.2,ottoGives))
}
// The three parcels take turns. If one is still downloading, the trunk goes instead, so the game never waits for it.
const parcelLooks=[['PostTrunk',.325],['PostSeal',.38],['PostRibbon',.47]];
const postProps=new Set(['PostTrunk','PostSeal','PostRibbon','PostBox','LiftFrame','LiftPlate']);
const isPostProp=m=>{for(const k of postProps)if(studioAssets[k]===m)return true;return false};
const postIsNear=()=>!lab.active&&Math.hypot(cam.x-postAt.x,cam.z-postAt.z)<24;
// Drawn with the ground, so characters stand in front of it and shadows fall on it.
function drawPost(){
 if(!postIsNear())return;
 postMeshes??=buildPost();
 putProp(postMeshes.terrace,0,0,0);putProp(postMeshes.shaft,parcelLift.x,0,parcelLift.z)
}
// The lift, the post box and every parcel in this round, for the scenery pass.
function postScenery(){
 if(!postIsNear())return [];
 const A=studioAssets,size=.98/(A.LiftFrame.hi[0]-A.LiftFrame.lo[0]),pip=exploring&&!ending?delivery(routeTime):null;
 const list=[[A.PostStock,9.700,0.008,-5.760,1.239,0],[A.PostBox,postBoxAt.x,0,postBoxAt.z,.92,postBoxAt.yaw],
  [A.LiftFrame,parcelLift.x,0,parcelLift.z,size*(A.LiftFrame.hi[1]-A.LiftFrame.lo[1]),0],
  [A.LiftPlate,parcelLift.x,(pip?.plate||0)+.024,parcelLift.z,size*(A.LiftPlate.hi[1]-A.LiftPlate.lo[1]),0]];
 if(!pip)return list;
 // The next parcel rolls to the end of the belt while the Courier is away.
 const lap=Math.floor(routeTime/courierLap),q=routeTime-lap*courierLap,held=heldParcel(),show=(b,look)=>{const m=A[parcelLooks[look][0]],[k,h]=parcelLooks[m.pack&&!m.texture?0:look];list.push([A[k],b.x,b.y,b.z,h,b.yaw])};
 if(held){const next=q>=ottoGives,roll=next?1-smooth(q,postTimes.load+1.2,postTimes.load+2.4):0;show({...held,z:held.z-.5*roll},((next?lap+1:lap)%3+3)%3)}
 if(pip.box&&(!conversationFocus||pip.grounded)&&(pip.grounded||!blocksChest(pip.box)&&!blocksChest(pip)))show(pip.box,pip.box.look);
 return list
}
function meetOtto(){
 const first=!progress.has('metOtto');mark('metOtto');
 const route=()=>talk('Otto','Oh, it’s simple! I load him up, he trots it over, drops it off, and comes right back. Then we go again! We keep looping until all the parcels are delivered!',[['What if the shelf is empty?',()=>talk('Otto','Then we’re done! I check the shelf before every trip. If it’s empty, the loop stops, and we both get a snack.',[['What is in the box?',inside]])]]);
 const inside=()=>talk('Otto','Springs and gears for Mr. Cam, mostly. The lift by his door lowers each parcel into the workshop.',[['How does the route work?',route]]);
 talk('Otto',first?'Welcome to Sunspire Post! I’m Otto. I load the parcels and my Courier runs them to Mr. Cam’s Workshop. Best partner I ever had.':'Another fine day for parcels! Mind the Courier. He never slows down for anybody.',[['Work at the Help Desk',()=>{closeTalk();openDesk()}],['How does the route work?',route],['What is in the box?',inside]])
}
// The Sunspire chest. Opening it swings the lid up on its hinges, and the Sunspire charm rises out and flies to the
// trainer. After that the lid stays open. art/chest makes the model: joint 0 is the box, 1 the lid and 2 the charm.
const chestTime=3.3,chestYaw=-1.3;
let chestAt=null,chestSide=0;
const chestShowing=()=>chestAt!==null&&exploring&&clock-chestAt<chestTime;
const sunChestModel=()=>{const m=studioAssets.SunChest;return m?.texture||!studioAssets.PostTrunk.texture?m:(m.pack&&readyModel(m,true),m.texture?m:studioAssets.PostTrunk)};
function openChest(){
 chestAt=clock;keys.clear();
 const a=team[0];
 // The view cuts here, so the trainer can take a spot beside the lock, clear of the shop's low awning.
 const mark={x:sunChest.x+1.22*S(chestYaw+.55),z:sunChest.z+1.22*C(chestYaw+.55)};
 if(clearPath(mark.x,mark.z,.2))Object.assign(a,mark,{vx:0,vz:0});
 a.yaw=Math.atan2(sunChest.x-a.x,sunChest.z-a.z);
 // Look from the front, on whichever side the trainer is not standing.
 const from=Math.atan2(a.x-sunChest.x,a.z-sunChest.z),apart=v=>Math.abs(Math.atan2(S(v-from),C(v-from)));
 chestSide=[-.75,-.35,.1,.45].map(v=>chestYaw+v).sort((p,q)=>apart(q)-apart(p))[0]
}
// Anyone standing between the camera and the chest is left out of the shot, as in a conversation.
const blocksChest=p=>{
 if(!chestShowing())return false;
 const dx=p.x-sunChest.x,dz=p.z-sunChest.z,front=dx*S(chestSide)+dz*C(chestSide),side=Math.abs(dx*C(chestSide)-dz*S(chestSide));
 return front>.15&&side<1.7||Math.hypot(dx,dz)<.95
};
function closeChestShow(){chestAt=clock-chestTime}
// Any key ends the show once the charm is out. Until then, held keys wait.
function stepChest(){
 if(!chestShowing())return;
 if(keys.size&&clock-chestAt>1.1)return closeChestShow();
 keys.clear()
}
// Lid angle and charm for a moment t seconds after opening.
function chestPose(t){
 if(!progress.has('sun-chest'))return {lid:0,rise:0,turn:0,size:1,fly:0};
 if(t>=chestTime||chestAt===null)return {lid:1.78,rise:0,turn:0,size:0,fly:1};
 if(still())return {lid:1.78,rise:.62,turn:0,size:t<2.6?1:0,fly:0};
 // The latch gives, the lid swings past its stop and settles back.
 const jolt=.05*S(Math.PI*smooth(t,.10,.30)),swing=smooth(t,.30,.80),rock=t>.80?Math.exp(-(t-.80)*6)*S((t-.80)*17)*.11:0;
 const up=smooth(t,.55,1.45),fly=smooth(t,2.45,3.05);
 return {lid:jolt+1.78*swing**1.35+rock,rise:.62*up+.025*S((t-1.4)*3.2)*up*(1-fly),turn:tau*1.5*(1-(1-smooth(t,.55,2.1))**2)+.5*S(t*1.7)*up*(1-fly),size:(.72+.45*up)*(1-fly),fly}
}
const chestMatrix=new Float32Array(48);
function chestBones(){
 const m=studioAssets.SunChest,q=chestPose(clock-(chestAt??0));
 chestMatrix.set(identityBones.subarray(0,16));chestMatrix.set(rotation(...m.hinge,-q.lid,0,0),16);
 const [x,y,z]=m.charm,b=rotation(x,y,z,0,q.turn,0,1.5*q.rise);
 for(let c=0;c<3;c++)for(let r=0;r<3;r++)b[c*4+r]*=q.size;
 b[12]=x-(b[0]*x+b[4]*y+b[8]*z);b[13]=y+1.5*q.rise-(b[1]*x+b[5]*y+b[9]*z);b[14]=z-(b[2]*x+b[6]*y+b[10]*z);
 // On its way to the trainer, the charm leaves the chest behind.
 if(q.fly>0&&q.size>0){const a=team[0],dx=(a.x-sunChest.x)/.55,dz=(a.z-sunChest.z)/.55,c=C(chestYaw),s=S(chestYaw);b[12]+=(dx*c-dz*s)*q.fly;b[14]+=(dx*s+dz*c)*q.fly;b[13]+=.55*q.fly}
 chestMatrix.set(b,32);return chestMatrix
}
function chestView(){
 const a=team[0],near=.30;
 unit=Math.min(height*.37,width*.34);
 Object.assign(cam,{x:sunChest.x+(a.x-sunChest.x)*near,z:sunChest.z+(a.z-sunChest.z)*near,c:C(chestSide),s:S(chestSide),up:C(.34),down:S(.34),focus:.72,dist:cam.classic?0:height*1.11/unit})
}
// Warm light from inside and a few sparkles. Reduced motion keeps a steady glow.
function drawChestGlow(){
 if(!chestShowing())return;
 const t=clock-chestAt,calm=still(),q=chestPose(t),[x,y,p]=project(sunChest.x,sunChest.z,.42);if(!(p>0))return;
 const on=(calm?1:smooth(t,.42,.95))*(1-smooth(t,2.7,chestTime));if(on<=0)return;
 ctx.save();ctx.globalCompositeOperation='lighter';
 const [cx,cy]=project(sunChest.x,sunChest.z,.44+.82*q.rise),halo=(r,X,Y,k)=>{const g=ctx.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,'rgba(255,226,140,'+k+')');g.addColorStop(.45,'rgba(255,196,84,'+k*.35+')');g.addColorStop(1,'rgba(255,180,60,0)');ctx.fillStyle=g;ctx.fillRect(X-r,Y-r,2*r,2*r)};
 halo(p*.62,x,y,.42*on);halo(p*.46,cx,cy,.55*on*(1-q.fly));
 ctx.globalCompositeOperation='source-over';
 if(!calm)for(let i=0;i<11;i++){
  const life=(t*.62+i*.37)%1,born=smooth(t,.6,.9),w=i*2.4+t*.5,r=p*(.16+.30*((i*7)%5)/5),size=p*.034*S(Math.PI*life)*born*on*(1+.5*(i%3));
  if(size>.5)drawStar(x+r*C(w),y-p*(.05+.85*life),size,4,'#fff2b8','#ffc94d',.36,w)
 }
 ctx.restore()
}
