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
 duel(75);assert.equal(run('particles.length'),0);assert.equal(run('launchMarks.length'),1)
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
 duel(75);run('team[1].cd=0;globalThis.seen=[0,0,0];for(let i=0;i<150;i++){tickDuel(1/60);const g=team[1].launch;if(g){seen[0]=Math.max(seen[0],g.turns[0]);seen[1]+=gettingUp(team[1])?1/60:0}seen[2]=Math.max(seen[2],launchBits.length)}')
 const [turns,down,trail]=run('seen');assert(turns>2.1&&turns<2.3,'turns '+turns);assert(down>.35&&down<.5,'down '+down);assert(trail>5&&trail<=40,'bits '+trail)
 assert.equal(run('drawLaunchTrail(),drawLaunchMarks(),launchBits.length+launchPaths.length+launchDust.length'),0,'trail should clear')
 // Low damage leaves no trail. Trails outlast the landing, then clear.
 duel(0);run('tickDuel(.5)');assert.equal(run('launchBits.length+launchPaths.length'),0)
 // Streaks carry the attacker's side, and medium hits leave a smaller trail.
 duel(45);run('tickDuel(.3)');assert(run('launchPaths[0].side===0&&launchPaths[0].streak[1]<.3&&launchPaths[0].points.length>5'))
 // Every Pal has a full style, and no two share a flinch, tumble, landing, get-up or strike.
 assert(run("Object.keys(names).every(id=>['flinch','hit','spin','rest','limbs','land','rise','bit'].every(k=>palStyles[id][k])&&strikeMoves[id].length>1)&&Object.keys(palStyles).length===11"))
 const pals=run("JSON.stringify(Object.keys(names))").match(/[a-z]+/g),marks={}
 // Subtract the shared pose so the comparison covers the style, not the body shape.
 const sample=(who,frames)=>JSON.parse(run(`JSON.stringify([${frames}].map(n=>{tickDuel(n);const p=team[${who}],rest=new Float32Array(96);for(let i=0;i<6;i++)rest.set([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],i*16);return Array.from(launchPose(p,rest))}))`))
 for(const id of pals){
  marks[id]={};
  duel(0,id);marks[id].flinch=sample(1,'.11,.05,.05')
  duel(75,id);marks[id].tumble=sample(1,'.26,.1,.1,.1,.1')
  run('for(let i=0;i<200&&team[1].launch.landed===null;i++)tickDuel(1/60)');marks[id].landing=sample(1,'.05,.08,.1,.1');marks[id].rise=sample(1,'.12,.06,.08')
  run(`reset(true);team[0]=fighter('${id}',0);team[1].cd=9;Object.assign(team[0],{x:-1,z:.4});Object.assign(team[1],{x:.9,z:.4});strike(...team,0)`);marks[id].strike=sample(0,'.05,.05,.04,.05')
  for(const k in marks[id])assert(marks[id][k].flat().every(Number.isFinite),id+' '+k)
 }
 const gap=(a,b)=>Math.max(...a.flat().map((v,i)=>Math.abs(v-b.flat()[i]))),closest={}
 for(const k of ['flinch','tumble','landing','rise','strike'])for(const [i,a] of pals.entries())for(const b of pals.slice(i+1)){
  const d=gap(marks[a][k],marks[b][k]);if(!closest[k]||d<closest[k][0])closest[k]=[+d.toFixed(3),a,b]
 }
 for(const k in closest)assert(closest[k][0]>(k==='rise'?.05:.12),k+' too alike '+closest[k])
 // Style never changes timing: every rival is down for the same moment.
 for(const id of pals){duel(75,id);run('globalThis.wait=0;for(let i=0;i<180;i++){tickDuel(1/60);if(gettingUp(team[1]))wait+=1/60}');assert(Math.abs(run('wait')-.42)<.04,id+' '+run('wait'))}
 console.log('Closest pairs',JSON.stringify(closest))
 // The player regains control after the normal stun and any action turns them upright.
 run("reset(true);Object.assign(team[1],{x:.8,z:.4,cd:0});Object.assign(team[0],{x:-1.2,z:.4,hp:75});strike(team[1],team[0],0)")
 run('team[1].cd=9;tickDuel(.46)');assert(run('team[0].hit===0&&team[0].y>0&&!team[0].launch.righting'))
 run("jump(team[0]);tickDuel(.05)");assert(run('team[0].launch.righting'));run('tickDuel(.6)');assert.equal(run('team[0].launch'),null)
 // Guards, bosses, reduced motion, Adventure and ring-outs.
 duel(75,'bonepup','team[1].guard=true');assert.equal(run('team[1].launch'),null)
 run('beginBoss(1);Object.assign(team[0],{x:-1});Object.assign(team[1],{x:1,hp:80});strike(...team,0)');assert.equal(run('team[1].launch'),null);assert.equal(run('hitPause.total'),.05)
 run('reduceMotion=true');duel(75);run('tickDuel(.3)')
 assert.deepEqual(run('Array.from(launchPose(team[1],pose(team[1],clock)))').map(n=>+n.toFixed(4)),run('Array.from(pose(team[1],clock))').map(n=>+n.toFixed(4)));assert(run('launchMarks.every(m=>m.tier===1)&&!launchBits.length&&!launchDust.length'))
 run('reduceMotion=false');duel(75,'bonepup','team[1].x=.2');run('Object.assign(team[1],{x:15,z:15,vx:20,vz:20});tickDuel(5)');assert.equal(run('team[1].lives'),2);assert(!run('team[1].launch'))
 duel(75);run('reset(true,true)');assert(run('!hitPause&&!launchBits.length&&!launchPaths.length&&!launchDust.length&&!launchMarks.length'))
 console.log('Three launch tiers, freeze, balance, landings, control, bosses and reduced motion passed · peak bits',trail)
})().catch(e=>{console.error(e);process.exitCode=1})
