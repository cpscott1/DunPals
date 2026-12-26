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
 const go=p=>run('Object.assign(team[0],{x:('+p+').x,z:('+p+').z,y:0});exploreStep(team[0]);render()')
 const key=code=>{context.onkeydown({code,preventDefault(){}});context.onkeyup({code})}
 assert(run('[...petalPaths,...relics.slice(0,2)].every(p=>clearPath(p.x,p.z,bodyRadius))'))
 // Sweep the walking lane over the landing, orchard walk and both banks.
 for(const [a,b] of [[[-7.6,0],[-23,0]],[[-23,0],[-21.65,2.46]],[[-18.35,2.46],[-19.1,4.7]]]){
  for(let j=0;j<=80;j++){
   const x=a[0]+(b[0]-a[0])*j/80,z=a[1]+(b[1]-a[1])*j/80
   assert(run('ground('+x+','+z+')&&clearPath('+x+','+z+',bodyRadius)'),[x,z].join(','))
  }
 }
 assert(run('ground(meadowGuard.x,meadowGuard.z)&&clearPath(meadowGuard.x,meadowGuard.z,.34)'),'Rune Turtle needs open ground')
 assert(run('distance(meadowGuard,relics[1])>1'))
 // Keep the market pennants out of the approach and the low stones walkable.
 assert(run('Array.from({length:34},(_,j)=>clearPath(-21.65+j*.1,2.46,bodyRadius)).every(Boolean)'))
 assert(run('clearPath(-23.75,3.3,bodyRadius)'))
 for(const n of [0,1]){
  run('progress.clear();pin=null;reset(true,true);mark("talk1")')
  assert.equal(run('routeGoal().x'),-7.6)
  go('keepers[0]')
  assert(run("bloomModels().some(m=>m[0]==='PetalPatch')"))
  key('KeyE')
  assert.equal(run('conversationFocus.style'),2)
  assert(run('speaking&&paused'));key('Digit'+(n+1))
  assert(run('!paused&&progress.has("talk0")'))
  assert.equal(run('routeGoal().key'),'find0'+n)
  key('KeyE');assert.equal(run('conversationFocus.style'),1);key('Escape')
  const resume=async()=>{
   const nodes={},fresh=vm.createContext({...context,document:{getElementById:id=>nodes[id]??={...get(id)}}})
   await vm.runInContext(js,fresh)
   vm.runInContext('reset(true,true)',fresh)
   assert.equal(vm.runInContext('coinBalance()',fresh),run('coinBalance()'))
   return vm.runInContext('bloomGoal(team[0])',fresh)
  }
  assert.equal((await resume()).key,'find0'+n)
  go('keepers[0]');run('clock+=21;exploreStep(team[0])')
  assert(get('showPetal').textContent.includes('Need a clue'))
  key('KeyH');assert.equal(run('routeGoal().x'),run('relics['+n+'].x'))
  run("pin='class'");assert(run("routeGoal().label.includes('Workshop')"));run('pin=null')
  go('relics['+n+']');assert.equal(run('found(0)'),1)
  assert.equal(get('coins').textContent,'10 Coins')
  assert.equal(get('goalCount').textContent,'1 / 2')
  assert.equal(get('goalMeter').value/get('goalMeter').max,.5)
  assert.equal(run('routeGoal().key'),'find0'+(1-n))
  assert.equal((await resume()).key,'find0'+(1-n))
  run('travel(1);lab.enter(true)')
  assert(run('lab.active'))
  run('lab.exit()')
  assert.equal(run('routeGoal().key'),'find0'+(1-n))
  go('halls[0]');key('KeyE');assert(!run('lit(0)'))
  go('relics['+(1-n)+']');assert.equal(run('found(0)'),2)
  go('halls[0]');key('KeyE');assert(run('lit(0)&&countLit()===1'))
  run('render()');assert.equal(run('returningPals().length'),2)
  run('clock+=2;render()')
  assert(run("bloomModels().length===12&&bloomModels().every(m=>m[0]==='PetalPatch'&&m[4]>0)"))
  assert(run("bloomModels().every(([,x,,z])=>Math.hypot(x+23,z)>1.35 && Math.hypot(x+24.55,z+1.22)>.58)"))
  run('env.low=true');assert.equal(run('bloomModels().length'),6);run('env.low=false')
  assert((await resume()).hint.includes('Beacon lit'))
  run('clock=doorAt+.01;exploreStep(team[0])');assert(run('prizeOpen'));key('Escape')
  key('KeyE');assert.equal(run('checkpoint'),1)
  assert.equal(run('countLit()'),1)
 }
 run('progress.clear();reset(true,true)')
 go('relics[1]');go('relics[0]')
 assert.equal(run('routeGoal().label'),'Petal House')
 go('halls[0]');key('KeyE');assert(run('lit(0)'))
 run('progress.clear();reset(true,true)')
 go('keepers[0]');key('KeyE');key('Digit2');go('relics[0]')
 assert.equal(run('routeGoal().key'),'find01')
 run("mark('shield-v1');mark('lit2');mark('lit0');menu(true)")
 assert.equal(run('coinBalance()'),240)
 get('resetPetals').onclick();assert(run('lit(0)'))
 get('resetPetals').onclick()
 assert(run("!lit(0)&&!found(0)&&lit(2)&&progress.has('shield-v1')"))
 assert(run('clearPath(team[0].x,team[0].z,bodyRadius)'))
 assert(!get('petalAlert').hidden)
 go('relics[0]');assert(get('petalAlert').hidden)
 go('{x:-20.5,z:4.7}');assert(!get('petalAlert').hidden)
 go('relics[1]');assert(get('petalAlert').hidden)
 assert.equal(run('coinBalance()'),240)
 run("progress.clear();progress.add('lit0');clock+=10")
 go('{x:-25.55,z:-.77}')
 assert(get('petalAlert').hidden)
 assert(run("found(0)===2&&returningPals().length===2"))
 assert(run("returningPals().every(p=>p.motion<.001&&clearPath(p.x,p.z,.23))"))
 for(const i of [2,3,4]){
  run("progress.clear();pin=null;reset(true,true)")
  run('mark("talk'+i+'")')
  for(const k of [0,1]){
   go('relics.find(r=>r.i==='+i+'&&r.key.endsWith("'+k+'"))')
   assert.equal(get('goalCount').textContent,(k+1)+' / 2')
   assert.equal(get('coins').textContent,10*(k+1)+' Coins')
  }
 }
 console.log('Pip route choice, clues, journal, restoration and return passed')
})().catch(e=>{console.error(e);process.exitCode=1})
