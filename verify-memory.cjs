// Memory questions: when they come up, what a miss does, and what is saved.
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
 const key=code=>run(`onkeydown({code:'${code}',key:'',timeStamp:0,repeat:false,preventDefault(){}})`),R=run
 const mem=()=>JSON.parse(R('JSON.stringify(deskSave().mem)')),who=()=>R('memoryCaller()?.who||null')
 const set=(part,lits,m={})=>R(`dropMemory();if(speaking)closeTalk();for(const k of ['lit0','lit2','lit3','lit4','crown'])progress.delete(k);for(const k of ${JSON.stringify(lits)})progress.add(k);{const d=deskSave();d.part=${part};d.mem=${JSON.stringify(m)};deskStore(d)}memoryRest=memorySnooze=0;rewardAt=null;travel(1);if(speaking)closeTalk();paused=false`)
 const near=()=>R("{const p=memorySpot(memoryCaller().who);Object.assign(team[0],{x:p.x+.8,z:p.z+.5,y:0})}")
 const open=()=>{near();assert(R('!!interaction(team[0])?.memory'));key('KeyE');assert(R('!!asking'))}
 // Only after a beacon, and only what the vault already taught.
 set(4,[]);assert.equal(who(),null);set(0,['lit0']);assert.equal(who(),null);set(1,['lit0','lit2']);assert.equal(who(),'Noelle')
 set(1,['lit0','lit2'],{cable:{n:1}});assert.equal(who(),null,'IP addresses were not taught yet')
 set(4,['lit0'],{cable:{n:1}});assert.equal(who(),null);set(4,['lit0','lit2'],{cable:{n:1}});assert.equal(who(),'Otto');set(4,['lit0','lit2','lit3'],{cable:{n:1},dhcp:{n:1}});assert.equal(who(),'Nia')
 // Nothing starts picked. Enter alone does nothing. A miss explains and stays open. The right tool pays once.
 set(4,['lit0']);open();assert.equal(R('asking.pick'),-1);assert(!get('ring').innerHTML.includes('class="on"'));key('Enter');assert.equal(R('asking.miss'),0)
 key('KeyW');assert(!R('!!asking'));assert.equal(who(),null,'leaving gives the neighbor a moment');assert.deepEqual(mem(),{});R('clock+=21');assert.equal(who(),'Noelle')
 open();key('Digit3');assert.equal(R('asking.miss'),1);assert(R('toast').includes('cable light is off'));assert.equal(R('asking.pick'),-1);assert.deepEqual(mem(),{})
 const before=R('coinBalance()');key('Digit1');assert.equal(R('coinBalance()'),before+10);assert.deepEqual(mem().cable,{n:1,again:true});key('Digit1');assert.equal(R('coinBalance()'),before+10)
 R('clock+=3;stepMemory(team[0])');assert(!R('!!asking')&&get('ring').hidden&&get('clues').hidden)
 // Walking away, talking, going indoors or starting a fight closes it.
 for(const leave of ["team[0].x+=5;stepMemory(team[0])","enterShop();stepMemory(team[0])","beginBoss(1)"]){set(4,['lit0']);open();R(leave);assert(!R('!!asking')&&get('ring').hidden,leave);if(R('boss'))R('reset(true,true)')}
 // With all four lit, a missed skill comes back with a new story. Missed again, it waits for another day.
 const all=['lit0','lit2','lit3','lit4'],done={cable:{n:1,again:true},dhcp:{n:1},dns:{n:1}}
 set(4,all,done);assert.equal(who(),'Nick');assert.equal(R('memoryCaller().story'),1);open();key('Digit2');key('Digit1');assert.equal(mem().cable.again,true);R('clock+=99;stepMemory(team[0])');assert.equal(who(),null)
 set(4,all,{cable:{n:1},dhcp:{n:1},dns:{n:1}});assert.equal(who(),null)
 // After the ending: one harder question a day, least practiced first, and every number on offer is honest.
 for(const [skill,person] of [['cable','Noelle'],['dhcp','Otto'],['dns','Nia']])for(let n=0;n<12;n++){
  const m={cable:{n:3},dhcp:{n:3},dns:{n:3}};m[skill].n=1;set(4,[...all,'crown'],m);assert.equal(who(),person);open()
  const q=JSON.parse(R('JSON.stringify({right:asking.right,picks:asking.picks,clues:asking.clues})')),names=q.picks.map(p=>p.name);assert.equal(new Set(names).size,names.length)
  assert(q.picks.every(p=>p.id===q.right||p.why||R(`!!memoryWrong['${skill}']['${p.id}']`)))
  if(skill==='dhcp'){const taken=q.clues[1][1].match(/\d+/g);assert(taken.includes(q.picks.find(p=>p.id==='taken').name.split('.')[3]));assert(!taken.includes(q.picks.find(p=>p.id==='free').name.split('.')[3]))}
  if(skill==='dns')assert(q.clues[0][1].endsWith(q.picks.find(p=>p.id==='map').name))
  const coins=R('coinBalance()');key('Digit'+(q.picks.findIndex(p=>p.id===q.right)+1));assert(R('asking.done!==null'));assert.equal(R('coinBalance()'),coins);assert.equal(mem()[skill].n,2);R('clock+=99;stepMemory(team[0])');assert.equal(who(),null,'once a day')
 }
 // Quests shows each skill. Damaged saves start fresh.
 set(0,all);assert.equal(R('skillRow()'),'');set(2,all,{cable:{n:1}});assert(/Remembered/.test(R('skillRow()'))&&/Learned in the vault/.test(R('skillRow()'))&&/Not yet/.test(R('skillRow()')));set(4,all,done);assert(/Practicing/.test(R('skillRow()')))
 for(const bad of ['"x"','[1]','{"cable":7,"dhcp":null}']){R(`{const d=deskSave();d.part=4;d.mem=${bad};deskStore(d)}`);assert(R('skillRow()').includes('Skills'));R('memoryCaller()')}
 assert(R("skills.flatMap(k=>memoryAsks[k]).every(a=>!/[\\u2013\\u2014]/.test(a.say+a.thanks)&&a.say.length<75)"))
 console.log('Memory questions, misses, rewards, daily limit and skills passed')
})().catch(e=>{console.error(e);process.exit(1)})
