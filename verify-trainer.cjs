const assert=require('node:assert/strict')
const source=require('fs').readFileSync(__dirname+'/interface.js','utf8')
const follow=new Function('distance','ground','clearPath','openLine','trainer',
 source.slice(source.indexOf('let escort;'))+';return (a,dt)=>{followPal(a,dt);return escort}')
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),ok=()=>true
for(const hz of [30,60,120]){
 const tick=follow(distance,ok,ok,ok,'hana'),a={x:0,z:0}
 let p=tick(a,1/hz),peak=0
 for(const speed of [1.55,3,0,-3,0]){
  const start=p.stride
  for(let i=0;i<3*hz;i++){
   const before={x:p.x,z:p.z}
   a.z+=speed/hz;p=tick(a,1/hz)
   peak=Math.max(peak,distance(before,p)*hz)
   assert(peak<=3.45001)
  }
  if(!speed){assert(p.walk<.001);assert(Math.abs(distance(p,a)-1.28)<.11)}
  else assert(p.stride!==start)
 }
 console.log(hz,'Hz, peak speed',peak.toFixed(2))
}

// During straight travel, each supporting foot should hold its world position.
const residents=require('fs').readFileSync(__dirname+'/residents.js','utf8')
const legs=new Function(residents.slice(residents.indexOf('function hanaLegs'))+';return hanaLegs')()
for(const run of [0,1])for(const side of [-1,1]){
 const j=(side<0?9:15)*16
 const ankle=side<0?[-.097,.08,-.052]:[.131,.08,.026]
 const turn=side<0?.70:-.29
 for(let i=0;i<=60;i++){
  const phase=(side<0?0:Math.PI)+i*Math.PI/60
  const pose=new Float32Array(256)
  legs(pose,phase,1,run)
  // Transform the actual heel or toe pivot through the boot matrix.
  const pivot=i<30?-.055:.092
  const x=ankle[0]-Math.sin(turn)*pivot,z=ankle[2]+Math.cos(turn)*pivot
  const worldZ=i*(1.36+.54*run)/120+1.58*(pose[j+2]*x+pose[j+10]*z+pose[j+14])
  assert(Math.abs(worldZ-((1.36+.54*run)/4+1.58*pivot))<.00001)
  assert(Math.abs(pose[j+1]*x+pose[j+9]*z+pose[j+13])<.00001)
  if(i===0)assert(pose[j+6]<-.1)
  if(i===60)assert(pose[j+6]>.4)
 }
}
console.log('Both boots roll from heel to toe during walking and running')

// Every shipped Pal should settle facing the trainer after yielding sideways.
const roster=Object.keys(require('./content/pal-art.lock.json'))
const lengths=new Function(source.slice(source.indexOf('const followStride='),source.indexOf('function faceTrail'))+';return followStride')()
assert.deepEqual(Object.keys(lengths).sort(),roster.sort())
for(const id of roster){
 const tick=follow(distance,ok,ok,ok,'maya'),a={id,x:0,z:0}
 const p=tick(a,1/60)
 Object.assign(p,{x:.95,z:0,yaw:Math.PI/2,sidestep:.04,path:[],speed:0})
 for(let i=0;i<90;i++){
  const yaw=p.yaw
  tick(a,1/60)
  assert(Math.abs(p.yaw-yaw)<=9/60+1e-8,id+' snapped on turn')
 }
 assert(Math.cos(p.yaw+Math.PI/2)>.999&&p.walk<.001&&Math.abs(p.bank)<.001,id+' did not settle')
}
console.log(roster.length,'Pal follow profiles and idle turns passed')
