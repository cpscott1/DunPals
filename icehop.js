// Ice hop in Frostveil. Numbered floes cross the pond in five pairs.
// Players aim at one of the next two floes and jump on the one that fits the pattern.
// The job lives in memory. Only the existing metAttendant flag is saved.
const floeTop=.2,floeColumns=[-.35,.72,1.74,2.98,4.02],floeReach=.44;
// Floes 0 to 4 are the row beside the pier. Floes 5 to 9 are the row by the snow.
const floes=Array.from({length:10},(_,i)=>({x:floeColumns[i%5],z:i<5?23.68:22.86+.06*(i%2)}));
const hopShores=[{x:-1.35,z:23.3},{x:5.15,z:22.8}];
// Each step is [number beside the pier, number by the snow]. The second trip runs back west.
const hopTrips=[{by:2,steps:[[2,3],[5,4],[6,7],[9,8],[10,11]]},{by:3,steps:[[3,4],[6,5],[8,9],[12,11],[14,15]]}];
let hopping=null,icePitch=null;
const attendant=()=>people.find(p=>p.id==='Attendant');
const hopStart=()=>hopShores[hopping.trip],hopEnd=()=>hopShores[1-hopping.trip];
const floeAt=(trip,step,row)=>(trip?4-step:step)+5*row;
const hopAnswer=(trip,step)=>hopTrips[trip].by*(step+1);
const goodRow=(trip,step)=>hopTrips[trip].steps[step].indexOf(hopAnswer(trip,step));
const floeNumber=(trip,i)=>hopTrips[trip].steps[trip?4-i%5:i%5][i<5?0:1];
// Where the trainer waits: the shore, or the last floe that fit.
function hopSpot(){const g=hopping;return g.step?floes[floeAt(g.trip,g.step-1,goodRow(g.trip,g.step-1))]:hopStart()}
function startHopping(){
 closeTalk();
 // With one shard home, the trip across is done. Start on the far bank.
 hopping={trip:half(4)?1:0,step:0,miss:0,help:false,held:false,aim:null,move:null,next:null,sunk:null,grabAt:-9,done:false};
 pin='Attendant';mark('job:Attendant');say(hopping.trip?'Head to the far bank. Count by 3s to come back.':'Head to the snowy bank beside the first two floes.',4)
}
function hopGoal(){
 if(hopping.done)return {...attendant(),label:'Tell the Pier Attendant'};
 return {...(hopping.held?hopEnd():hopStart()),i:4,label:hopping.held?'Count by '+hopTrips[hopping.trip].by+'s across the ice':'Start the ice hop'}
}
function hopNear(a){
 if(!hopping||hopping.done)return null;
 return hopping.held?{i:4,hop:true,verb:'Stop hopping'}:distance(a,hopStart())<1.1?{i:4,hop:true,verb:'Start hopping'}:null
}
function toggleHop(){
 const g=hopping;
 if(!g.held){
  // Remember the player's own view, even if the last swing back is still easing.
  const easing=icePitch&&clock<icePitch.until,own=easing?icePitch:{from:cam.pitch,wide:cam.zoom};
  Object.assign(g,{held:true,aim:null,move:null,next:null,step:0,grabAt:clock});icePitch={from:own.from,to:.82,wide:own.wide,zoom:Math.min(own.wide,.8),until:clock+1.4};cam.angle=Math.atan2(S(cam.angle),C(cam.angle));
  return say('Count by '+hopTrips[g.trip].by+'s. Aim with W or S, then press Space to hop.',5)
 }
 if(g.move||g.next)return;
 if(!g.step)return endHop();
 beginHop({x:hopSpot().x,z:22.05},'leave')
}
function dropHop(){if(hopping)endHop(),Object.assign(hopping,{move:null,next:null,sunk:null,aim:null,step:0})}
function hopStatus(a){
 const g=hopping;
 if(!g||district(a.x,a.z)!==4)return null;
 if(g.done)return 'Both trips done! · '+jobNext(4);
 const by=hopTrips[g.trip].by,seen=Array.from({length:g.step},(_,i)=>by*(i+1));
 return 'Count by '+by+'s · '+[...seen,'?'].join(', ')+(g.held?' · W or S to aim · Space to hop':' · Trip '+(g.trip+1)+' of 2')
}
function beginHop(to,kind,row=null){
 const g=hopping,a=team[0];
 g.move={from:{x:a.x,z:a.z},to,kind,row,time:0};g.aim=null;
 a.jumps=0;jump(a);a.vy=6.5
}
// Release the trainer and ease the camera back to the player's own tilt.
function endHop(){
 if(!hopping.held)return;
 hopping.held=false;if(icePitch)icePitch={...icePitch,to:icePitch.from,zoom:icePitch.wide,until:clock+1.4};
 if(escort)escort.path=[]
}
// Space belongs to the ice while the trainer is hopping.
function hopJump(a){
 const g=hopping;if(!g?.held||a!==team[0])return false;
 if(g.move||g.next||a.jumps)return true;
 if(g.aim===null)say('Pick a floe first. W aims at the snow side and S at the pier side.',3);
 else beginHop(floes[floeAt(g.trip,g.step,g.aim)],'floe',g.aim);
 return true
}
function landHop(){
 const g=hopping,{kind,row}=g.move;g.move=null;
 if(kind==='leave'){endHop();g.step=0;return}
 if(kind==='back')return;
 if(kind==='shore'){
  if(g.trip){g.done=true;endHop();pin='Attendant';gameSound('quest');const won=reveal(4,2,{x:team[0].x,y:.3,z:team[0].z});return say('You made it both ways'+(won?', and found the second shard':'')+'! '+jobNext(4)+'.',5)}
  g.trip=1;g.step=0;g.miss=0;g.help=false;gameSound('item');
  const won=reveal(4,1,{x:team[0].x,y:.3,z:team[0].z});
  return say('Across! '+(won?'A beacon shard was in the snow! ':'')+'The floes have new numbers. Now count by 3s to get back.',5)
 }
 const want=hopAnswer(g.trip,g.step),by=hopTrips[g.trip].by;
 if(row===goodRow(g.trip,g.step)){
  g.step++;g.miss=0;g.help=false;gameSound('near');
  if(g.step===5)g.next={at:clock+.4,to:hopEnd(),kind:'shore'};
  return
 }
 g.miss++;
 const got=hopTrips[g.trip].steps[g.step][row];
 g.sunk={i:floeAt(g.trip,g.step,row),at:clock};gameSound('impact');
 g.next={at:clock+.65,to:hopSpot(),kind:'back'};
 say(g.step?got+' is '+(got-want+by)+' more than '+(want-by)+'. Count up by '+by+'.':'Start with '+by+', since we’re counting by '+by+'s.',4)
}
// Replaces free movement while the trainer is on the ice. The jump itself uses normal physics.
function stepHop(p,dx,dz,dt){
 const g=hopping;if(!g?.held)return false;
 p.dodge=0;p.vx=p.vz=0;
 let face=null;
 if(g.move){
  const m=g.move,k=Math.min(1,(m.time+=dt)/.5);
  p.x=m.from.x+(m.to.x-m.from.x)*k;p.z=m.from.z+(m.to.z-m.from.z)*k;
  face=[m.to.x-m.from.x,m.to.z-m.from.z];
  if(k===1&&!p.jumps)landHop()
 }else{
  if(g.next){if(clock>=g.next.at){const n=g.next;g.next=null;beginHop(n.to,n.kind)}}
  else{
   const spot=hopSpot(),k=1-Math.exp(-dt*16);p.x+=(spot.x-p.x)*k;p.z+=(spot.z-p.z)*k;
   const choices=[0,1].map(row=>floes[floeAt(g.trip,g.step,row)]);
   if(dx||dz){
    const fit=choices.map(q=>((q.x-spot.x)*dx+(q.z-spot.z)*dz)/Math.hypot(q.x-spot.x,q.z-spot.z)/Math.hypot(dx,dz));
    if(Math.max(...fit)>-.35)g.aim=fit[1]>fit[0]?1:0
   }
   const q=g.aim===null?null:choices[g.aim];
   face=q?[q.x-spot.x,q.z-spot.z]:[(choices[0].x+choices[1].x)/2-spot.x,0]
  }
 }
 if(face){const turn=Math.atan2(face[0],face[1])-p.yaw;p.yaw+=Math.atan2(S(turn),C(turn))*(1-Math.exp(-dt*22))}
 // Face the floes from the pier side, so the numbers read upright.
 if(!cam.classic&&!still()&&clock<g.grabAt+1.4)cam.angle*=Math.exp(-dt*4);
 return true
}
function stepIce(dt){
 const g=hopping;
 if(icePitch&&!cam.classic&&!still()&&clock<icePitch.until){const k=1-Math.exp(-dt*4);cam.pitch+=(icePitch.to-cam.pitch)*k;cam.zoom+=(icePitch.zoom-cam.zoom)*k}
 if(g?.sunk&&clock>g.sunk.at+2.2)g.sunk=null;
 if(g?.held&&district(team[0].x,team[0].z)!==4)dropHop()
}
// The Pal hops to the snow and walks beside the trainer, clear of the numbers.
function icePal(a,dt){
 const p=escort;if(!hopping?.held||!p||p.hop)return false;
 const x=Math.max(-.5,Math.min(4.1,a.x+(hopping.trip?1.3:-1.3))),z=21.75;
 if(p.z>22.4){p.path=[];p.hop={x:p.x,z:p.z,target:{x,z},t:0};return false}
 const gap=Math.hypot(x-p.x,z-p.z),go=Math.min(gap,dt*Math.min(2.6,gap*4));
 if(gap>.02){p.x+=(x-p.x)/gap*go;p.z+=(z-p.z)/gap*go}
 const moving=gap>.08;p.path=[];p.speed=moving?go/dt:0;p.landing=Math.max(0,(p.landing||0)-dt);
 faceTrail(p,moving?{x,z}:a,dt,moving?14:7);
 p.stride=(p.stride+go*tau/1.4)%tau;p.walk+=((moving?.8:0)-p.walk)*(1-Math.exp(-18*dt));
 return true
}
// A wrong floe dips under the trainer, then floats back up.
function floeSink(i){
 const s=hopping?.sunk;if(s?.i!==i)return 0;
 const t=clock-s.at;return smooth(t,.1,.6)-smooth(t,1.4,2.1)
}
function floeFloor(x,z){
 if(z<22.3||z>24.15||x<-.9||x>4.6)return null;
 const i=floes.findIndex(f=>Math.hypot(x-f.x,(z-f.z)/.86)<floeReach*.94);
 return i<0?null:floeTop-.17*floeSink(i)
}
// Open water in the Frostveil pond. The pier and the shore stay walkable.
function onWater(x,z){
 return ((x-2.25)/3.4)**2+((z-25)/2.2)**2<1&&!(z>=24.16&&z<=25.64&&x>=-1.8735&&x<=2.5135)
}
// Follow the shoreline instead of stopping dead against it.
function slipWater(p,dx,dz){
 const r=q=>Math.sqrt(((q.x-2.25)/3.4)**2+((q.z-25)/2.2)**2);
 if(r(p)<1)return null;
 const nx=(p.x-2.25)/3.4**2,nz=(p.z-25)/2.2**2,n=Math.hypot(nx,nz)||1;
 const go=.8*Math.hypot(dx,dz)*(dx*nz-dz*nx>=0?1:-1);
 const q={x:p.x+go*nz/n,z:p.z-go*nx/n},out=Math.max(1,1.001/r(q));
 return {x:2.25+(q.x-2.25)*out,z:25+(q.z-25)*out}
}
function meetAttendant(p){
 const flag='met'+p.id;
 if(hopping&&!hopping.done)return talk(p.npc,'Trip '+(hopping.trip+1)+' counts by '+hopTrips[hopping.trip].by+'s. Any other floe will dip you in the pond!',[['Track the ice hop',()=>follow(p.id)],['Start over',startHopping]]);
 if(!hopping){
  if(progress.has(flag))return talk(p.npc,'Welcome back! '+residentHint(p),[['Hop again',startHopping]]);
  return talk(p.npc,jobAsk(4)||'I number the floes, but only some can hold you. Count by 2s going across, then by 3s coming back. Can you and '+adventureName(team[0].id)+' do it?',[['Let’s hop',startHopping]])
 }
 const ask=()=>talk(p.npc,'Coming back you landed on 3, 6, 9, 12 and 15. If I add one more floe, what number should it be?',[17,18,20].map(n=>[String(n),()=>{
  if(n!==18)return talk(p.npc,'Not yet. Start at 15 and count up by 3.',[['Try again',ask]]);
  mark(flag);if(pin===p.id)pin=null;hopping=null;
  talk(p.npc,'You got it! 15 + 3 = 18. '+residentHint(p),[])
 }]),'letters');
 ask()
}
let iceParts=null;
function buildIce(){
 const parts={},floe=(top,rim)=>turnMesh(({facet})=>{
  const at=(i,f,y)=>{const a=i*tau/9,r=floeReach*f*(1+.08*S(i*2.1));return [r*C(a),y,-r*.86*S(a)]};
  const band=(f,y,h,Y,color,up)=>{for(let i=0;i<9;i++){const a=at(i,f,y),b=at(i+1,f,y),c=at(i+1,h,Y),d=at(i,h,Y),out=up?[0,1,0]:[a[0]+b[0],.05,a[2]+b[2]];facet(a,b,c,color,out);if(h>.01)facet(a,c,d,color,out)}};
  band(1,.0,.96,.17,[.42,.72,.9]);band(.96,.17,.8,.2,rim,true);band(.8,.2,.001,.2,top,true)
 });
 parts.plain=floe([.86,.96,1],[1,1,1]);parts.good=floe([.62,.98,.9],[.45,.95,.85]);
 const strokes=[[[0,0],[1,0],[1,2],[0,2],[0,0]],[[.15,.4],[.6,0],[.6,2]],[[0,.25],[.25,0],[.8,0],[1,.3],[1,.75],[0,2],[1,2]],[[0,0],[1,0],[.45,.8],[1,1.1],[1,1.7],[.7,2],[0,1.9]],[[.7,2],[.7,0],[0,1.35],[1.05,1.35]],[[1,0],[.1,0],[0,.85],[.7,.8],[1,1.15],[1,1.65],[.7,2],[0,1.9]],[[.85,0],[.2,.7],[0,1.35],[.2,2],[.8,2],[1,1.5],[.8,1],[.1,1.1]],[[0,0],[1,0],[.4,2]],[[.5,.95],[.1,.6],[.2,0],[.8,0],[.9,.6],[.5,.95],[0,1.4],[.15,2],[.85,2],[1,1.4],[.5,.95]],[[.95,.7],[.3,1],[0,.6],[.2,0],[.8,0],[1,.5],[.8,1.3],[.4,2]]];
 parts.digits=strokes.map(line=>turnMesh(({facet})=>{
  const size=.17,wide=.17,ink=[.09,.16,.3],up=[0,1,0];
  for(let i=0;i<line.length-1;i++){
   const [a,b]=line[i],[c,d]=line[i+1],m=Math.hypot(c-a,d-b),e=(c-a)/m*wide,f=(d-b)/m*wide,P=(x,z)=>[(x-.5)*size,0,(z-1)*size];
   const q=[P(a-e-f,b-f+e),P(c+e-f,d+f+e),P(c+e+f,d+f-e),P(a-e+f,b-f-e)];
   facet(q[0],q[1],q[2],ink,up);facet(q[0],q[2],q[3],ink,up)
  }
 }));
 const ring=(size,color)=>turnMesh(({revolve})=>revolve([0,0,0],[0,1,0],[[0,size],[.012,size-.005],[.012,size-.05],[0,size-.055]],color,32));
 parts.choice=ring(.4,[1,.8,.3]);parts.aim=ring(.45,[.1,.62,.6]);parts.stand=ring(.5,[1,.8,.3]);
 return parts
}
function drawIce(){
 if(!exploring||distance(team[0],{x:1.8,z:23.3})>24)return;
 iceParts??=buildIce();
 const g=hopping,active=g&&!g.done,waiting=active&&g.held&&!g.move&&!g.next;
 floes.forEach((f,i)=>{
  const col=g?.trip?4-i%5:i%5,row=i<5?0:1;
  const good=active&&col<g.step&&row===goodRow(g.trip,col);
  const y=.01-.17*floeSink(i)+(still()?0:.008*S(clock*1.3+i*1.9));
  putTurned(good?iceParts.good:iceParts.plain,f.x,y,f.z,0);
  if(!active)return;
  const text=String(floeNumber(g.trip,i));
  [...text].forEach((ch,k)=>putTurned(iceParts.digits[ch],f.x+(k-(text.length-1)/2)*.225,y+.207,f.z,0));
  if(waiting&&col===g.step)putTurned(g.aim===row?iceParts.aim:iceParts.choice,f.x,y+.205,f.z,0)
 });
 if(active&&!g.held&&!conversationFocus){const p=hopStart();putTurned(iceParts.stand,p.x,.045,p.z,0)}
}
