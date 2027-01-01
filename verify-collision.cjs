const fs=require('fs'),assert=require('node:assert/strict')
const src=require('./page.cjs').page().split('<script>')[1].split('</script>')[0]
new Function(src)
const names=new Function(src.slice(src.indexOf('const names='),src.indexOf('const $='))+'return names')()
const raw=src.slice(src.indexOf('const islands='),src.indexOf('const terrain='))+src.slice(src.indexOf('function clearPath'),src.indexOf('function ellipse'))
// Inspect transformed outcrop vertices before terrain batching discards the model names.
const probe=raw.replace('if(!decodedScenery.has(name)){', "if(name==='OrchardCrate')crates.push([name,x,lift,z]);if(!decodedScenery.has(name)){").replace('const u=points[3*k],v=points[3*k+2];',`
 $&
 if(name.startsWith('MossOutcrop'))rockPoints.push([x+c*u-s*v,z+s*u+c*v]);
`)
const outdoors=JSON.parse(src.slice(src.indexOf('const outdoors=')+15,src.indexOf(';\n',src.indexOf('const outdoors='))))
const storage=new Map(),localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}
function run(test){
 new Function('outdoors','assert','fs','names','localStorage','bundleSource',`
 const rockPoints=[],crates=[],data=names,studioAssets={},els={},$=k=>els[k]??={style:{}},pick={value:'shadowpuff'},start={},msg={};
 let cx=0,cz=0,width=1280,height=720,unit=60;
 `+src.slice(src.indexOf('const rigs='),src.indexOf('async function load'))+probe+test)(outdoors,assert,fs,names,localStorage,src)
}
run(`
const land=makeLand()
const courtRocks=rockPoints.filter(([x,z])=>Math.hypot(x,z)<10)
assert(courtRocks.length,'missing Sunspire outcrop samples')
for(const [x,z] of courtRocks){
 assert(Math.hypot(x-5.14,z-5.18)>3.16,'rock on workshop terrace')
 assert(Math.hypot(x+4.58,z-4.58)>1.54,'rock on spring sill')
 assert(Math.abs(x+3.99)>1.905||Math.abs(z+4.17)>1.925,'rock in Beacon Hall')
 assert(x<3.3||x>6.85||z< -4.55||z>-.35,'rock in market')
}
console.log('Sunspire foundation clearance passed')
assert.equal(crates.length,7)
assert(!clearPath(sunChest.x,sunChest.z),"Sunspire chest missing collision")
assert.equal(new Set([...regionalProps,...crates].map(p=>p[0])).size,6) // The countable ore cart lives in ore.js
for(const [name,x,y,z] of [...regionalProps,...crates])assert(!clearPath(x,z),name+' missing collision')
console.log(regionalProps.length,'regional placements checked')
assert.equal(new Set(plantings.map(t=>t[0])).size,5)
const liquids=[]
for(let k=0;k<land.length;k+=21)if([1,6,9,10,14].includes(land[k+6])){
 const tri=[0,7,14].map(j=>[land[k+j],land[k+j+2]])
 const [[a,b],[c,d],[e,f]]=tri
 if(Math.abs((c-a)*(f-b)-(e-a)*(d-b))>1e-10)liquids.push(tri)
}
const models=JSON.parse(bundleSource.split('const grove=')[1].split(';\\n')[0])
for(const [id,x,y,z,h,yaw] of plantings){
 const m=models[id],scale=h/(m.hi[1]-m.lo[1])
 const p=Buffer.from(m.mesh[0],'base64'),i=district(x,z),[a,b]=islands[i]
 // Only the trunk should break the surface on models with baked ground pads.
 const pad={Laurel:.16,Ember:.065,Frost:.061}[id]
 if(pad)assert(-y/h>=pad,id+' terrain patch above soil')
 let buried=0,r=0
 for(let k=0;k<p.length;k+=12){
  if(y+scale*(p.readFloatLE(k+4)-m.lo[1])>0)continue
  buried++
  r=Math.max(r,scale*Math.hypot(p.readFloatLE(k)-(m.lo[0]+m.hi[0])/2,p.readFloatLE(k+8)-(m.lo[2]+m.hi[2])/2))
 }
 assert(buried>5&&r>.04,id+' unsupported roots')
 for(let j=0;j<64;j++){
  const u=x+(r+.035)*C(j*tau/64),v=z+(r+.035)*S(j*tau/64)
  assert(Math.hypot(u-a,v-b)<edge(i,Math.atan2(v-b,u-a)),id+' overhang')
 }
 for(const tri of liquids){
  let inside=0
  for(let j=0;j<3;j++){
   const [u,v]=tri[j],[w,d]=tri[(j+1)%3],dx=w-u,dz=d-v
   const t=Math.min(1,Math.max(0,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz)))
   assert(Math.hypot(x-u-dx*t,z-v-dz*t)>r+.05,id+' root touches liquid')
   inside+=Math.sign(dx*(z-v)-dz*(x-u))
  }
  assert(Math.abs(inside)<3,id+' inside liquid')
 }
 assert(!clearPath(x,z))
 assert(!(x> -16.5&&x< -5.5&&Math.abs(z)<2.1))
}
console.log(plantings.length,'tree placements checked')
 // Explore connected walkable space from spawn without teleporting to objectives.
let metTurtle=false;
const visits=new Set([0]),queue=[[0,0]],doors=new Set(),talked=new Set(),humans=new Set(),items=new Set()
for(let n=0;n<queue.length;n++){
 const [i,j]=queue[n],x=i*.2,z=j*.2;
 const near=interaction({x,z})
 if(near?.guarded)metTurtle=true;
 else if(near?.person)humans.add(near.person.id);
 else if(near&&!near.shop&&!near.mentor&&!near.chest&&!near.sky)(near.npc?talked:doors).add(near.i)
 keepers.forEach((p,i)=>{if(distance({x,z},p)<1.05)talked.add(i)});
 for(const r of relics)if(distance({x,z},r)<.9)items.add(r.key)
 for(const [a,b] of [[i+1,j],[i-1,j],[i,j+1],[i,j-1]]){
  const k=a*1024+b
  if(visits.has(k))continue
  visits.add(k)
  const u=a*.2,v=b*.2
  if(ground(u,v)&&clearPath(u,v,bodyRadius)&&[...keepers,...people,camGuide,helperCog,meadowGuard].every(q=>distance({x:u,z:v},q)>.76))queue.push([a,b])
 }
}
assert.equal(humans.size,people.length);for(const p of people)assert(clearPath(p.x,p.z,.32),p.id);
console.log('From spawn:',doors.size,'doors',talked.size,'keepers',items.size,'relics')
assert(metTurtle);assert.equal(doors.size,5);assert.equal(talked.size,5);assert.equal(items.size,8)
// Hold one direction from off-center approaches, with a dodge at the mouth.
let crossings=0
for(const {u,v} of roads)for(const dir of [-1,1])for(const z of [-1.75,-1.4,-1.05,0,1.05,1.4,1.75])for(const hz of [20,60,120])for(const orbit of [0,-.22,.22]){
 reset(true,true)
 const a=team[0]
 const start=dir<0?5.85:16.15
 Object.assign(a,{x:start*u-z*v,z:start*v+z*u});a.y=marketHeight(a.x,a.z)
 assert(clearPath(a.x,a.z,bodyRadius),'approach '+a.x+' '+a.z)
 cam.angle=orbit; keys.add(u?(dir*u>0?'KeyA':'KeyD'):(dir*v>0?'KeyW':'KeyS'))
 for(let n=0;n<hz*7;n++){
  if(n===Math.floor(.08*hz))a.dodge=.22
  step(1/hz)
  assert(clearPath(a.x,a.z,bodyRadius)&&a.y>=0,'clipped bridge '+[u,v,dir,z,hz,orbit,a.x,a.z])
  if(dir<0?a.x*u+a.z*v>15.55:a.x*u+a.z*v<6.45)break
 }
 assert(dir<0?a.x*u+a.z*v>15.55:a.x*u+a.z*v<6.45,'stuck from '+dir+' at '+z+' ending '+a.x+' '+a.z)
 crossings++
}
console.log(crossings,'bidirectional off-center crossings passed')
reset(true,true)
const [fx,fz]=islands[4]
assert(!crates.some(([name,x,,z])=>name==="OrchardCrate" && Math.hypot(x-fx,z-fz)<8.5),"Unexpected crate in Frostveil")
for(const offset of [-.36,-.22,0,.22,.36]){
 const p=team[0]
 Object.assign(p,{x:fx-1.9,z:fz+1.9+offset})
 for(const end of [fx+(Math.abs(offset)>.25?1.95:2.32),fx-1.9]){
  moveBody(p,end-p.x,0)
  assert(Math.abs(p.x-end)<.001,'Blocked Frostveil pier at '+p.x+' lane '+offset)
 }
}
console.log('Frostveil pier entrance and return passed in five lanes up to the end posts')
reset(true,true)
for(const {u,v} of roads)for(const side of [-1,1]){
 const p=team[0]
 Object.assign(p,{x:11*u,z:11*v,vx:-v*side*90,vz:u*side*90})
 step(.05)
 const offset=Math.abs(p.z*u-p.x*v)
 assert(offset<=1.01&&offset>.93&&p.vz===0&&p.vx===0)
}
for(const p of [...relics,...keepers])assert(clearPath(p.x,p.z,bodyRadius),p.key||p.npc)
// The Planet sign stands on the Astrarium path, so that lane ends there and splits around it.
for(const r of roads)for(let t=0;t<=(r.v===-1?r.l-signReach-.8:r.l);t+=.05)assert(clearPath(t*r.u,t*r.v,.52))
for(const side of [-1,1])for(let z=-17;z>=-20.6;z-=.05)assert(clearPath(side*.95,z,.52))
for(const x of [-.6,-.2,0,.2,.6])for(const orbit of [0,-.22,.22]){
 reset(true,true);trainer='maya';keys.clear();cam.angle=orbit
 const a=team[0];Object.assign(a,{x,z:-15});keys.add('KeyW')
 for(let n=0;n<720&&a.z>-24.4;n++)step(1/60)
 keys.clear();assert(a.z<=-24.4,'Stuck on the way through the Astrarium '+[x,orbit,a.x,a.z])
}
for(const [x,z] of [[spring.x,spring.z],[-3,-4],[5,-3.2],[5.32,2.57],[workshopSite.x,workshopSite.z],[7.3,1.52],[24,-4.6],[-26.5,2.9],[2.68,19.85]])assert(!clearPath(x,z),[x,z].join())
for(const mode of [true,false]){
 reset(true,mode)
 const a=team[0]
 Object.assign(a,{x:0,z:4.58,vx:-200})
 step(.05);assert(a.x>-3 && a.vx===0)
 Object.assign(a,{x:5.2,z:-1.8,y:.36,vz:-80,dodge:.2})
 step(.05);assert(a.z>-2.3)
 Object.assign(a,{x:-4.65,z:0})
 moveBody(a,0,-10);assert(a.z>-2.2&&a.z<-1.9)
}
reset(true,true)
trainer='maya'
for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[.6,.8],[-.6,-.8]]){
 for(const stepSize of [.03,.105,.8,3]){
  const a=team[0];Object.assign(a,{x:0,z:0})
  escort={x:dx*1.25,z:dz*1.25,path:[],speed:0,stride:0,walk:0,yaw:0}
  for(let i=0;i<Math.ceil(2/stepSize);i++){
   moveBody(a,dx*stepSize,dz*stepSize,true)
   followPal(a,1/60)
   assert(distance(a,escort)>=companionGap-1e-7,'trainer crossed companion')
  }
  const before=a.x*dx+a.z*dz
  assert(before>=1.999,'companion blocked forward progress')
  moveBody(a,-dx*.4,-dz*.4)
  assert(Math.abs(a.x*dx+a.z*dz-before+.4)<1e-6,'trainer must be able to back away')
  assert(distance(a,escort)>=companionGap-1e-7)
 }
}
console.log('Companion collisions passed for six directions and four movement speeds')
escort=null;Object.assign(team[0],{x:0,z:0})
moveBody(team[0],-4,-3);assert(distance(team[0],keepers[1])>=.759)
reset(true)
Object.assign(team[0],{x:2.95,z:-3.7})
Object.assign(team[1],{x:5.1,z:-1.7})
for(const a of team)assert(clearPath(a.x,a.z,bodyRadius),"start");team[0].charge=100;assert(!openLine(...team));strike(...team,2);assert(!team[1].hp)
for(let i=0;i<360&&!team[0].hp;i++){clock+=1/60;step(1/60)}
assert(team[0].hp>0,'Opponent must navigate around the market')
console.log('Obstacle, bridge, knockback, dodge and opponent checks passed')
`)

