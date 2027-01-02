// A new player who does what the game says should succeed. No GPU needed.
const fs=require('fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const page=require('./page.cjs').page(),js=page.split('<script>')[1].split('</script>')[0]
const graphics=new Proxy({},{get:(_,key)=>key==='createLinearGradient'?()=>({addColorStop(){}}):()=>true}),elements={}
const get=id=>elements[id]??={style:{},hidden:true,getContext:()=>graphics,blur(){},add(){},value:'shadowpuff'}
let tick
const context=vm.createContext({document:{getElementById:get},innerWidth:1400,innerHeight:800,Image:class{async decode(){}},Option:class{},atob,localStorage:{getItem:()=>null,setItem(){}},requestAnimationFrame:f=>tick=f})
;(async()=>{
 await vm.runInContext(js,context);const run=code=>vm.runInContext(code,context)
 tick(10);get('confirmTrainer').onclick();get('tour').onclick();get('skipStory').onclick();get('advance').onclick();tick(25)
 // The first petal: walk straight at it from the lawn in front.
 assert(run(`(()=>{const r=relics[0];for(let z=r.z+2;z>r.z+.9;z-=.05)if(!clearPath(r.x,z,.3))return false;return true})()`),'the way to the first petal is blocked')
 // After the vault, the marker leads out to Bloomfall until a beacon is lit.
 run("globalThis.keep=indoors;for(const f of ['vault-told','portal-closed'])mark(f)")
 assert(run('headOut()'));run("mark('lit0')");assert(!run('headOut()'));assert(run('String(callGoal)').includes("'Cross to Bloomfall'"))
 // Boss warnings: press once, at any moment from just after the warning shows to just before the strike.
 const hurt=(level,late)=>run(`(()=>{beginBoss(${level});team[1].rehearsal=false;team[1].cd=99;Object.assign(team[0],{x:-1,z:0,hp:0});Object.assign(team[1],{x:1,z:0});warning=1.3;let done=false
  for(let t=0;t<1.5;t+=1/60){if(!done&&t>=${late}){done=true;onkeydown({code:${level}===1?'Space':'ShiftLeft',key:${level}===1?' ':'Shift',preventDefault(){},repeat:false})}
   clock+=1/60;team[1].cd=99;step(1/60)}return team[0].hp})()`)
 for(let late=.2;late<1.1;late+=.1)assert.equal(hurt(1,late),0,'a jump '+late.toFixed(1)+' s after the warning was punished')
 // "Dodge!" appears half a second in. Everything from there to the strike works.
 for(let late=.5;late<1.25;late+=.1)assert.equal(hurt(2,late),0,'a dodge '+late.toFixed(1)+' s after the warning was punished')
 assert(hurt(1,9)>0&&hurt(2,9)>0,'standing still has to cost something')
 // Every sound the game asks for has a voice, and the page carries the current sound file.
 const source=fs.readFileSync('music/effects.js','utf8').trim();assert(page.includes(source),'the page has an old copy of music/effects.js')
 const voices=new Set([...source.matchAll(/kind==='(\w+)'/g)].map(m=>m[1])),asked=new Set([...js.matchAll(/gameSound\('(\w+)'/g)].map(m=>m[1]))
 for(const kind of asked)assert(voices.has(kind),'no voice for '+kind)
 // Blended material numbers are never exact, so comparing with == leaves static on the surface.
 assert(!/materialId==\d/.test(js))
 console.log('First petal, way out, boss warnings and',asked.size,'sounds passed')
})().catch(e=>{console.error(e);process.exit(1)})
