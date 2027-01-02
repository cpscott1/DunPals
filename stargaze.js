// Telescope walk in the Astrarium. The player pushes a long arm around the ring,
// and every quarter walked clicks the telescope to the next sky sign.
// The job lives in memory. Only the existing metAstronomer flag is saved.
const scopeSpot={x:islands[3][0],z:islands[3][1]},armReach=2.3,signReach=3.57;
const skySigns=['Star','Moon','Planet','Comet'];
// Signs stand north, east, south and west, one quarter turn apart.
const signSpots=skySigns.map((name,i)=>({name,x:scopeSpot.x+signReach*[0,1,0,-1][i],z:scopeSpot.z+signReach*[-1,0,1,0][i]}));
const skyTrips=[{to:1,name:'Comet',from:'Star',quarters:3},{to:2,name:'Moon',from:'Comet',quarters:2},{to:3,name:'Moon',from:'Moon',quarters:4}];
let gazing=null,scopeTurn=0;
// Walk around the round dial and sign posts instead of stopping dead against them.
const roundProps=[{...scopeSpot,r:1.2},...signSpots.map(p=>({...p,r:.2}))];
function slipRound(p,dx,dz,pad){
 const go=Math.hypot(dx,dz);
 for(const q of roundProps){
  const x=p.x-q.x,z=p.z-q.z,d=Math.hypot(x,z),gap=q.r+pad+.002;
  if(d>gap+.08||x*dx+z*dz>=0)continue;
  const at=Math.atan2(x,z)+((dx*z-dz*x)>=0?1:-1)*.8*go/gap;
  return {x:q.x+Math.max(d,gap)*Math.sin(at),z:q.z+Math.max(d,gap)*Math.cos(at)}
 }
 return null
}
const astronomer=()=>people.find(p=>p.id==='Astronomer');
const quarterWord=n=>n+' quarter turn'+(n===1?'':'s');
function startGazing(){
 closeTalk();
 // With one star home, the telescope already points at the Comet.
 const trip=half(3)?1:0,turn=trip?skyTrips[0].quarters:0;
 gazing={trip,turn,goal:turn+skyTrips[trip].quarters,clicks:0,held:false,lock:0,grabAt:-9,done:false};
 pin='Astronomer';mark('job:Astronomer');say('Head to the long arm on the telescope.',4)
}
// Stand just behind the arm, on its counterclockwise side.
function armSpot(turn=gazing.turn){const t=turn*tau/4-.2;return {x:scopeSpot.x+armReach*S(t),z:scopeSpot.z-armReach*C(t)}}
function scopeGoal(){
 if(gazing.done)return {...astronomer(),label:'Tell the Astronomer'};
 if(!gazing.held)return {...armSpot(),i:3,label:'Push the telescope arm'};
 return {...signSpots[gazing.goal%4],i:3,label:'Turn to the '+skyTrips[gazing.trip].name}
}
function scopeNear(a){
 if(!gazing||gazing.done)return null;
 return gazing.held?{i:3,scope:true,verb:'Let go'}:distance(a,armSpot())<1.1?{i:3,scope:true,verb:'Push the arm'}:null
}
function grabArm(){
 if(gazing.held)return letGo();
 gazing.held=true;gazing.grabAt=clock;cam.angle=Math.atan2(S(cam.angle),C(cam.angle));
 say('Hold any move key to walk the arm around.',4)
}
function letGo(){if(gazing)gazing.held=false}
function scopeStatus(a){
 if(!gazing||district(a.x,a.z)!==3)return null;
 if(gazing.done)return 'Full circle! · '+jobNext(3);
 const trip=skyTrips[gazing.trip],left=trip.quarters-gazing.clicks;
 return (gazing.trip===2?'All the way around to the Moon':'Go to the '+trip.name)+' · '+quarterWord(gazing.clicks)+' walked · '+left+' more'
}
// Replaces free movement while the trainer holds the arm. Any move key pushes clockwise.
function pushArm(p,dx,dz,dt){
 const g=gazing;if(!g?.held)return false;
 if(p.jumps||p.dodge){letGo();return false}
 if((dx||dz)&&clock>=g.lock){
  const before=g.turn,go=(down('ShiftLeft','ShiftRight')?2.8:down('KeyC')?1.12:1.85)*dt/armReach/(tau/4);
  g.turn=Math.min(g.goal,before+go);
  if(Math.floor(g.turn+1e-6)>Math.floor(before+1e-6)){
   g.clicks++;
   if(g.turn===g.goal)reachSign();else gameSound('near')
  }
 }
 const spot=armSpot(g.turn),k=1-Math.exp(-dt*18),at=g.turn*tau/4;
 p.x+=(spot.x-p.x)*k;p.z+=(spot.z-p.z)*k;p.vx=p.vz=0;
 const face=Math.atan2(C(at),S(at))-p.yaw;p.yaw+=Math.atan2(S(face),C(face))*(1-Math.exp(-dt*30));
 // Swing to a steady view from the south, where the whole dial is clear of the tower.
 if(!cam.classic&&!still()&&clock<g.grabAt+1.4)cam.angle*=Math.exp(-dt*4);
 return true
}
function reachSign(){
 const g=gazing,trip=skyTrips[g.trip],next=skyTrips[g.trip+1];
 if(!next){
  g.done=true;g.held=false;pin='Astronomer';gameSound('quest');
  const won=reveal(3,2,{...signSpots[trip.to],y:1.2});
  return say('Full circle! You’re back at the Moon'+(won?', and there’s the second star':'')+'. '+jobNext(3)+'.',5)
 }
 gameSound('item');
 g.trip++;g.clicks=0;g.goal+=next.quarters;g.lock=clock+.7;
 const won=g.trip===1&&reveal(3,1,{...signSpots[trip.to],y:1.2});
 say(trip.name+'! '+(won?'You caught a beacon star! ':'')+quarterWord(trip.quarters)+' from the '+trip.from+'. '+(next.quarters===4?'Now go all the way around to the Moon again.':'Next, turn to the '+next.name+'.'),5)
}
function meetAstronomer(p){
 const flag='met'+p.id;
 if(gazing&&!gazing.done)return talk(p.npc,'Next stop is the '+skyTrips[gazing.trip].name+'. Push the long arm and count the clicks!',[['Track the telescope',()=>follow(p.id)],['Start over',startGazing]]);
 if(!gazing){
  if(progress.has(flag))return talk(p.npc,'Welcome back! '+residentHint(p),[['Stargaze again',startGazing]]);
  return talk(p.npc,jobAsk(3)||'My telescope clicks once every quarter turn, always clockwise. Can you and '+adventureName(team[0].id)+' walk it around the sky?',[['Let’s stargaze',startGazing]])
 }
 const ask=()=>talk(p.npc,'You went from the Moon all the way back to the Moon! How many quarter turns make a full circle?',['Two','Three','Four'].map((word,i)=>[word,()=>{
  if(i!==2)return talk(p.npc,'Not yet. Start at the Moon and count one click for each sign: Planet, Comet, Star, Moon.',[['Try again',ask]]);
  mark(flag);if(pin===p.id)pin=null;gazing=null;
  talk(p.npc,'You got it! Four quarter turns make a full circle. '+residentHint(p),[])
 }]),'letters');
 ask()
}
function stepScope(dt){
 if(gazing?.held&&district(team[0].x,team[0].z)!==3)letGo();
 // The arm rests on the Star until the job is done, then on the Moon.
 const rest=gazing?gazing.turn:progress.has('metAstronomer')?1:0;
 let gap=(rest-scopeTurn)%4;if(gap>2)gap-=4;if(gap<-2)gap+=4;
 scopeTurn+=gap*(still()?1:1-Math.exp(-dt*(gazing?.held?30:4)))
}
// Rotating props keep their normals, so the sun stays put while they turn.
function turnMesh(build){
 const P=[],N=[],K=[];
 const corner=(p,n,c)=>{P.push(...p);N.push(...n);K.push(...c)};
 // Profile of [distance, radius] pairs turned around an axis. One color per segment.
 const revolve=(o,axis,profile,colors,sides=20,round=null)=>{
  const a=unit3(axis),flat=Math.hypot(a[0],a[2]),U=flat<.01?[1,0,0]:[a[2]/flat,0,-a[0]/flat];
  const V=[a[1]*U[2]-a[2]*U[1],a[2]*U[0]-a[0]*U[2],a[0]*U[1]-a[1]*U[0]];
  for(let s=0;s<profile.length-1;s++){
   const [l,r]=profile[s],[m,q]=profile[s+1],color=Array.isArray(colors[0])?colors[s]:colors;
   const at=(d,w,j)=>{const t=j*tau/sides;return o.map((v,i)=>v+a[i]*d+w*(U[i]*C(t)+V[i]*S(t)))};
   const out=j=>{const t=j*tau/sides;return unit3(U.map((v,i)=>(v*C(t)+V[i]*S(t))*(m-l)-a[i]*(q-r)))};
   const point=(d,w,j)=>{const p=at(d,w,j);corner(p,round?unit3(p.map((v,i)=>v-round[i])):out(j),color)};
   for(let j=0;j<sides;j++){
    if(r>.002){point(l,r,j);point(m,q,j);point(l,r,j+1)}
    if(q>.002){point(l,r,j+1);point(m,q,j);point(m,q,j+1)}
   }
  }
 };
 const facet=(A,B,D,color,out)=>{
  let n=unit3([(B[1]-A[1])*(D[2]-A[2])-(B[2]-A[2])*(D[1]-A[1]),(B[2]-A[2])*(D[0]-A[0])-(B[0]-A[0])*(D[2]-A[2]),(B[0]-A[0])*(D[1]-A[1])-(B[1]-A[1])*(D[0]-A[0])]);
  if(n[0]*out[0]+n[1]*out[1]+n[2]*out[2]<0)n=n.map(k=>-k);
  for(const p of [A,B,D])corner(p,n,color)
 };
 // A closed tube with a varying radius, given its center line in the XY plane.
 const tube=(center,radius,along,around,color)=>{
  const at=(i,j)=>{
   const t=i/along,[x,y,z]=center(t),[a,b]=center(t+.001),[c,d]=center(t-.001),m=Math.hypot(a-c,b-d),w=j*tau/around;
   const n=[(b-d)/m*C(w),(c-a)/m*C(w),S(w)],r=radius(t);
   return [[x+r*n[0],y+r*n[1],z+r*n[2]],n]
  };
  for(let i=0;i<along;i++)for(let j=0;j<around;j++)for(const [e,f] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])corner(...at(i+e,j+f),color)
 };
 build({revolve,facet,tube});
 const m={P,N,K,count:P.length/3,out:new Float32Array(P.length/3*7),vao:gl.createVertexArray(),buffer:gl.createBuffer(),key:null};
 gl.bindVertexArray(m.vao);gl.bindBuffer(gl.ARRAY_BUFFER,m.buffer);propAttributes();
 return m
}
function putTurned(m,x,y,z,yaw){
 const key=yaw.toFixed(3);
 if(key!==m.key){
  m.key=key;
  const c=C(yaw),s=S(yaw),{P,N,K,out}=m;
  for(let i=0,j=0;i<P.length;i+=3,j+=7){
   const nx=N[i]*c-N[i+2]*s,nz=N[i]*s+N[i+2]*c;
   const light=.62+.5*Math.max(0,nx*propSun[0]+N[i+1]*propSun[1]+nz*propSun[2]);
   out[j]=P[i]*c-P[i+2]*s;out[j+1]=P[i+1];out[j+2]=P[i]*s+P[i+2]*c;
   for(let k=0;k<3;k++)out[j+3+k]=Math.min(1,K[i+k]*light);
   out[j+6]=.2
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,m.buffer);gl.bufferData(gl.ARRAY_BUFFER,out,gl.DYNAMIC_DRAW)
 }
 putProp(m,x,y,z)
}
let scopeParts=null;
function buildScope(){
 const navy=[.15,.18,.4],tube=[.23,.27,.52],gold=[.96,.72,.27],marble=[.86,.84,.92],lens=[.35,.92,.95],wood=[.5,.33,.2],up=[0,1,0];
 const parts={};
 parts.dial=turnMesh(({revolve})=>{
  revolve([0,0,0],up,[[0,1.2],[.07,1.2],[.095,1.12],[.08,1.09]],gold,48);
  revolve([0,.08,0],up,[[0,1.1],[0,.001]],marble,48);
  for(let i=0;i<4;i++)revolve([.94*S(i*tau/4),.08,-.94*C(i*tau/4)],up,[[0,.08],[.03,.065],[.03,.001]],navy,14);
  revolve([0,.08,0],up,[[0,.39],[.09,.39],[.16,.23],[.25,.15],[.83,.127],[.92,.196],[1.01,.196],[1.03,.001]],navy,24);
  revolve([0,.08,0],up,[[.31,.15],[.33,.185],[.37,.185],[.4,.14]],gold,24);
  revolve([0,.08,0],up,[[.91,.19],[.93,.225],[.99,.225],[1.01,.19]],gold,24)
 });
 // Tube, side wheel and push arm all face north at turn zero.
 parts.scope=turnMesh(({revolve})=>{
  const tilt=.42,s=1.15,o=[0,.08+1.08*s,0],scale=list=>list.map(([a,b])=>[a*s,b*s]);
  revolve(o,[0,S(tilt),-C(tilt)],scale([[-.66,.001],[-.66,.07],[-.5,.07],[-.5,.1],[-.12,.1],[-.12,.135],[-.04,.135],[-.04,.15],[.52,.17],[.52,.205],[.62,.205],[.62,.17],[.8,.19],[.8,.225],[.92,.235],[.92,.19],[.87,.001]]),
   [gold,gold,gold,tube,gold,gold,gold,tube,gold,gold,gold,tube,gold,gold,gold,lens],24);
  revolve([.17,o[1]-.05,0],[1,0,0],scale([[0,.05],[.07,.05],[.07,.12],[.1,.12],[.1,.001]]),gold);
  revolve([0,.76,-.12],[0,0,-1],[[0,.075],[.18,.075],[.18,.045],[2.12,.04],[2.12,.075],[2.24,.075],[2.24,.001]],[gold,gold,wood,gold,gold,gold]);
  // Crossbar at hand height.
  revolve([-.34,.8,-2.12],[1,0,0],[[0,.001],[0,.05],[.12,.05],[.12,.034],[.56,.034],[.56,.05],[.68,.05],[.68,.001]],[gold,gold,gold,wood,gold,gold,gold])
 });
 const ball=(revolve,x,y,r,color)=>revolve([x,y,0],up,Array.from({length:11},(_,i)=>{const a=(i/10-.5)*Math.PI;return [r*S(a),Math.max(.001,r*C(a))]}),color,18,[x,y,0]);
 const r=.36;
 parts.signs=skySigns.map((_,i)=>turnMesh(({revolve,facet,tube})=>{
  const h=i?.46:1.1,y=h+.03+r*1.15;
  revolve([0,0,0],up,[[0,.21],[.06,.21],[.1,.13],[h-.05,.1],[h-.02,.15],[h+.02,.15],[h+.03,.001]],navy,18);
  revolve([0,0,0],up,[[h-.03,.15],[h-.01,.17],[h+.01,.17],[h+.03,.15]],gold,18);
  if(i===0){
   const tip=j=>{const q=(j%2?.45:1)*r*1.05,a=j*tau/10;return [q*S(a),y+q*C(a)]},color=[1,.82,.3];
   for(let j=0;j<10;j++){
    const [a,b]=tip(j),[c,d]=tip(j+1);
    for(const f of [-1,1])facet([0,y,f*.12],[a,b,f*.035],[c,d,f*.035],color,[0,0,f]);
    const out=[a+c,b+d-2*y,0];facet([a,b,-.035],[c,d,-.035],[c,d,.035],color,out);facet([a,b,-.035],[c,d,.035],[a,b,.035],color,out)
   }
  }
  if(i===1)tube(t=>{const a=(t-.5)*4.3+Math.PI;return [r*(.72*C(a)+.22),y+r*.72*S(a),0]},t=>r*(.36*Math.max(0,C((t-.5)*Math.PI))+.01),24,12,[1,.96,.8]);
  if(i===2){
   ball(revolve,0,y,r*.66,[.95,.52,.62]);
   revolve([0,y,0],[.22,.86,.46],[[-.012,r*.88],[-.012,r*1.22],[.012,r*1.22],[.012,r*.88]],[1,.83,.5],32)
  }
  if(i===3){
   revolve([r*.35,y-r*.2,0],[-1,.6,0],[[0,r*.5],[r*.6,r*.4],[r*2.1,.004]],[[.5,.88,1],[.32,.66,.98]]);
   ball(revolve,r*.42,y-r*.24,r*.6,[.88,.99,1])
  }
 }));
 const ring=(size,color)=>turnMesh(({revolve})=>revolve([0,0,0],up,[[0,size],[.012,size-.005],[.012,size-.06],[0,size-.065]],color,36));
 parts.goal=ring(.5,[.45,.95,.85]);parts.stand=ring(.5,[1,.8,.3]);
 // Three clockwise arrows per quarter.
 parts.arrow=turnMesh(({facet})=>{
  const y=.012,z=-armReach-.12;
  for(const f of [-1,1]){
   facet([.13,y,z],[-.09,y,z+f*.17],[-.02,y,z],[.45,.95,.85],[0,1,0])
  }
 });
 parts.arrows=Array.from({length:12},()=>({...parts.arrow,out:new Float32Array(parts.arrow.out.length),vao:gl.createVertexArray(),buffer:gl.createBuffer(),key:null}));
 for(const m of parts.arrows){gl.bindVertexArray(m.vao);gl.bindBuffer(gl.ARRAY_BUFFER,m.buffer);propAttributes()}
 return parts
}
function drawScope(){
 if(!exploring||distance(team[0],scopeSpot)>24)return;
 scopeParts??=buildScope();
 const {x,z}=scopeSpot,g=gazing,active=g&&!g.done;
 putTurned(scopeParts.dial,x,.02,z,0);
 putTurned(scopeParts.scope,x,.02,z,(scopeTurn%4+4)%4*tau/4);
 // Signs turn to face the camera, so each shape reads from every side.
 const face=-Math.round(Math.atan2(cam.s,cam.c)*50)/50;
 signSpots.forEach((p,i)=>{
  putTurned(scopeParts.signs[i],p.x,.02,p.z,face);
  if(active&&g.goal%4===i)putTurned(scopeParts.goal,p.x,.045,p.z,0)
 });
 if(!active)return;
 for(let i=0;i<12;i++){
  // Show only the stretch that is still ahead on this trip.
  let at=(i+.5)/3;while(at<g.turn+.14)at+=4;
  if(at<g.goal)putTurned(scopeParts.arrows[i],x,.05,z,(i+.5)/3*tau/4)
 }
 if(!g.held&&!conversationFocus){const p=armSpot();putTurned(scopeParts.stand,p.x,.045,p.z,0)}
}
