const adventurePalHeight=.93;
// Residents keep their own progress, independent of the beacon campaign.
// The Winter Festival runs all year, because Frostveil is always snowy. These dates only decide the word Christmas.
function winterMarket(date){
 return date.getMonth()===11||(date.getMonth()===0&&date.getDate()<=6)
}
const people=[
 ['Nia','Nia',1,-2.51,3.95,1.55,'Repair the fountain'],
 ['Seller','Orchard Seller',0,-2.66,4.1,1.46,'Pack the harvest'],
 ['Apprentice','Foundry Apprentice',2,1.07,-2.49,1.51,'Sort the ore'],
 ['Astronomer','Astronomer',3,2.95,2.45,1.62,'Read the sky'],
 ['Attendant','Pier Attendant',4,-.62,4.32,1.54,'Check the pier'],
 ['Noelle','Noelle',1,3.53,-1.37,1.48,'Cocoa cart'],
 ['Nick','Nick',1,3.78,1.48,1.65,'Clockwork toys'],
 ['Holly','Holly',4,6.6,-1.06,1.32,'Winter festival']
].map(([id,npc,i,x,z,h,task])=>({id,npc,i,x:x+islands[i][0],z:z+islands[i][1],h,task,yaw:Math.atan2(-x,-z),near:false,wave:-10}))
// Each island story is optional. The first flag remembers the clue, the second
// preserves the resident's account even after the beacon quest is complete.
const islandStories=[
 {id:'petal-post',i:0,dx:-3.5,dz:.55,person:'Seller',title:'The petal post',
  clue:'Look for a folded petal on the path south of Petal House.',
  find:'A petal folded like an envelope! Inside is a tiny peach seed.',
  lore:'Before we had bridges, we sent seeds in folded petals. A good west wind could plant a whole orchard in Sunspire.'},
 {id:'four-knocks',i:1,dx:-4.65,dz:.5,person:'Nia',title:'Four knocks',
  clue:'Listen on the plaza between Beacon Hall and the fountain.',
  find:'A pipe under the stones taps four times. The last tap is barely a whisper.',
  lore:'My gran laid a pipe to each bridge. She tapped them every morning. If one went quiet, she knew where the frost had settled.'},
 {id:'last-shift',i:2,dx:-4.65,dz:.55,person:'Apprentice',title:'The last shift',
  clue:'Search the ground south of Brass Foundry, west of the rails.',
  find:'A brass token has a tiny paw print where the shift number should be.',
  lore:'That was our smallest cart driver! Cog Critter took the last shift so the apprentices could watch the sunset from the loading quay.'},
 {id:'wandering-star',i:3,dx:-1,dz:-3.6,person:'Astronomer',title:'The wandering star',
  clue:'Look between Star Archive and the great golden rings.',
  find:'A star chart shows a dotted trail that ends right here.',
  lore:'I spent a winter following that star. At dawn it landed on my telescope and yawned. I had mapped the nightly rounds of a Lantern Wisp.'},
 {id:'warm-thread',i:4,dx:-2.45,dz:.75,person:'Attendant',title:'The warm thread',
  clue:'Look for a blue thread on the path from Glacier Lodge toward the pier.',
  find:'A piece of blue wool holds three knots, each a little farther from the last.',
  lore:'In a whiteout we ran a wool line from the pier to the lodge. The knots get closer together on the way home. You could find the fire with your eyes shut.'}
].map(s=>({...s,x:islands[s.i][0]+s.dx,z:islands[s.i][1]+s.dz,
 resident:people.find(p=>p.id===s.person),key:'story:'+s.id,clueKey:'clue:'+s.id}));
