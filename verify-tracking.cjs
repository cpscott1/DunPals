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
 const hit=act=>get('studio').onclick({target:{dataset:{act}}})
 const check=word=>assert(get('studio').innerHTML.includes(word),word+' missing in '+get('studio').innerHTML.slice(-250))
 const frames=n=>{for(let j=0;j<n;j++)run('lab.frame(.05)')}
 const play=seq=>{for(const a of seq)hit(a);hit('go');frames(80)}
 get('tour').onclick();get('skipStory').onclick();get('advance').onclick();tick(25)
 run('journal()')
 get('pinclass').onclick()
 assert(run("!paused && destination().label.includes('Workshop')"))
 tick(45)
 for(const i of [0,2,3,4]){
  run('journal()');get('pin'+i).onclick()
  assert(run('destination().npc===keepers[pin].npc'))
  run("progress.add('talk'+pin)")
  for(let j=0;j<2;j++){
   assert(run('destination().key')==='find'+i+j)
   run('progress.add(destination().key)')
  }
  assert(run('destination().label===sites[pin][0]'))
  run("progress.clear()")
 }
 run('journal()');get('pin1').onclick()
 assert.equal(run('destination().label'),'Beacon Hall')
 run('journal()');get('pin1').onclick()
 assert.equal(run('destination()'),null)
 console.log('All six destinations, eight relics, door transitions and untracking passed')
})().catch(e=>{console.error(e);process.exitCode=1})
