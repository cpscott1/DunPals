// Island jobs: two halves, two relics, older saves, and help after two misses.
const fs=require('fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const js=require('./page.cjs').page().split('<script>')[1].split('</script>')[0]
const graphics=new Proxy({},{get:(_,key)=>key==='createLinearGradient'||key==='createRadialGradient'?()=>({addColorStop(){}}):()=>true}),elements={}
const get=id=>elements[id]??={style:{},hidden:true,getContext:()=>graphics,blur(){},add(){},value:'shadowpuff'}
let tick,saved={}
const context=vm.createContext({document:{getElementById:get},innerWidth:1400,innerHeight:800,Image:class{async decode(){}},Option:class{},atob,localStorage:{getItem(){return null},setItem(k,v){saved[k]=v}},requestAnimationFrame:f=>tick=f})
;(async()=>{
 await vm.runInContext(js,context)
 tick(10);get('confirmTrainer').onclick();get('tour').onclick();get('skipStory').onclick();get('advance').onclick();tick(25)
 const run=code=>vm.runInContext(code,context)
 run("globalThis.tickDuel=s=>{for(let i=0;i<Math.round(s*60);i++){clock+=1/60;if(playing&&!holdHit(1/60))step(1/60);view(1/60)}}")
const meetHost=i=>run(`if(speaking)closeTalk();Object.assign(team[0],{x:hosts[${i}].x+.7,z:hosts[${i}].z+.7,y:0});visit(hosts[${i}])`),text=()=>get('talk').innerHTML
 const stop=()=>run('if(speaking)closeTalk();packing=loading=gazing=hopping=null;pin=null')
 for(const i of [0,2,3,4]){
  const wipe=()=>{stop();run(`for(const k of ['talk${i}','find${i}0','find${i}1','lit${i}','met'+hosts[${i}].id])progress.delete(k)`)}
  // Walking over the old hiding places finds nothing.
  wipe();run(`for(const r of relics.filter(r=>r.i===${i})){Object.assign(team[0],{x:r.x,z:r.z,y:0});exploreStep(team[0])}`);assert.equal(run(`found(${i})`),0)
  // First meeting: greeting, job, go.
  meetHost(i);assert(text().includes(run(`jobAsks[${i}].go`)));run('answer(0)');assert(run(`!speaking&&!!activeJob(hosts[${i}])&&progress.has('talk${i}')`))
  assert(!run(`half(${i})`))
  // One relic already: the second half only.
  wipe();run(`progress.add('talk${i}');progress.add('find${i}1')`);meetHost(i);assert(text().includes(run(`jobAsks[${i}].half`).slice(0,20)));run('answer(0)')
  assert(run({0:'packedCount()===6&&loosePeaches().length===6',2:'loading.round===1&&loading.aboard===2',3:'gazing.trip===1&&gazing.turn===3&&gazing.goal===5',4:'hopping.trip===1'}[i]),'half job '+i)
  // Both relics: straight to the door.
  wipe();run(`progress.add('talk${i}');progress.add('find${i}0');progress.add('find${i}1')`);meetHost(i);assert(text().includes('light our beacon'))
  // The job was done earlier, the beacon is dark: both relics change hands.
  for(const known of [0,1]){wipe();run(`progress.add('met'+hosts[${i}].id)`);if(known)run(`progress.add('talk${i}')`);meetHost(i);assert.equal(run(`found(${i})`),2);assert(text().includes('these belong to you'));assert(run(`progress.has('talk${i}')`))}
  // A lit island keeps its full job, and nothing new turns up.
  wipe();run(`progress.add('lit${i}');starters[hosts[${i}].id]()`);assert(run({0:'packedCount()===0',2:'loading.round===0',3:'gazing.trip===0',4:'hopping.trip===0'}[i]));assert(!run(`reveal(${i},1)`))
  // The relic floats up, is finite, then is gone.
  wipe();run(`reveal(${i},1,{x:hosts[${i}].x,y:.5,z:hosts[${i}].z})`);assert(run('Object.values(popSpot()).every(Number.isFinite)'));run('render();clock+=3');assert.equal(run('popSpot()'),null)
 }
 stop()
 // Crane help: two misses, or Show me, light the right key. The next cart starts fresh.
 run("for(const k of ['find20','find21','lit2'])progress.delete(k);startLoading()");const load=n=>run(`cranePanel();answer(${n-1});clock+=9;stepLoading()`)
 load(1);assert(!run('helping(loading)'));load(1);assert(run('helping(loading)&&loading.aboard===7'));load(1);assert.equal(run('found(2)'),1);run('clock+=9;stepLoading()');assert(run('loading.round===1&&!helping(loading)'))
 run('cranePanel()');assert(text().includes('Show me'));run('answer(7)');assert(run('helping(loading)')&&!text().includes('Show me'));stop()
 // Ice help works the same way.
 run("for(const k of ['find40','find41','lit4'])progress.delete(k);travel(4);if(speaking)closeTalk();startHopping();Object.assign(hopping,{held:true})")
 const land=row=>run(`hopping.move={kind:'floe',row:${row}};landHop();hopping.next=null`)
 const bad=()=>land(run('1-goodRow(hopping.trip,hopping.step)')),good=()=>land(run('goodRow(hopping.trip,hopping.step)'))
 bad();assert(!run('helping(hopping)'));bad();assert(run('helping(hopping)'));good();assert(!run('helping(hopping)'));run('paused=false;showMe()');assert(run('helping(hopping)'));run('render()')
 stop()
 // Short, and no long dashes.
 assert(run("Object.values(jobAsks).every(a=>[a.all,a.half].every(l=>l.length<150&&!/[\\u2013\\u2014]/.test(l)))"))
 console.log('Jobs, halves, older saves, relic moment and help passed')
})().catch(e=>{console.error(e);process.exit(1)})