function storyGoal(s){
 const seen=progress.has(s.clueKey),point=seen?s.resident:s;
 return {x:point.x,z:point.z,i:s.i,story:s,label:seen?'Ask '+s.resident.npc:s.title,
  hint:seen?'Bring the clue to '+s.resident.npc:s.clue}
}
function storyJournal(track){
 const count=islandStories.filter(s=>progress.has(s.key)).length;
 return '<details id="islandStories" '+(islandStories.some(s=>s.key===pin)?'open':'')+'><summary>Island stories · '+count+' / '+islandStories.length+'</summary>'+
 (count<islandStories.length?'<p>Optional · Find the sparkle, press E and bring the clue to a resident.</p>':'')+
 islandStories.map(s=>{
  const done=progress.has(s.key),found=progress.has(s.clueKey);
  return '<section>'+(done?'':track(s.key))+'<small>'+districts[s.i]+' · '+sites[s.i][0]+'</small><br><strong>'+(done?'✓ ':'')+s.title+'</strong><p>'+
   (done?s.resident.npc+': '+s.lore:found?s.find+' Ask '+s.resident.npc+'.':s.clue)+'</p></section>'
 }).join('')+'</details>'
}
function inspectStory(s){
 mark(s.clueKey);gameSound('near');
 // Keep the guide on a beacon quest or job that is already under way.
 if(pin===null&&!outer.some(i=>!lit(i)&&(found(i)||progress.has('talk'+i))))pin=s.key;
 say(s.find+' Ask '+s.resident.npc+'.',6)
}
function tellStory(s){
 speaker=s.resident;if(pin===s.key)pin=null;
 if(!progress.has(s.key)){mark(s.key);gameSound('quest')}
 storyTalk(s.resident.npc+' / '+s.title,s.lore+'<br><br>Quests · Island stories'+(winterReplay?' · Temporary replay':durable?' · Saved':' · Session only'),[])
}
// Jobs live in memory. After a reload, say what happened and point back to the resident.
const jobNames={Seller:'peach packing',Apprentice:'ore loading',Astronomer:'telescope walk',Attendant:'ice hop'};
function jobReminder(){
 const live={Seller:packing,Apprentice:loading,Astronomer:gazing,Attendant:hopping};
 const id=Object.keys(jobNames).find(k=>progress.has('job:'+k)&&!live[k]);
 if(!id)return;
 for(const k of Object.keys(jobNames))if(!live[k])progress.delete('job:'+k);
 mark('partner:'+savedPal());
 pin=id;
 say('Your '+jobNames[id]+' reset when the game closed. Talk to the '+people.find(p=>p.id===id).npc+' to start again, or press Q to change goals.',7)
}
const helperCog={x:-2.63,z:4.96,npc:'Cog Critter'};
// Nia and Mr. Cam share one timetable, so their routes never cross mid-walk.
// Each row waits for both arrivals plus its hold before the next one starts.
const courtStops={
 fountain:{x:-2.51,z:3.95,look:[-4.58,4.58],work:1},
 spout:{x:-3.05,z:2.75,look:[-4.58,4.58],work:1},
 market:{x:2.1,z:-.3,look:[5.08,-3.27],work:.6},
 lawn:{x:-.6,z:5.2,look:[-.2,9]},
 workshop:{x:1.54,z:3.54,look:[0,0]},
 crate:{x:4.35,z:2.95,look:[5.32,2.57],work:1},
 check:{x:-1.3,z:3.3,look:[-4.58,4.58]}
};
const repairDay=[['fountain','workshop',12],['spout','workshop',9],['fountain','crate',12],['spout','crate',8]];
const crewDay=[['fountain','workshop',12],['market','crate',12],['lawn','crate',11],['fountain','check',12]];
const courtWalk=.82;
let courtBeat=0,courtHold=0,courtPlan=repairDay;
function resetCourt(){
 // A job in progress waits through menus and battles. A new save starts clean.
 if(!hasJourney())packing=loading=gazing=hopping=null;
 if(packing)packing.moving=null;
 settleLoading();letGo();dropHop();
 courtBeat=courtHold=0;courtPlan=progress.has('crew-friend')?crewDay:repairDay;
 for(const [p,name] of [[people[0],'fountain'],[camGuide,'workshop']]){
  const {x,z,look}=courtStops[name];
  Object.assign(p,{x,z,yaw:Math.atan2(look[0]-x,look[1]-z),stop:name,stride:0,walk:0,busy:0})
 }
 Object.assign(keepers[1],lyraHome,{yaw:camGuide.yaw,motion:0,phase:0})
}
function stepCourtier(p,name,dt){
 const goal=courtStops[name],a=team[0],pal=escort;
 const dx=goal.x-p.x,dz=goal.z-p.z,d=Math.hypot(dx,dz);
 // Stop and face the player. Give a Pal on the path room to clear.
 const greeting=distance(p,a)<1.9;
 const blocked=pal&&distance(p,pal)<.8&&(pal.x-p.x)*dx+(pal.z-p.z)*dz>0;
 const moving=d>.03&&!greeting&&!blocked&&!still();
 p.walk=(p.walk||0)+(Number(moving)-(p.walk||0))*(1-Math.exp(-dt*7));
 const aim=greeting?[a.x-p.x,a.z-p.z]:d>.03?[dx,dz]:[goal.look[0]-p.x,goal.look[1]-p.z];
 const turn=Math.atan2(aim[0],aim[1])-p.yaw,delta=Math.atan2(S(turn),C(turn));
 p.yaw+=delta*(1-Math.exp(-dt*6));
 if(moving&&Math.abs(delta)<1){
  const go=Math.min(d,courtWalk*dt*p.walk);
  p.x+=dx/d*go;p.z+=dz/d*go;p.stride=(p.stride||0)+go*4.7
 }
 p.stop=d<=.03?name:null;
 p.busy=(p.busy||0)+((p.stop&&!greeting&&!still()?goal.work||0:0)-(p.busy||0))*(1-Math.exp(-dt*4));
 return !!p.stop
}
function stepCourt(dt){
 const [nia,cam,hold]=courtPlan[courtBeat];
 const here=[stepCourtier(people[0],nia,dt),stepCourtier(camGuide,cam,dt)].every(Boolean);
 stepLyra(dt);
 if(!here||still())return;
 // A finished repair changes the timetable once both are home.
 const day=progress.has('crew-friend')?crewDay:repairDay;
 if((courtHold+=dt)<hold)return;
 courtHold=0;courtBeat=(courtBeat+1)%courtPlan.length;
 if(courtBeat===0)courtPlan=day;
 else if(day!==courtPlan){courtPlan=day;courtBeat=0}
}
// Every named Pal on the map belongs to a neighbor and stands with them. The person does the talking.
const hosts=['Seller',null,'Apprentice','Astronomer','Attendant'].map(id=>people.find(p=>p.id===id)||camGuide);
const hostName=i=>i===1?'Mr. Cam':'the '+hosts[i].npc;
// How far each Pal stands around from the way their person faces.
[1.88,0,1.32,-1.27,-1.3].forEach((turn,i)=>{
 if(i===1)return;
 const p=hosts[i],a=p.yaw+turn,far=i?1.1:.95;
 Object.assign(keepers[i],{x:p.x+far*Math.sin(a),z:p.z+far*Math.cos(a),yaw:p.yaw})
});
const hostPal=p=>p===camGuide?keepers[1]:keepers[hosts.indexOf(p)];
// Lyra floats along beside Mr. Cam as he makes his rounds.
const lyraHome={x:.62,z:3.95};
function stepLyra(dt){
 const l=keepers[1],dx=camGuide.x-l.x,dz=camGuide.z-l.z,d=Math.hypot(dx,dz)||.01,follow=still()?0:Math.min(Math.max(0,d-1.05),1.4*dt);
 let go=follow;
 l.x+=dx/d*follow;l.z+=dz/d*follow;
 // When he turns back her way, she drifts around his shoulder instead of blocking him.
 if(d<.95&&!still()){
  const c=C(camGuide.yaw),n=S(camGuide.yaw),near=-dx*c+dz*n>=0?1:-1;
  for(const side of [near,-near]){
   let vx=side*c-.7*dx/d,vz=-side*n-.7*dz/d;const v=Math.hypot(vx,vz)||1,x=l.x+vx/v*1.5*dt,z=l.z+vz/v*1.5*dt;
   if(clearPath(x,z,.25)&&ground(x,z)&&Math.hypot(camGuide.x-x,camGuide.z-z)>d-.002){l.x=x;l.z=z;go=1.5*dt;break}
  }
 }
 l.motion=(l.motion||0)+(Math.min(1,go/dt/courtWalk||0)*.7-(l.motion||0))*(1-Math.exp(-dt*6));l.phase=(l.phase||0)+go*5;
 const turn=(follow>.001?Math.atan2(dx,dz):camGuide.yaw)-l.yaw;l.yaw+=Math.atan2(S(turn),C(turn))*(1-Math.exp(-dt*5))
}
const activeJob=p=>({Seller:packing,Apprentice:loading,Astronomer:gazing,Attendant:hopping})[p.id];
// A neighbor on an unlit island asks for help with the beacon first, then talks about their own job.
function visit(p){
 const i=p.i;speaker=p;
 if(hosts[i]!==p)return meet(p);
 if(lit(i)&&!keeperMet(i))logPal(sites[i][2],true);
 const clue=islandStories.some(s=>s.resident===p&&progress.has(s.clueKey)&&!progress.has(s.key));
 const ready=!lit(i)&&found(i)===2&&!activeJob(p)&&!clue;
 if(ready&&progress.has('talk'+i))return talk(p.npc,'You have both '+sites[i][3]+'! Take them to '+sites[i][0]+' and light our beacon.',[[p.task,()=>meet(p)]]);
 if(lit(i)||progress.has('talk'+i)||activeJob(p)||clue)return meet(p);
 logPal(sites[i][2],true);
 if(i===0)askPetals();else introduceKeeper(i)
}
// Until the beacon is lit, they can repeat where to look.
function beaconHelp(p){
 const i=p.i;if(hosts[i]!==p||lit(i)||!progress.has('talk'+i))return [];
 const item=sites[i][3];
 return [['Ask about the '+item,()=>i===0?askPetals():talk(p.npc,found(i)===2?'You have both '+item+'! Take them to '+sites[i][0]+'.':'We still need '+(found(i)?'one more. ':'both '+item+'. ')+sites[i][4],[])]]
}
function nearCog(){return distance(people[0],helperCog)<2.6}
// Sample the GLB clips by distance travelled. Blend local rotations before
// composing the hierarchy so limbs stay the same length when changing speed.
// Standing still is not standing frozen: breathe, move the weight from foot to foot, look around.
// The legs lean back against the hips, so both feet stay where they are.
function standLife(m,t,k){
 const p=m.pivots,breath=Math.sin(t*1.9),sway=Math.sin(t*.74)+.35*Math.sin(t*1.31+1),shift=.0125*sway*k,leg=p[7][1]-p[9][1];
 // Every few seconds the eyes go to one side, hold, and come back.
 const beat=t/6.4,n=Math.floor(beat),f=beat-n,side=Math.sin(n*2.4+.6),look=smooth(f,.18,.27)*(1-smooth(f,.52,.63))*(side<0?-1:1)*(.55+.45*Math.abs(side));
 return {shift,
  pitch:{1:.016*breath*k,2:.020*breath*k,3:(-.024*breath-.05*Math.abs(look))*k,4:(.030*sway-.012*breath)*k,10:(-.030*sway-.012*breath)*k,5:(-.13-.03*breath)*k,11:(-.13-.03*breath)*k},
  yaw:{2:.09*look*k,3:.42*look*k},
  roll:{1:-.030*sway*k,2:.012*sway*k,3:.016*sway*k,4:.022*(1+breath)*k,10:-.022*(1+breath)*k,7:-shift/leg,13:-shift/leg,9:shift/leg,15:shift/leg}}
}
// How far one full running stride carries a trainer, in body heights. The step code moves by the same amount.
// The walk's length is set in art/maya/stride/walk.py. A test checks that the two agree.
const runLength=1.24,runStance=.32,walkCycle=.80,armLag=.06;
// Points along the path of a running foot while it is in the air: time, ankle ahead of the hip, ankle height, foot pitch.
const runSwing=[[0,-.16,.055,.92],[.17,-.262,.150,1.28],[.40,-.130,.172,1.12],[.61,.062,.128,.42],[.81,.190,.088,-.02],[1,.120,.0115,-.10]];
function runFoot(s){
 const reach=runLength*runStance;
 if(s<runStance){
  // The boots do not bend, so they roll over the front of the sole.
  // On the ground that edge stays exactly where it landed. The heel peels up behind it.
  const f=s/runStance,peel=.92*Math.max(0,(f-.42)/.58)**1.5-.10*Math.max(0,1-f/.2),ball=.116;
  const z=.120+ball-reach*f;
  // The ankle turns about the ball.
  const high=.082,roll=Math.max(0,peel);
  return [z-ball*C(roll)+high*S(roll),(ball+.012)*S(roll)+high*(C(roll)-1)+.0095*Math.max(0,1-f/.2)+.002,peel]
 }
 const u=(s-runStance)/(1-runStance),start=runFoot(runStance-1e-4),K=runSwing.map((p,i)=>i?p:[0,...start]);
 let i=0;while(i<K.length-2&&u>K[i+1][0])i++;
 const a=K[i],b=K[i+1],h=b[0]-a[0],f=(u-a[0])/h,before=K[i-1],after=K[i+2];
 // At both ends the foot moves with the ground, so it lands and leaves without a skid.
 const slope=(c,p,q,r)=>!p?c===1?-runLength*(1-runStance):c===2?.62:2.4:!r?c===1?-runLength*(1-runStance):c===2?-.10:0:(r[c]-p[c])/(r[0]-p[0]);
 return [1,2,3].map(c=>{
  const m0=slope(c,before,a,b)*h,m1=slope(c,a,b,after)*h,f2=f*f,f3=f2*f;
  return (2*f3-3*f2+1)*a[c]+(f3-2*f2+f)*m0+(3*f2-2*f3)*b[c]+(f3-f2)*m1
 })
}
// One frame of the run: two legs solved from where the feet must be, arms swinging against them.
function runStride(m,phase){
 const p=m.pivots,out=[],s0=((phase/tau-.12)%1+1)%1,quat=(x,y,z)=>quatTimes([0,S(y/2),0,C(y/2)],quatTimes([0,0,S(z/2),C(z/2)],[S(x/2),0,0,C(x/2)]));
 // Lowest just after each landing, highest between steps.
 out.rise=-.024-.034*C(2*tau*(s0-runStance*.5));
 const twist=C(tau*(s0-.02)),lean=.21;
 // Seen from behind: the hip goes forward with its own leg and the shoulders turn the other way, with the arms.
 // The body leans over the boot that is down, and the free hip dips.
 const over=C(tau*(s0-runStance*.5)),yaw=.12*twist,dip=-.055*over;out.sway=-.016*over;
 out[0]=quat(0,yaw,dip);
 out[1]=quat(lean,-.12*twist,.075*over);out[2]=quat(.05,-.24*twist,.030*over);out[3]=quat(-.20,.24*twist,-.045*over);
 for(const side of [0,1]){
  const b=7+side*6,s=(s0+side*.5)%1,[fz,fy,foot]=runFoot(s);
  const l1=Math.hypot(p[b][1]-p[b+1][1],p[b][2]-p[b+1][2]),l2=Math.hypot(p[b+1][1]-p[b+2][1],p[b+1][2]-p[b+2][2]);
  const r1=Math.atan2(p[b][2]-p[b+1][2],p[b][1]-p[b+1][1]),r2=Math.atan2(p[b+1][2]-p[b+2][2],p[b+1][1]-p[b+2][1]);
  const dy=p[b][1]+out.rise-p[b+2][1]-fy,dz=fz+p[b][0]*S(yaw),d=Math.min((l1+l2)*.998,Math.max(.08,Math.hypot(dy,dz)));
  // Angles are measured from straight down, positive toward the back.
  const line=Math.atan2(-dz,dy),knee=Math.acos(Math.max(-1,Math.min(1,(l1*l1+d*d-l2*l2)/(2*l1*d))));
  const thigh=line-knee,kz=-l1*S(thigh),ky=l1*C(thigh),shin=Math.atan2(kz-d*-S(line),d*C(line)-ky);
  const a=thigh-r1,c=shin-r2;
  // The boots land close to one line under the body. The free leg swings a little wider to clear the other.
  const way=Math.sign(p[b][0]),free=s<runStance?0:S(Math.PI*(s-runStance)/(1-runStance)),track=way*(.033+.024*free);
  const tilt=Math.atan2(track-p[b+2][0]-out.sway,Math.max(.2,dy)),level=quat(0,0,-tilt);
  out[b]=quatTimes([0,0,S((tilt-dip)/2),C((tilt-dip)/2)],quat(a,-yaw,0));out[b+1]=quat(c-a,0,0);out[b+2]=quatTimes(quat(foot-c,0,0),level);
  // Loose arms. The one behind trails almost straight and a little clear of the ribs.
  // The one in front folds at the elbow and comes in across the body.
  const arm=4+side*6,mirror=side?-1:1,swing=C(tau*(s-.02)),follow=C(tau*(s-.02-armLag)),drop=m.clips.Idle[0],i=arm*4;
  const pitch=.02+.66*swing,bend=-(.56-.36*follow),clear=-mirror*(.05+.07*swing),inward=mirror*(.20-.20*follow);
  out[arm]=quatTimes([0,0,S(clear/2),C(clear/2)],quatTimes([S(pitch/2),0,0,C(pitch/2)],[drop[i],drop[i+1],drop[i+2],drop[i+3]]));
  out[arm+1]=quatTimes([0,S(inward/2),0,C(inward/2)],[S(bend/2),0,0,C(bend/2)]);
  out[arm+2]=[0,0,0,1]
 }
 return out
}
// The trainers' hands are one solid piece. Two soft hinges across the fingers let them close.
function addFingers(m,rig,points){
 const p=m.pivots,H=m.hi[1]-m.lo[1],o=[(m.lo[0]+m.hi[0])/2,m.lo[1],(m.lo[2]+m.hi[2])/2],n=points.length/3,hands=[];
 const step=(x,a,b)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u)};
 for(const side of [0,1]){
  const hand=6+side*6,w=p[hand],list=[],mid=[0,0,0];
  for(let i=0;i<n;i++){
   let c=-1;for(let j=0;j<4;j++)if(rig.joints[i*4+j]===hand&&rig.weights[i*4+j]>.5)c=j;
   if(c<0)continue;
   const v=[0,1,2].map(k=>(points[i*3+k]-o[k])/H);list.push([i,c,v]);for(let k=0;k<3;k++)mid[k]+=v[k]
  }
  if(list.length<20)return;
  let d=mid.map((v,k)=>v/list.length-w[k]);const l=Math.hypot(...d);d=d.map(v=>v/l);
  const along=v=>(v[0]-w[0])*d[0]+(v[1]-w[1])*d[1]+(v[2]-w[2])*d[2],far=list.map(q=>along(q[2])).sort((a,b)=>a-b)[Math.floor(list.length*.97)];
  const joint=f=>w.map((v,k)=>v+d[k]*far*f),A=joint(.50),B=joint(.72);
  for(const [i,c,v] of list){
   const t=along(v)/far,a=step(t,.42,.58),b=step(t,.65,.79),whole=rig.weights[i*4+c];
   const free=[0,1,2,3].filter(j=>j!==c&&rig.weights[i*4+j]<.001);
   if(a<=0||free.length<2)continue;
   const share=[whole*(1-a),whole*a*(1-b),whole*a*b];
   [c,free[0],free[1]].forEach((slot,k)=>{rig.joints[i*4+slot]=k?15+side*2+k:hand;rig.weights[i*4+slot]=share[k]})
  }
  hands.push([A,B])
 }
 m.fingers=hands
}
function closeFingers(m,bones){
 const out=new Float32Array(20*16),bend=(bones.curl??.22);out.set(bones);
 m.fingers.forEach((joints,side)=>{
  let from=6+side*6;
  joints.forEach((at,k)=>{const to=16+side*2+k;matrixProduct(out.slice(from*16,from*16+16),rotation(...at,0,0,(side?-1:1)*bend*(k?1.05:.85)),out,to*16);from=to})
 });
 return out
}
function stridePose(m,t,phase,walk,run,body=null){
 const air=body?.airMix||0;
 const landing=Math.sin(Math.PI*(body?.landTime||0)/.16)**2;
 // One airborne stride per impulse. Trade leading legs, then reach for the ground.
 const u=body?.jumpPhase??Math.max(0,Math.min(1,(9-(body?.vy||0))/18));
 const lead=(Math.sin(phase)>=0?1:-1)*(body?.jumps===2?-1:1);
 // Carry momentum through a second press instead of snapping to straight legs.
 const previous=body?.launchPhase||0;
 const blend=body?.jumps===2?Math.min(1,u/.14):1;
 const cycle=Math.sin(tau*u),last=Math.sin(tau*previous);
 const sweep=cycle*blend-last*(1-blend);
 const tuck=Math.sin(Math.PI*u)*blend+Math.sin(Math.PI*previous)*(1-blend);
 const reach=Math.max(0,-cycle)*blend+Math.max(0,-last)*(1-blend);
 const drive=.78*sweep+.18*tuck*(2*blend-1);
 walk*=1-air;
 const calm=still()?0:(1-walk)*(1-air),life=calm>.01?standLife(m,t,calm):null;
 const {Idle,Walk}=m.clips,n=m.pivots.length,dash=run*walk>.004?runStride(m,phase):null;
 const out=new Float32Array(n*16),local=new Float32Array(16);
 const idle=(t/3%1+1)%1*48,step=(phase/tau%1+1)%1*48;
 const a=Math.floor(idle),b=Math.floor(step);
 function sample(i){
  const rest=Idle[a][i]+(Idle[(a+1)%48][i]-Idle[a][i])*(idle-a);
  const w=Walk[b][i]+(Walk[(b+1)%48][i]-Walk[b][i])*(step-b);
  return rest+(w-rest)*walk
 }
 for(let k=0;k<n;k++){
  let x=sample(k*4),y=sample(k*4+1),z=sample(k*4+2),w=sample(k*4+3);
  // Pitch in parent space, keeping the authored elbow and wrist chain intact.
  // Emphasize the swing leg only, keeping the planted foot on the ground.
  const sprint=run*walk;
  let pitch=life?life.pitch[k]||0:0;
  if(k===1)pitch+=.16*air+.19*landing;
  if(k===3)pitch+=-.11*air-.13*landing;
  if(k>=4){
   const limb=(k-4)%6,front=(k<10?1:-1)===lead;
   const side=front?1:-1;
   if(limb===0)pitch+=(side*drive*.75-.24*tuck)*air-.18*landing;
   if(limb===1)pitch-=.16*walk+.45*tuck*air;
   if(limb===3)pitch+=air*(-.54*tuck-side*drive*(1-.46*reach))-.22*landing;
   if(limb===4)pitch+=air*(1.25*tuck-side*.31*sweep-.34*reach)+.44*landing;
   if(limb===5)pitch+=air*(-.32*tuck+side*.24*sweep)-.22*landing;
  }
  if(dash?.[k]){
   // The run is drawn from its own footwork. Ease into it from the walk.
   const q=dash[k],f=sprint*(q[0]*x+q[1]*y+q[2]*z+q[3]*w<0?-1:1),g=1-sprint;
   x=x*g+q[0]*f;y=y*g+q[1]*f;z=z*g+q[2]*f;w=w*g+q[3]*f;
   const l=Math.hypot(x,y,z,w);x/=l;y/=l;z/=l;w/=l
  }
  if(pitch){
   const c=Math.cos(pitch/2),s=Math.sin(pitch/2);
   [x,y,z,w]=[c*x+s*w,c*y-s*z,c*z+s*y,c*w-s*x]
  }
  if(life&&(life.yaw[k]||life.roll[k])){
   for(const [axis,v] of [[1,life.yaw[k]||0],[2,life.roll[k]||0]])if(v){
    const c=Math.cos(v/2),s=Math.sin(v/2);
    [x,y,z,w]=axis===1?[c*x+s*z,c*y+s*w,c*z-s*x,c*w-s*y]:[c*x-s*y,c*y+s*x,c*z+s*w,c*w-s*z]
   }
  }
  // Bank the chest into a running turn and stabilize the head above it.
  if((k===1||k===3)&&body?.bank){
   const half=body.bank*sprint*(k===1?-.135:.085);
   const c=Math.cos(half),s=Math.sin(half);
   [x,y,z,w]=[c*x-s*y,c*y+s*x,c*z+s*w,c*w-s*z]
  }
  const s=2/(x*x+y*y+z*z+w*w);
  local.set([1-s*(y*y+z*z),s*(x*y+z*w),s*(x*z-y*w),0,
   s*(x*y-z*w),1-s*(x*x+z*z),s*(y*z+x*w),0,
   s*(x*z+y*w),s*(y*z-x*w),1-s*(x*x+y*y),0,0,0,0,1]);
  const p=m.pivots[k];
  for(let i=0;i<3;i++)local[12+i]=p[i]-local[i]*p[0]-local[i+4]*p[1]-local[i+8]*p[2]+(k===0?sample(n*4+i)*(1-run*walk):0);
  if(k===0){
   // Interpolated knees straighten as the trainer starts or stops.
   local[13]+=.009*walk*(1-walk)-.008*landing+(dash?dash.rise*run*walk+.085*run*(1-run)*walk:0);
   if(life)local[12]+=life.shift;
   if(dash)local[12]+=dash.sway*run*walk;
   out.set(local);continue
  }
  for(let j=0;j<16;j++){
   const row=m.parents[k]*16+j%4,col=j-j%4;
   out[16*k+j]=out[row]*local[col]+out[row+4]*local[col+1]+out[row+8]*local[col+2]+out[row+12]*local[col+3]
  }
 }
 out.curl=.16+.22*run*walk;
 return out
}
// Small two-handed work motion. It fades out before a greeting.
function taskPose(p,t){return p.busy>.02?{id:'',beat:0,tilt:0,age:t,work:p.busy}:null}
// Now and then a townsperson looks off to one side, holds it, and looks back.
function glance(t,every=5.6){
 const beat=t/every,n=Math.floor(beat),f=beat-n,side=Math.sin(n*2.4+.6),ease=(a,b)=>{const u=Math.max(0,Math.min(1,(f-a)/(b-a)));return u*u*(3-2*u)};
 return ease(.16,.27)*(1-ease(.55,.68))*(side<0?-1:1)*(.55+.45*Math.abs(side))
}
function residentPose(m,t,wave,phase=0,walk=0,run=0,gesture=null){
 const hana=m===studioAssets.hana&&walk>0;
 const free=m.freeHand;
 const out=new Float32Array(16*m.pivots.length),a=wave>=0&&wave<1.5?Math.sin(Math.PI*wave/1.5):0;
 for(let k=0;k<m.pivots.length;k++){
  let rx=0,ry=0,rz=0;
  if(k===2)rx=.022*Math.sin(t*2.2)
  if(k===3){ry=.065*Math.sin(t*1.6);rx=a*.13+.018*Math.cos(t*2)}
  if(k===4||k===10){rx=-.035+.023*Math.sin(t*2);rz=(k===4?1:-1)*.115}
  if(k===4)rx-=.25*a
  if(k===5)rx=-1.12*a
  if(k===6)rz=.32*a*Math.sin(wave*12)
  if(m.armRest){
   // Lower the straight reference arms and lift the right forearm to greet.
   const lift=a*a;
   if(k===4){rz=m.armRest-.99*lift;rx=-.04-.18*lift}
   if(k===10)rz=-m.armRest
   if(k===5){rx=-.29*lift;rz=-1.07*lift}
   if(k===6)rz=.078*lift*Math.sin(wave*10)
  }
  if(m===studioAssets.mentor){
   const breath=Math.sin(t*1.92),explain=gesture?.explain||0;
   if(k===2){rx=.026*breath;ry=.053*explain}
   if(k===3){ry+=.16*explain;rx+=.044*explain*Math.sin(t*5);rz=.023*Math.sin(t*1.17)}
   const lift=a*a;
   if(k===4){rz=m.armRest+.012*breath-1.13*lift;rx=-.045-.22*lift}
   if(k===5){rx=-.06-.32*lift;rz=-.96*lift}
   if(k===6)rz=.085*lift*Math.sin(wave*10);
   if(k===10)rz+=.34*explain;
   if(k===11){rx=-.06-.34*explain;rz=.25*explain}
  }
  if(gesture){
   const {id,beat,tilt,age}=gesture;
   if(k===3){rx+=beat*.14;rz+=tilt*.13;ry+=tilt*.16}
   if(k===2){ry+=tilt*.14;rx+=beat*(id==='sora'?.19:.05)}
   if(id==='maya'&&k===11)rz+=beat*.28*Math.sin(age*16);
   if(id==='leo'&&k===10)rx-=beat*.32;
   if(id==='kai'&&k===11)rx-=beat*.42;
   if(id==='hana'&&k===4)rx-=beat*.26;
   if(id==='zuri'&&k===10)rz+=beat*.24;
  }
  // Standing about: breathing, a slow shift of weight above planted feet, a look around.
  const ease=(1-Math.min(1,walk))*(1-a)*(t?1:0)*(gesture?.work?.35:gesture?.beat||gesture?.explain?.4:1);
  if(ease>.01){
   const sway=Math.sin(t*.71)+.35*Math.sin(t*1.27+1),breath=Math.sin(t*1.9),look=glance(t);
   // Shirts and straps are joined to the hips and head by single seams. Turn mostly from the neck, and gently.
   const turn=m===studioAssets.Astronomer?.05:.34;
   if(k===1){rz-=.016*sway*ease;rx+=.008*breath*ease}
   if(k===2){rz-=.006*sway*ease;ry+=.022*look*ease;rx+=.006*breath*ease}
   if(k===3){rz+=.022*sway*ease;ry+=turn*look*ease;rx-=.045*Math.abs(look)*ease*turn/.34}
   if(!free&&(k===4||k===10))rx+=.034*Math.sin(t*.71+(k===4?0:.8))*ease
  }
  if(gesture?.work){
   const w=gesture.work*(1-a),beat=Math.sin(t*4.2+(k>9?1.7:0));
   if(k===2)rx+=.09*w;
   if(k===3)rx+=.12*w;
   if(k===4||k===10)rx-=.34*w;
   if(k===5||k===11)rx-=(.62+.16*beat)*w
  }
  // Bend the trailing knee on recovery and counter-swing the opposite arm.
  const side=k<10?1:-1,wPhase=hana?-Math.cos(phase):Math.sin(phase),wCos=hana?Math.sin(phase):Math.cos(phase);
  const swing=side*wPhase*walk,lag=side*wCos*walk,fwd=Math.max(0,swing);
  const bend=Math.max(0,-side*Math.cos(phase))*walk;
  if(hana&&(k>=7&&k<=9||k>=13&&k<=15)){out.set(rotation(0,0,0,0,0,0),16*k);continue}
  if(k===7||k===13)rx+=swing*.59-bend*.24;
  if(k===8||k===14)rx+=bend*(free?.7:.52);
  if(k===9||k===15)rx-=swing*.49+bend*.24;
  if(k===4||k===10)rx-=swing*(free?0:.2);
  if(k===5||k===11)rx-=free?0:walk*.16;
  if(k===2)ry+=wPhase*walk*(free?.145:.055);
  if(free&&walk>0){
   if(k===0&&!hana){ry-=wPhase*(.065+.035*run)*walk;rz+=wCos*(.032+.018*run)*walk}
   if(k===1){rx+=.055*walk+.02*Math.cos(2*phase)*walk;rz+=wCos*(.03+.015*run)*walk}
   if(k===2){ry+=wPhase*.06*run*walk;rx+=(.018+.025*run)*Math.cos(2*phase)*walk}
   if(k===3){rx-=.045*walk-.016*Math.cos(2*phase)*walk;ry-=wPhase*(.09+.03*run)*walk;rz-=wCos*.02*walk}
  }
  if(run){
   if(k===1)rx+=.15*run;
   if(k===3)rx-=.1*run;
   if(k===7||k===13)rx+=swing*.18*run;
   if(k===8||k===14)rx+=bend*.35*run;
   if(!free&&(k===4||k===10))rx-=swing*.18*run;
   if(!free&&(k===5||k===11))rx-=walk*.38*run
  }
  if(free){
   // Keep the hip/strap-resting arm anchored to avoid stretching the scan mesh; animate the free arm cleanly.
   const anchor=free===6?12:6,maya=m===studioAssets.maya;
   const fOut=free===6?-1:1;
   if(k>=anchor-2&&k<=anchor)rx=ry=rz=0;
   if(k===free-2){
    rx-=swing*(maya?.06+.04*run:.42+.24*run);
    ry+=fOut*(maya?.03:.05)*fwd;
    rz=(gesture&&gesture.id==='zuri'?gesture.beat*.24:0)+fOut*(maya?.035+.015*walk:.04+.03*walk)
   }
   if(k===free-1){
    rx-=walk*(maya?.03+.04*run:.2+.28*run)+fwd*(maya?.04+.03*run:.32+.2*run)-(maya?0:Math.max(0,-swing)*.06);
    if(maya)rz+=.04*lag
   }
   if(k===free){
    if(!maya)ry+=free===6?-.48:m===studioAssets.sora?-.45:.35;
    rx+=((maya?.12:.14)+(maya?.06:.08)*run)*lag-(maya?0:.06*fwd);
    ry+=fOut*(maya?.06:.09)*lag;
    rz+=fOut*((maya?.09:.08)+.04*run)*swing
   }
  }
  if(k>=16){
   // Thumb has two segments. Each remaining digit has three.
   const finger=k<18?0:1+Math.floor((k-18)/3);
   const segment=k<18?k-16:(k-18)%3;
   const beat=gesture?.beat||0;
   const amount=beat*(.5+.5*Math.sin(11*(gesture?.age||0)-finger*.62-segment*.24));
   const freeSide=free===6?1:-1;
   const maya=m===studioAssets.maya;
   const fLag=maya?finger*.08+segment*.1:finger*.28+segment*.18;
   const pump=(.5+.5*(freeSide*wPhase*Math.cos(fLag)-freeSide*wCos*Math.sin(fLag)))*walk;
   const walkCurl=maya?walk*(.08+.08*run)+pump*(.09+.07*run):walk*(.12+.22*run)+pump*(.14+.16*run);
   const relax=.03*(1+Math.sin(t*2.2-finger*.4))+walkCurl;
   if(maya){
    // Her palm faces forward. Curl toward the viewer, then fan out.
    const curl=(relax+amount*.23)*(finger===0?.56:1)*(segment===2?.62:1);
    rx=curl*(finger===0?1:.64);ry=finger===0?.16*curl:-.77*curl;
    if(!segment)rz=[.05,.126,.057,-.064,-.15][finger]*(.55+.45*beat-.15*walk)
   }else{
    const curl=(relax+amount*.12)*(finger===0?.45:1)*(segment===2?.65:1);
    rz=freeSide*curl;
    if(!segment)rx=(finger-2.5)*.023*(.7+beat-.25*walk)
   }
  }
  const lift=k===0&&!hana?-(Math.sin(phase)**2)*(.034+.018*run)*walk*walk:0;
  const local=rotation(...m.pivots[k],rx,ry,rz,lift),p=m.parents[k]*16
  if(k===0){out.set(local);continue}
  for(let j=0;j<16;j++){
   const row=p+j%4,col=j-j%4;
   out[k*16+j]=out[row]*local[col]+out[row+4]*local[col+1]+out[row+8]*local[col+2]+out[row+12]*local[col+3]
  }
 }
 if(hana)hanaLegs(out,phase,walk,run);
 return out
}
// Freeze the simulation during dialogue. Compose the shot without changing player position.
let conversationFocus=null;
// Stand the camera on the far side of the wheel from the trainer.
function wheelView(a){
 let from=Math.atan2(a.x-spring.x,a.z-spring.z);if(from<0)from+=tau;
 return from+(from<Math.PI-.001?.75:-.75)
}
// Otto's counter opens toward the plaza. Stay on that side, so his roof never fills the shot.
const postView=angle=>{
 const side=Math.atan2(S(angle)*(Math.sign(C(angle))||1),Math.abs(C(angle)));
 return side<-1.2?.8:Math.max(-.42,Math.min(.8,side))
};
const turtleTitle='Friendly duel',regularShot=1,storyShot=2;
function usesSidePanel(p){
 return height<=480&&width>height&&p.guest&&p.id==='runturtle'
}
function frameConversation(who,shotStyle){
 const a=team[0],p=speaker||((who===turtleTitle?meadowVisitor(a)[0]:who==='Mr. Cam'?camGuide:who==='Otto'?otto:who===oreTitle?{id:'crane',x:cartSpot.x,z:cartSpot.z,shot:{x:20.8,z:1.4,angle:2.15,pitch:.86,span:3.9,focus:.05}}:who==='Sunspire fountain'?{id:'fountain',x:spring.x,z:spring.z}:null));
 // Keep the original exploration camera and yaw through multi-page conversations.
 const current=conversationFocus;
 if(exploring&&p&&distance(a,p)<4&&(!current||
    (current.p===p&&current.style>=0&&current.style!==shotStyle&&!still()))){
  const angle=Math.atan2(p.z-a.z,a.x-p.x);
  // Of the two side views, keep the stall, fountain or orbital rings behind the cast.
  const backdrop=p.id==='Noelle'?{x:5.08,z:-3.27}:p.id==='Nia'&&nearCog()?spring:
   p.id==='Astronomer'?{x:islands[3][0]+.6,z:islands[3][1]-4.2}:null;
  const facing=p.shot?p.shot.angle:p.id==='fountain'?wheelView(a):p===otto?postView(angle):backdrop?((backdrop.x-p.x)*S(angle)+(backdrop.z-p.z)*C(angle)>0?angle+Math.PI:angle):
   C(angle-cam.angle)<0?angle+Math.PI:angle;
  // Rotate from the side toward the trainer so the speaker faces the lens.
  const style=p.shot||p===otto||p.id==='fountain'?-1:shotStyle;
  const side=Math.sign((a.x-p.x)*C(facing)-(a.z-p.z)*S(facing));
  let turn=side*(style===2?.96:style===1?.42:0);
  // Left-shifting the group for a keeper's side panel already turns the
  // perspective toward a trainer standing on the right. Avoid stacking faces.
  if(side>0&&style>=0&&!cam.classic&&usesSidePanel(p)){
   turn=Math.max(0,turn-Math.atan2(.23*width,1.11*height))
  }
  // Keep landmarks behind the actors even when approached from the far side.
  while(backdrop&&turn&&(backdrop.x-p.x)*S(facing+turn)+(backdrop.z-p.z)*C(facing+turn)>0)
   turn=Math.abs(turn)<.05?0:turn/2;
  if(current)Object.assign(current,{style,angle:facing+turn});
  else conversationFocus={p,style,angle:facing+turn,cam:{...cam},unit,yaw:p.yaw};
  if(!current)conversationFocus.close=closeAngle(p,backdrop);
  p.yaw=Math.atan2(a.x-p.x,a.z-p.z);
  view(0);render()
 }
 $('talk').className=conversationFocus?'sceneTalk':''
}
let speaking=false,choices=[],speaker=null;
function closeTalk(){
 if(conversationFocus){
  const shot=conversationFocus;conversationFocus=null;
  Object.assign(cam,shot.cam);unit=shot.unit;shot.p.yaw=shot.yaw
 }
 $('talk').hidden=true;paused=false;keys.clear();speaking=false;choices=[];line=null;bondShown=null;flowTest=null;settleLoading();
 if(speaker){speaker.wave=clock;speaker=null}
}
// Each choice carries its own key. Quizzes use letters, or the answer's own number, so no key contradicts an answer.
function answerKey(code){const i=choices.findIndex(c=>c[2]===code);if(i>=0)answer(i)}
function answer(i){const choice=choices[i];if(choice)choice[1]()}
// Portraits are captures of the approved in-game models. build.py embeds them.
const portraitArt={Nia:'/*portrait-Nia*/',
 Seller:'/*portrait-Seller*/',
 Apprentice:'/*portrait-Apprentice*/',
 Astronomer:'/*portrait-Astronomer*/',
 Attendant:'/*portrait-Attendant*/',
 Noelle:'/*portrait-Noelle*/',
 Nick:'/*portrait-Nick*/',
 Holly:'/*portrait-Holly*/',
 mentor:'/*portrait-mentor*/',
 Otto:'/*portrait-Otto*/'};
