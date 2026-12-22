// Exercise UI logic with lightweight DOM and graphics stubs. No GPU required.
const fs=require('fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const js=fs.readFileSync(__dirname+'/DunPals.html','utf8').split('<script>')[1].split('</script>')[0];
const graphics=new Proxy({},{get:(_,key)=>key==="createLinearGradient"?()=>({addColorStop(){}}):()=>true}),elements={}
const get=id=>elements[id]??={style:{},hidden:true,getContext:()=>graphics,blur(){},add(){},value:'shadowpuff'}
let tick,persisted
const context=vm.createContext({document:{getElementById:get},innerWidth:1400,innerHeight:800,Image:class{async decode(){}},Option:class{},atob,localStorage:{getItem(){return persisted||null},setItem(k,v){persisted=v}},requestAnimationFrame:f=>tick=f})
;(async()=>{
 await vm.runInContext(js,context)
 assert(tick,get('msg').textContent);tick(10);get('confirmTrainer').onclick()
 const run=code=>vm.runInContext(code,context)
 const click=id=>get(id).onclick()
 run("mark('talk1');mark('shield-v1');mark('find00');mark('find01');reset(true,true);Object.assign(team[0],{x:-26.65,z:-1.15});pin='class';interact();clock+=4;exploreStep(team[0])")
 assert(run('prizeOpen&&paused&&lit(0)'))
 const initial=persisted
 assert(get('practiceClass').hidden)
 const old=run('team[0]'),angle=run('cam.angle')
 click('practiceStart')
 assert.equal(run('team[0].charge'),10)
 run('view(.03);render()')
 context.onkeydown({code:'KeyK'})
 assert(run('team[0].charge>10&&trialState.hits===1'))
 run('stepTrial(1)');click('trialExit')
 assert(run("exploring&&pin==='class'&&progress.has('shield-v1')"))
 assert.equal(run('team[0]'),old);assert.equal(run('cam.angle'),angle)
 for(const id of run('ids')){
  get('pick').value=id
  run('reset(true,true);offerCharge()');click('practiceStart')
  for(let j=0;j<6;j++){click('trialK');run('stepTrial(1)')}
  assert.equal(run('team[0].charge'),100,id)
  run('team[0].cd=.45')
  context.onkeydown({code:'KeyU'})
  assert(run('team[0].ultimateQueued'))
  run('stepTrial(.5)');assert.equal(run('trialState.ultimates'),1)
  run('stepTrial(14)');assert(run('prizeOpen&&exploring&&!trialState'))
  click('practiceBack')
 }
 assert.equal(persisted,initial)
 run("offerCharge()");click('skyStart')
 run("Object.assign(team[0],{x:-22.95,z:1.23});exploreStep(team[0]);interact()")
 assert(run("progress.has('sky-calm')&&!progress.has('sky-shy')"))
 run("Object.assign(team[0],{x:-23.75,z:.5});interact()")
 assert(!run("progress.has('sky-shy')"))
 run("keys.add('KeyC');exploreStep(team[0]);clock+=.7;exploreStep(team[0]);keys.delete('KeyC');exploreStep(team[0]);interact()")
 assert(run("speaking&&progress.has('sky-shy')"))
 run('answer(0);practiceHit(0);stepTrial(21)')
 assert(run("prizeOpen&&!progress.has('sky-pass')"))
 click('skyStart');run('practiceHit(1);endTrial()')
 assert(run("prizeOpen&&progress.has('sky-pass')&&exploring"))
 assert(get('skyStart').hidden&&JSON.parse(persisted).flags.includes('sky-pass'))
 click('practiceBack')
 run("offerCharge()");click('sparStart')
 context.onkeydown({code:'KeyL'})
 run('for(let i=0;i<25;i++)stepTrial(.1)')
 context.onkeyup({code:'KeyL'});context.onkeydown({code:'KeyJ'})
 assert.equal(run('trialState.score'),1,'guard release must permit a same-frame counter')
 click('trialExit')
 const beforeSpar=persisted
 for(const win of [false,true]){
  const player=run('team[0]');run('offerCharge()');click('sparStart')
  for(let round=0;round<3;round++){
   if(win)click('trialGuard')
   run('for(let i=0;i<25;i++)stepTrial(.1)')
   if(win){
    if(round===2)assert(!get('trialU').hidden&&!get('trialU').disabled)
    click(['trialK','trialJ','trialU'][round])
    if(round===2)assert.equal(run('trialState.ultimates'),1)
   }
   run('for(let i=0;i<13&&trialState;i++)stepTrial(.1)')
  }
  assert.equal(get('prizeTitle').textContent,win?'Friendly win!':'Good practice!')
  assert.equal(run('team[0]'),player)
  assert.equal(persisted,beforeSpar)
  click('practiceBack')
 }
 run("mark('lit2');beginBoss(1)");assert.equal(run('team[0].charge'),20)
 run('reset(true)');assert.equal(run('team[0].charge'),0)
 run("progress.delete('shield-v1');reset(true,true);offerCharge()")
 assert(!get('practiceClass').hidden);click('practiceClass')
 assert(run("pin==='class'&&!paused"))
 assert(run("progress.has('scout-pin')&&!demoReady()"))
 const wallet=run('coinBalance()'),charge=run('beaconCharge()')
 run("mark('metNick');mark('metNoelle');mark('metHolly');mark('winter-claimed');mark('winter-claimed')")
 assert.equal(run('winterCount()'),3)
 assert.equal(run('coinBalance()'),wallet+150)
 assert.equal(run('beaconCharge()'),charge+10)
 assert(!run('demoReady()'))
 run("mark('shield-v1')")
 assert(run('demoReady()'))
 run("logPal('slimebun',true)")
 const originalSave=persisted
 run("winterReplay=true;progress.clear();mark('talk1')")
 assert.equal(run('bookIds().length'),0)
 run("logPal('shadowpuff')")
 assert.equal(run('bookIds().length'),1)
 assert.equal(persisted,originalSave)
 console.log('Scout, festival payout, shield gate and replay isolation passed')
 console.log('Practice, timeout, all 11 specials, shield, charge and journal passed')
})().catch(e=>{console.error(e);process.exitCode=1})
