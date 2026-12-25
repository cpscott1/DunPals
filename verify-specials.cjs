// Exercise UI logic with lightweight DOM and graphics stubs. No GPU required.
const fs=require('fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const js=fs.readFileSync(__dirname+'/DunPals.html','utf8').split('<script>')[1].split('</script>')[0];
const graphics=new Proxy({},{get:(_,key)=>context[String(key)+"Trace"]|| (key==="createLinearGradient"?()=>({addColorStop(){}}):()=>true)}),elements={}
const get=id=>elements[id]??={style:{},hidden:true,getContext:()=>graphics,blur(){},options:[],add(o){this.options.push(o)},value:'shadowpuff'}
let tick,persisted
const context=vm.createContext({matchMedia:()=>({get matches(){return !!context.reduced}}),document:{getElementById:get},innerWidth:1400,innerHeight:800,Image:class{async decode(){}},Option:class{constructor(text,value){this.value=value}},atob,localStorage:{getItem(){return persisted||null},setItem(k,v){persisted=v}},requestAnimationFrame:f=>tick=f})
;(async()=>{
 await vm.runInContext(js,context)
 assert(tick,get('msg').textContent);tick(10)
 const run=code=>vm.runInContext(code,context)
 const click=id=>get(id).onclick()
 click('confirmTrainer');click('tour');click('skipStory')
 const traces=new Set(),poses=new Set(),ultimateBodies=new Set()
 run(`globalThis.record=[];
 const originalFX=drawSignature;
 drawSignature=(a,fx,h)=>{
   const start=record.length;
   originalFX(a,fx,h);
   if(record.length>start)globalThis.lastFX=a.id
 }`)
 for(const key of ['ellipse','lineTo','moveTo']){
   context[key+'Trace']=(...args)=>{
     assert(args.every(Number.isFinite))
     context.record.push([key,...args])
   }
 }
 // Instrument just the effects overlay, leaving the WebGL stubs alone.
 run(`globalThis.realFX=drawSignature;drawSignature=(a,f,h)=>{
    const old=globalThis.record.length;
    realFX(a,f,h);
    globalThis.commands=record.slice(old)
 }`)
 for(const id of run('ids')){
   get('pick').value=id;get('pick').onchange();click('tryMove')
   run("stepDemo(.43);clock+=.14;view(.016);globalThis.lastFX=null;render()")
   assert.equal(context.lastFX,id)
   assert(context.commands.length>0,id)
   traces.add(JSON.stringify(context.commands))
   const pose=run('Array.from(pose(team[0],clock))')
   assert(pose.every(Number.isFinite))
   poses.add(JSON.stringify(pose))
   run("refreshPal()")
 }
 assert.equal(traces.size,10);assert.equal(poses.size,10)
 click('leaveStory')
 // Probe the actual key handlers on both sides of the exact reach limit.
 for(const id of run('ids')){
  get('pick').value=id
  for(const key of 'JKU'){
   for(const delta of [-.01,0,.01]){
    const damage=run(`reset(true);team[0].x=0;team[0].charge=100;
     team[1].x=({J:2.5,K:abilities[team[0].id][1],U:6}).${key}+${delta};
     onkeydown({code:'Key${key}'});onkeyup({code:'Key${key}'});if('${key}'==='U')for(let i=0;i<90&&charging;i++)step(1/60);team[1].hp`)
    assert.equal(damage>0,delta<=0,id+' '+key+' '+delta)
    if(key==='U')assert.equal(run('team[0].charge===100'),delta>0)
   }
  }
 }
 get('pick').value='shadowpuff'
 run("reset(true);team[1].x=-1;strike(...team,0);keys.add('KeyW');step(.05);keys.clear()")
 assert(run("team[0].yaw===Math.PI/2&&team[0].contact.label==='Strike hit'"))
 for(const [state,label] of [['guard:true','Guarded'],['dodge:.2','Dodged'],['veil:.3','Veiled'],['y:2.3','Height mismatch']]){
  run(`reset(true);Object.assign(team[1],{x:-1,${state}});strike(...team,1)`)
  assert.equal(run('team[0].contact.label'),label)
  assert.equal(run('team[1].hp>0'),label==='Guarded')
 }
 run("reset(true);team[1].x=-1;strike(...team,1);loseLife(team[1],false)")
 assert.equal(run('signatureTime(team[0])'),null)
 run("reset(true);team[0].charge=100;team[1].dodge=.1;requestUltimate()")
 assert(run('team[0].charge===100&&!team[0].cast'))
 console.log('Exact reach, facing, defense feedback and respawn targeting passed')
 const ultNames=new Set(),impacts=new Set()
 run(`const originalUltimate=drawUltimate;
 drawUltimate=(a,f,h)=>{
   const start=record.length;
   originalUltimate(a,f,h);
   globalThis.impact=record.slice(start)
 }`)
 for(const id of run('ids')){
  get('pick').value=id
  run("reset(true);team[1].x=-1;strike(...team,2)")
  assert(!run('team[0].cast'))
  run("team[0].charge=100;strike(...team,2);team[0].show=null;view(.016)")
  assert(run('team[0].cast.ultimate&&team[0].cast.hit&&team[1].hp===38&&team[0].charge<100'))
  ultNames.add(run('finishers[team[0].id][0]'))
  for(const age of [.06,.28,.6,.98]){
   context.impact=[]
   run('clock=team[0].cast.start+'+age+';render()')
   // Compare torso transforms at the same animation time, without idle clock drift.
   if(age===.28)ultimateBodies.add(JSON.stringify(run('Array.from(pose(team[0],0).slice(0,16))')))
   if(age===.6){assert(context.impact.length,id);impacts.add(JSON.stringify(context.impact))}
   assert(run('pose(team[0],clock).every(Number.isFinite)'))
  }
  run('clock+=.2');assert.equal(run('signatureTime(team[0])'),null)
  run("reset(true);team[0].charge=100;team[1].dodge=.1;strike(...team,2);clock+=.27;render()")
  assert(run('!team[0].cast.hit&&team[1].hp===0'))
 }
 assert.equal(ultimateBodies.size,10)
 assert.equal(ultNames.size,10)
 assert.equal(impacts.size,10)
 console.log('Ultimate charge, hit, dodge, animation and expiry passed for all ten partners')
 for(const id of run('ids')){
   get('pick').value=id
   run('reset(true);team[1].x=-1;strike(...team,1);team[0].show=null;clock+=.15;view(.016);globalThis.lastFX=null;render()')
   assert.equal(context.lastFX,id)
   assert(run('team[0].cast.hit'))
   run('clock+=1')
   assert.equal(run('signatureTime(team[0])'),null)
   run('reset(true);strike(...team,1)')
   assert(!run('team[0].cast.hit'))
   run('clock+=.1;render()')
 }
 get('pick').value='shadowpuff'
 run('reset(true);team[1].x=-1;strike(...team,1)')
 assert.equal(run('team[0].veil'),.65)
 for(let i=0;i<=60;i++){
   const m=run('clock=team[0].cast.start+team[0].cast.duration*'+i+'/60;pose(team[0],clock)')
   assert(m[0]>.99,'Dusk Veil turned away from opponent')
   assert(m.every(Number.isFinite))
 }
 run('clock=team[0].cast.start+.15')
 // Exercise the actual key handlers, not just direct strike() calls.
 run(`reset(true);team[1].x=-1;team[1].cd=5;
   globalThis.tapJ=()=>{onkeydown({code:'KeyJ'});onkeyup({code:'KeyJ'})};
   globalThis.advanceCombat=n=>{for(let i=0;i<n;i++){
    Object.assign(team[1],{x:-1,z:0,y:0,vx:0,vy:0,vz:0});
    clock+=1/60;step(1/60)
   }};
   onkeydown({code:'KeyJ'})`)
 assert.equal(run('team[1].hp'),12)
 assert.equal(run('advanceCombat(21);team[1].hp'),12)
 assert.equal(run('advanceCombat(4);team[1].hp'),24)
 assert.equal(run("onkeyup({code:'KeyJ'});advanceCombat(30);team[1].hp"),24)
 run("onkeydown({code:'KeyK'});onkeyup({code:'KeyK'});advanceCombat(52);tapJ()")
 assert.equal(run('team[1].hp'),42)
 assert.equal(run('advanceCombat(8);team[1].hp'),54)
 run("reset(true);onkeydown({code:'KeyJ'});team[1].cd=5;for(let i=0;i<27;i++)step(1/60)")
 assert.equal(run('team[1].hp'),0)
 assert.equal(run('team[0].cd'),0)
 assert.equal(run('advanceCombat(1);team[1].hp'),12)
 run("onkeyup({code:'KeyJ'});reset(true);strike(...team,1);clock+=.15")
 run("reset(true);team[1].x=-1.2;clock=0;step(.016)")
 assert(run("team[1].windup>0 && team[0].hp===0"))
 run("team[0].x=-5;step(.016)")
 assert.equal(run("team[1].windup"),0)
 run("reset(true);team[1].x=-1.2;clock=0;for(let i=0;i<34;i++)step(1/60)")
 assert(run("team[0].hp>0"))
 run("reset(true);Object.assign(team[0],{hp:70,shieldReady:true});takeDamage(team[0],12);takeDamage(team[0],11);hud()")
 assert(run("team[0].impact.damage===8 && team[0].impact.blocked===15 && team[0].danger"))
 assert(run("team[0].hp=70;hud();team[0].danger"))
 assert(!run("team[0].hp=64;hud();team[0].danger"))
 get('motion').onclick()
 assert(run('still()'))
 get('motion').onclick()
 assert(!run('still()'))
 run("reset(true);strike(...team,1);clock+=.15")
 run("reset(true);for(let i=0;i<180;i++)updateGuard(team[0],1/60,true)")
 assert(run("team[0].exhausted && !team[0].guard && team[0].boost"))
 run("render();for(let i=0;i<240;i++)updateGuard(team[0],1/60,true)")
 assert(run("team[0].exhausted && !team[0].guard"))
 run("for(let i=0;i<60;i++)updateGuard(team[0],1/60,false)")
 assert(run("!team[0].exhausted && team[0].energy===3"))
 run("beginBoss(1);for(let i=0;i<180;i++)updateGuard(team[0],1/60,true);team[0].x=team[0].boost.x;team[0].z=team[0].boost.z;updateGuard(team[0],.01,false)")
 assert(run("!team[0].boost && !team[0].exhausted && team[0].energy===3"))
 run("reset(true);strike(...team,1);clock+=.15")
 for(const level of [1,2]){
  run('beginBoss('+level+');team[1].x=-1;warning=.65;step(.02)')
  assert(run('team[1].tell>0 && team[1].rehearsal && !team[1].windup'))
  run('warning=.01;step(.02)')
  assert(run('!team[1].rehearsal && team[0].hp===0'))
  run('warning=.01;step(.02)')
  assert.equal(run('team[0].hp'),17)
 }
 run("reset(true);strike(...team,1);clock+=.15")
 run("progress.delete('arena-practice');enterArena();team[1].x=-1.2;for(let j=0;j<70;j++){clock+=1/60;step(1/60)}")
 assert(run("team[0].hp===0 && progress.has('arena-practice') && !team[1].practiceStrike"))
 run('reset(true);team[1].x=-1;team[0].charge=100;team[0].cd=.4;onkeydown({code:"KeyU"})')
 assert(run('team[0].ultimateQueued'))
 run('step(.42)')
 run('for(let i=0;i<90&&charging;i++)step(1/60)');assert(run('team[0].cast?.ultimate&&team[1].hp===38'))
 run('reset(true);team[1].x=5;team[0].charge=100')
 click('ultimateAction')
 assert(run('team[0].charge===100&&!team[0].cast'))
 run('team[1].x=-1')
 click('ultimateAction')
 run('for(let i=0;i<90&&charging;i++)step(1/60)');assert(run('team[0].cast?.ultimate&&team[1].hp===38'))
 const rival=run('team[1].id')
 run("team[0].lives=1;loseLife(team[0],false)")
 assert(!get('retrySheet').hidden&&get('retryTip').textContent)
 run("onkeydown({code:'Enter'})")
 assert(get('retrySheet').hidden)
 assert.equal(run('team[1].id'),rival)
 assert(run("playing && !team[1].practiceStrike && team[0].lives===3"))
 run("beginBoss(2);team[0].lives=1;loseLife(team[0],false);onkeydown({code:'Enter'})")
 assert(run("boss===2 && playing && !exploring"))
 assert(run("lastHitLight=-Infinity;let pulses=[];for(let j=0;j<240;j++){clock+=1/60;if(hitLight({hit:.26}))pulses.push(clock)}pulses.every((t,i)=>i<3||t-pulses[i-3]>1)"))
 run("reset(true);strike(...team,1);clock+=.15")
 context.reduced=true
 assert.equal(run('signatureTime(team[0])'),.38)
 run('render()')
 console.log('10 distinct special effects and poses, battle hits, misses and expiry passed')
})().catch(e=>{console.error(e);process.exitCode=1})
