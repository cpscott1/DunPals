// Run the battle launch pack, without a GPU.
const fs=require('fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const js=fs.readFileSync(__dirname+'/DunPals.html','utf8').split('<script>')[1].split('</script>')[0]
const graphics=new Proxy({},{get:(_,key)=>key==='createLinearGradient'?()=>({addColorStop(){}}):()=>true}),elements={}
const get=id=>elements[id]??={style:{},hidden:true,getContext:()=>graphics,blur(){},add(){},value:'shadowpuff'}
let tick,saved
const context=vm.createContext({document:{getElementById:get},innerWidth:1400,innerHeight:800,Image:class{async decode(){}},Option:class{},atob,localStorage:{getItem(){return null},setItem(k,v){saved=v}},requestAnimationFrame:f=>tick=f})
;(async()=>{
 await vm.runInContext(js,context)
 tick(10);get('confirmTrainer').onclick();get('tour').onclick();get('skipStory').onclick();get('advance').onclick();tick(25)
 const run=code=>vm.runInContext(code,context)
 // One game frame, including the impact freeze.
 run('globalThis.tickDuel=(s,hz=60)=>{for(let i=0;i<Math.round(s*hz);i++){clock+=1/hz;if(!holdHit(1/hz))step(1/hz)}}')
 const duel=(hp,id='bonepup',setup='')=>run(`reset(true);team[1]=fighter('${id}',1);keys.clear();Object.assign(team[0],{x:-1.2,z:.4});Object.assign(team[1],{x:.8,z:.4,hp:${hp},cd:9});${setup};strike(...team,0)`)
 // Tiers follow damage after the hit lands.
 for(const [hp,tier] of [[0,1],[27,1],[28,2],[62,2],[63,3],[80,3]]){duel(hp);assert.equal(run('team[1].launch.tier'),tier,'at '+hp)}
 // The freeze holds both fighters and grows with damage, then play resumes.
 let last=0
 for(const hp of [0,40,75]){
  duel(hp);const at=run('JSON.stringify(team.map(p=>[p.x,p.y,p.z,p.hit]))'),total=run('hitPause.total')
  assert(total>last);last=total;run(`tickDuel(${total-.02})`)
  assert.equal(run('JSON.stringify(team.map(p=>[p.x,p.y,p.z,p.hit]))'),at);assert(run('team[0].attack>=.17'))
  run('tickDuel(.1)');assert(run('!hitPause&&team[1].y>0'))
 }
 assert(last<=.17,'freeze too long')
 // Knockback, damage and stun match the original formula.
 for(const hp of [0,40,75]){
  duel(hp);const power=6+(hp+12)*.133
  assert(Math.abs(run('team[1].vx')-power)<1e-6&&Math.abs(run('team[1].vy')-power*.48)<1e-6);assert.equal(run('team[1].hp'),hp+12);assert.equal(run('team[1].hit'),.26)
 }
 // Every Pal lands, rights itself and ends with no leftover pose at three frame rates.
 for(const id of run('JSON.stringify(ids)').match(/[a-z]+/g))for(const hz of [30,60,120])for(const hp of [0,40,75]){
  duel(hp,id);run(`tickDuel(.2,${hz})`)
  const pose=run('Array.from(launchPose(team[1],pose(team[1],clock)))');assert(pose.length>=96&&pose.every(Number.isFinite),id)
  run(`tickDuel(2.6,${hz})`);assert.equal(run('team[1].launch'),null,[id,hz,hp].join())
 }
 // High damage spins twice, lies down, then gets up. The rival waits only while down.
 duel(75);run('team[1].cd=0;globalThis.seen=[0,0,0];for(let i=0;i<150;i++){tickDuel(1/60);const g=team[1].launch;if(g){seen[0]=Math.max(seen[0],g.angle/tau);seen[1]+=gettingUp(team[1])?1/60:0}seen[2]=Math.max(seen[2],launchPuffs.length)}')
 const [turns,down,trail]=run('seen');assert(turns>2.1&&turns<2.3,'turns '+turns);assert(down>.35&&down<.5,'down '+down);assert(trail>10&&trail<=110)
 // Low damage leaves no trail. Trails outlast the landing, then clear.
 duel(0);run('tickDuel(.5)');assert.equal(run('launchPuffs.length'),0)
 // The player regains control after the normal stun and any action turns them upright.
 run("reset(true);Object.assign(team[1],{x:.8,z:.4,cd:0});Object.assign(team[0],{x:-1.2,z:.4,hp:75});strike(team[1],team[0],0)")
 run('team[1].cd=9;tickDuel(.46)');assert(run('team[0].hit===0&&team[0].y>0&&!team[0].launch.righting'))
 run("jump(team[0]);tickDuel(.05)");assert(run('team[0].launch.righting'));run('tickDuel(.6)');assert.equal(run('team[0].launch'),null)
 // Guards, bosses, reduced motion, Adventure and ring-outs.
 duel(75,'bonepup','team[1].guard=true');assert.equal(run('team[1].launch'),null)
 run('beginBoss(1);Object.assign(team[0],{x:-1});Object.assign(team[1],{x:1,hp:80});strike(...team,0)');assert.equal(run('team[1].launch'),null);assert.equal(run('hitPause.total'),.05)
 run('reduceMotion=true');duel(75);run('tickDuel(.3)')
 assert.deepEqual(run('Array.from(launchPose(team[1],pose(team[1],clock)))').map(n=>+n.toFixed(4)),run('Array.from(pose(team[1],clock))').map(n=>+n.toFixed(4)));assert(run('launchMarks.every(m=>m.tier===1)&&launchPuffs.every(q=>q.side<2)'))
 run('reduceMotion=false');duel(75,'bonepup','team[1].x=.2');run('Object.assign(team[1],{x:33,vx:20});tickDuel(1.5)');assert.equal(run('team[1].lives'),2);assert(!run('team[1].launch'))
 duel(75);run('reset(true,true)');assert(run('!hitPause&&!launchPuffs.length&&!launchMarks.length'))
 console.log('Three launch tiers, freeze, balance, landings, control, bosses and reduced motion passed · peak trail',trail)
})().catch(e=>{console.error(e);process.exitCode=1})
