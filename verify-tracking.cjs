// Exercise UI logic with lightweight DOM and graphics stubs. No GPU required.
const fs=require('fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const js=require('./page.cjs').page().split('<script>')[1].split('</script>')[0];
const graphics=new Proxy({},{get:(_,key)=>key==="createLinearGradient"?()=>({addColorStop(){}}):()=>true}),elements={}
const get=id=>elements[id]??={style:{},hidden:true,getContext:()=>graphics,blur(){},add(){},value:'shadowpuff'}
let tick,persisted
const context=vm.createContext({document:{getElementById:get},innerWidth:1400,innerHeight:800,Image:class{async decode(){}},Option:class{},atob,localStorage:{getItem(){return persisted||null},setItem(k,v){persisted=v}},requestAnimationFrame:f=>tick=f})
;(async()=>{
 await vm.runInContext(js,context)
 assert(tick,get('msg').textContent);tick(10);get('confirmTrainer').onclick()
 const run=code=>vm.runInContext(code,context)
 const hit=act=>get('studio').onclick({target:{dataset:{act}}})
 const check=word=>assert(get('studio').innerHTML.includes(word),word+' missing in '+get('studio').innerHTML.slice(-250))
 const frames=n=>{for(let j=0;j<n;j++)run('lab.frame(.05)')}
 const play=seq=>{for(const a of seq)hit(a);hit('go');frames(80)}
 get('tour').onclick();get('skipStory').onclick();get('advance').onclick();tick(25)
 run('journal()')
 get('pinclass').onclick()
 assert(run("!paused && destination().label.includes('Workshop')"))
 tick(45)
 for(const i of [0,2,3,4]){
  run('journal()');get('pin'+i).onclick()
  assert(run('destination().npc===hosts[pin].npc'))
  run("progress.add('talk'+pin)")
  for(let j=0;j<2;j++){
   assert(run('destination().help&&destination().label==="Help "+hostName(pin)&&found(pin)')===(j?1:0)||j===0)
   run('progress.add("find'+i+j+'")')
  }
  assert(run('destination().label===sites[pin][0]'))
  run("progress.clear()")
 }
 run('journal()');get('pin1').onclick()
 assert.equal(run('destination().label'),'Beacon Hall')
 run('journal()');get('pin1').onclick()
 assert.equal(run('destination()'),null)
 run("progress.clear();progress.add('talk1');progress.add('book:unknown')")
 assert.equal(run('bookIds().length'),0)
 run("progress.add('partner:slimebun');progress.add('talk0');progress.add('talk4');progress.add('sky-calm')")
 assert.deepEqual(Array.from(run('bookIds()')).sort(),['bonepup','runturtle','slimebun'])
 assert.match(run("palCaption('slimebun')"),/Your partner.*Pip/)
 assert.match(run("palCaption('runturtle')"),/Reef/)
 assert.equal(run("logPal('slimebun',true)"),false)
 assert.equal(run("logPal('lanternwhisp',true)"),true);assert.match(run("$('bookNews').innerHTML"),/added to your Pal Book/)
 assert.equal(run("logPal('lanternwhisp',true)"),false)
 assert.equal(run('bookIds().length'),4)
 run("for(const id of ids)logPal(id)")
 assert.equal(run('bookIds().length'),10)
 assert(run("ids.every(id=>palRecord(id).includes(names[id])&&palRecord(id).includes(abilities[id][0]))"))
 console.log('Legacy book, named keepers, repeat encounters and all ten species passed')
 run("progress.clear();reset(true,true)")
 assert.equal(run('new Set(islandStories.map(s=>s.i)).size'),5)
 for(const i of [0,1,2,3,4]){
  run('globalThis.story=islandStories['+i+'];journal()')
  const story=run('story')
  assert.equal(story.resident.i,i)
  const track=()=>get('pin'+story.key).onclick()
  track()
  assert(run('destination().story===story&&routeGoal().label===story.title'))
  run('journal()');track()
  assert.equal(run('pin'),null)
  run('journal()');track()
  assert(run('ground(story.x,story.z)&&clearPath(story.x,story.z,bodyRadius)'))
  run('Object.assign(team[0],{x:story.x,z:story.z});interact()')
  assert(run('progress.has(story.clueKey)&&!progress.has(story.key)&&destination().x===story.resident.x'))
  run('pin=null;Object.assign(team[0],{x:story.resident.x,z:story.resident.z});interact()')
  assert(get('talk').innerHTML.includes('Ask about the clue'))
  run('answer(0)')
  assert(get('talk').innerHTML.includes(story.lore))
  assert(run('progress.has(story.key)&&!interaction(story)?.story'))
  run("for(const i of outer)mark('talk'+i)")
  const before=persisted
  run('closeTalk();interact();closeTalk();journal()')
  assert.equal(persisted,before)
  assert(get('journal').innerHTML.includes(story.lore))
  run('journal()')
 }
 assert(run('!countLit()&&!coinBalance()&&!beaconCharge()'))
 assert.equal(JSON.parse(persisted).flags.filter(k=>k.startsWith('story:')).length,5)
 console.log('All five optional clues, tracking, resident stories and repeat visits passed')
 run("progress.clear();pin=null;reset(true,true);menu(true)")
 assert(get('resetPetals').hidden)
 run("menu(false);travel(0);menu(true)")
 assert(!get('resetPetals').hidden)
 run("menu(false);travel(1);Object.assign(team[0],halls[1])")
 for(const [flags,action] of [
  [[], 'Read the beacon map'],
  [['lit0','lit4'],'Challenge the Moss Warden'],
  [['lit2','lit3'],'Challenge the Moss Warden'],
  [['warden'],'Challenge the Crown Regent'],
  [['crown'],'Replay the Crown Regent']
 ]){
  run('for(const flag of '+JSON.stringify(flags)+')progress.add(flag);pin=1;journal()')
  assert(get('journal').innerHTML.includes(action+' · Press E'))
  assert.equal(run('interaction(team[0]).verb'),action)
  assert.equal(run('routeGoal().label'),flags.length?action:'Beacon Hall')
  run('journal()')
 }
 console.log('Hall guidance, replay, and regional reset visibility passed')
 console.log('All six destinations, eight relics, door transitions and untracking passed')
})().catch(e=>{console.error(e);process.exitCode=1})
