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
  click('trialU');assert.equal(run('trialState.ultimates'),1)
  run('stepTrial(14)');assert(run('prizeOpen&&exploring&&!trialState'))
  click('practiceBack')
 }
 assert.equal(persisted,initial)
 run("mark('lit2');beginBoss(1)");assert.equal(run('team[0].charge'),20)
 run('reset(true)');assert.equal(run('team[0].charge'),0)
 run("progress.delete('shield-v1');reset(true,true);offerCharge()")
 assert(!get('practiceClass').hidden);click('practiceClass')
 assert(run("pin==='class'&&!paused"))
 console.log('Practice, timeout, all 11 specials, shield, charge and journal passed')
})().catch(e=>{console.error(e);process.exitCode=1})
