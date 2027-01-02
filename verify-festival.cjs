// The Winter Festival stays open all year. Only the word Christmas follows the calendar.
const fs=require('fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const js=require('./page.cjs').page().split('<script>')[1].split('</script>')[0]
const graphics=new Proxy({},{get:(_,key)=>key==='createLinearGradient'||key==='createRadialGradient'?()=>({addColorStop(){}}):()=>true}),elements={}
const get=id=>elements[id]??={style:{},hidden:true,getContext:()=>graphics,blur(){},add(){},value:'shadowpuff'}
let tick,saved={}
const context=vm.createContext({document:{getElementById:get},innerWidth:1400,innerHeight:800,Image:class{async decode(){}},Option:class{},atob,localStorage:{getItem(){return null},setItem(k,v){saved[k]=v}},requestAnimationFrame:f=>tick=f})
let day=[2027,1,10]
context.Date=class extends Date{constructor(...a){super(...(a.length?a:day))}}
;(async()=>{
 await vm.runInContext(js,context)
 tick(10);get('confirmTrainer').onclick();get('tour').onclick();get('skipStory').onclick();get('advance').onclick();tick(25)
 const run=code=>vm.runInContext(code,context)
 const festival=get('winterStrip')
 Object.assign(get('winterCard'),{showModal(){},close(){},querySelector:()=>({focus(){}}),querySelectorAll:()=>[]});context.document.body??={classList:{add(){},remove(){}}}
 // February: the hosts are in town, the tracker shows, and the three jobs still pay out.
 run('reset(true,true);if(speaking)closeTalk()')
 for(const id of ['Noelle','Nick','Holly'])assert(run(`people.some(p=>p.id==='${id}')&&clearPath(people.find(p=>p.id==='${id}').x+1,people.find(p=>p.id==='${id}').z,.2)!==undefined`),id)
 run('winterGuide(4,null)');assert(!festival.hidden&&festival.innerHTML.includes('0/3'))
 for(const [n,id] of ['Noelle','Nick','Holly'].entries()){run(`meet(people.find(p=>p.id==='${id}'));answer(favors['${id}'][2]);closeTalk()`);assert.equal(run('winterCount()'),n+1,id)}
 assert(run("progress.has('festival')"))
 run('winterUpdate()');assert(get('winterCard').innerHTML.includes('150 Coins'));get('winterClaim').onclick();assert(run("progress.has('winter-claimed')"))
 // The closing card says Christmas only from December 1 to January 6.
 for(const [d,yes] of [[[2026,11,1],true],[[2027,0,6],true],[[2027,0,7],false],[[2027,6,4],false]]){day=d;run('winterSummary()');assert.equal(get('winterCard').innerHTML.includes('Christmas'),yes,d.join());get('winterStay').onclick()}
 console.log('Festival hosts, tracker, reward and closing card passed in every season')
})().catch(e=>{console.error(e);process.exit(1)})