// Test coplanar triangles in the Frostveil ground layer using separating axes.
run(`
const v=makeLand(),layers=new Map()
for(let k=0;k<v.length;k+=21){
 const y=v[k+1]
 if(y<0||y>.25||v[k+8]!==y||v[k+15]!==y||v[k+2]<14)continue
 const pts=[k,k+7,k+14].map(i=>[v[i],v[i+2]])
 const paint=[...v.slice(k+3,k+7)].join(',')
 if(!layers.has(y))layers.set(y,[])
 layers.get(y).push({pts,paint})
}
function separate(a,b){
 return a.some(([x,z],i)=>{
  const [u,w]=a[(i+1)%3],project=([X,Z])=>(X-x)*(w-z)-(Z-z)*(u-x)
  const A=a.map(project),B=b.map(project)
  return Math.max(...A)<=Math.min(...B)+1e-7||Math.max(...B)<=Math.min(...A)+1e-7
 })
}
let conflicts=0
for(const [y,list] of layers){
 for(const [i,a] of list.entries())for(const b of list.slice(i+1)){
  if(a.paint===b.paint||separate(a.pts,b.pts)||separate(b.pts,a.pts))continue
  conflicts++
 }
}
console.log('Frostveil overlapping differently shaded ground triangles',conflicts)
assert.equal(conflicts,0)
`)

