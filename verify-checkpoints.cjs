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
 run("progress.add('talk1');progress.add('partner:shadowpuff');enterJourney('shadowpuff')")
 for(const i of [0,2,3,4,1]){
  run('travel('+i+')')
  assert.equal(JSON.parse(persisted).island??1,i)
  const expected=run('JSON.stringify([checkpoint,team[0].x,team[0].y,team[0].z])')
  const nodes={},fresh=vm.createContext({...context,document:{getElementById:id=>nodes[id]??={...get(id)}}})
  await vm.runInContext(js,fresh)
  vm.runInContext('startJourney()',fresh)
  assert.equal(vm.runInContext('JSON.stringify([checkpoint,team[0].x,team[0].y,team[0].z])',fresh),expected)
 }
 for(const island of [undefined,-1,5,1.5,'0',null]){
  persisted=JSON.stringify({flags:['talk1'],island})
  assert.equal(run('resumeIsland=1;loadProgress();resumeIsland'),1)
 }
 console.log('All five checkpoint arrivals and legacy/invalid locations passed')
})().catch(e=>{console.error(e);process.exitCode=1})
