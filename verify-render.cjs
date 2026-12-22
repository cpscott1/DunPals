// Exercise UI logic with lightweight DOM and graphics stubs. No GPU required.
const fs=require('fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const js=fs.readFileSync(process.argv[2]||__dirname+'/DunPals.html','utf8').split('<script>')[1].split('</script>')[0];
const graphics=new Proxy({},{get:(_,key)=>key==='drawElements'?(_,n)=>{draws++;triangles+=n/3}:key==="createLinearGradient"?()=>({addColorStop(){}}):()=>true}),elements={}
const get=id=>elements[id]??={style:{},hidden:true,getContext:()=>graphics,blur(){},add(){},value:'shadowpuff'}
let tick,persisted,draws=0,triangles=0
const context=vm.createContext({document:{getElementById:get},innerWidth:1400,innerHeight:800,Image:class{async decode(){}},Option:class{},atob,localStorage:{getItem(){return persisted||null},setItem(k,v){persisted=v}},requestAnimationFrame:f=>tick=f})
;(async()=>{
 await vm.runInContext(js,context)
 assert(tick,get('msg').textContent);tick(10);get('confirmTrainer').onclick()
 const run=code=>vm.runInContext(code,context)
 // A foreground roof must clear the fighters in both projections.
 for(const classic of [false,true]){
  run('beginBoss(1);cam.classic='+classic+';cam.angle=0;view(0)')
  assert(run('blocksFight(guild,team[0].x,0,team[0].z+3,4,0)'))
  assert(!run('blocksFight(guild,team[0].x,0,team[0].z-3,4,0)'))
  assert(!run('blocksFight(guild,20,0,3,4,0)'))
 }
 run('cam.classic=false')
 // Count model submissions, excluding drawArrays terrain. No GPU timing inferred.
 for(const low of [false,true]){
  for(const [zone,x,z] of [['Sunspire',0,0],['Bloomfall',-25.5,-.77],['Emberwatch',23,0],['Frostveil',0,23],['Astral',0,-23]]){
   run('reset(true,true);progress.add("lit0");env.low='+low+';cx=team[0].x='+x+';cz=team[0].z='+z)
   draws=triangles=0
   for(let i=0;i<12;i++)run('cam.angle='+i+'*tau/12;cam.dist=0;view(.016);render()')
   assert(draws>0&&Number.isFinite(triangles))
   console.log(low?'low':'full',zone,Math.round(draws/12),Math.round(triangles/12))
  }
 }
})().catch(e=>{console.error(e);process.exitCode=1})