run(`
makeLand()
for(const [left,right,z] of [[23.55,27.46,0],[23.55,27.46,.44],[23.55,27.46,-.44],[21.73,22.95,3.78]]){
 for(const sign of [-1,1])for(const hz of [30,60,120]){
  reset(true,true);keys.clear();cam.angle=0
  const a=team[0],x=sign===1?left:right,end=sign===1?right:left
  Object.assign(a,{x,z,y:marketHeight(x,z)})
  keys.add(sign===1?'KeyD':'KeyA')
  let peak=a.y
  for(let f=0;f<hz*4&&(end-a.x)*sign>0;f++){
   step(1/hz)
   peak=Math.max(peak,a.y)
   assert(Math.abs(a.y-marketHeight(a.x,a.z))<1e-5,'Lost floor on Emberwatch crossing')
  }
  assert((end-a.x)*sign<=0&&peak>=.31,'Blocked Emberwatch path '+[x,z,a.x,a.z,peak])
 }
}
for(const [x,z] of [[25.5,1.01],[25.5,-1.01],[18.51,3.78],[20.25,2.46]])assert(!clearPath(x,z))
console.log('Emberwatch bridge and loading stairs passed in both directions at 30/60/120 Hz')
// Reverse immediately with the same follower. Fresh one-way spawns alone
// cannot catch a Pal parked on the trainer's return path.
for(const [start,end,z] of [[23.4,27.58,0],[23.1,21.73,3.78],[-1.96,2.27,24.9]]){
 for(const hz of [30,60,120])for(const sprint of [false,true]){
  reset(true,true);trainer='maya';keys.clear();cam.angle=0
  const a=team[0]
  Object.assign(a,{x:start,z,y:marketHeight(start,z)})
  for(const target of [end,start,end,start]){
   const sign=Math.sign(target-a.x)
   keys.clear();keys.add(sign>0?'KeyD':'KeyA')
   if(sprint)keys.add('ShiftLeft')
   for(let n=0;n<4*hz&&(target-a.x)*sign>0;n++){
    const last=a.x
    step(1/hz)
    assert((a.x-last)*sign>0,'Stalled on reversal '+[start,target,hz,sprint,a.x])
    assert(escort&&ground(escort.x,escort.z),'Pal left the route')
    assert(Math.hypot(distance(a,escort),escort.lift||0)>=companionGap-1e-6,'Pal overlapped trainer '+[a.x,escort.x,hz,sprint])
   }
   assert((target-a.x)*sign<=0,'Missed turnaround')
  }
  keys.clear()
  for(let n=0;n<2*hz;n++)step(1/hz)
  assert(!escort.hop&&distance(a,escort)<1.65,'Pal did not settle')
 }
}
// Turn back again while the Pal is airborne, then stop near its original target.
for(const duration of [3,8,14,20]){
 reset(true,true);trainer='maya';cam.angle=0
 const a=team[0];Object.assign(a,{x:23.4,z:0})
 for(const [key,frames] of [['KeyD',130],['KeyA',duration],['KeyD',30],[null,90]]){
  keys.clear();if(key)keys.add(key)
  for(let i=0;i<frames;i++)step(1/60)
 }
 assert(!escort.hop&&distance(a,escort)>=companionGap,'Unsafe landing after double turn')
}
console.log('Repeated bridge, stairs and pier reversals passed at walk and sprint speeds')
`)
