// Sunspire Post: Otto, the courier, the parcels and the lift, without a GPU.
const fs=require('fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const js=fs.readFileSync(__dirname+'/DunPals.html','utf8').split('<script>')[1].split('</script>')[0]
const graphics=new Proxy({},{get:(_,key)=>key==='createLinearGradient'||key==='createRadialGradient'?()=>({addColorStop(){}}):()=>true}),elements={}
const get=id=>elements[id]??={style:{},hidden:true,getContext:()=>graphics,blur(){},add(){},value:'shadowpuff'}
let tick,saved={}
const context=vm.createContext({document:{getElementById:get},innerWidth:1400,innerHeight:800,Image:class{async decode(){}},Option:class{},atob,localStorage:{getItem(){return null},setItem(k,v){saved[k]=v}},requestAnimationFrame:f=>tick=f})
;(async()=>{
 await vm.runInContext(js,context)
 tick(10);get('confirmTrainer').onclick();get('tour').onclick();get('skipStory').onclick();get('advance').onclick();tick(25)
 const run=code=>vm.runInContext(code,context)
 run("globalThis.check=(ok,why)=>{if(!ok)throw Error(why||'check failed')}");
 run(String.raw`// One round: Otto loads a parcel, the courier carries it, sets it on the lift, and comes back empty.
{
 check(clearPath(otto.x,otto.z)&&clearPath(parcelLift.x,parcelLift.z,.2));
 for(const p of people)check(Math.hypot(p.x-otto.x,p.z-otto.z)>1.32,p.npc+' stands too close to Otto');
 let old=delivery(0),loaded=0,sunk=0,empty=0;
 for(let j=1;j<=3*courierLap*60;j++){
  const p=delivery(j/60),b=p.box,o=old.box;
  check(Math.hypot(p.x-old.x,p.z-old.z)<.05,'no jumps on the road');check(Math.abs(Math.sin((p.yaw-old.yaw)/2))<.12,'no snapping around');
  if(b&&o&&b.look===o.look)check(Math.hypot(b.x-o.x,b.y-o.y,b.z-o.z)<.12,'the parcel never jumps');
  if(b&&!o)loaded++;if(!b&&o){sunk++;check(o.y<-.35,'the lift has lowered it below ground')}
  if(!b&&p.motion>.5)empty++;
  for(const q of people)check(Math.hypot(p.x-q.x,p.z-q.z)>.62,q.npc+' is in the way');
  old=p
 }
 check(loaded===3,'three parcels in three rounds');check(sunk>=2);check(empty>300);
 // The dock keeps clear of the market, and a player can walk from the plaza to Otto and back.
 check(exploring&&postAt.x-1.52-6.85>1,'the dock crowds the market');
 {const seen=new Set(['0,0']),q=[[0,0]];let there=false;
  while(q.length&&!there){const [i,j]=q.shift();if(Math.hypot(i*.2-otto.x,j*.2-otto.z)<1.4)there=true;
   for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=i+u,b=j+v,k=a+','+b;if(seen.has(k)||Math.abs(a*.2)>13||Math.abs(b*.2)>9||!ground(a*.2,b*.2)||!clearPath(a*.2,b*.2,bodyRadius))continue;seen.add(k);q.push([a,b])}}
  check(there,'no way to walk to Otto')}
 // Nobody can slip off the terrace: flood out from Otto's side without crossing the wall.
 {const seen=new Set(['0,0']),q=[[0,0]],ox=otto.x-.9,oz=otto.z+.4;
  while(q.length){const [i,j]=q.shift();
   for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=i+u,b=j+v,k=a+','+b,x=ox+a*.08,z=oz+b*.08;if(seen.has(k)||x<7.4||z>-1.5||!clearPath(x,z,bodyRadius))continue;check(ground(x,z),'a gap in the terrace at '+x.toFixed(2)+', '+z.toFixed(2));seen.add(k);q.push([a,b])}}
  check(seen.size>300,'the terrace needs room to stand')}
 {const was=exploring;exploring=false;check(!ground(postAt.x,postAt.z+1.6),'the landing must stay out of battles');exploring=was}
 // Otto's hands reach the belt and the courier's back, and every pose is finite.
 const m=studioAssets.Otto;let prior=null;
 for(let q=0;q<5;q+=1/30){
  routeTime=q;const pose=armPose(m,q,ottoPose(m,q));check(pose.every(Number.isFinite));
  const held=heldParcel();if(held&&prior&&q<ottoGives)check(Math.hypot(held.x-prior.x,held.y-prior.y,held.z-prior.z)<.14,'smooth hand-over at '+q);
  if(q>1.3&&q<2.1){const [l,r]=[palmAt(m,pose,0),palmAt(m,pose,1)];check(Math.abs((r[0]-l[0])*otto.h-.47)<.06,'hands on both sides')}
  prior=q<ottoGives?held:null
 }
 routeTime=ottoGives-.01;const last=heldParcel();routeTime=ottoGives;const first=delivery(routeTime).box;check(Math.hypot(last.x-first.x,last.y-first.y,last.z-first.z)<.06,'the parcel lands on his back');
 // His walk: flat ground, no leg tuck, steps that keep pace, and a parcel that stays on his back.
 for(let f=0;f<=1;f+=.01){const [x,z]=courierRoad.at(f);check(marketHeight(x,z)<.15,'the road climbs too high at '+x.toFixed(2)+', '+z.toFixed(2));check(clearPath(x,z,.2),'the road is blocked at '+x.toFixed(2)+', '+z.toFixed(2))}
 {let old=delivery(0);for(let j=1;j<=courierLap*60;j++){const p=delivery(j/60),go=Math.hypot(p.x-old.x,p.z-old.z);
  check(p.onFoot&&!p.lift);check(p.phase>=old.phase-1e-6||j>=courierLap*60-1,'steps never run backward');
  check(Math.abs(go-Math.hypot(old.x-(old.px??old.x),old.z-(old.pz??old.z)))<.03||!old.px,'no sudden start or stop');
  if(go>.004)check(p.phase>old.phase,'feet move whenever he does');p.px=old.x;p.pz=old.z;old=p}}
 // All three parcels get a turn, and the platform carries them down out of sight.
 {const looks=new Set();Object.assign(cam,{x:postAt.x,z:postAt.z});
  for(let k=0;k<3;k++){routeTime=k*courierLap+3;const list=postScenery();check(list.every(p=>p[0]&&p.slice(1).every(Number.isFinite)),'post scenery');for(const p of list)looks.add(p[0])}
  for(const k of [...postProps,'PostStock'])check(looks.has(studioAssets[k]),k+' never appears')
 }
 // Talking to Otto works at any point in the round.
 for(const q of [0,1.6,3.2,8]){reset(true,true);Object.assign(team[0],{x:otto.x-.5,z:otto.z+1.05,y:0});routeTime=q;check(interaction(team[0]).verb==='Talk to Otto');interact();check(speaking);answer(1);check(speaking);closeTalk();check(!speaking&&progress.has('metOtto'));interact();answer(0);check(!speaking&&desk?.view==='board'&&paused,'Otto opens the Beacon Desk');closeDesk();check(!desk&&!paused&&exploring)}
}
`);
 console.log('Otto, the courier round, hand-overs, lift and conversation passed')
})().catch(e=>{console.error(e);process.exit(1)})
{
 // From any side, a chat with Otto is filmed from the front of the post office.
 const src=require('node:fs').readFileSync(__dirname+'/residents.js','utf8'),i=src.indexOf('const postView='),code=src.slice(i,src.indexOf('\n};',i)+3);
 const postView=new Function('S','C',code+';return postView')(Math.sin,Math.cos);
 for(let k=0;k<72;k++){const v=postView(k*Math.PI/36-Math.PI);if(!(v>=-.42&&v<=.8))throw new Error('Otto chat camera leaves the front of the post office')}
 console.log('Otto chat camera stays in front of the post office')
}
