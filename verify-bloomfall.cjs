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
 const go=p=>run('Object.assign(team[0],{x:('+p+').x,z:('+p+').z,y:0});exploreStep(team[0]);render()')
 const key=code=>{context.onkeydown({code,preventDefault(){}});context.onkeyup({code})}
 assert(run('[...petalPaths,...relics.slice(0,2)].every(p=>clearPath(p.x,p.z,bodyRadius))'))
 for(const n of [0,1]){
  run('progress.clear();pin=null;reset(true,true);mark("talk1")')
  assert.equal(run('routeGoal().x'),-7.6)
  go('keepers[0]');key('KeyE')
  assert(run('speaking&&paused'));key('Digit'+(n+1))
  assert(run('!paused&&progress.has("talk0")'))
  assert.equal(run('routeGoal().key'),'find0'+n)
  const resume=async()=>{
   const nodes={},fresh=vm.createContext({...context,document:{getElementById:id=>nodes[id]??={...get(id)}}})
   await vm.runInContext(js,fresh)
   vm.runInContext('reset(true,true)',fresh)
   return vm.runInContext('bloomGoal(team[0])',fresh)
  }
  assert.equal((await resume()).key,'find0'+n)
  go('keepers[0]');run('clock+=21;exploreStep(team[0])')
  assert(get('showPetal').textContent.includes('Need a clue'))
  key('KeyH');assert.equal(run('routeGoal().x'),run('relics['+n+'].x'))
  run("pin='class'");assert(run("routeGoal().label.includes('Workshop')"));run('pin=null')
  go('relics['+n+']');assert.equal(run('found(0)'),1)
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
  assert((await resume()).hint.includes('Beacon lit'))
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
 console.log('Pip route choice, clues, journal, restoration and return passed')
})().catch(e=>{console.error(e);process.exitCode=1})
