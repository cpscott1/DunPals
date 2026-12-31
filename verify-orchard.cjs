// Play the Bloomfall peach job by walking, without a GPU.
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
 const text=()=>get('talk').innerHTML,seller="people.find(p=>p.id==='Seller')"
 run("travel(0)")
 assert.equal(run('orchard.peaches.length'),run('orchard.baskets.length*basketSize'))
 // Every peach and basket has standing room and can be reached on foot.
 assert(run('orchard.peaches.every(p=>ground(p.x,p.z)&&clearPath(p.x,p.z,bodyRadius))'))
 assert(run('orchard.baskets.every(b=>!clearPath(b.x,b.z,.02)&&[.72].every(d=>clearPath(b.x,b.z+d,bodyRadius)&&ground(b.x,b.z+d)))'))
 assert(run("landDetails.every(([k,x,,z])=>k!=='PetalPatch'||orchard.baskets.every(b=>Math.hypot(b.x-x,b.z-z)>=.75))"))
 // Players can pass between neighboring baskets.
 for(const x of [-28,-26.8,-25.6])for(const z of [4.6,4.95,5.3])assert(run('clearPath('+x+','+z+',bodyRadius)'),'basket gap '+x)
 // Nothing is collected before the job starts.
 run('Object.assign(team[0],orchard.peaches[4]);step(1/60)');assert.equal(run('packing'),null)
 run("mark('talk0');Object.assign(team[0],{x:-24.5,z:4.1});interact()");assert(text().includes('pack four baskets'))
 run('answer(0)');assert(run("!speaking&&pin==='Seller'&&packing.carry===0"))
 // Walk with real movement, following only the tracked goal.
 const result=JSON.parse(run(`(()=>{
  const a=team[0],q=.15,free=(x,z)=>ground(x,z)&&clearPath(x,z,bodyRadius+.02)&&[...people,...keepers].every(p=>distance(p,{x,z})>.8);
  // Shortest walkable route on a small grid, then real key input along it.
  function route(g){
   const start=[Math.round(a.x/q),Math.round(a.z/q)],from=new Map([[start+'',null]]),queue=[start];
   for(let n=0;n<queue.length;n++){
    const [i,j]=queue[n];
    if(Math.hypot(i*q-g.x,j*q-g.z)<(g.label.startsWith('Pack')?.8:.45)){const out=[];for(let k=queue[n];k;k=from.get(k+''))out.unshift({x:k[0]*q,z:k[1]*q});return out}
    for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
     const k=[i+u,j+v];if(!from.has(k+'')&&Math.hypot(k[0]*q+26,k[1]*q-3)<9&&free(k[0]*q,k[1]*q)){from.set(k+'',queue[n]);queue.push(k)}
    }
   }
   return null
  }
  let frames=0,most=0,packs=0,lost=0;
  while(!packingDone()&&frames<60*240&&!lost){
   const near=interaction(a);
   if(near?.basket&&(packing.carry===armful||!loosePeaches().length)){interact();packs++;for(let i=0;i<40;i++,frames++){step(1/60);clock+=1/60}continue}
   const g=destination(),way=route(g);if(!way){lost=1;break}
   const before=packing.carry;
   for(const w of way){
    let guard=0;
    while(distance(a,w)>.12&&guard++<60&&packing.carry===before){cam.classic=false;cam.angle=Math.atan2(a.x-w.x,a.z-w.z);keys.add('KeyW');step(1/60);clock+=1/60;frames++}
    if(packing.carry!==before)break
   }
   keys.clear();step(1/60);frames++;most=Math.max(most,packing.carry)
  }
  keys.clear();return JSON.stringify({seconds:frames/60,most,packs,lost,filled:packing.filled,left:loosePeaches().length})
 })()`))
 console.log('Walked the job in',result.seconds.toFixed(0)+'s with',result.packs,'packs')
 assert.equal(result.lost,0);assert.deepEqual(result.filled,[3,3,3,3]);assert.equal(result.left,0);assert.equal(result.most,3)
 assert.equal(run('destination().label'),'Show the Orchard Seller')
 assert(run('packStatus(team[0])').includes('All 12'))
 // Finish with the count. A miss explains the groups and allows a retry.
 run('meet('+seller+')');assert(text().includes('How many did we pack'))
 run('answer(0)');assert(text().includes('Go one basket at a time')&&!run("progress.has('metSeller')"))
 run('answer(0);answer(1)');assert(text().includes('New friend!'));run('closeTalk()')
 assert(run("progress.has('metSeller')&&packing===null&&pin===null"));assert(JSON.parse(saved).flags.includes('metSeller'))
 // Replay, partial packing, start over and leaving the island.
 run('meet('+seller+')');assert(text().includes('Pack again'));run('answer(0)')
 run('packing.carry=2;packing.left[0]=packing.left[1]=false;Object.assign(team[0],{x:orchard.baskets[2].x,z:orchard.baskets[2].z+.7});interact()')
 run('for(let i=0;i<60;i++){step(1/60);clock+=1/60}')
 assert.equal(run('packing.filled[2]'),2);assert(run('packStatus(team[0])').includes('Basket 3 needs 1'))
 run('packing.carry=3;interact();for(let i=0;i<60;i++){step(1/60);clock+=1/60}')
 assert.equal(run('packing.filled[2]'),3);assert.equal(run('packing.carry'),2)
 run('meet('+seller+')');assert(text().includes('3 of 12'));run('answer(0)');assert.equal(run('packedCount()+packing.carry'),0)
 run('travel(1)');assert.equal(run('packStatus(team[0])'),null)
 // Older quiz clears stay friends. A fresh adventure drops the unfinished job.
 run('reset(true,true)');assert(run('packing&&!packing.moving'));assert.equal(run("bondLevel('Seller')"),1)
 const parts=run('Object.values(buildOrchard()).map(p=>p.count/3)');assert(parts.every(n=>n>0&&n<1600),String(parts))
 console.log('Peach job, replay, partial baskets and count passed · triangles',String(parts))
})().catch(e=>{console.error(e);process.exitCode=1})
