// Run every K special and U ultimate, without a GPU.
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
 run("globalThis.tickDuel=s=>{for(let i=0;i<Math.round(s*60);i++){clock+=1/60;if(playing&&!holdHit(1/60))step(1/60);view(1/60)}}")
 run("globalThis.ready=(id,level=0)=>{level?beginBoss(level):reset(true);keys.clear();clock=50;const lives=team[0].lives;team[0]=fighter(id,0);Object.assign(team[0],{lives,x:-1,z:.4,charge:100});Object.assign(team[1],{x:.8,z:.4,cd:99,rehearsal:false});if(level)warning=9;view(.016)}")
 run("globalThis.paint=()=>{for(const p of team)if(!Array.from(launchPose(p,pose(showFree(p),clock),2.2)).every(Number.isFinite))throw Error('bad pose '+p.id);drawSpikes();drawShowstoppers()}")
 const ids=run('Object.keys(names)'),marks=[new Set(),new Set(),new Set()]
 assert(ids.every(id=>run(`!!(specialMoves['${id}']&&chargeMoves['${id}']&&finishMoves['${id}'])`)))
 const shape=()=>run('Array.from(launchPose(team[0],pose(showFree(team[0]),clock),2.2)).map(v=>v.toFixed(2)).join()')
 for(const id of ids){
  // K lands at once, for the same damage as before.
  run(`ready('${id}');strike(...team,1)`);assert.equal(run('team[1].hp'),run(`abilities['${id}'][2]`),id);assert(run('team[0].show&&!team[0].show.big&&!charging'))
  run('tickDuel(.06)');marks[0].add(shape());for(let i=0;i<24;i++)run('paint();tickDuel(.066)');assert(run('!team[0].show'),id+' K lingers')
  // U holds everything still, then lands the hit that was in reach.
  run(`ready('${id}');team[1].vx=3;requestUltimate()`);const before=run('JSON.stringify(team.map(p=>[p.x,p.z,p.y,p.hp,p.vx]))');assert(run('charging.a===team[0]&&team[0].charge===100'))
  run('tickDuel(.5);paint()');marks[1].add(shape());assert.equal(run('JSON.stringify(team.map(p=>[p.x,p.z,p.y,p.hp,p.vx]))'),before)
  run('jump(team[0]);strike(...team,0);strike(...team,1);requestUltimate();tickDuel(.4);paint()');assert(run('charging&&team[1].hp===0'),id)
  run('tickDuel(.1)');assert(run('!charging&&team[1].hp===38&&team[0].show.big&&team[0].contact.connected'),id);run('tickDuel(.06);paint()');marks[2].add(shape())
  for(let i=0;i<26;i++)run('paint();tickDuel(.066)');assert(run('!team[0].show&&Number.isFinite(unit)&&Number.isFinite(cam.dist)'))
 }
 for(const m of marks)assert.equal(m.size,11)
 // With the picture sheet in, every strike, special, ultimate and miss puts finite pieces in the arena, near the fight.
 run("fxSkin={map:true};globalThis.cards=0;flushFx=()=>{for(const [d,v] of fxList){if(!Number.isFinite(d)||v.length!==42||!v.every(Number.isFinite))throw Error('bad card '+team[0].id);cards++}fxList=[]}")
 for(const id of ids)for(const [move,x,least] of [[0,.8,8],[1,.8,40],[2,.8,60],[1,9,4]]){
  run(`cards=0;ready('${id}');team[1].x=${x};${move===2?'requestUltimate()':`strike(...team,${move})`}`);for(let i=0;i<36;i++)run('tickDuel(.05);drawRift();paint()');assert(run('cards')>=least,id+' move '+move+' has '+run('cards'))
  assert.equal(run('fxFloor'),0)
 }
 run("ready('bonepup',2);team[1].windup=.3;team[1].cd=0;cards=0;drawRift()");assert(run('cards')>=3);run("fxSkin=null")
 // The camera glides back to where the battle keeps it.
 run("ready('cogcritter');tickDuel(1);globalThis.rest=cam.dist;requestUltimate();tickDuel(.8)");assert(run('cam.dist<rest-1'));run('charging=null;Object.assign(team[1],{x:.8,z:.4});tickDuel(4)');assert(Math.abs(run('cam.dist-rest'))<.2)
 // Bonus effects still work.
 run("ready('mistkitty');strike(...team,1)");assert(run('team[0].x>team[1].x&&team[0].show.contact.x===-1'))
 run("ready('gemmuncher');team[0].charge=20;strike(...team,1)");assert(run('team[0].charge')>=45)
 run("ready('runturtle');strike(...team,1)");assert.equal(run('team[0].shell'),2)
 // Out of reach keeps the charge. A rival's special gets the same treatment.
 run("ready('cogcritter');team[1].x=9;requestUltimate()");assert(run('!charging&&team[0].charge===100'))
 for(const level of [1,2]){run(`ready('bonepup',${level});team[1].cd=0;strike(team[1],team[0],1);tickDuel(.1);paint()`);assert(run('!!team[1].show&&team[0].hp>0'))}
 // A final hit still leads to the beam and the victory move.
 run("ready('slimebun');Object.assign(team[1],{hp:80,lives:1});requestUltimate();tickDuel(1.1);paint()");for(let i=0;i<60&&!run('!!victory');i++)run('tickDuel(.05);paint()');assert(run('!!victory&&team[1].lives===0'))
 // Leaving mid-charge clears it.
 run("ready('cogcritter');requestUltimate();tickDuel(.3);reset(false)");assert(run('!charging&&showZoom===0'))
 // Reduced motion: short hold, no zoom, and the calmer drawings.
 get('motion').onclick();run("ready('cogcritter');tickDuel(.5);globalThis.rest=cam.dist;requestUltimate();tickDuel(.3);paint()");assert(run('!!charging&&Math.abs(cam.dist-rest)<.2'));run('tickDuel(.25)');assert(run('!charging&&team[1].hp===38&&!team[0].show'));get('motion').onclick()
 console.log('Specials, charge hold, ultimates, damage, bosses, camera, exits and reduced motion passed')
})().catch(e=>{console.error(e);process.exit(1)})
