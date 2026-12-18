// Exercise UI logic with lightweight DOM and graphics stubs. No GPU required.
const fs=require('fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const js=fs.readFileSync(__dirname+'/DunPals.html','utf8').split('<script>')[1].split('</script>')[0];
const graphics=new Proxy({},{get:(_,key)=>context[String(key)+"Trace"]|| (key==="createLinearGradient"?()=>({addColorStop(){}}):()=>true)}),elements={}
const get=id=>elements[id]??={style:{},hidden:true,getContext:()=>graphics,blur(){},options:[],add(o){this.options.push(o)},value:'shadowpuff'}
let tick,persisted
const context=vm.createContext({matchMedia:()=>({get matches(){return !!context.reduced}}),document:{getElementById:get},innerWidth:1400,innerHeight:800,Image:class{async decode(){}},Option:class{constructor(text,value){this.value=value}},atob,localStorage:{getItem(){return persisted||null},setItem(k,v){persisted=v}},requestAnimationFrame:f=>tick=f})
;(async()=>{
 await vm.runInContext(js,context)
 assert(tick,get('msg').textContent);tick(10)
 const run=code=>vm.runInContext(code,context)
 const click=id=>get(id).onclick()
 click('confirmTrainer');click('tour');click('skipStory')
 const traces=new Set(),poses=new Set()
 run(`globalThis.record=[];
 const originalFX=drawSignature;
 drawSignature=(a,fx,h)=>{
   const start=record.length;
   originalFX(a,fx,h);
   if(record.length>start)globalThis.lastFX=a.id
 }`)
 for(const key of ['ellipse','lineTo','moveTo']){
   context[key+'Trace']=(...args)=>{
     assert(args.every(Number.isFinite))
     context.record.push([key,...args])
   }
 }
 // Instrument just the effects overlay, leaving the WebGL stubs alone.
 run(`globalThis.realFX=drawSignature;drawSignature=(a,f,h)=>{
    const old=globalThis.record.length;
    realFX(a,f,h);
    globalThis.commands=record.slice(old)
 }`)
 for(const id of run('ids')){
   get('pick').value=id;get('pick').onchange();click('tryMove')
   run("stepDemo(.43);clock+=.14;view(.016);globalThis.lastFX=null;render()")
   assert.equal(context.lastFX,id)
   assert(context.commands.length>0,id)
   traces.add(JSON.stringify(context.commands))
   const pose=run('Array.from(pose(team[0],clock))')
   assert(pose.every(Number.isFinite))
   poses.add(JSON.stringify(pose))
   run("refreshPal()")
 }
 assert.equal(traces.size,10);assert.equal(poses.size,10)
 click('leaveStory')
 for(const id of run('ids')){
   get('pick').value=id
   run('reset(true);team[1].x=-1;strike(...team,1);clock+=.15;view(.016);globalThis.lastFX=null;render()')
   assert.equal(context.lastFX,id)
   assert(run('team[0].cast.hit'))
   run('clock+=1')
   assert.equal(run('signatureTime(team[0])'),null)
   run('reset(true);strike(...team,1)')
   assert(!run('team[0].cast.hit'))
   run('clock+=.1;render()')
 }
 get('pick').value='shadowpuff'
 run('reset(true);team[1].x=-1;strike(...team,1)')
 assert.equal(run('team[0].veil'),.65)
 for(let i=0;i<=60;i++){
   const m=run('clock=team[0].cast.start+team[0].cast.duration*'+i+'/60;pose(team[0],clock)')
   assert(m[0]>.99,'Dusk Veil turned away from opponent')
   assert(m.every(Number.isFinite))
 }
 run('clock=team[0].cast.start+.15')
 // Exercise the actual key handlers, not just direct strike() calls.
 run(`reset(true);team[1].x=-1;team[1].cd=5;
   globalThis.tapJ=()=>{onkeydown({code:'KeyJ'});onkeyup({code:'KeyJ'})};
   globalThis.advanceCombat=n=>{for(let i=0;i<n;i++){
    Object.assign(team[1],{x:-1,z:0,y:0,vx:0,vy:0,vz:0});
    clock+=1/60;step(1/60)
   }};
   onkeydown({code:'KeyJ'})`)
 assert.equal(run('team[1].hp'),12)
 assert.equal(run('advanceCombat(21);team[1].hp'),12)
 assert.equal(run('advanceCombat(4);team[1].hp'),24)
 assert.equal(run("onkeyup({code:'KeyJ'});advanceCombat(30);team[1].hp"),24)
 run("onkeydown({code:'KeyK'});onkeyup({code:'KeyK'});advanceCombat(52);tapJ()")
 assert.equal(run('team[1].hp'),40)
 assert.equal(run('advanceCombat(8);team[1].hp'),52)
 run("reset(true);onkeydown({code:'KeyJ'});team[1].cd=5;for(let i=0;i<27;i++)step(1/60)")
 assert.equal(run('team[1].hp'),0)
 assert.equal(run('team[0].cd'),0)
 assert.equal(run('advanceCombat(1);team[1].hp'),12)
 run("onkeyup({code:'KeyJ'});reset(true);strike(...team,1);clock+=.15")
 context.reduced=true
 assert.equal(run('signatureTime(team[0])'),.38)
 run('render()')
 console.log('10 distinct special effects and poses, battle hits, misses and expiry passed')
})().catch(e=>{console.error(e);process.exitCode=1})
