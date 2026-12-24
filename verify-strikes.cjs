// Run every Pal's punches, kicks, swipes and gusts, without a GPU.
const fs=require('fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const js=fs.readFileSync(__dirname+'/DunPals.html','utf8').split('<script>')[1].split('</script>')[0]
const graphics=new Proxy({},{get:(_,key)=>key==='createLinearGradient'||key==='createRadialGradient'?()=>({addColorStop(){}}):()=>true}),elements={}
const get=id=>elements[id]??={style:{},hidden:true,getContext:()=>graphics,blur(){},add(){},value:'shadowpuff'}
let tick
const context=vm.createContext({document:{getElementById:get},innerWidth:1400,innerHeight:800,Image:class{async decode(){}},Option:class{},atob,localStorage:{getItem(){return null},setItem(){}},requestAnimationFrame:f=>tick=f})
;(async()=>{
 await vm.runInContext(js,context)
 tick(10);get('confirmTrainer').onclick();get('tour').onclick();get('skipStory').onclick();get('advance').onclick();tick(25)
 const run=code=>vm.runInContext(code,context)
 run("globalThis.ready=id=>{reset(true);keys.clear();clock=50;team[0]=fighter(id,0);Object.assign(team[0],{x:-1,z:.4});Object.assign(team[1],{x:.9,z:.4,cd:99});view(.016)}")
 run("globalThis.tickDuel=s=>{for(let i=0;i<Math.round(s*60);i++){clock+=1/60;if(!holdHit(1/60))step(1/60)}}")
 const ids=run('Object.keys(names)');assert.equal(ids.length,11);assert(run('Object.keys(names).every(id=>strikeMoves[id].length>1&&swooshTint[id])'))
 for(const id of ids){
  const count=run(`strikeMoves['${id}'].length`),shapes=new Set()
  run(`ready('${id}')`)
  for(let c=0;c<count;c++){
   run('Object.assign(team[0],{cd:0,x:-1,z:.4});Object.assign(team[1],{hp:0,hit:0,vx:0,vz:0,vy:0,x:.9,z:.4,y:0,launch:null});strike(...team,0)')
   assert.equal(run('team[0].combo'),c);assert.equal(run('team[1].hp'),12)
   run('tickDuel(.06)');const x=run('team[0].x')
   const q=run('Array.from(launchPose(team[0],pose(posedAlone(team[0]),clock),2.2))');assert(q.every(Number.isFinite),id+c);shapes.add(q.map(v=>v.toFixed(2)).join())
   assert.equal(run('team[0].x'),x);run('drawSwoosh(team[0]);drawGusts()')
   assert.equal(run('gusts.length'),id==='shadowpuff'?1:0)
   for(let i=0;i<24;i++)assert(run('tickDuel(1/60);Array.from(launchPose(team[0],pose(posedAlone(team[0]),clock),2.2)).every(Number.isFinite)'));run('drawGusts()')
  }
  assert.equal(shapes.size,count,id+' repeats a move')
  // The set loops while J keeps coming, and starts over after a pause.
  run('team[0].cd=0;Object.assign(team[1],{hp:0,x:.9});strike(...team,0)');assert.equal(run(`team[0].combo%${count}`),0)
  run('clock+=2;Object.assign(team[0],{cd:0,attack:0});strike(...team,0)');assert.equal(run('team[0].combo'),0)
 }
 // Gusts clear on their own, on reset, and draw on a miss.
 run("ready('shadowpuff');team[1].x=5;strike(...team,0)");assert.equal(run('gusts.length'),1);assert.equal(run('team[1].hp'),0);run('drawGusts();clock+=.5;drawGusts()');assert.equal(run('gusts.length'),0)
 run("ready('shadowpuff');strike(...team,0);reset(true)");assert.equal(run('gusts.length'),0)
 // A resting Pal looks at its rival. Its real facing does not change.
 run("ready('bonepup');team[0].yaw=.2;duelYaw(team[0]);for(let i=0;i<60;i++){clock+=1/60;duelYaw(team[0])}")
 assert(Math.abs(run('duelYaw(team[0])')-Math.PI/2)<.05);assert.equal(run('team[0].yaw'),.2)
 // Specials and reduced motion keep their own poses.
 run("ready('cogcritter');strike(...team,1)");assert(!run('striking(team[0])'))
 get('motion').onclick();run("ready('cogcritter');strike(...team,0)");assert(run('!striking(team[0])&&posedAlone(team[0])===team[0]'));run('drawSwoosh(team[0]);drawGusts()');get('motion').onclick()
 console.log('Punches, kicks, swipes, gusts, move order, damage, facing and reduced motion passed')
})().catch(e=>{console.error(e);process.exit(1)})
