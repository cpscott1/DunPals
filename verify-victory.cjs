// Run every victory move, boss celebration and way out of them, without a GPU.
const fs=require('fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const js=require('./page.cjs').page().split('<script>')[1].split('</script>')[0]
const graphics=new Proxy({},{get:(_,key)=>key==='createLinearGradient'||key==='createRadialGradient'?()=>({addColorStop(){}}):()=>true}),elements={}
const get=id=>elements[id]??={style:{},hidden:true,getContext:()=>graphics,blur(){},add(){},value:'shadowpuff'}
let tick,saved={}
const context=vm.createContext({document:{getElementById:get},innerWidth:1400,innerHeight:800,Image:class{async decode(){}},Option:class{},atob,localStorage:{getItem(){return null},setItem(k,v){saved[k]=v}},requestAnimationFrame:f=>tick=f})
;(async()=>{
 await vm.runInContext(js,context)
 tick(10);get('confirmTrainer').onclick();get('tour').onclick();get('skipStory').onclick();get('advance').onclick();tick(25)
 const run=code=>vm.runInContext(code,context)
 const banner=()=>get('ko').innerHTML,frames="team[0].id,launchPose(team[0],pose(posedAlone(team[0]),clock),2.2)"
 run("globalThis.tickDuel=s=>{for(let i=0;i<Math.round(s*60);i++){clock+=1/60;if(playing&&!holdHit(1/60))step(1/60);view(1/60)}}")
 run("globalThis.win=(id,level=0)=>{level?beginBoss(level):reset(true);keys.clear();const lives=team[0].lives;team[0]=fighter(id,0);Object.assign(team[0],{lives,x:-1,z:.4});Object.assign(team[1],{x:.8,z:.4,lives:1,hp:100});for(let i=0;i<200&&!victory;i++)tickDuel(1/60)}")
 const ids=run('Object.keys(names)'),seen=new Set();assert(ids.every(id=>run(`!!winMoves['${id}']`)))
 for(const id of ids){
  // Every move is finite, unique, and ends upright on the ground.
  run(`win('${id}')`);assert(run('victory&&!playing&&!victory.team&&!victory.leave&&team[1].lives===0'),id);assert(banner().includes('Victory!')&&banner().includes('wins'))
  const shape=[];for(let i=0;i<24;i++){run('tickDuel(.1)');const q=run('Array.from(launchPose(team[0],pose(posedAlone(team[0]),clock),2.2))');assert(q.every(Number.isFinite),id);run('drawVictory()');if(i<18)shape.push(...q.slice(0,16).map(v=>v.toFixed(1)))}
  seen.add(shape.join());const end=run(`winMoves['${id}'](2.6)`);const flip=(end.spin||[0])[0];assert(Math.abs(flip-Math.round(flip))<.12,id+' ends tipped over');assert((end.hop||0)<.3,id+' ends in the air')
  assert(run('cam.dist<8&&Number.isFinite(unit)&&Number.isFinite(cam.x)'))
  // The close shot after a boss win has a place and a finite pose for every Pal.
  assert(run(`cheekRoom['${id}']>.5&&Array.from({length:40},(_,i)=>nuzzlePose('${id}',i/10)).every(q=>[...q.limbs.flat(),...q.spin,q.hop,q.tall].every(Number.isFinite))`))
 }
 assert.equal(seen.size,11)
 // The winner never leaves its spot, and nothing can be pressed in.
 const spot=run('team[0].x');run('jump(team[0]);strike(...team,0);tickDuel(3)');assert.equal(run('team[0].x'),spot);assert(run('!team[0].jumps&&!team[0].attack&&victory'))
 // Enter starts a rematch.
 context.onkeydown({code:'Enter',preventDefault(){}});assert(run('playing&&!victory&&team.every(p=>p.lives===3)'));assert(!banner())
 // Boss rewards are saved first, then the team celebrates, then play goes on by itself or with Enter.
 for(const [level,flag] of [[1,'warden'],[2,'crown']])for(const skip of [0,1]){
  run(`progress.delete('${flag}');win('bonepup',${level})`);assert(run('victory.team&&!!victory.leave&&!exploring'));assert(JSON.stringify(saved).includes(flag));assert(banner().includes('Enter to continue'))
  run('drawWinTrainer();drawVictory()')
  if(skip)context.onkeydown({code:'Enter',preventDefault(){}});else{run('tickDuel(4)');assert(run('!!victory'));run('drawWinTrainer();drawVictory();tickDuel(.6)')}
  assert(run('exploring&&!victory&&boss===0'));assert(!banner())
  // The first win ends with a goodbye from the boss. Closing it moves on.
  assert(run('!!parting&&!!speaking&&!ending'),'no goodbye');run('closeTalk();tickDuel(.1)');assert(run('!parting&&!speaking'))
  // The Crown Regent win plays the ending once. Battle keys cannot skip it, Enter can, and it ends by itself.
  assert.equal(run('!!ending'),level===2)
  if(level===2){
   run('tickDuel(.3)');context.onkeydown({code:'Enter',preventDefault(){}});assert(run('!!ending'),'a held Enter must not skip');
   run('tickDuel(2)');context.onkeydown({code:'KeyJ',preventDefault(){}});assert(run('!!ending&&ending.pals.length===9&&ending.cast.length>=6'));assert(run('Array.from(ending.pals[1].pose(ending.pals[1],pose(ending.pals[1],1))).every(Number.isFinite)'))
   run('render()');assert.equal(run('crowdCount'),8)
   if(skip)context.onkeydown({code:'Enter',preventDefault(){}});else run('tickDuel(8)')
   assert(run('!ending&&exploring&&playing'))
  }
 }
 // Losing has no celebration. Leaving early keeps the reward.
 run("reset(true);Object.assign(team[0],{hp:100,lives:1});tickDuel(3)");assert(run('!victory&&!playing'));assert(banner().includes('Defeat'))
 run("win('bonepup',1);reset(false)");assert(run("!victory&&progress.has('warden')"))
 // A ring-out win counts too.
 run('reset(true);Object.assign(team[1],{lives:1,y:-5});tickDuel(2.5)');assert(run('!!victory'))
 // Reduced motion holds the camera and the Pal still.
 get('motion').onclick();run("win('cogcritter')");const at=run('[cam.x,cam.dist,cam.up].join()'),q=run('launchPose(team[0],pose(posedAlone(team[0]),0),2.2).join()');run('tickDuel(1)')
 assert(Math.abs(run('cam.dist')-at.split(',')[1])<1.5);assert.equal(run('launchPose(team[0],pose(posedAlone(team[0]),0),2.2).join()'),q);assert(banner().includes('calm'));get('motion').onclick()
 console.log('Victory moves, close shot, ending, saved rewards, skip, rematch, defeat and reduced motion passed')
})().catch(e=>{console.error(e);process.exit(1)})
