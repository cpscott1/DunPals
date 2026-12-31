// Run the beacon beam knockouts, without a GPU.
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
 run('globalThis.tickDuel=(s,hz=60)=>{for(let i=0;i<Math.round(s*hz);i++){clock+=1/hz;if(!holdHit(1/hz))step(1/hz)}}')
 const banner=()=>get('ko').innerHTML
 const duel=(hp,setup='')=>run(`reset(true);keys.clear();Object.assign(team[0],{x:-1.2,z:.4});Object.assign(team[1],{x:.8,z:.4,hp:${hp},cd:9});${setup};strike(...team,0)`)
 const finish=(hz=60)=>run(`(()=>{let s=0;for(;s<4&&(hitPause||knockout||team.some(p=>p.hp>=100)&&playing);s+=1/${hz}){clock+=1/${hz};if(!holdHit(1/${hz}))step(1/${hz});if(knockout){const p=knockout.p,q=launchPose(p,pose(p,clock));if(!q.every(Number.isFinite))throw Error('bad pose');drawKnockouts()}}return s})()`)
 // The beam plays first, then exactly one life goes, at three frame rates.
 for(const hz of [30,60,120]){
  duel(92);run('tickDuel(.25)');assert(run('knockout?.p===team[1]&&!knockout.fall&&!knockout.final&&team[1].lives===3'));assert(!banner())
  const s=finish(hz);assert(s>1&&s<1.7,'KO takes '+s);assert.equal(run('team[1].lives'),2);assert.equal(run('team[1].hp'),0);assert(banner().includes('Opponent KO!')&&run('playing&&arrivals.length===1&&!knockout'))
 }
 // Every piece that flies off says whose it is, so its picture can be found, for every Pal.
 for(const id of run('Object.keys(names)')){
  duel(92,`team[1]=Object.assign(fighter('${id}',1),{x:.8,z:.4,hp:92,cd:9})`);const seen=run("(()=>{let n=0;const ok=q=>!!fxCells[riftChip[q.id]]&&!!fxHue[fxKind[q.id]];for(let i=0;i<150;i++){clock+=1/60;if(!holdHit(1/60))step(1/60);if(!launchBits.every(ok)||!launchPaths.every(ok))return -1;n=Math.max(n,launchBits.length);const was=fxList.length;riftFlights();riftWarnings();fxList.length=was}return n})()");assert(seen>8,id+' '+seen)
 }
 // In a friendly duel the Pals stand as tall beside the town as in the dungeon, and drawing leaves the camera alone.
 for(const id of ['shadowpuff','bonepup']){
  run(`reset(true,true);team[0].id='${id}';startPractice(false,true,true);view(0)`);assert(Math.abs(run(`duelTall('${id}')*duelSize()`)-1.06)<1e-9);
  const lens=()=>run('JSON.stringify([cam.x,cam.z,cam.focus,cam.dist,unit])'),was=lens();run('render()');assert.equal(lens(),was);run('endTrial()');assert.equal(run('duelSize()'),1)
 }
 // Nothing else can happen while the light is on.
 duel(92);run('tickDuel(.3)');const held=run('JSON.stringify([team[0].hp,team[0].charge,team[0].lives])')
 run("team[0].cd=0;team[0].charge=100;strike(...team,2);jump(team[0]);team[0].charge="+JSON.parse(held)[1]);assert.equal(run('JSON.stringify([team[0].hp,team[0].charge,team[0].lives])'),held);assert(run('team[0].attack<.05&&!team[0].jumps'))
 // Height is visual only, so the battle camera never chases the Pal upward.
 assert(run("(()=>{let top=0;while(knockout){clock+=1/60;step(1/60);if(knockout)top=Math.max(top,team[1].y)}return top})()")<.5)
 // Ring-outs rise from below the edge, for either fighter.
 for(const i of [0,1]){
  run(`reset(true);keys.clear();team[1].cd=9;Object.assign(team[${i}],{y:-5});tickDuel(.05)`);assert(run(`knockout?.fall&&knockout.p===team[${i}]&&knockout.arc===0`))
  const s=finish();assert(s<1.3);assert.equal(run(`team[${i}].lives`),2);assert(banner().includes('Ring-out'))
 }
 // The beam always lands on open ground, from every direction and near the edges.
 assert(run(`(()=>{reset(true);for(const [x,z] of [[0,0],[5.6,0],[-5.6,1],[0,5.8],[3,-5],[12,0],[0,-23]])for(let i=0;i<24;i++){if(!ground(x,z)||!clearPath(x,z,bodyRadius))continue;const q=beamSpot({x,z},Math.sin(i*tau/24),Math.cos(i*tau/24));if(!ground(q.x,q.z)||!clearPath(q.x,q.z,bodyRadius))return false}return true})()`))
 // The last life gets a longer hold and freeze, then the match ends once.
 duel(92,'team[1].lives=1');assert(run('hitPause.total')>.25);run('tickDuel(.4)');assert(run('knockout.final'));const last=finish();assert(last>1.1&&last<1.9);assert(run('!playing&&team[1].lives===0'));assert(banner().includes('Victory!'))
 // The live game loop stops stepping once the match ends, so lives never go below zero.
 tick(1e6);tick(1e6+16);tick(1e6+32);assert.equal(run('team[1].lives'),0)
 run("reset(true);Object.assign(team[0],{hp:100,lives:1});tickDuel(.05)");finish();assert(run('!playing&&team[0].lives===0')&&banner().includes('Defeat'))
 // Both fighters at the limit settle one after the other.
 run('reset(true);team[0].hp=team[1].hp=100;tickDuel(.05)');finish();finish();assert.equal(run('JSON.stringify(team.map(p=>p.lives))'),'[2,2]')
 // Every Pal has a finite pose from hit to light.
 for(const id of run('JSON.stringify(Object.keys(names))').match(/[a-z]+/g)){run(`reset(true);team[1]=fighter('${id}',1);Object.assign(team[1],{x:.8,z:.4,hp:100});tickDuel(.05)`);finish();assert.equal(run('team[1].lives'),2,id)}
 // Bosses keep their own rules and rewards.
 run("beginBoss(1);Object.assign(team[1],{lives:1,hp:100});tickDuel(.05)");assert(run('knockout.final'));finish();assert(run("!exploring&&victory&&progress.has('warden')&&!knockout"));run('tickDuel(5)');assert(run('exploring&&!victory'))
 // Reduced motion stays upright and in place, with no bits or rings.
 run('reduceMotion=true');duel(92);run('tickDuel(.4)');assert(run('knockout.turns.every(k=>k===0)&&knockout.arc===0&&!launchBits.length'));finish();run('reduceMotion=false')
 // Leaving mid-beam clears it without costing a life.
 duel(92);run('tickDuel(.4);reset(true,true)');assert(run('!knockout&&!arrivals.length&&team[0].lives===3'))
 console.log('Beacon beam timing, ring-outs, final KO, bosses, reduced motion and exits passed')
})().catch(e=>{console.error(e);process.exitCode=1})
