// Run Nia and Mr. Cam through full timetables without a GPU.
const fs=require('fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const js=fs.readFileSync(__dirname+'/DunPals.html','utf8').split('<script>')[1].split('</script>')[0]
const graphics=new Proxy({},{get:(_,key)=>key==='createLinearGradient'?()=>({addColorStop(){}}):()=>true}),elements={}
const get=id=>elements[id]??={style:{},hidden:true,getContext:()=>graphics,blur(){},add(){},value:'shadowpuff'}
let tick
const context=vm.createContext({document:{getElementById:get},innerWidth:1400,innerHeight:800,Image:class{async decode(){}},Option:class{},atob,localStorage:{getItem(){return null},setItem(){}},requestAnimationFrame:f=>tick=f})
;(async()=>{
 await vm.runInContext(js,context)
 tick(10);get('confirmTrainer').onclick();get('tour').onclick();get('skipStory').onclick();get('advance').onclick();tick(25)
 const run=code=>vm.runInContext(code,context)
 const day=(seconds,hz=60)=>JSON.parse(run(`(()=>{
  const seen={nia:[],cam:[]},n=people[0],m=camGuide;let apart=9,others=9,hits=0,jump=0;
  for(let i=0;i<${seconds}*${hz};i++){
   const x=n.x,z=n.z,u=m.x,v=m.z;
   step(1/${hz});clock+=1/${hz};
   jump=Math.max(jump,Math.hypot(n.x-x,n.z-z),Math.hypot(m.x-u,m.z-v));
   apart=Math.min(apart,distance(n,m));
   for(const q of [...keepers.filter((_,i)=>i!==1),helperCog,...people.slice(1)])others=Math.min(others,distance(n,q),distance(m,q));
   for(const p of [n,m])if(!clearPath(p.x,p.z,bodyRadius)||!ground(p.x,p.z))hits++;
   if(n.stop&&seen.nia.at(-1)!==n.stop)seen.nia.push(n.stop);
   if(m.stop&&seen.cam.at(-1)!==m.stop)seen.cam.push(m.stop)
  }
  return JSON.stringify({seen,apart,others,hits,jump})})()`))
 const check=(r,hz)=>{assert.equal(r.hits,0);assert(r.apart>1.2,'crowded '+r.apart);assert(r.others>.85,'brushed '+r.others);assert(r.jump<=.83/hz)}
 run('Object.assign(team[0],{x:0,z:-5.2})')
 let r=day(60);check(r,60)
 assert.deepEqual([...new Set(r.seen.nia)].sort(),['fountain','spout'])
 assert.deepEqual([...new Set(r.seen.cam)].sort(),['crate','workshop'])
 run("for(const k of ['pump','flow-tested','crew-friend'])progress.add(k)")
 for(const hz of [20,60,120]){
  day(30,hz);r=day(130,hz);check(r,hz)
  for(const s of ['fountain','market','lawn'])assert(r.seen.nia.includes(s),s)
  for(const s of ['workshop','crate','check'])assert(r.seen.cam.includes(s),s)
 }
 // A player nearby holds them still and turns them around. Leaving releases them.
 run("for(let i=0;i<12000&&people[0].walk<.95;i++)step(1/60);Object.assign(team[0],{x:people[0].x+1.2,z:people[0].z})")
 run('for(let i=0;i<60;i++)step(1/60)');const x=run('people[0].x'),z=run('people[0].z')
 run('for(let i=0;i<600;i++)step(1/60)')
 assert.equal(run('people[0].x'),x);assert.equal(run('people[0].z'),z)
 assert(run("Math.cos(people[0].yaw-Math.atan2(team[0].x-people[0].x,team[0].z-people[0].z))>.98"))
 assert.equal(run('interaction(team[0]).person.id'),'Nia')
 // Dialogue pauses the timetable and leaves both in place.
 run('interact()');assert(run('paused'));run('closeTalk()');assert.equal(run('people[0].x'),x)
 run('Object.assign(team[0],{x:0,z:-5.2});for(let i=0;i<900;i++)step(1/60)')
 assert(run('Math.hypot(people[0].x-'+x+',people[0].z-'+z+')>.5'),'Nia did not resume')
 // Cog does not speak for Nia while she is away.
 run("for(let i=0;i<12000&&people[0].stop!=='market';i++)step(1/60)")
 assert(!run('interaction({x:helperCog.x+.5,z:helperCog.z+.5})?.person'))
 // The workshop fades when it stands between the camera and the player, and stays solid otherwise.
 run("Object.assign(camGuide,courtStops.crate)")
 for(const [x,z,hidden] of [[.6,9,false],[2.6,2.4,true],[0,0,false]]){
  run(`Object.assign(team[0],{x:${x},z:${z}});cx=${x};cz=${z};cam.angle=0;cam.dist=0;for(let i=0;i<40;i++)view(1/60)`)
  assert.equal(run('hidesFriend(studioAssets.ClockWorkshop,workshopSite.x,.08,workshopSite.z,studioAssets.ClockWorkshop.worldHeight,workshopSite.yaw)'),hidden,x+','+z)
 }
 // Reduced motion keeps them where they are.
 run('reduceMotion=true');const still=day(40);assert.equal(still.jump,0)
 console.log('Two timetables, three frame rates, greetings, dialogue and reduced motion passed')
})().catch(e=>{console.error(e);process.exitCode=1})
