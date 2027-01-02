// Exercise UI logic with lightweight DOM and graphics stubs. No GPU required.
const fs=require('fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const js=require('./page.cjs').page().split('<script>')[1].split('</script>')[0];
const graphics=new Proxy({},{get:(_,key)=>key==="createLinearGradient"?()=>({addColorStop(){}}):()=>true}),elements={}
const get=id=>elements[id]??={style:{},hidden:true,getContext:()=>graphics,blur(){},add(){},value:'shadowpuff'}
let tick,persisted
const context=vm.createContext({document:{getElementById:get},innerWidth:1400,innerHeight:800,Image:class{async decode(){}},Option:class{},atob,localStorage:{getItem(){return persisted||null},setItem(k,v){persisted=v}},requestAnimationFrame:f=>tick=f})
context.Date=class extends Date{constructor(...args){super(...(args.length?args:[2026,11,15]))}}
;(async()=>{
 await vm.runInContext(js,context)
 assert(tick,get('msg').textContent);tick(10);get('confirmTrainer').onclick()
 const run=code=>vm.runInContext(code,context)
 get('tour').onclick();get('skipStory').onclick();get('advance').onclick();tick(25)
 const festival=get('winterStrip')
 for(const [n,name] of ['','Noelle','Nick','Holly'].entries()){
  if(name)run("progress.add('met"+name+"')")
  run('winterGuide(4,null)')
  assert(!festival.hidden)
  assert(festival.innerHTML.includes('<output>'+n+'/3</output>'))
  assert.equal((festival.innerHTML.match(/class="done"/g)||[]).length,n)
  assert.equal(festival.innerHTML.includes('Badge ready'),n===3)
  assert(!/[·•.]/.test(festival.innerHTML))
 }
 run("progress.add('winter-claimed');winterGuide(4,null)")
 assert(festival.innerHTML.includes('Badge earned'))
 run("for(const k of ['metNoelle','metNick','metHolly','winter-claimed'])progress.delete(k);winterGuide(1,null)")
 assert(festival.hidden)
 console.log('Winter tracker 0–3, earned badge and hidden state passed')
 const pier=run("people.find(p=>p.id==='Attendant')")
 assert(Math.hypot((pier.x-2.25)/3.8,(pier.z-25)/2.54)>1.1,"Pier attendant must be on shore")
 assert.equal(run("marketHeight(1.34,25.15)"),.20,"Pier walking height must match the boards")
 assert.equal(run("marketHeight(.48,26.46)"),0,"Deck must end before the pond")
 assert(run("plantings.every(([,x,,z])=>Math.hypot(x-.6,z+27.2)>1.2)"),"Keep the Astrarium crystal clear")
 // Include seasonal residents, keepers and Cog, even outside the winter event.
 for(const p of run('[...people,...keepers,camGuide,helperCog]')){
  for(const [kind,x,,z,h] of run('plantings')){
   const clearance=Math.hypot(x-p.x,z-p.z)-h*.36
   assert(clearance>=1.32,p.npc+' conversation area blocked by '+kind)
  }
  if(p.id==='Holly')for(const [kind,x,,z,h] of run('regionalProps')){
   if(kind==='IceSpire')assert(Math.hypot(x-p.x,z-p.z)>h*.23+1.32)
  }
 }
 // Hold the feet fixed during the teaching gesture and check the hand moves.
 const neutral=run('residentPose(studioAssets.mentor,.75,-1)')
 const lesson=run('residentPose(studioAssets.mentor,.75,-1,0,0,0,{explain:1,beat:0,tilt:0})')
 assert(lesson.every(Number.isFinite))
 assert.deepEqual(lesson.slice(13*16),neutral.slice(13*16))
 assert.notDeepEqual(lesson.slice(12*16,13*16),neutral.slice(12*16,13*16))
 const poses={},fits=JSON.parse(fs.readFileSync(__dirname+'/art/strides/fits.json','utf8'))
 const tasks=new Set()
 for(const id of ['Nia','Seller','Apprentice','Astronomer','Attendant','Noelle','Nick','Holly','mentor']){
  const m=run('studioAssets.'+id)
  assert(fits[id]?.resident && m.sourceTask, id+' missing resident mesh')
  assert.equal(m.sourceTask,fits[id].task,id+' stale model')
  assert.equal(m.armRest,fits[id].angle,id+' incorrect arm pose')
  assert(!tasks.has(m.sourceTask),id+' duplicate model')
  tasks.add(m.sourceTask)
  assert.equal(m.pivots.length,16)
  const ids=Buffer.from(m.rig[0],'base64'),w=Buffer.from(m.rig[1],'base64')
  assert.equal(ids.length,Buffer.from(m.mesh[0],'base64').length/3)
  for(let k=0;k<ids.length;k+=4){
   let total=0
   for(let j=0;j<4;j++){assert(ids[k+j]<16);total+=w.readFloatLE((k+j)*4)}
   assert(Math.abs(total-1)<.00001)
  }
  for(let j=0;j<90;j++){
   const pose=run('residentPose(studioAssets.'+id+',1,'+j/60+')')
   assert(pose.length===256&&pose.every(Number.isFinite))
   if(j===45)poses[id]=Array.from(pose)
  }
 }
 if(process.env.DUMP)fs.writeFileSync('/tmp/poses.json',JSON.stringify(poses))
 console.log('Nine skeletons, weights and 810 pose samples passed')
 assert(run('people.length===8&&winterMarket(new Date(2027,0,6))&&!winterMarket(new Date(2027,0,7))'))
 assert.equal(run('fountainStreams()'),-1)
 run("journal()");get('pinNia').onclick();assert.equal(run("destination().id"),'Nia')
 run("Object.assign(team[0],{x:2.5,z:2.5});onkeydown({code:'KeyG'});answer(0);answer(0)")
 assert(run("pin==='Nia'&&progress.has('pump-start')&&!paused"))
 run("Object.assign(team[0],{x:-1.8,z:3.95});cam.classic=false;reduceMotion=false;interact()")
 const niaShot=run('conversationFocus')
 assert(niaShot&&niaShot.p.id==='Nia')
 assert.equal(niaShot.style,1)
 for(const choice of [0,3,0,2]){
  assert.equal(get('talk').className,'sceneTalk')
  assert(!get('talk').innerHTML.includes('<img'))
  assert.equal(run('conversationFocus'),niaShot)
  run('answer('+choice+')')
  if(choice===3)assert(run("speaking&&!progress.has('pump')"))
 }
 assert(!get('talk').innerHTML.includes('<img'))
 assert.equal(run('conversationFocus'),niaShot)
 assert.equal(niaShot.style,2)
 run('answer(0)')
 assert.equal(JSON.stringify(run('cam')),JSON.stringify(niaShot.cam))
 assert.equal(run('conversationFocus'),null)

 // A right-side dialogue panel can leave both actors left of the camera center.
 // The companion must still stand beyond the trainer, away from the keeper.
 assert(run(`(()=>{
  const saved={width,height},a=team[0],start={x:a.x,z:a.z};
  try{
   width=844;height=390;
   for(const p of hosts)for(const side of [-1,1])for(const style of [1,2]){
    a.x=p.x+side*.72;a.z=p.z-side*.82;
    speaker=p;frameConversation(p.npc,style);
    const mark=talkMark(a),right=q=>(q.x-a.x)*cam.c-(q.z-a.z)*cam.s;
    const screenX=(q,h)=>project(q.x,q.z,h)[0];
    const clear=right(mark)*right(p)<0&&
     Math.abs(screenX(p,.65)-screenX(a,1.25))>unit*.5;
    closeTalk();
    if(!clear)return false
   }
   return true
  }finally{width=saved.width;height=saved.height;Object.assign(a,start)}
 })()`),'Keep companions outside the conversation on landscape phones')
 for(const [id,x,z] of [['Noelle',5.08,-3.27],['Astronomer',.6,-27.2],['Nia',-4.58,4.58]]){
  for(const mode of ['classic','reduced','orbit'])for(const side of [-1,1]){
   assert(run(`(()=>{
    cam.classic=${mode==='classic'};reduceMotion=${mode==='reduced'};cam.angle=Math.PI;
    const p=people.find(q=>q.id==='${id}');
    Object.assign(team[0],{x:p.x+${side},z:p.z});view(0);
    const before=JSON.stringify(cam);meet(p);
    const clear=conversationFocus?.p===p&&(${x}-p.x)*cam.s+(${z}-p.z)*cam.c<=0;
    closeTalk();return clear&&JSON.stringify(cam)===before
   })()`))
  }
 }
 run("Object.assign(team[0],{x:-1.8,z:3.95});cam.angle=0;view(0)")
 assert(run("progress.has('pump')&&!paused"))
 run("interact();answer(0);answer(1);closeTalk()")
 assert(run("progress.has('pump-master')"))
 for(const id of Object.keys(poses).slice(1,8)){
  if(id==='Apprentice'){
   run("meet(people.find(p=>p.id==='Apprentice'));answer(0);loading.round=2;loading.aboard=loading.base=6;Object.assign(team[0],craneStand);interact();answer(1);clock+=9;stepLoading()")
   assert(run("progress.has('metApprentice')&&loading===null"));run('closeTalk()');continue
  }
  if(id==='Attendant'){
   run("meet(people.find(p=>p.id==='Attendant'));answer(0);hopping.done=true;meet(people.find(p=>p.id==='Attendant'));answer(0);answer(0);answer(1)")
   assert(run("progress.has('metAttendant')&&hopping===null"));run('closeTalk()');continue
  }
  if(id==='Astronomer'){
   run("meet(people.find(p=>p.id==='Astronomer'));answer(0);gazing.done=true;meet(people.find(p=>p.id==='Astronomer'));answer(0);answer(0);answer(2)")
   assert(run("progress.has('metAstronomer')&&gazing===null"));run('closeTalk()');continue
  }
  if(id==='Seller')run('startPacking();packing.filled.fill(3);packing.left.fill(false)')
  run("meet(people.find(p=>p.id==='"+id+"'));answer(1-favors['"+id+"'][2]);answer(0);answer(favors['"+id+"'][2]);closeTalk()")
  assert(run("progress.has('met"+id+"')"))
 }
 assert(JSON.parse(persisted).flags.includes('festival'))
 run("meet(people[0]);onkeydown({code:'Escape'})");assert(run('!speaking&&!paused'))
 run("journal()");get('pinwaterworks').onclick()
 assert(run("destination().label.includes('fountain')"))
 run("Object.assign(team[0],{x:destination().x,z:destination().z});interact();answer(1)")
 assert(get('talk').innerHTML.includes('Open the valve first'))
 assert.equal(get('talk').className,'sceneTalk')
 assert.equal(run('conversationFocus.p.id'),'fountain')
 run("answer(0);answer(1);answer(2);answer(0);answer(1);answer(1);answer(1)")
 assert(!run("progress.has('flow-tested')"))
 assert.equal(run('fountainStreams()'),2)
 run("answer(2)");assert.equal(run('fountainStreams()'),0)
 run("closeTalk()");assert.equal(run('fountainStreams()'),1);assert.equal(run('flowTest'),null)
 // The pedestal is solid, finite and light enough to rebuild while it turns.
 assert(!run('clearPath(valvePost.x,valvePost.z,.02)'))
 assert(run('clearPath(spring.x,spring.z-valvePost.stand,bodyRadius)'))
 const post=run('valveMesh(1.2,1)');assert(post.length/21<4000,'valve triangles '+post.length/21);assert(post.every(Number.isFinite))
 // The trainer never stands in front of the wheel.
 for(const x of [-1,-.6,0,.6,1])assert(run(`(()=>{
  const a={x:spring.x+${x},z:spring.z-2.1},t=wheelView(a),s=Math.sin(t),c=Math.cos(t);
  const side=(x,z)=>(x-spring.x)*c-(z-spring.z)*s;
  return Math.abs(side(a.x,a.z)-side(spring.x,valvePost.z-.07))>.2&&-c>.2})()`),'wheel hidden at '+x)
 run("interact()");for(const c of [0,1,1])run('answer('+c+')')
 assert.equal(run('fountainStreams()'),2)
 run("answer(0);answer(0)")
 assert.equal(run('fountainStreams()'),2)
 assert(run("progress.has('flow-tested')&&destination().x===camGuide.x"))
 run("Object.assign(team[0],{x:2.5,z:2.5});onkeydown({code:'KeyG'});answer(0);closeTalk()")
 assert(run("progress.has('crew-friend')&&pin===null"))
 assert.equal(run('conversationFocus'),null)
 // E talks to Mr. Cam. The ring opens the workshop.
 run("Object.assign(team[0],{x:camGuide.x-.6,z:camGuide.z-.6})")
 assert.equal(run('interaction(team[0]).verb'),'Talk to Mr. Cam')
 run('interact()');assert(get('talk').innerHTML.includes('Mr. Cam')&&get('talk').innerHTML.includes('Enter workshop'));run('closeTalk()')
 assert(run('interaction(workshopRing).shop'))
 // Every resident has a portrait. Friendship follows existing flags.
 for(const p of run('[...people.map(p=>p.id),"mentor"]'))assert(run('portraitArt.'+p).startsWith('/9j/'),p+' portrait')
 assert.equal(run("bondLevel('Nia')+bondLevel('mentor')"),4)
 run("progress.delete('metSeller');progress.delete('story:petal-post');meet(people.find(p=>p.id==='Seller'))")
 assert(get('talk').innerHTML.includes('portraitCard')&&get('talk').innerHTML.includes('Neighbor, 1 of 3'))
 run("startPacking();packing.filled.fill(3);packing.left.fill(false);meet(people.find(p=>p.id==='Seller'));answer(1)");assert(get('talk').innerHTML.includes('New friend!'))
 run("closeTalk();progress.add('story:petal-post')")
 assert.equal(run("bondLevel('Seller')"),2)
 run("progress.delete('story:petal-post');talk('Rune Turtle','Hello',[])")
 assert(!get('talk').innerHTML.includes('portraitCard'));run('closeTalk()')
 // Hints follow relic and beacon progress.
 for(const id of ['Seller','Apprentice','Astronomer','Attendant']){
  const hint=()=>run("(()=>{const p=people.find(q=>q.id==='"+id+"');meet(p);closeTalk();return residentHint(p)})()")
  const i=run("people.find(q=>q.id==='"+id+"').i");run("['find"+i+"0','find"+i+"1'].forEach(k=>progress.delete(k))");const before=hint()
  run("progress.add('find"+i+"0');progress.add('find"+i+"1')");const carrying=hint()
  run("progress.add('lit"+i+"')");const restored=hint()
  assert.equal(new Set([before,carrying,restored]).size,3)
  assert(!/needs two|petal hunt|saw a shard|west rim/.test(restored),id+' still gives a search hint')
  run("['find"+i+"0','find"+i+"1','lit"+i+"'].forEach(k=>progress.delete(k))")
 }
 console.log('Mr. Cam on E, fountain camera and progress-aware hints passed')
 run('meet(people[0])')
 assert(get('talk').innerHTML.includes('favorite crew'))
 run('closeTalk();journal()')
 assert(!get('journal').innerHTML.includes('pinwaterworks'))
 run('journal()')
 const fresh=vm.createContext({...context,requestAnimationFrame:()=>{}})
 await vm.runInContext(js,fresh)
 assert(vm.runInContext("progress.has('pump')&&progress.has('festival')&&progress.has('pump-master')",fresh))
 assert(vm.runInContext("progress.has('crew-friend')&&waterworksGoal()===null",fresh))
 console.log('Waterworks flow, reset, handoff, friendship and reload passed')
 console.log('Tracking, hints, retries, repairs, all residents, winter dates and reload passed')
})().catch(e=>{console.error(e);process.exitCode=1})
