// Run the attack wind-ups and the battle hints setting, without a GPU.
const fs=require('fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const js=fs.readFileSync(__dirname+'/DunPals.html','utf8').split('<script>')[1].split('</script>')[0]
async function start(store={}){
 const graphics=new Proxy({},{get:(_,key)=>key==='createLinearGradient'?()=>({addColorStop(){}}):()=>true}),elements={}
 const get=id=>elements[id]??={style:{},hidden:true,getContext:()=>graphics,blur(){},add(){},value:'shadowpuff'}
 let tick
 const context=vm.createContext({document:{getElementById:get},innerWidth:1400,innerHeight:800,Image:class{async decode(){}},Option:class{},atob,localStorage:{getItem:k=>store[k]??null,setItem(k,v){store[k]=String(v)}},requestAnimationFrame:f=>tick=f})
 await vm.runInContext(js,context)
 tick(10);get('confirmTrainer').onclick();get('tour').onclick();get('skipStory').onclick();get('advance').onclick();tick(25)
 return {run:code=>vm.runInContext(code,context),get,store,label:()=>get('battleHints').textContent}
}
;(async()=>{
 const {run,get,store,label}=await start()
 run("globalThis.face=(id,special,hz=60)=>{reset(true);keys.clear();team[1]=fighter(id,1);Object.assign(team[0],{x:-1,z:.4,cd:9});Object.assign(team[1],{x:.7,z:.4});clock=special?.3:0;step(1/hz)}")
 const ids=run('Object.keys(windStyles)');assert.equal(ids.length,11);assert(run('ids.every(id=>windStyles[id])'))
 // Every wind-up is finite, clearly different from standing, and different from every other Pal's.
 const seen=new Set()
 for(const id of ids)for(const special of [0,1]){
  run(`face('${id}',${special})`);assert.equal(run('team[1].queuedMove'),special)
  // Damage lands at the original time.
  const s=run('(()=>{let n=1;while(team[1].windup>0&&n<60){clock+=1/60;step(1/60);n++;const p=team[1],q=launchPose(p,pose(windFree(p),clock));if(!q.every(Number.isFinite))throw Error("bad pose");drawHintRings();drawWindFlash()}return n/60})()')
  assert(Math.abs(s-(special?.48:.32))<.03,id+' '+s)
  if(!special)seen.add(JSON.stringify(run(`windStyles['${id}'](1,.02)`)))
  // It eases out after the strike begins and leaves nothing behind.
  run('for(let i=0;i<12;i++){clock+=1/60;launchPose(team[1],pose(windFree(team[1]),clock))}');assert(run('!!team[1].show||!(team[1].wound?.w>0)||team[1].windup>0'))
 }
 assert.equal(seen.size,11)
 // Reach, damage and timing match the pink ring: the ring uses the same reach as the attack.
 assert(run("face('bonepup',1),mustDodge(team[1])"));assert(run("face('bonepup',0),!mustDodge(team[1])"))
 // With guard used up, a strike asks for a dodge.
 assert(run("team[0].exhausted=true,mustDodge(team[1])"));assert.equal(run('windCue(team[1])'),'Shift · Dodge');run('team[0].exhausted=false')
 assert.equal(run('windCue(team[1])'),'L · Guard')
 // Walking away still cancels the attack.
 run('team[0].x=-5;step(1/60)');assert(run('!team[1].windup&&!team[0].hp&&windCue(team[1])===""'))
 // Boss warnings keep their own pose. Reduced motion keeps the calm shared one.
 for(const level of [1,2]){run(`beginBoss(${level});team[1].x=-1;warning=.65;step(.02)`);assert(run('team[1].tell>0&&windFree(team[1])===team[1]'))}
 get('motion').onclick();run("face('mistkitty',0)");assert(run('still()&&windFree(team[1])===team[1]'));run('drawHintRings();drawWindFlash()');get('motion').onclick()
 // The first practice strike always says what to press, whatever the setting.
 run("face('bonepup',0);hintChoice='off';team[1].practiceStrike=true");assert.equal(run('windCue(team[1])'),'Practice · Hold L');run('hintChoice=null')
 // Hints start on, turn off after three finished battles, and say so once.
 assert(run('hintsOn()'));assert.equal(label(),'Battle hints · On')
 for(let i=0;i<3;i++){assert(run('hintsOn()'));run('reset(true);team[1].lives=1;loseLife(team[1],false)')}
 assert.equal(store['dunpals-battles'],'3');assert(!run('hintsOn()'));assert.equal(label(),'Battle hints · Off')
 assert(run('battleIntro()').includes('Pink flash'));assert.equal(run("face('bonepup',0),windCue(team[1])"),'')
 run('reset(true);team[1].lives=1;loseLife(team[1],false)');assert(!run('battleIntro()').includes('Pink flash'))
 // Losing a life mid-battle or beating a boss is not a finished battle.
 run('battlesDone=0;reset(true);loseLife(team[1],false);beginBoss(1);team[1].lives=1;loseLife(team[1],false)');assert.equal(run('battlesDone'),0)
 // The player's choice wins and is remembered.
 get('battleHints').onclick();assert.equal(store['dunpals-hints'],'off');get('battleHints').onclick();assert.equal(store['dunpals-hints'],'on')
 const later=await start({'dunpals-hints':'on','dunpals-battles':'40'});assert(later.run('hintsOn()'));assert.equal(later.label(),'Battle hints · On')
 const messy=await start({'dunpals-hints':'?','dunpals-battles':'lots'});assert(messy.run('hintsOn()&&battlesDone===0'))
 console.log('Pal wind-ups, guard and dodge flashes, ground hints and the hints setting passed')
})().catch(e=>{console.error(e);process.exit(1)})
