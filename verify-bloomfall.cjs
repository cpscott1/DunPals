// Exercise UI logic with lightweight DOM and graphics stubs. No GPU required.
const fs=require('fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const js=require('./page.cjs').page().split('<script>')[1].split('</script>')[0];
const graphics=new Proxy({},{get:(_,key)=>key==="createLinearGradient"?()=>({addColorStop(){}}):()=>true}),elements={}
const get=id=>elements[id]??={style:{},hidden:true,getContext:()=>graphics,blur(){},add(){},value:'shadowpuff'}
let tick,persisted
const context=vm.createContext({document:{getElementById:get},innerWidth:1400,innerHeight:800,Image:class{async decode(){}},Option:class{},atob,localStorage:{getItem(){return persisted||null},setItem(k,v){persisted=v}},requestAnimationFrame:f=>tick=f})
;(async()=>{
 await vm.runInContext(js,context)
 assert(tick,get('msg').textContent);tick(10);get('confirmTrainer').onclick()
 const run=code=>vm.runInContext(code,context)
 const go=p=>run('Object.assign(team[0],{x:('+p+').x,z:('+p+').z,y:0});exploreStep(team[0]);render()')
 const key=code=>{context.onkeydown({code,preventDefault(){}});context.onkeyup({code})}
 assert(run('orchard.baskets.every(p=>ground(p.x,p.z))'))
 // Sweep the walking lane over the landing, orchard walk and both banks.
 for(const [a,b] of [[[-7.6,0],[-23,0]],[[-23,0],[-21.65,2.46]],[[-18.35,2.46],[-19.1,4.7]]]){
  for(let j=0;j<=80;j++){
   const x=a[0]+(b[0]-a[0])*j/80,z=a[1]+(b[1]-a[1])*j/80
   assert(run('ground('+x+','+z+')&&clearPath('+x+','+z+',bodyRadius)'),[x,z].join(','))
  }
 }
 assert(run('ground(meadowGuard.x,meadowGuard.z)&&clearPath(meadowGuard.x,meadowGuard.z,.34)'),'Rune Turtle needs open ground')
 run('reset(true,true)')
 go('({x:meadowGuard.x+.72,z:meadowGuard.z-.82})')
 key('KeyE')
 assert(run("conversationFocus?.p.id==='runturtle'&&meadowVisitor(team[0])[0]===conversationFocus.p"))
 key('Digit1')
 assert(run('trialState?.meadow&&!conversationFocus'))
 run('trialState.score=3;endTrial(true)')
 assert(run("conversationFocus?.p.id==='runturtle'&&!conversationFocus.p.guard"))
 key('Escape')
 assert(run('!conversationFocus&&!paused'))
 // Keep the market pennants out of the approach and the low stones walkable.
 assert(run('Array.from({length:34},(_,j)=>clearPath(-21.65+j*.1,2.46,bodyRadius)).every(Boolean)'))
 assert(run('clearPath(-23.75,3.3,bodyRadius)'))
 for(const n of [0,1]){
  run('progress.clear();pin=null;packing=null;reset(true,true);mark("talk1")')
  assert.equal(run('routeGoal().label'),'Visit Mr. Cam’s Workshop')
  run("progress.add('portal-closed')")
  assert.equal(run('routeGoal().x'),-7.6)
  go('keepers[0]');key('KeyE')
  assert.equal(run('conversationFocus.style'),2)
  assert(run('speaking&&paused'));key('Digit1')
  // The greeting leads straight into the job.
  assert(run('!paused&&progress.has("talk0")&&!!packing&&pin==="Seller"'))
  const resume=async()=>{
   const nodes={},fresh=vm.createContext({...context,document:{getElementById:id=>nodes[id]??={...get(id)}}})
   await vm.runInContext(js,fresh)
   vm.runInContext('reset(true,true)',fresh)
   assert.equal(vm.runInContext('coinBalance()',fresh),run('coinBalance()'))
   return code=>vm.runInContext(code,fresh)
  }
  const pack=k=>{run('packing.filled['+k+']=2;packing.carry=1;packing.moving=null;Object.assign(team[0],{x:orchard.baskets['+k+'].x,z:orchard.baskets['+k+'].z+.6,y:0});packBasket('+k+');for(let i=0;i<30;i++){clock+=1/60;stepPacking(team[0])}packing.left.fill(false,0,3*'+(k+1)+')')}
  pack(0);assert.equal(run('found(0)'),0);pack(1);assert.equal(run('found(0)'),1)
  run('exploreStep(team[0])');assert.equal(get('coins').textContent,'10 Coins')
  // Closing here keeps the petal, and the job starts again at the third basket.
  const again=await resume();assert.equal(again('found(0)'),1)
  again("startPacking()");assert.equal(again('packedCount()'),6);assert.equal(again('loosePeaches().length'),6)
  assert(again("jobReminder.toString().length>0"))
  run('travel(1);lab.enter(true)');assert(run('lab.active'));run('lab.exit()')
  go('halls[0]');key('KeyE');assert(!run('lit(0)'))
  pack(2);assert.equal(run('found(0)'),1);pack(3);assert.equal(run('found(0)'),2)
  assert.equal(run('routeGoal().label'),'Petal House')
  go('halls[0]');key('KeyE');assert(run('lit(0)&&countLit()===1'))
  run('render()');assert.equal(run('returningPals().length'),2)
  run('clock+=2;render()')
  assert(run("bloomModels().length===12&&bloomModels().every(m=>m[0]==='PetalPatch'&&m[4]>0)"))
  assert(run("bloomModels().every(([,x,,z])=>Math.hypot(x+23,z)>1.35 && Math.hypot(x+24.55,z+1.22)>.58)"))
  run('env.low=true');assert.equal(run('bloomModels().length'),6);run('env.low=false')
  assert((await resume())('bloomGoal(team[0]).hint').includes('Beacon lit'))
  run('clock=doorAt+.01;exploreStep(team[0])');assert(run('prizeOpen'));key('Escape')
  key('KeyE');assert.equal(run('checkpoint'),1)
  assert.equal(run('countLit()'),1)
 }
 run('progress.clear();packing=null;pin=null;reset(true,true);mark("talk0");reveal(0,2)')
 run("mark('shield-v1');mark('lit2');mark('lit0');menu(true)")
 assert.equal(run('coinBalance()'),240)
 get('resetPetals').onclick();assert(run('lit(0)'))
 get('resetPetals').onclick()
 assert(run("!lit(0)&&!found(0)&&lit(2)&&progress.has('shield-v1')"))
 assert(run('clearPath(team[0].x,team[0].z,bodyRadius)'))
 assert.equal(run('coinBalance()'),240)
 run("progress.clear();progress.add('lit0');clock+=10")
 go('{x:-25.55,z:-.77}')
 assert(run("found(0)===2&&returningPals().length===2"))
 assert(run("returningPals().every(p=>p.motion<.001&&clearPath(p.x,p.z,.23))"))
 // Nobody waits on the road. From where the island door puts the player, every way out of the spot is open.
 assert(run("returningPals().every(p=>Math.abs(p.z)>1.2)"),'the road stays clear')
 for(const i of [2,3,4]){
  run("progress.clear();pin=null;reset(true,true)")
  run('mark("talk'+i+'")');go('hosts['+i+']')
  for(const k of [0,1]){
   run('reveal('+i+','+(k+1)+');exploreStep(team[0])')
   assert.equal(get('goalCount').textContent,(k+1)+' / 2')
   assert.equal(get('coins').textContent,10*(k+1)+' Coins')
  }
 }
 console.log('Peach job, saved halves, restoration and return passed')
})().catch(e=>{console.error(e);process.exitCode=1})
