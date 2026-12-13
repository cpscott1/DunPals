// Exercise UI logic with lightweight DOM and graphics stubs. No GPU required.
const fs=require('fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const js=fs.readFileSync(__dirname+'/DunPals.html','utf8').split('<script>')[1].split('</script>')[0];
const graphics=new Proxy({},{get:(_,key)=>key==="createLinearGradient"?()=>({addColorStop(){}}):()=>true}),elements={}
const get=id=>elements[id]??={style:{},hidden:true,getContext:()=>graphics,blur(){},add(){},value:'shadowpuff'}
let tick,persisted
const context=vm.createContext({document:{getElementById:get},innerWidth:1400,innerHeight:800,Image:class{async decode(){}},Option:class{},atob,localStorage:{getItem(){return persisted||null},setItem(k,v){persisted=v}},requestAnimationFrame:f=>tick=f})
;(async()=>{
 await vm.runInContext(js,context)
 assert(tick,get('msg').textContent);tick(10)
 const run=code=>vm.runInContext(code,context)
 const click=id=>get(id).onclick()
 const home=()=>{click('prefs');click('returnHome')}
 assert(!get('trainers').hidden&&get('launchMenu').hidden)
 for(const n of run('trainers')){
  click('trainer-'+n);tick(20)
  assert.equal(run('previewTrainer'),n)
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
  assert.equal(run('routeGoal().label'),'Cross to Bloomfall')
  home()
  const rival=id==='shadowpuff'?'bonepup':'shadowpuff'
  get('pick').value=rival;get('pick').onchange();click('start')
  assert(run('team[0].shieldReady&&team[0].hp===0'))
  home();click('tour');assert.equal(run('team[0].id'),id)
  home();assert.equal(get('pick').value,rival)
  const nodes={};const fresh=vm.createContext({...context,document:{getElementById:id=>nodes[id]??={...get(id)}}})
  await vm.runInContext(js,fresh)
  assert.equal(vm.runInContext('savedPal()',fresh),id)
 }
 for(const flag of ['talk2','find00','lit0','crown']){
  run("progress.clear();progress.add('partner:removed');progress.add('"+flag+"')")
  if(flag==='crown')run("progress.add('lit0');progress.add('lit2');progress.add('lit3');progress.add('lit4')")
  click('tour');assert.equal(run('openingStep'),'selection')
  click('advance');assert(run("progress.has('"+flag+"')&&!progress.has('partner:removed')"))
  assert.notEqual(run('routeGoal()?.label'),'Meet Lyra')
  home()
 }
 run("progress.clear();localStorage.setItem=()=>{throw Error('unavailable')}")
 click('tour');click('skipStory');click('advance')
 assert(run('!durable&&exploring&&savedPal()'))
 console.log('Legacy flags, stale IDs and session-only storage passed')
 console.log('All 11 specials, partner saves, Arena isolation, cancellation and reload passed')
})().catch(e=>{console.error(e);process.exitCode=1})
