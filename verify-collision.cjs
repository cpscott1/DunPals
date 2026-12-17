const fs=require('fs'),assert=require('node:assert/strict')
const src=fs.readFileSync(__dirname+'/DunPals.html','utf8').split('<script>')[1].split('</script>')[0]
new Function(src)
const names=new Function(src.slice(src.indexOf('const names='),src.indexOf('const $='))+'return names')()
const raw=src.slice(src.indexOf('const islands='),src.indexOf('const terrain='))+src.slice(src.indexOf('function clearPath'),src.indexOf('function ellipse'))
const storage=new Map(),localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}
function run(test){
 new Function('assert','fs','names','localStorage',`
 const data=names,els={},$=k=>els[k]??={style:{}},pick={value:'shadowpuff'},start={},msg={};
 let cx=0,cz=0,width=1280,height=720,unit=60;
 `+src.slice(src.indexOf('const rigs='),src.indexOf('async function load'))+raw+test)(assert,fs,names,localStorage)
}
run(`
makeLand()
assert.equal(new Set(regionalProps.map(p=>p[0])).size,7)
for(const [name,x,y,z] of regionalProps)assert(!clearPath(x,z),name+' missing collision')
console.log(regionalProps.length,'regional placements checked')
assert.equal(new Set(plantings.map(t=>t[0])).size,5)
for(const [,x,,z] of plantings){
 assert(!clearPath(x,z))
 assert(!(x> -16.5&&x< -5.5&&Math.abs(z)<2.1))
}
console.log(plantings.length,'tree placements checked')
 // Explore connected walkable space from spawn without teleporting to objectives.
const visits=new Set([0]),queue=[[0,0]],doors=new Set(),talked=new Set(),humans=new Set(),items=new Set()
for(let n=0;n<queue.length;n++){
 const [i,j]=queue[n],x=i*.2,z=j*.2;
 const near=interaction({x,z})
 if(near?.person)humans.add(near.person.id);else if(near)(near.npc?talked:doors).add(near.i)
 for(const r of relics)if(distance({x,z},r)<.9)items.add(r.key)
 for(const [a,b] of [[i+1,j],[i-1,j],[i,j+1],[i,j-1]]){
  const k=a*1024+b
  if(visits.has(k))continue
  visits.add(k)
  const u=a*.2,v=b*.2
  if(ground(u,v)&&clearPath(u,v,bodyRadius)&&[...keepers,...people,camGuide,helperCog].every(q=>distance({x:u,z:v},q)>.76))queue.push([a,b])
 }
}
assert.equal(humans.size,people.length);for(const p of people)assert(clearPath(p.x,p.z,.32),p.id);
console.log('From spawn:',doors.size,'doors',talked.size,'keepers',items.size,'relics')
assert.equal(doors.size,5);assert.equal(talked.size,5);assert.equal(items.size,8)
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
assert(!regionalProps.some(([name,x,,z])=>name==="TradeCrate" && Math.hypot(x-fx,z-fz)<8.5),"Unexpected crate in Frostveil")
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
for(const r of roads)for(let t=0;t<=r.l;t+=.05)assert(clearPath(t*r.u,t*r.v,.52))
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
  const before=distance(a,escort)
  moveBody(a,-dx*.4,-dz*.4)
  assert(distance(a,escort)>before,'trainer must be able to back away')
 }
}
console.log('Companion collisions passed for six directions and four movement speeds')
escort=null;Object.assign(team[0],{x:0,z:0})
moveBody(team[0],-4,-3);assert(distance(team[0],keepers[1])>=.759)
reset(true)
Object.assign(team[0],{x:3.85,z:-4.4})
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
