// Run the Astrarium telescope walk, without a GPU.
const fs=require('fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const js=require('./page.cjs').page().split('<script>')[1].split('</script>')[0]
const graphics=new Proxy({},{get:(_,key)=>key==='createLinearGradient'?()=>({addColorStop(){}}):()=>true}),elements={}
const get=id=>elements[id]??={style:{},hidden:true,getContext:()=>graphics,blur(){},add(){},value:'shadowpuff'}
let tick,saved
const context=vm.createContext({document:{getElementById:get},innerWidth:1400,innerHeight:800,Image:class{async decode(){}},Option:class{},atob,localStorage:{getItem(){return null},setItem(k,v){saved=v}},requestAnimationFrame:f=>tick=f})
;(async()=>{
 await vm.runInContext(js,context)
 tick(10);get('confirmTrainer').onclick();get('tour').onclick();get('skipStory').onclick();get('advance').onclick();tick(25)
 const run=code=>vm.runInContext(code,context),text=()=>get('talk').innerHTML
 const who="people.find(p=>p.id==='Astronomer')",near=(a,b,e=.01)=>assert(Math.abs(a-b)<e,a+' is not '+b)
 const walk=(points)=>run(`(()=>{const a=team[0];for(const w of ${JSON.stringify(points)})for(let i=0;i<900&&distance(a,w)>.2;i++){cam.angle=Math.atan2(a.x-w.x,a.z-w.z);keys.add('KeyW');step(1/60);clock+=1/60}keys.clear();return JSON.stringify([a.x,a.z])})()`)
 const hold=(key,seconds)=>run(`(()=>{keys.add('${key}');for(let i=0;i<${seconds}*60;i++){step(1/60);clock+=1/60}keys.clear()})()`)
 run('travel(3);cam.classic=false;cam.angle=0')
 // Arrivals, people, relics and doors stay clear of the telescope walk.
 assert(run('clearPath(team[0].x,team[0].z,bodyRadius)&&!clearPath(scopeSpot.x,scopeSpot.z,.1)'))
 assert(run('Array.from({length:72},(_,i)=>armSpot(i/18)).every(p=>clearPath(p.x,p.z,bodyRadius)&&ground(p.x,p.z)&&[...people,...keepers].every(q=>distance(p,q)>.95))'))
 assert(run('['+who+",keepers[3]].every(p=>clearPath(p.x,p.z,bodyRadius)&&ground(p.x,p.z)&&relics.every(r=>distance(r,p)>1.5)&&distance(halls[3],p)>3)"))
 assert.equal(run('scopeNear(armSpot(0))'.replace('armSpot(0)','{x:0,z:-25.3}')),null)
 // From the arrival point to the Astronomer, then to the arm, with real input.
 walk([{x:2,z:-20.3}]);assert.equal(run('interaction(team[0]).verb'),'Talk to Astronomer')
 run("mark('talk3')");run('interact()');assert(text().includes('every quarter turn'));run('answer(0)')
 assert(run("!speaking&&pin==='Astronomer'&&destination().label==='Push the telescope arm'"))
 walk([{x:2.6,z:-22.2},{x:1.9,z:-24.6},{x:-.3,z:-25.3}]);assert.equal(run('interaction(team[0]).verb'),'Push the arm')
 run('interact()');assert.equal(run('interaction(team[0]).verb'),'Let go');assert.equal(run('destination().label'),'Turn to the Comet')
 // Every move key pushes clockwise, and clicks land one per quarter.
 for(const key of ['KeyW','KeyA','KeyS','KeyD']){run('var before=gazing.turn');hold(key,.25);assert(run('gazing.turn>before'))}
 for(let i=0;i<200&&run('gazing.clicks')<1;i++)hold('KeyW',.05)
 assert.equal(run('gazing.clicks'),1);assert(run('scopeStatus(team[0])').includes('1 quarter turn walked · 2 more'))
 // Letting go keeps the count, and the arm can be picked up where it stopped.
 run('interact()');assert.equal(run('gazing.held'),false);hold('KeyW',.5);assert.equal(run('gazing.clicks'),1)
 walk([{x:run('armSpot().x'),z:run('armSpot().z')}]);run('interact()');assert(run('gazing.held'))
 hold('ShiftLeft',1.5);near(run('cam.angle'),0,.06)
 let seconds=0;while(run('gazing.trip')<1&&seconds<20){hold('KeyW',.1);seconds+=.1}
 assert.equal(run('gazing.turn'),3);assert.equal(run('gazing.goal'),5);assert.equal(run('gazing.clicks'),0)
 run('meet('+who+')');assert(text().includes('Next stop is the Moon'));run('closeTalk()')
 while(run('gazing.trip')<2&&seconds<40){hold('KeyW',.1);seconds+=.1}
 assert.equal(run('gazing.turn'),5);assert(run('scopeStatus(team[0])').includes('All the way around'))
 // Jumping drops the arm.
 run('jump(team[0])');hold('KeyW',.05);assert.equal(run('gazing.held'),false);run('for(let i=0;i<90;i++)step(1/60)')
 walk([{x:run('armSpot().x'),z:run('armSpot().z')}]);run('interact()')
 while(run('!gazing.done')&&seconds<60){hold('KeyW',.1);seconds+=.1}
 assert(run("gazing.done&&!gazing.held&&gazing.turn===9&&pin===null&&found(3)===2&&routeGoal().label==='Light the beacon at Star Archive'"))
 assert.equal(run("progress.has('metAstronomer')"),false)
 run('meet('+who+')');assert(text().includes('full circle?'));run('answer(1)');assert(text().includes('Not yet'))
 run('answer(0);answer(2)');assert(text().includes('Four quarter turns')&&text().includes('New friend!')&&text().includes('portraitCard'))
 run('closeTalk()');assert(run("progress.has('metAstronomer')&&gazing===null&&pin===null"));assert(JSON.parse(saved).flags.includes('metAstronomer'))
 run('for(let i=0;i<300;i++)step(1/60)');near(run('((scopeTurn%4)+4)%4'),1)
 // Fixed camera and reduced motion: any move key pushes and the camera stays put.
 for(const mode of ['cam.classic=true','cam.classic=false;reduceMotion=true']){
  run(mode+';startGazing();Object.assign(team[0],armSpot());interact();var angle=cam.angle');hold('KeyD',3)
  assert(run('gazing.clicks')>=1);assert.equal(run('cam.angle-angle'),0)
 }
 // Travel and a fresh adventure both release the arm.
 run('travel(1)');assert.equal(run('gazing.held'),false);assert.equal(run('scopeStatus(team[0])'),null)
 run('reset(true,true)');assert(run('gazing&&!gazing.held'))
 const parts=run('Object.values(buildScope()).flat().map(m=>m.count/3)');assert(parts.every(n=>n>0&&n<2500),String(parts))
 assert(run('Object.values(buildScope()).flat().every(m=>[...m.P,...m.N].every(Number.isFinite))'))
 console.log('Telescope walk, clicks, exits, fixed camera and replay passed · '+seconds.toFixed(0)+' s of pushing · triangles',String(parts))
})().catch(e=>{console.error(e);process.exitCode=1})
