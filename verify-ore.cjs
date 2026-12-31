// Run the Emberwatch crane job, without a GPU.
const fs=require('fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const js=fs.readFileSync(__dirname+'/DunPals.html','utf8').split('<script>')[1].split('</script>')[0]
const graphics=new Proxy({},{get:(_,key)=>key==='createLinearGradient'?()=>({addColorStop(){}}):()=>true}),elements={}
const get=id=>elements[id]??={style:{},hidden:true,getContext:()=>graphics,blur(){},add(){},value:'shadowpuff'}
let tick,saved
const context=vm.createContext({document:{getElementById:get},innerWidth:1400,innerHeight:800,Image:class{async decode(){}},Option:class{},atob,localStorage:{getItem(){return null},setItem(k,v){saved=v}},requestAnimationFrame:f=>tick=f})
;(async()=>{
 await vm.runInContext(js,context)
 tick(10);get('confirmTrainer').onclick();get('tour').onclick();get('skipStory').onclick();get('advance').onclick();tick(25)
 const run=code=>vm.runInContext(code,context)
 const text=()=>get('talk').innerHTML,who="people.find(p=>p.id==='Apprentice')"
 const wait=(s,hz=30)=>run(`for(let i=0;i<${s}*${hz};i++){clock+=1/${hz};stepCrane(1/${hz});stepLoading()}`)
 run('travel(2)')
 // The lever, stand and approach are reachable. The hook hangs over the cart.
 assert(run('clearPath(craneStand.x,craneStand.z,bodyRadius)&&!clearPath(craneLever.x,craneLever.z,.02)&&!clearPath(cartSpot.x,cartSpot.z,.02)'))
 assert.equal(run('craneNear(craneStand)'),null)
 run("mark('talk2');Object.assign(team[0],{x:23.4,z:-1.7});interact()");assert(text().includes('holds eight rocks'))
 run('answer(0)');assert(run("!speaking&&pin==='Apprentice'&&destination().x===craneStand.x"))
 assert(run('oreStatus(team[0])').includes('Cart 1 of 3 · 5 of 8'))
 run('for(let i=0;i<240;i++){step(1/60);clock+=1/60}')
 assert(run('distance(hookSpot(),cartSpot)')<.01,'hook misses the cart')
 // Walk from the Apprentice to the lever with real input.
 run(`(()=>{const a=team[0];for(const w of [{x:23.4,z:.3},craneStand])for(let i=0;i<600&&distance(a,w)>.15;i++){cam.classic=false;cam.angle=Math.atan2(a.x-w.x,a.z-w.z);keys.add('KeyW');step(1/60);clock+=1/60}keys.clear()})()`)
 assert.equal(run('interaction(team[0]).verb'),'Work the crane')
 run('interact()');assert.equal(run('conversationFocus.p.id'),'crane');assert(text().includes('5 are aboard'))
 // Every slot stays inside the frame and above the panel, on wide and tall screens.
 for(const [w,h] of [[1100,700],[390,844],[844,390]]){
  context.innerWidth=w;context.innerHeight=h;run('onresize()')
  assert(run(`Array.from({length:8},(_,i)=>slotAt(i)).every(([x,y,z])=>{const [X,Y]=project(cartSpot.x+x,cartSpot.z+z,.1+y);return X>8&&X<(height<480?width*.55:width-8)&&Y>8&&Y<(height<480?height-8:height*.66)})`),w+'x'+h)
 }
 // The number key matches the rock count.
 run("onkeydown({code:'Digit2',preventDefault(){},timeStamp:0})");assert.equal(run('loading.anim.n'),2);assert(text().includes('Lowering two rocks'))
 wait(4);assert.equal(run('loading.aboard'),7);assert(text().includes('Not full yet'))
 // Too many spill, then the cart returns to where it was.
 run('answer(3)');wait(4);assert.equal(run('loading.spilled'),3);assert(text().includes('Three rolled off'))
 run('answer(0)');assert.equal(run('loading.aboard+loading.spilled'),7)
 run('answer(0)');wait(2.2);assert(text().includes('7 + 1 = 8'));assert.equal(run('loading.anim.type'),'ship')
 wait(1.9);assert(run('distance(hookSpot(),cartSpot)')>2,'cart should swing away')
 wait(3);assert.equal(run('loading.round'),1);assert.equal(run('loading.aboard'),2);assert(run('distance(hookSpot(),cartSpot)')<.01)
 // Leaving mid-move never skips or loses a cart.
 run('answer(6)');wait(.5);run('closeTalk()');assert.equal(run('JSON.stringify([loading.round,loading.aboard,loading.anim,loading.spilled])'),'[1,2,null,0]')
 run('interact();answer(5)');wait(.5);run('closeTalk()');assert.equal(run('JSON.stringify([loading.round,loading.aboard,loading.anim])'),'[2,6,null]')
 run('meet('+who+')');assert(text().includes('Cart 3 is waiting'));run('closeTalk()')
 run('interact();answer(1)');wait(4);assert(text().includes('6 + 2 = 8')&&text().includes('New friend!')&&text().includes('portraitCard'))
 run('closeTalk()');assert(run("progress.has('metApprentice')&&loading===null&&pin===null"));assert(JSON.parse(saved).flags.includes('metApprentice'))
 run('for(let i=0;i<300;i++)step(1/60)');assert.equal(run('crane.yaw+crane.reach'),0)
 // Replay, a lone wrong finish, reduced motion and a fresh adventure.
 run('meet('+who+')');assert(text().includes('Load again'));run('answer(0);reduceMotion=true;Object.assign(team[0],craneStand);interact()')
 for(const n of [3,6,2]){run('answer('+(n-1)+')');wait(.2)}
 assert(run('loading===null'));run('closeTalk();reduceMotion=false;startLoading();reset(true,true)');assert(run('loading&&!loading.anim'))
 run("progress.delete('metApprentice')");assert.equal(run("bondLevel('Apprentice')"),0)
 const parts=run('(()=>{const p=buildOre();return Object.values(p).flat().map(m=>m.count/3)})()');assert(parts.every(n=>n>0&&n<1500),String(parts))
 console.log('Crane loads, spills, shortfalls, shipping, exits and replay passed · triangles',String(parts))
})().catch(e=>{console.error(e);process.exitCode=1})
