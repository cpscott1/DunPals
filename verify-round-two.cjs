// Round 2: the boss rule, the dodge fix, arrivals, lit islands, goodbyes and memories, without a GPU.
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
 const shift="onkeydown({code:'ShiftLeft',key:'Shift',timeStamp:clock*1000,preventDefault(){},repeat:false});onkeyup({code:'ShiftLeft',key:'Shift',timeStamp:clock*1000,preventDefault(){}})"
 const ready=level=>run(`beginBoss(${level});Object.assign(team[1],{rehearsal:false});Object.assign(team[0],{x:team[1].x-2,z:team[1].z,y:0})`)
 for(const i of [0,2,3,4])run(`progress.add('lit${i}')`)
 // A dodge on the cue works even while the arm is still swinging. Outside a cue the wait stays.
 ready(2);run('warning=3;Object.assign(team[0],{cd:.9,dodge:0,dodgedAt:-9})');run(shift);assert.equal(run('team[0].dodge'),0)
 run('warning=.4;Object.assign(team[0],{cd:.9,dodge:0,dodgedAt:-9})');run(shift);assert(run('team[0].dodge>0'),'the dodge was swallowed')
 run('Object.assign(team[0],{cd:.5,dodge:0})');run(shift);assert.equal(run('team[0].dodge'),0,'no dodge on top of a dodge')
 // Hits hardly count until the wave is cleared. A cleared wave makes the boss dizzy, running out of it does not.
 const hurt=()=>run('(()=>{const b=team[1],was=b.hp;takeDamage(b,20);const d=was-b.hp;b.hp=was;return Math.abs(d)})()')
 for(const level of [1,2]){
  ready(level);run('bossLosses.fill(0);team[1].dizzy=0');const small=hurt();run('team[1].dizzy=clock+1');const full=hurt();assert(small>0&&small<full*.2,level+': '+small+' of '+full)
  run('bossLosses[boss]=3;team[1].dizzy=0');assert(hurt()>small*2,'losing makes the next try kinder');run('bossLosses.fill(0)')
  run('Object.assign(team[1],{dizzy:0,lives:3,swap:false});warning=.3;Object.assign(team[0],{x:team[1].x-2,y:0,jumps:0,cd:0,dodge:0,dodgedAt:-9})')
  run(level===1?'team[0].y=1.4':'team[0].dodge=.24');run('tickDuel(.4)');assert(run('isDizzy(team[1])'),level+' never got dizzy')
  ready(level);run('Object.assign(team[1],{dizzy:0,lives:3});warning=.1;Object.assign(team[0],{x:team[1].x-7,y:0});team[0].hp=0');run('tickDuel(.2)');assert(run('!isDizzy(team[1])'))
 }
 // Two pulses in a row only on the Regent's second life.
 ready(2);run('Object.assign(team[1],{lives:2,second:false});warning=.02;team[0].x=team[1].x-7;tickDuel(.05)');assert(run('team[1].second&&warning<1.2'));run('warning=.02;tickDuel(.05)');assert(run('!team[1].second&&warning>3'))
 ready(1);run('warning=.02;tickDuel(.05)');assert(run('warning>4'))
 // Goodbye, then a neighbor for good, close enough to talk to and never in the way of the door.
 run("reset(true,true);if(speaking)closeTalk();progress.add('warden');progress.add('crown')")
 for(const k of [0,1]){run(`Object.assign(team[0],{x:guardians[${k}].x,z:guardians[${k}].z+1.2})`);assert.equal(run('interaction(team[0]).guardian'),run(`guardians[${k}]`));assert(run(`ground(guardians[${k}].x,guardians[${k}].z)`));run('interact()');assert(run('!!speaking'));run('closeTalk()')}
 assert.equal(run('townGuardians().length'),2)
 run('Object.assign(team[0],halls[1])');assert(run('!interaction(team[0]).guardian'))
 // Crossing a bridge turns the view toward the island. Held keys keep their direction. A dragged or calm view stays put.
 for(const [i,x,z,key] of [[0,-7,0,'KeyA'],[2,7,0,'KeyD'],[3,0,-7,'KeyW'],[4,0,7,'KeyS']]){
  const cross=before=>{run(`travel(1);if(speaking)closeTalk();cam.angle=0;cam.draggedAt=-99;Object.assign(team[0],{x:${x},z:${z}});tickDuel(.05);${before};keys.add('${key}');tickDuel(3.2)`)}
  cross('');assert(run(`Math.abs(Math.sin(cam.angle-islandAngle(${i})))<.01&&Math.cos(cam.angle-islandAngle(${i}))>0`),'island '+i);assert(run(`Math.max(Math.abs(team[0].x),Math.abs(team[0].z))>11`),'walked the wrong way '+i);run('keys.clear();tickDuel(.1)');assert(run('!arrival.steer'))
  cross('cam.draggedAt=clock');assert.equal(run('cam.angle'),0);run('keys.clear()')
 }
 get('motion').onclick();run("travel(1);if(speaking)closeTalk();cam.angle=0;cam.draggedAt=-99;Object.assign(team[0],{x:-7,z:0});tickDuel(.05);keys.add('KeyA');tickDuel(3)");assert.equal(run('cam.angle'),0,'reduced motion never turns');run('keys.clear()');get('motion').onclick()
 // Lit beacons stay lit, and a fresh one rises first and warms the island after.
 assert(run('[0,2,3,4].every(i=>beamRise(i)===1&&homeWarmth(i)===1)'));run('beaconLit(3)');assert(run('beamRise(3)===0&&homeWarmth(3)===0'));run('tickDuel(3)');assert(run('beamRise(3)===1&&homeWarmth(3)===1'))
 // Neighbors remember, and never say the same thing twice in a row.
 for(const id of run('Object.keys(afterwards)').filter(id=>!['mentor','Nia','Otto'].includes(id))){const said=Array.from({length:4},()=>run(`neighborNews('${id}',['a','b'])`));assert(said.every((l,i)=>!i||l!==said[i-1]),id);assert(said.includes(run(`afterwards['${id}']`)))}
 assert(run("Object.values(afterwards).concat(...Object.values(guardianLines)).every(l=>!/[\\u2013\\u2014]/.test(l))"),'no long dashes')
 // A wild Pal the player calms joins the Pal Book.
 run('reset(true,true);enterShop();enterVault(true);startWild();tickDuel(3)');const met=run('wild.w.id');run(`progress.delete('book:${met}');progress.delete('keeper:${met}')`);assert(!run(`bookIds().includes('${met}')`));run('endWild(true)');assert(run(`bookIds().includes('${met}')`),met)
 console.log('Dodge fix, dizzy rule, double pulse, goodbyes, arrivals, lit islands, memories and the Pal Book passed')
})().catch(e=>{console.error(e);process.exit(1)})