const bondNames=['Neighbor','Friend','Crew'];
// Friendship is read from existing progress, so older saves keep what they earned.
function bondLevel(id){
 const has=k=>progress.has(k);
 if(id==='mentor')return has('crew-friend')?2:has('flow-tested')||has('first-gate')||has('vault1-rewards')?1:0;
 if(id==='Otto')return has('metOtto')?1:0;
 if(id==='Nia')return has('crew-friend')?2:has('pump')?1:0;
 if(!has('met'+id))return 0;
 const story=islandStories.find(s=>s.person===id);
 return has(story?story.key:'winter-claimed')?2:1
}
let bondShown=null;
function bondMarkup(id){
 const level=bondLevel(id),raised=bondShown?.id===id&&level>bondShown.level;
 bondShown={id,level};
 return '<div class="bond" role="img" aria-label="Friendship: '+bondNames[level]+', '+(level+1)+' of 3">'+
  bondNames.map((_,i)=>'<i'+(i<=level?' class="on"':'')+'></i>').join('')+
  '<span>'+(raised?['','New friend!','Crew member!'][level]:bondNames[level])+'</span></div>'
}
function storyTalk(who,line,actions){talk(who,line,actions,'',storyShot)}
function talk(who,line,actions,quiz='',shotStyle=regularShot){
 speaking=true;paused=true;keys.clear();
 choices=[...actions.map(([s,act],i)=>[s,act,quiz==='letters'?'Key'+'ABCDEFGH'[i]:'Digit'+(i+1)]),['Leave',closeTalk,quiz?'Escape':'Digit'+(actions.length+1)]]
 frameConversation(who,shotStyle);
 const el=$('talk');el.hidden=false;
 const face=who.startsWith('Mr. Cam')?'mentor':who==='Otto'?'Otto':speaker&&portraitArt[speaker.id]?speaker.id:null;
 el.innerHTML='<section'+(face?' class="portraitCard"><span class="portrait" style="background-image:url(data:image/jpeg;base64,'+portraitArt[face]+')"></span><div class="talkBody">':'><div>')+
  (face?(durable?'':'<small>SESSION ONLY</small>')+'<header><h2>'+who+'</h2>'+bondMarkup(face)+'</header>':
   '<small>DUNPALS　 /　 '+(durable?'ADVENTURE':'SESSION ONLY')+'</small><h2>'+who+'</h2>')+'<p>'+line+'</p><div class="talkActions">'+choices.map(([s,,key],i)=>'<button data-answer="'+i+'"'+(quiz?' class="quiz"':'')+'>'+(key==='Escape'?'Esc':key.slice(-1))+' · '+s+'</button>').join('')+'</div></div></section>'
 el.querySelector?.('button')?.focus?.({preventScroll:true});
 el.scrollTop=0;el.onclick=e=>{if(e.target.dataset.answer!==undefined)answer(+e.target.dataset.answer);else finishLine()};
 startLine(el,!!quiz)
}
function follow(id){pin=id;closeTalk();say('◆ '+destination().label+' • Follow the gold ring',2)}
function crewAction(){
 return progress.has('pump')&&waterworksGoal()?[[progress.has('flow-tested')?'Track Mr. Cam':'Track fountain',()=>follow('waterworks')]]:[]
}
function waterworksGoal(){
 if(progress.has('crew-friend'))return null;
 if(progress.has('flow-tested'))return {...camGuide,label:'Report to Mr. Cam · E'};
 if(progress.has('pump'))return {x:spring.x,z:spring.z-valvePost.stand,i:1,label:'Test the fountain · E'};
 return {...people[0],label:'Meet Nia · E'}
}
function waterworksNote(){
 if(progress.has('crew-friend'))return 'Waterworks Crew · Friends with Nia and Mr. Cam';
 if(progress.has('flow-tested'))return 'Report to Mr. Cam outside the workshop. Press E.';
 return progress.has('pump')?'Test the fountain on the side facing Beacon Hall.':'Help Nia repair the fountain.'
}
// The pedestal on the Beacon Hall side of the fountain. flowTest exists only while its panel is open.
let flowTest=null,valve=null;
function fountainStreams(){
 if(!exploring)return 2;
 if(flowTest)return flowTest.level;
 return !progress.has('pump')?-1:progress.has('flow-tested')||progress.has('crew-friend')?2:1
}
function drawValve(){
 if(!valve){
  valve={vao:gl.createVertexArray(),buffer:gl.createBuffer(),turn:0,key:null,count:0};
  gl.bindVertexArray(valve.vao);gl.bindBuffer(gl.ARRAY_BUFFER,valve.buffer);
  for(let j=0;j<3;j++){gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,j===2?1:3,gl.FLOAT,false,28,j*12)}
 }
 const target=flowTest?.open?1:0;
 valve.turn=still()||Math.abs(target-valve.turn)<.004?target:valve.turn+(target-valve.turn)*.14;
 const level=Math.max(0,fountainStreams()),key=valve.turn.toFixed(3)+'/'+level;
 gl.bindVertexArray(valve.vao);
 if(key!==valve.key){
  valve.key=key;
  const mesh=valveMesh(valve.turn*2.4,level);
  valve.count=mesh.length/7;
  gl.bindBuffer(gl.ARRAY_BUFFER,valve.buffer);gl.bufferData(gl.ARRAY_BUFFER,mesh,gl.DYNAMIC_DRAW)
 }
 gl.drawArrays(gl.TRIANGLES,0,valve.count)
}
// Sample a parametric surface into the land vertex format with light baked per vertex.
const unit3=a=>{const m=Math.hypot(...a)||1;return a.map(t=>t/m)},propSun=unit3([-.45,.72,.53]),propGlint=unit3([-.2,1.07,1.43]);
function paintSurface(v,place,nu,nv,color,{shine=0,glow=0,inside=false,out=p=>p}={}){
 const corner=(a,b)=>{
  const p=place(a,b),w=Math.min(.997,Math.max(.003,b)),e=.001;
  const [q,r,s,t]=[place(a+e,w),place(a-e,w),place(a,w+e),place(a,w-e)],A=q.map((k,i)=>k-r[i]),B=s.map((k,i)=>k-t[i]);
  const n=unit3([A[1]*B[2]-A[2]*B[1],A[2]*B[0]-A[0]*B[2],A[0]*B[1]-A[1]*B[0]]).map(k=>inside?-k:k),dot=d=>Math.max(0,n[0]*d[0]+n[1]*d[1]+n[2]*d[2]);
  const light=.6+.5*dot(propSun)+glow,spark=shine*dot(propGlint)**18,paint=typeof color==='function'?color(a,b):color;
  // Material .2 keeps the ground's baked shadow off the prop.
  return [...out(p),...paint.map((k,i)=>Math.min(1,k*light+spark*[1,.94,.74][i])),.2]
 };
 const grid=Array.from({length:nu+1},(_,i)=>Array.from({length:nv+1},(_,j)=>corner(i/nu,j/nv)));
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){
  const a=grid[i][j],b=grid[i+1][j],c=grid[i+1][j+1],d=grid[i][j+1];
  v.push(...a,...b,...c,...a,...c,...d)
 }
}
// Approved pedestal: fountain sandstone, gold trim and teal gems, with light baked per vertex.
// Built facing +Z around the fountain, then turned toward Beacon Hall.
function valveMesh(turn,level){
 const v=[],gold=[.86,.60,.21],bright=[.97,.76,.33],bronze=[.50,.32,.13],stone=[.83,.675,.50],shade=[.62,.47,.33],teal=[.05,.55,.55],lit=[.12,.93,.93],unlit=[.10,.24,.27];
 function surface(f,nu,nv,color,{at=[0,0,0],tilt=0,spin=0,shine=.42,glow=0,scale=[1,1]}={}){
  const ct=C(tilt),st=S(tilt),cs=C(spin),ss=S(spin);
  const place=(a,b)=>{
   const [px,py,z]=f(a,b),sx=px*scale[0],sy=py*scale[1],x=sx*cs-sy*ss,y=sx*ss+sy*cs;
   return [x+at[0],y*ct+z*st+at[1],z*ct-y*st+at[2]]
  };
  paintSurface(v,place,nu,nv,color,{shine,glow,out:p=>[spring.x-p[0],p[1],spring.z-p[2]]})
 }
 const ring=(R,r,color,o,n=28,m=8)=>surface((a,b)=>{const q=R+r*C(b*tau);return [q*C(a*tau),q*S(a*tau),r*S(b*tau)]},n,m,color,o);
 const dome=(r,h,color,o)=>surface((a,b)=>{const t=b*Math.PI/2;return [r*C(t)*C(a*tau),r*C(t)*S(a*tau),h*S(t)]},16,4,color,o);
 const gem=(y,on)=>{
  const o={at:[0,y,valvePost.r+.128],scale:[.72,1.15]};
  ring(.062,.014,bright,o,18,6);dome(.058,.032,on?lit:unlit,{...o,shine:.65,glow:on?.28:0})
 };
 // Eight-sided turned stone. Each ring of the profile stays flat across a facet.
 const post=(profile,color,shine)=>{
  for(let k=0;k<8;k++)surface((a,b)=>{
   const s=Math.min(profile.length-1.0001,b*(profile.length-1)),i=Math.floor(s),t=s-i;
   const r=profile[i][0]+(profile[i+1][0]-profile[i][0])*t,y=profile[i][1]+(profile[i+1][1]-profile[i][1])*t;
   const p=j=>tau*(j+.5)/8,x=C(p(k))+(C(p(k+1))-C(p(k)))*a,z=S(p(k))+(S(p(k+1))-S(p(k)))*a;
   return [r*x,y,-r*z]
  },1,2*(profile.length-1),color,{at:[0,0,valvePost.r],shine})
 };
 post([[.24,.03],[.24,.12],[.2,.15],[.2,.19],[.155,.22],[.135,.27],[.135,.56],[.16,.6],[.19,.62],[.19,.68],[.001,.7]],stone,0);
 post([[.197,.625],[.206,.64],[.206,.66],[.197,.672]],gold,.42);
 surface((a,b)=>[.075*C(a*tau),.075*S(a*tau),-.44*(1-b)],14,1,shade,{at:[0,.36,valvePost.r],shine:0});
 ring(.08,.016,gold,{at:[0,.36,valvePost.r-.3]},18,6);
 gem(.33,level>0);gem(.49,level>1);
 const o={at:[0,.83,valvePost.r+.07],tilt:.95,spin:turn};
 surface((a,b)=>[.034*C(a*tau),.034*S(a*tau),-.13+.14*b],12,1,bronze,o);
 ring(.17,.021,gold,o,36,8);
 for(let j=0;j<8;j++)surface((a,b)=>{
  const g=tau*j/8,x=.045+.115*b,w=(.024-.015*b)*C(a*tau);
  return [x*C(g)-w*S(g),x*S(g)+w*C(g),.012*S(a*tau)]
 },6,2,bright,o);
 ring(.054,.015,bright,o,18,6);dome(.05,.04,teal,{...o,shine:.65,glow:.1});
 return new Float32Array(v)
}
function checkFlow(){
 const pal=adventureName(team[0].id);
 const title='Sunspire fountain';
 let level=0,open=false,history=[];
 function panel(note=''){
  flowTest={level,open};
  talk(title,'Let’s test it from empty. Open the valve, pump to level 2, then close it.\n\nWater level '+level+'/2　Valve '+(open?'open':'closed')+
   (history.length?'\n'+history.join(' → '):'')+(note?'\n'+note:''),
   [[open?'Close valve':'Open valve',()=>{
    open=!open;history.push(open?'Open':'Close');
    if(!open&&level===2){
     mark('flow-tested');flowTest={level,open};
     if(pin==='waterworks')pin=null;
     return talk(title,pal+' watches all four streams. The valve holds! Tell Mr. Cam outside the workshop.',[['Track Mr. Cam',()=>follow('waterworks')]])
    }
    panel(open?'Valve open. Pump to add one level.':level?'The water stays in the bowl. Open the valve to keep filling.':'Nothing to hold yet. Open the valve, then pump.')
   }],['Pump',()=>{
    if(!open)return panel('Open the valve first so water can flow.');
    if(level===2)return panel('All four streams are running. Close the valve to finish.');
    level++;history.push('Pump');gameSound('item');panel(level===2?'All four streams! Close the valve.':'Two streams are flowing. Pump once more.')
   }],['Reset',()=>checkFlow()]])
  history=history.slice(-4)
 }
 panel()
}
function meetCam(){
 mark('talk1');logPal(sites[1][2],true);
 const pal=adventureName(team[0].id);
 const workshop=['Enter workshop',()=>{closeTalk();enterShop()}];
 const next=progress.has('crown')?afterwards.mentor:progress.has('shield-v1')?'Your shield is ready. Try it in the arena.':stationOpen('shield')?'Want to build an emergency shield? The workshop is open.':'My workshop door is open. Come and see what’s inside.';
 if(progress.has('crew-friend'))return talk('Mr. Cam',(camGuide.stop==='crate'?'New parts came in for class. '+pal+' can sniff out the good ones. ':camGuide.stop==='check'?'Just checking the fountain with Nia. Steady streams, happy crew. ':'Good to see my crew again! ')+next,[['Find Nia',()=>follow('Nia')],workshop]);
 if(progress.has('flow-tested'))return talk('Mr. Cam','Did the fountain hold after you closed the valve?',[
  ['Four steady streams',()=>{
   mark('crew-friend');if(pin==='waterworks')pin=null;
   storyTalk('Mr. Cam','Nia bet you and '+pal+' could do it. Welcome to the Waterworks Crew! '+next,[['Visit Nia',()=>follow('Nia')],workshop])
  }],workshop]);
 if(progress.has('pump'))return talk('Mr. Cam','Nia fixed the pump with you. Now test the valve at the fountain before we call it done.',[['Track fountain',()=>follow('waterworks')],workshop]);
 function send(){mark('pump-start');follow('Nia')}
 talk('Mr. Cam',progress.has('pump-start')?'Nia is by the fountain. Need another look at the commands?':'Hear that uneven splash? Nia needs help steering Cog to the right valve.',[['Show me',()=>talk('Mr. Cam','Step moves Cog one valve. Turn reverses him in place. Step, Turn, Step brings him right back.',[['Find Nia',send]])],['I’ll try it',send],workshop])
}
function pumpTrial(hard=false){
 const goal=hard?2:3,start=hard?4:1;
 const plan=hard?['Turn','Step','Step','Turn','Step','Turn','Step']:['Step','Turn','Turn','Step'];
 let tile=start,dir=1;
 const trace=plan.map(a=>{if(a==='Turn')dir*=-1;else tile+=dir;return 'valve '+tile+', facing '+(dir>0?'right':'left')});
 if(tile!==goal)throw Error('Invalid valve route')
 const setup='Cog starts at valve '+start+', facing right.';
 // Show every command but the last, so the trace explains without answering.
 const lines=plan.map((a,j)=>'<span>'+(j+1)+'. '+a+': '+(j<plan.length-1?trace[j]:'?')+'</span>').join('');
 const ask=()=>talk('Nia  /  Valve test','Four valves sit in a row, 1 to 4 from left to right. '+setup+' Step moves him one valve the way he faces. Turn flips him in place.\n\n'+plan.map((a,j)=>(j+1)+'. '+a).join('　')+'\n\nWhich valve will he reach?', [1,2,3,4].map(n=>['Valve '+n,()=>{
  if(n!==tile)return talk('Nia','Not yet. Follow Cog one command at a time. '+setup+'<span class="trace'+(hard?' long':'')+'">'+lines+'</span>Which way does he face before that last Step?',[['Try again',ask]])
  mark(hard?'pump-master':'pump');if(pin==='Nia'||pin==='waterworks')pin=null;
  storyTalk('Nia',hard?'Perfect reverse sequence. You earned the Valve Master badge.':'That’s the one! Cog tightened the valve. No more sputtering! Two streams are back. You earned the Sunspire Pump badge. Next, test the brass valve at the fountain to bring back all four.',[['See the fountain',closeTalk],...crewAction() ])
 }]),'numbers')
 ask()
}
// Question, choices, answer, praise, next hint, and a nudge that never gives the answer.
const favors={
 Seller:['Every basket is full! Four times, you ran one step: put three peaches in a basket. How many did we pack?', ['Seven','Twelve','Nine'],1,'Twelve peaches. Repeating a step like that is called a loop.','The next petal hunt starts near the west grove.','Go one basket at a time. After basket one there are three peaches. After basket two there are six. Keep going.'],
 Apprentice:['', [],0,'','Tock and I still need two cogs. Check the northeast lookout.'],
 Astronomer:['', [],0,'','One star rests on the west rim. The other is by the northeast pillars.'],
 Attendant:['', [],0,'','Reef and I last saw a shard by the southeast ice.'],
 Noelle:['For each tray, I add two mugs. I have three trays. How many mugs?', ['Six','Five','Eight'],0,'Six mugs. You repeated one step for each tray. Coders call that a loop.','Find Nick near the workshop for the next festival stamp.','Go one tray at a time. After tray one there are two mugs. After tray two there are four. Keep going.'],
 Nick:['My toy loops through red, gold, blue. It just flashed red, gold, blue, red. What comes next?', ['Blue','Gold','Red'],1,'Gold. The loop started over.','Visit Holly in Frostveil for a winter stamp.','Say the loop out loud from the start. Which color follows red?'],
 Holly:['While I have fewer bells than guests, I add one more bell. I have seven bells and nine guests. How many will I add?', ['Two','Three','Nine'],0,'Two bells. At nine bells the rule stops, so the loop ends.','Noelle is at the Sunspire market.','Start at seven. Add one bell, then check the rule again. When do you stop?']
}
// What a resident says next depends on the beacon, not only on their own question.
const islandNews={
 Seller:['You have both petals! Take them to Petal House.','Petal House is glowing again! The bees found my peaches before breakfast.'],
 Apprentice:['Two cogs! Take them to Brass Foundry.','Hear that hum? With the beacon lit, the foundry is back on full shifts.'],
 Astronomer:['Both stars are in your hands! Star Archive needs them.','The beacon is so bright that I had to redraw tonight’s chart. Best problem I’ve had all year.'],
 Attendant:['You found both shards! Bring them to Glacier Lodge.','With the beacon lit, I can see the whole pier after dark. No more counting boards by feel.']
};
function residentHint(p){
 const news=islandNews[p.id];
 if(news)return lit(p.i)?neighborNews(p.id,[news[1]]):found(p.i)===2?news[0]:favors[p.id][4];
 const hosts=['Noelle','Nick','Holly'],next=hosts.find(k=>k!==p.id&&!progress.has('met'+k));
 return next?{Noelle:'Noelle is at the Sunspire market.',Nick:'Find Nick near the workshop for the next festival stamp.',Holly:'Visit Holly in Frostveil for a winter stamp.'}[next]:neighborNews(p.id,['Everyone’s talking about how you helped the whole festival!'])
}
function meet(p,skipStory=false){
 speaker=p;
 const pending=!skipStory&&islandStories.find(s=>s.resident===p&&progress.has(s.clueKey)&&!progress.has(s.key));
 if(pending)return storyTalk(p.npc,pending.find,[['Ask about the clue',()=>tellStory(pending)],[p.task,()=>meet(p,true)]])
 if(p.id==='Nia'){
  const fixed=progress.has('pump'),master=progress.has('pump-master');
  const pal=!nearCog()?'Hi, '+adventureName(team[0].id)+'! ':team[0].id==='shadowpuff'?'Shadow Puff, keep those wings dry! ':team[0].id==='cogcritter'?'Two Cogs on the job! ':adventureName(team[0].id)+', watch the water with me. ';
  const line=progress.has('crew-friend')?(p.stop==='market'?'I’m picking up washers for the next leak.'+' Noelle keeps slipping me cocoa.':p.stop==='lawn'?'Five minutes of quiet. From here I can hear if a pipe is off.':progress.has('crown')?afterwards.Nia:'My favorite crew! The fountain’s still keeping time.'):progress.has('flow-tested')?'All four streams! Tell Mr. Cam the valve holds.':fixed?'The pump runs! Test the valve on the side facing Beacon Hall.':(progress.has('pump-start')?'Mr. Cam sent you! ':'')+'Help me steer Cog to the right valve.';
  return talk('Nia  /  Waterworks Keeper',pal+line,[[master?'Replay reverse trial':fixed?'Reverse trial':'Help Cog',()=>pumpTrial(fixed)],...crewAction()])
 }
 if(p.id==='Seller'&&meetSeller(p))return;
 if(p.id==='Apprentice')return meetApprentice(p);
 if(p.id==='Astronomer')return meetAstronomer(p);
 if(p.id==='Attendant')return meetAttendant(p);
 const [q,opts,correct,why,,nudge]=favors[p.id],flag='met'+p.id;
 const greet=()=>talk(p.npc,q,opts.map((s,i)=>[s,()=>{
  if(i!==correct)return talk(p.npc,'Not yet. '+nudge,[['Try again',greet]])
  mark(flag);if(pin===p.id)pin=null;
  // Point to the next festival host unless the player is tracking something else.
  if(pin===null&&p.id!=='Seller')pin=['Noelle','Nick','Holly'].find(n=>!progress.has('met'+n))||null;
  if(p.id==='Seller')packing=null;
  if(['Nick','Holly','Noelle'].every(n=>progress.has('met'+n)))mark('festival')
  talk(p.npc,'You got it! '+why+' '+residentHint(p)+(progress.has('festival')&&p.i!==0&&['Nick','Holly','Noelle'].includes(p.id)?' Winter badge earned!':''),[])
 }]),'letters')
 if(progress.has(flag)&&p.id!=='Seller')talk(p.npc,'Welcome back! '+residentHint(p),[['Play again',greet]])
 else greet()
}

