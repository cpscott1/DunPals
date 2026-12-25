const fs=require('fs'),assert=require('node:assert/strict')
const src=fs.readFileSync(__dirname+'/DunPals.html','utf8').split('<script>')[1].split('</script>')[0]
new Function(src)
const names=new Function(src.slice(src.indexOf('const names='),src.indexOf('const $='))+'return names')()
const raw=src.slice(src.indexOf('const islands='),src.indexOf('const terrain='))+src.slice(src.indexOf('function clearPath'),src.indexOf('function ellipse'))
const storage=new Map(),localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}
function run(test){
 new Function('assert','fs','names','localStorage',`
 function render(){} // This suite runs without WebGL.
 const data=names,els={},$=k=>els[k]??={style:{}},pick={value:'shadowpuff'},start={},msg={};
 let cx=0,cz=0,width=1280,height=720,unit=60;
 `+src.slice(src.indexOf('const rigs='),src.indexOf('async function load'))+raw+test)(assert,fs,names,localStorage)
}
run(`
const t=makeLand();if(process.env.DUMP)fs.writeFileSync('/tmp/plants.json',JSON.stringify([...plantings,...regionalProps,...landDetails]));assert(t.every(Number.isFinite));if(process.env.DUMP)fs.writeFileSync('/tmp/land.buf',Buffer.from(t.buffer))
const tagCount=id=>t.reduce((n,v,i)=>n+Number(i%7===6&&v===id),0)
assert.equal(tagCount(12),4*8*6)
assert.equal(tagCount(13),4*3*4*6)
assert.equal(tagCount(11),4*8*16*6)
assert.equal(tagCount(6),(48+36)*3)
for(let j=0;j<t.length;j+=7)if(t[j+6]===6||t[j+6]===11){
 const color=[3,4,5].map(k=>Math.round(255*t[j+k]).toString(16).padStart(2,'0')).join('')
 assert.equal('#'+color,spring.water,'Fountain color mismatch')
}
assert.equal(tagCount(9),(48+20)*3)
assert(tagCount(1)>0&&tagCount(10)>0)
assert.equal(tagCount(14),2*32*3)
// Each ground-level lava edge vertex must also belong to the cooled bank.
const bank=new Set(),channelEdge=new Set()
for(let k=0;k<t.length;k+=7){
 if(t[k]<16||Math.abs(t[k+1]-.046)>1e-6)continue
 const key=t[k]+','+t[k+2]
 if(t[k+6]===0)bank.add(key)
 if(t[k+6]===10&&Math.abs(t[k+3])===1)channelEdge.add(key)
}
assert(channelEdge.size===108,'Missing Emberwatch bank samples')
for(const key of channelEdge)assert(bank.has(key),'Gap at lava edge '+key)
// Follow actual shared triangle vertices from each basin to below its cliff.
const water=new Map()
for(let j=0;j<t.length;j+=21){
 if(t[j+6]===1||t[j+6]===13)assert(Math.hypot(t[j],t[j+2])>11,'Waterfall or mist in Sunspire Court')
 if(t[j+6]!==1)continue
 const tri=[0,7,14].map(k=>[t[j+k],t[j+k+1],t[j+k+2]].join(','))
 for(const key of tri){
  if(!water.has(key))water.set(key,new Set())
  for(const other of tri)water.get(key).add(other)
 }
}
for(const [x,z,w,d,y] of [[-20,2.5,2.02,1.32,.03],[-4.43,-20.48,1.18,.91,.035],[2.25,25,3.53,2.32,.03],[-2.86,27.94,1.32,.92,.035]]){
 const start=[...water.keys()].find(key=>{
  const [a,h,b]=key.split(',').map(Number)
  return ((a-x)/w)**2+((b-z)/d)**2<1&&Math.abs(h-y)<.05
 })
 assert(start,'Missing source '+x+','+z)
 const connected=new Set([start])
 for(const key of connected)for(const neighbor of water.get(key))connected.add(neighbor)
 assert([...connected].some(key=>Number(key.split(',')[1])<-5),'Disconnected fall')
 for(const key of connected)water.delete(key)
}
assert.equal(water.size,0,'Orphaned cascade')
console.log('All four sources connect to their cliff drops, four jets, mist and lava verified')
for(let road of roads)for(let k=0;k<=road.l;k+=.025)assert(ground(k*road.u,k*road.v))
for(let spot of [...halls,...relics,...keepers])assert(ground(spot.x,spot.z))
for(const spot of [...relics,...keepers])assert(clearPath(spot.x,spot.z))
for(const [i,door] of halls.entries()){
 const a={x:door.x,z:door.z+(i===1?0:1.25)}
 assert(clearPath(a.x,a.z));assert.equal(interaction(a).i,i);assert(!interaction(a).npc)
}
assert(!clearPath(-3,-4))
assert(!clearPath(spring.x,spring.z))
for(let j=0;j<72;j++){
 const a=tau*j/72
 assert(ground(spring.x+1.44*C(a),spring.z+1.44*S(a)))
 if(C(a)<0&&S(a)>0)assert(clearPath(4.88*C(a),4.88*S(a)))
}
assert(t.some((v,i)=>i%7===6&&v===6)&&t.some((v,i)=>i%7===6&&v===7))
console.log('Fountain footprint, compass clearance and animation tags passed')
reset(true,true);
assert.equal(interaction({x:-4.65,z:-2.05}).verb,'Read the beacon map');
assert(!interaction({x:-5.9,z:-2}));
assert.equal(interaction(keepers[1]).verb,'Talk to Lyra');
for(let j=0;j<courierLap*60;j++){
 const p=delivery(j/60);assert(Math.hypot(p.x,p.z)>4.88 && ground(p.x,p.z) && clearPath(p.x,p.z))
}
assert(!clearPath(5.08,-3.27));assert(clearPath(5.08,-2.05));
// At walking pace the courier reaches the center lane on the return trip.
team[0].x=5.15;team[0].z=0;
keys.add('KeyW')
for(let j=0;j<79;j++)step(1/60)
keys.clear();assert(Math.abs(team[0].y-.36)<1e-6)
reset(true,true)
team[0].x=6.2;team[0].z=0;
for(const k of ['KeyW','KeyS']){
 keys.add(k);
 for(let j=0;j<79;j++){
  step(1/60);const a=team[0];
  assert(Math.abs(a.y-marketHeight(a.x,a.z))<1e-6)
 }
 keys.clear();assert(Math.abs(team[0].y-(k==='KeyW'?.36:0))<1e-6)
}
// The case rides on his back on the road and rests on clear ground at both ends, without a jump.
{
 let rests=new Set(),old=delivery(0);
 for(let j=1;j<=courierLap*60;j++){
  const p=delivery(j/60),c=p.case,m=delivery(courierLap-j/60).case;
  assert(Math.hypot(c.x-old.case.x,c.z-old.case.z,c.drop-old.case.drop)<.12);assert(Math.abs(Math.sin((p.yaw-old.yaw)/2))<.1);
  assert(Math.abs(c.down-m.down)<1e-6&&Math.abs(c.x-m.x)<1e-6);
  if(p.motion>.05)assert.equal(c.down,0);
  if(c.down===1){assert(Math.abs(c.drop+.6)<1e-6&&clearPath(c.x,c.z,.2));rests.add(p.z>0?'workshop':'market')}
  old=p
 }
 assert.equal(rests.size,2)
}
// Nobody gets stuck behind him or the case, whichever moment they arrive.
for(let k=0;k<40;k++)for(const [key,x,z] of [['KeyD',3.4,.4],['KeyA',8.2,.4]]){
 reset(true,true);Object.assign(team[0],{x,z,y:0});routeTime=k*courierLap/40;keys.add(key);let far=0;
 for(let j=0;j<420;j++){step(1/60);far=Math.max(far,Math.abs(team[0].x-x));if(speaking)closeTalk()}
 keys.clear();assert(far>9,[key,z,k,far].join())
}
console.log('Door, courier loop and two-way ramp walk passed')
// Let the knockout beam finish before checking the result.
const settle=()=>{for(let i=0;i<600&&(knockout||victory?.leave);i++){clock+=1/60;step(1/60)}}
for(let id in names){
 pick.value=id;reset(true);team[1].x=-2;strike(...team,1);assert(team[1].hp>0);assert(team[0].attack>0)
 reset(true);team[1].x=-2;strike(...team,0);assert.equal(team[1].hp,12)
 for(let j=0;j<3;j++){team[1].y=-5;step(.01);settle()}assert(!playing);
}
console.log('11 combat kits, walkways and 18 destinations verified')
reset(true,true);
function go(p){Object.assign(team[0],{x:p.x,z:p.z,y:0});step(.016)}
go(keepers[1]);interact();assert(progress.has('talk1'))
go(halls[1]);interact();assert.equal(boss,0)
for(let i of outer){
 go(keepers[i]);interact();if(speaking)answer(0);assert(progress.has('talk'+i))
 go(halls[i]);interact();assert(!lit(i))
 for(let r of relics.filter(q=>q.i===i)){go(r);go(r)}
 assert.equal(found(i),2);go(halls[i]);interact();assert(lit(i));pin=i;interact();assert.equal(checkpoint,1);assert.equal(pin,null)
 if(countLit()===2||countLit()===4){
  let level=countLit()/2;pin=1
  go(halls[1]);interact();if(speaking)answer(0);assert.equal(boss,level)
  warning=.01;step(.02);assert(pulse>0)
  team[0].lives=1;team[0].y=-5;step(.016);settle();assert(exploring);assert.equal(countLit(),level*2);assert.equal(pin,1)
  go(halls[1]);interact();if(speaking)answer(0);assert.equal(boss,level)
  for(let j=0;j<level+1;j++){team[1].y=-5;step(.016);settle()}
  assert(exploring);assert.equal(pin,null);assert(progress.has(level===1?'warden':'crown'))
 }
}
assert(![...progress].some(f=>f.startsWith('story:')||f.startsWith('clue:')))
console.log('4 keeper quests, collectibles, doors, boss gates, losses, retries and wins passed')
`)
run(`reset(true,true);assert.equal(countLit(),4);assert(progress.has('crown'));assert(objective().includes('Skykeeper'));console.log('Campaign restored after reload')`)
