// Exercise UI logic with lightweight DOM and graphics stubs. No GPU required.
const fs=require('fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const js=fs.readFileSync(__dirname+'/DunPals.html','utf8').split('<script>')[1].split('</script>')[0];
const graphics=new Proxy({},{get:(_,key)=>key==="createLinearGradient"?()=>({addColorStop(){}}):()=>true}),elements={}
const get=id=>elements[id]??={style:{},hidden:true,getContext:()=>graphics,blur(){},options:[],add(o){this.options.push(o)},value:'shadowpuff'}
let tick,persisted
const context=vm.createContext({document:{getElementById:get},innerWidth:1400,innerHeight:800,Image:class{async decode(){}},Option:class{constructor(text,value){this.value=value}},atob,localStorage:{getItem(){return persisted||null},setItem(k,v){persisted=v}},requestAnimationFrame:f=>tick=f})
;(async()=>{
 await vm.runInContext(js,context)
 assert(tick,get('msg').textContent);tick(10)
 const run=code=>vm.runInContext(code,context)
 assert.equal(get('pick').options.length,10)
 assert(!get('pick').options.some(o=>o.value==='cuddlecrown'))
 assert(run("combatIds.includes('cuddlecrown') && !ids.includes('cuddlecrown')"))
 run("progress.add('partner:cuddlecrown')")
 assert.equal(run("savedPal()"),undefined)
 run("progress.delete('partner:cuddlecrown')")
 const click=id=>get(id).onclick()
 const home=()=>{click('prefs');click('returnHome')}
 assert(!get('trainers').hidden&&get('launchMenu').hidden)
 for(const n of run('trainers')){
  click('trainer-'+n);tick(20)
  assert.equal(run('previewTrainer'),n)
  const model=run('studioAssets[previewTrainer]')
  assert.equal(model.freeHand,n==='hana'?6:12)
  assert(model.count/3<=20000)
  const joints=Buffer.from(model.rig[0],'base64'),weights=Buffer.from(model.rig[1],'base64')
  assert.equal(model.pivots.length,30)
  const fingers=new Set()
  let bound=0
  for(let i=0;i<joints.length;i+=4){
   for(let j=i;j<i+4;j++){
    assert(joints[j]<30)
    if(joints[j]>=16&&weights.readFloatLE(j*4)>.1)fingers.add(joints[j])
   }
   if(joints[i]===model.freeHand&&weights.readFloatLE(i*4)>.99)bound++
  }
  assert.equal(fingers.size,14,n+' finger weights')
  assert(bound>20,n+' wrist binding')
  for(const t of [0,.24,.5,.8,1.16]){
   const bones=run('residentPose(studioAssets[previewTrainer],'+t+',-1,0,0,0,{id:previewTrainer,age:'+t+',tilt:.4,beat:1})')
   assert.equal(bones.length,480)
   assert(bones.every(Number.isFinite))
   for(let k=16;k<30;k++){
    const parent=model.parents[k]
    assert(parent<k)
    const pivot=[...model.pivots[k],1]
    for(let axis=0;axis<3;axis++){
     const at=j=>pivot.reduce((v,x,l)=>v+x*bones[16*j+axis+l*4],0)
     assert(Math.abs(at(k)-at(parent))<1e-5,n+' joint detached')
    }
   }
  }
  assert(!persisted)
 }
 click('confirmTrainer')
 assert.equal(run('trainer'),'zuri')
 const original=persisted
 click('switchTrainer');click('trainer-hana');click('cancelTrainer')
 assert.equal(run('trainer'),'zuri')
 click('tour');tick(50);assert.equal(run('openingStep'),'warning')
 click('leaveStory');assert.equal(persisted,original)
 click('tour');click('skipStory');click('gear');context.onkeydown({code:'Escape'})
 assert.equal(persisted,original);assert.equal(get('pick').value,'shadowpuff')
 run("mark('shield-v1')")
 for(const id of run('ids')){
  const before=persisted
  click(run('hasJourney()')?'changePal':'tour')
  if(run("openingStep==='warning'"))click('skipStory')
  get('pick').value=id;get('pick').onchange()
  click('tryMove');run('stepDemo(.43)')
  assert(run('team[1].hp>0'),id)
  run('stepDemo(.48)')
  if(id==='shadowpuff')assert.equal(run('team[0].hp'),0)
  if(id==='runturtle')assert(run('team[0].hp>0&&team[0].shell>0'))
  click('tryMove');run('stepDemo(1);stepDemo(2)')
  assert.equal(persisted,before)
  click('advance')
  assert.equal(run('team[0].id'),id);assert(run('exploring&&!demo&&team.length===1'))
  assert.equal(run('routeGoal().label'),'Visit Mr. Cam’s Workshop')
  const gameplay=()=>run("JSON.stringify([coinBalance(),beaconCharge(),countLit(),team[0].hp,team[0].charge,team[0].lives,objective()])")
  const untouched=gameplay(),savedBefore=persisted
  click('quests')
  if(id==='shadowpuff'){
   const choose=value=>get('puffCard').onchange({target:{value}})
   choose('star');context.onkeydown({code:'Escape'})
   assert.equal(persisted,savedBefore)
   context.onkeydown({code:'KeyP'})
   assert.equal(persisted,savedBefore)
   assert(run('palCue===clock'))
   click('quests');choose('moon');click('puffHello')
   assert(run("!paused&&puffTag()==='moon'"))
   assert.deepEqual(JSON.parse(persisted).flags,[...JSON.parse(savedBefore).flags,'tag:shadowpuff:moon'])
   click('quests');choose('star');context.onkeydown({code:'KeyP'})
   assert.deepEqual(JSON.parse(persisted).flags.filter(f=>f.startsWith('tag:')),['tag:shadowpuff:star'])
  }else{
   assert(!get('journal').innerHTML.includes('puffHello'))
   click('closeBook');context.onkeydown({code:'KeyP'})
   assert.equal(persisted,savedBefore)
   assert(run('adventureName(team[0].id)===names[team[0].id]'))
  }
  assert.equal(gameplay(),untouched)
  home()
  const rival=id==='shadowpuff'?'bonepup':'shadowpuff'
  get('pick').value=rival;get('pick').onchange();click('start')
  assert(run('team[0].shieldReady&&team[0].hp===0'))
  home();click('tour');assert.equal(run('team[0].id'),id)
  home();assert.equal(get('pick').value,rival)
  const nodes={};const fresh=vm.createContext({...context,document:{getElementById:id=>nodes[id]??={...get(id)}}})
  await vm.runInContext(js,fresh)
  assert.equal(vm.runInContext('savedPal()',fresh),id)
  if(id==='shadowpuff')assert.equal(vm.runInContext("adventureName(savedPal())",fresh),'★ Shadow Puff')
 }
 for(const flag of ['talk2','find00','lit0','crown']){
  run("progress.clear();progress.add('partner:cuddlecrown');progress.add('"+flag+"')")
  if(flag==='crown')run("progress.add('lit0');progress.add('lit2');progress.add('lit3');progress.add('lit4')")
  click('tour');assert.equal(run('openingStep'),'selection')
  click('advance');assert(run("progress.has('"+flag+"')&&!progress.has('partner:cuddlecrown')"))
  assert.notEqual(run('routeGoal()?.label'),'Meet Mr. Cam')
  home()
 }
 run("progress.clear();localStorage.setItem=()=>{throw Error('unavailable')}")
 click('tour');click('skipStory');click('advance')
 assert(run('!durable&&exploring&&savedPal()'))
 console.log('Legacy flags, stale IDs and session-only storage passed')
 console.log('All 10 companion specials, partner saves, Arena isolation, cancellation and reload passed')
})().catch(e=>{console.error(e);process.exitCode=1})