// Hana's scan has a staggered stance. Map each leg segment from its measured
// rest endpoints to a bent knee and a shoe that stays level during contact.
function hanaLegs(out,phase,weight,run=0){
 const cycle=phase/(2*Math.PI),reach=(1.36+.54*run)/(4*1.58);

 const drop=weight*(.008+(.022+.024*run)*Math.cos(phase)**2);
 const sway=-.017*Math.sin(phase)*weight;
 for(let j=0;j<out.length/16;j++)if(j<7||j>=10&&j<=12||j>=16){out[j*16+12]+=sway;out[j*16+13]-=drop}
 for(const side of [-1,1]){
  const k=side<0?7:13;
  const hip=[side*.063,.395,0],knee=side<0?[-.063,.23,-.031]:[.077,.23,.021];
  const ankle=side<0?[-.097,.08,-.052]:[.131,.08,.026];
  const f=(cycle+(side>0?.5:0))%1,u=2*f-1;
  // The planted shoe travels backward exactly as far as the body advances.
  const z=reach*(u<0?-1-2*u:-1-2*u+4*u*u*(3-2*u));
  // Roll around a stationary heel at landing and toe at push-off.
  const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
  const pitch=u<=0?-.15*(1-smooth((u+1)/.16))+.48*smooth((u+.29)/.29)
                   :.48+.12*Math.sin(Math.PI*u)-.63*smooth(u/.86);
  const pivot=u<=0?(u<-.5?-.055:.092):.092-.147*smooth(u/.65);
  const lift=u>0?(.048+.05*run)*Math.sin(Math.PI*u)**2:0;
  const c=Math.cos(pitch),s=Math.sin(pitch);
  const foot=[side*.063,.08*c+pivot*s+lift,z+pivot*(1-c)+.08*s];
  const y=.395-drop-foot[1],d=Math.hypot(y,foot[2]);
  const along=(d*d+.165**2-.15**2)/(2*d);
  const bend=Math.sqrt(Math.max(0,.165**2-along**2));
  const h=[hip[0]+sway,hip[1]-drop,0];
  const joint=[side*.066+sway*.45,h[1]+(-along*y+bend*foot[2])/d,(along*foot[2]+bend*y)/d];
  function bone(index,a,b,A,B){
   // Rotate in the sagittal plane and interpolate lateral stance correction.
   const j=index*16,dy=b[1]-a[1],dz=b[2]-a[2],Y=B[1]-A[1],Z=B[2]-A[2];
   const len=dy*dy+dz*dz,c=(dy*Y+dz*Z)/len,s=(dy*Z-dz*Y)/len;
   const shear=(B[0]-A[0]-b[0]+a[0])/dy;
   out[j+4]=weight*shear;
   out[j+5]=out[j+10]=1+weight*(c-1);
   out[j+6]=weight*s;out[j+9]=-weight*s;
   out[j+12]=weight*(A[0]-a[0]-shear*a[1]);
   out[j+13]=weight*(A[1]-c*a[1]+s*a[2]);
   out[j+14]=weight*(A[2]-s*a[1]-c*a[2])
  }
  bone(k,hip,knee,h,joint);bone(k+1,knee,ankle,joint,foot);
  // Neutralize the splayed toes in the scan before pitching each boot.
  const turn=side<0?.70:-.29,C=Math.cos(turn),S=Math.sin(turn);
  const basis=[C,s*S,-c*S,0,0,c,s,0,S,-s*C,c*C,0];
  const j=(k+2)*16;
  for(let l=0;l<12;l++)out[j+l]=(l%5===0?1-weight:0)+weight*basis[l];
  for(let axis=0;axis<3;axis++)out[j+12+axis]=weight*(foot[axis]-
   basis[axis]*ankle[0]-basis[4+axis]*ankle[1]-basis[8+axis]*ankle[2])
 }
}
