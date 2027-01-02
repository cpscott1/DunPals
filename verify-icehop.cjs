// Run the Frostveil ice hop, without a GPU.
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
 const who="people.find(p=>p.id==='Attendant')"
 const wait=(s,hz=60)=>run(`for(let i=0;i<${s}*${hz};i++){step(1/${hz});clock+=1/${hz}}`)
 const walk=points=>run(`(()=>{const a=team[0];for(const w of ${JSON.stringify(points)})for(let i=0;i<900&&distance(a,w)>.2;i++){cam.angle=Math.atan2(a.x-w.x,a.z-w.z);keys.add('KeyW');step(1/60);clock+=1/60}keys.clear()})()`)
 const press=code=>run(`onkeydown({code:'${code}',preventDefault(){},timeStamp:0});keys.delete('${code}')`)
 // Aim with one key, release it, then hop.
 const hop=(row,settle=.9,hz=60)=>{run("keys.add('"+(row?'KeyW':'KeyS')+"')");wait(.12,hz);run('keys.clear()');assert.equal(run('hopping.aim'),row);press('Space');wait(settle,hz)}
 const good=()=>run('goodRow(hopping.trip,hopping.step)')
 run('travel(4);cam.classic=false;cam.angle=0')
 // Falling off any island must respawn on solid footing.
 for(let i=0;i<5;i++){run('travel('+i+')');wait(1.5);assert(Math.abs(run('team[0].y-marketHeight(team[0].x,team[0].z)'))<.001,'fell through on arrival '+i)}
 run('cam.classic=false;cam.angle=0')
 assert(run('[...hopShores,...floes].every(p=>clearPath(p.x,p.z,bodyRadius)&&ground(p.x,p.z))'))
 assert(run('hopShores.every(p=>[...people,...keepers].every(q=>distance(p,q)>1))&&people.filter(p=>p.i===4).every(p=>clearPath(p.x,p.z,bodyRadius)&&floes.every(f=>distance(f,p)>1.2))'))
 // Both trips follow the count, and the two choices always differ.
 assert(run('hopTrips.every((t,k)=>t.steps.every((s,i)=>s.filter(n=>n===t.by*(i+1)).length===1&&s[0]!==s[1]))'))
 // Floes hold weight only where the ice is.
 assert(run('floes.every(f=>marketHeight(f.x,f.z)===floeTop)&&marketHeight(.2,23.3)===0&&marketHeight(1,24.9)===.2'))
 assert.equal(run('hopJump(team[0])'),false)
 // Walk from the Attendant to the bank with real input.
 run('Object.assign(team[0],{x:-1.6,z:27})');assert.equal(run('interaction(team[0]).verb'),'Talk to Pier Attendant')
 run("mark('talk4')");run('interact()');assert(text().includes('Count by 2s'));run('answer(0)')
 assert(run("!speaking&&pin==='Attendant'&&destination().label==='Start the ice hop'"))
 walk([{x:-2.3,z:25.8},{x:-2.3,z:24},{x:-1.4,z:23.35}]);assert.equal(run('interaction(team[0]).verb'),'Start hopping')
 run('interact()');assert.equal(run('interaction(team[0]).verb'),'Stop hopping');wait(1.5);assert(Math.abs(run('cam.angle'))<.06)
 // Space without an aim stays put.
 press('Space');wait(.2);assert(run('hopping.move===null&&!team[0].jumps'))
 assert.equal(run('hopStatus(team[0])').split(' · ')[1],'?')
 // A wrong first floe dips, then returns the trainer to the bank.
 hop(1,.75);assert(run('hopping.sunk.i===5'));wait(.35);assert(run('team[0].y')<.12,'trainer should dip');wait(1.4)
 assert(run('hopping.step===0&&!hopping.next&&!hopping.move&&distance(team[0],hopShores[0])<.05'));wait(1.5);assert.equal(run('floeFloor(floes[5].x,floes[5].z)'),.2)
 for(let i=0;i<2;i++)hop(good());assert.equal(run('hopping.step'),2);assert(run('hopStatus(team[0])').includes('2, 4, ?'));assert(Math.abs(run('team[0].y')-.2)<.001)
 assert(run('distance(team[0],floes[6])')<.05)
 // Later mistakes return to the last good floe.
 hop(1-good(),2.2);assert.equal(run('hopping.step'),2);assert(run('distance(team[0],floes[6])')<.05)
 // Stopping hops to the snow, and the trip starts again from its bank.
 run('interact()');wait(1);assert(run('!hopping.held&&hopping.step===0&&hopping.trip===0&&team[0].z<22.2&&clearPath(team[0].x,team[0].z,bodyRadius)'))
 run('Object.assign(team[0],hopShores[0]);interact()');wait(.5)
 for(let i=0;i<5;i++){hop(good());assert(run('!escort||escort.z<22&&distance(escort,team[0])>=companionGap'),'Pal in the way')}
 wait(1.2);assert.equal(run('hopping.trip'),1);assert(run('distance(team[0],hopShores[1])')<.05)
 run('meet('+who+')');assert(text().includes('Trip 2 counts by 3s'));run('closeTalk()')
 // The way back works at classroom frame rates.
 for(let i=0;i<5;i++)hop(good(),1,30);wait(1.2);assert(run("hopping.done&&!hopping.held&&pin===null&&found(4)===2&&routeGoal().label==='Light the beacon at Glacier Lodge'&&hopStatus(team[0]).includes('Take both shards')"))
 assert.equal(run("progress.has('metAttendant')"),false)
 run('meet('+who+')');assert(text().includes('what number'));run('answer(0)');assert(text().includes('Not yet'))
 run('answer(0);answer(1)');assert(text().includes('15 + 3 = 18')&&text().includes('New friend!')&&text().includes('portraitCard'))
 run('closeTalk()');assert(run("progress.has('metAttendant')&&hopping===null&&pin===null"));assert(JSON.parse(saved).flags.includes('metAttendant'))
 wait(3);assert(Math.abs(run('cam.pitch')-.48)<.01,'camera tilt should return')
 // Normal jumps return, and travel or a fresh adventure clears the job.
 press('Space');assert.equal(run('team[0].jumps'),1);wait(1.5)
 for(const mode of ['cam.classic=true','cam.classic=false;reduceMotion=true']){
  run(mode+';startHopping();Object.assign(team[0],hopShores[0]);interact()');wait(.3);hop(good());assert.equal(run('hopping.step'),1);run('dropHop()')
 }
 run('reduceMotion=false;interact()');run('travel(1)');assert(run('!hopping.held&&hopStatus(team[0])===null'))
 run('reset(true,true)');assert(run('hopping&&!hopping.held&&!hopping.step'))
 const parts=run('Object.values(buildIce()).flat().map(m=>m.count/3)');assert(parts.every(n=>n>0&&n<1000),String(parts))
 assert(run('Object.values(buildIce()).flat().every(m=>[...m.P,...m.N].every(Number.isFinite))'))
 console.log('Ice hop, wrong floes, exits, both trips and replay passed · triangles',String(parts))
})().catch(e=>{console.error(e);process.exitCode=1})
