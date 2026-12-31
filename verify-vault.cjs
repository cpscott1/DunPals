// The Signal Vault: walking in, every repair, wrong tries that undo themselves, gates, the hunt, medals and the daily visit.
const fs=require('fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const page=fs.readFileSync(__dirname+'/DunPals.html','utf8')
const js=page.split('<script>')[1].split('</script>')[0]
const graphics=new Proxy({},{get:(_,key)=>/Gradient/.test(String(key))?()=>({addColorStop(){}}):()=>true})
let tick
function boot(saved){
 const store=new Map(saved?[['dunpals.beacons.v3',saved]]:[]),elements={}
 const get=id=>elements[id]??={id,style:{},hidden:true,getContext:()=>graphics,blur(){},add(){},setAttribute(){},focus(){},value:'shadowpuff'}
 const context=vm.createContext({document:{getElementById:get,createElement:()=>({getContext:()=>graphics,canPlayType:()=>''})},innerWidth:1366,innerHeight:768,Image:class{async decode(){}},Option:class{},atob,localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},requestAnimationFrame:f=>tick=f,addEventListener(){}})
 context.window=context
 return {context,store,get,js:vm.runInContext(js,context),run:c=>vm.runInContext(c,context),key:code=>context.onkeydown({code,preventDefault(){}})}
}
;(async()=>{
 let g=boot();await g.js;let {run:R,key}=g,now=10;const frames=n=>{for(let i=0;i<n;i++){R("loadFor=''");tick(now+=16)}},plain=e=>JSON.parse(R('JSON.stringify('+e+')'))
 const faults=plain('callFaults'),tools=plain('callTools');
 for(const [k,f] of Object.entries(faults)){assert(tools.includes(f.fix));for(const t of tools)assert.equal(t!==f.fix,!!f.wrong[t],k+' '+t);assert.equal(f.screen.split('|').length,2);assert.equal(f.lamp.split('|').length,2)}
 for(const f of ['vault.js','encounter.js','fxcards.js','battlefx.js','riftfx.js','vaultkit.js','battlebits.js','numberhall.js','namehall.js','handson.js','workshoproom.js','vaultview.js'])assert(!/[—–]/.test(fs.readFileSync(__dirname+'/'+f,'utf8')),f)
 // Every puzzle has exactly one answer, and cables never share a lane where they cross.
 for(const f of Object.keys(faults))for(const daily of [false,true])for(let n=0;n<60;n++){
  const q=JSON.parse(R(`JSON.stringify(makePuzzle('${f}',${daily}))`)),street=faults[f].street;assert(q.answer>=0&&q.answer<4)
  if(f==='plug'){assert.equal(new Set(q.order).size,4);assert.equal(q.order[0],q.answer);assert.notEqual(q.answer,0);for(const k of [0,1])assert.equal(new Set(q.bend.map(b=>b[k])).size,4)}
  if(f==='number'){const nums=q.tags.map(t=>+t[0].split('.')[3]);assert.equal(q.tags.filter(([t])=>t.startsWith(street+'.')&&!q.used.includes(+t.split('.')[3])).length,1);assert.equal(q.tags[q.answer][1],'');assert.equal(q.tags.length,daily?4:3);assert(q.tags.every((t,i)=>i===q.answer||t[1]));assert.equal(new Set(q.used).size,3);assert.equal(q.at[2],null);if(daily)assert.equal(q.start,'192.168.66.9');else{assert.equal(q.twin,1);assert.equal(q.start,street+'.'+q.at[q.twin]);assert.equal(new Set(nums).size,3);assert(!nums.includes(q.at[q.twin]),'the shared number is not offered again')}}
  if(f==='name'&&!daily){assert.deepEqual([...q.sites].sort(),['hat','mail','map']);assert.equal(q.sites[q.answer],'map');assert.equal(q.sites[q.aim],'hat','the name starts at the hat shop')}
  if(f==='name'&&daily)assert.deepEqual(q.rows.flatMap((r,i)=>r[1]===r[2]?[]:[i]),[q.answer])
 }
 // In Number Hall each address board is centered on its computer.
 assert.deepEqual(plain('[0,1,3].map(i=>[signAt(i).x-deskAt(i).x,signAt(i).z-deskAt(i).z])').flat(),[0,0,0,0,0,0]);assert.deepEqual(plain('[signAt(2).x,signAt(2).z]'),plain('[roomSpots.comp.x,roomSpots.comp.z]'));
 // From the title, Workshop opens the adventure and then walks in.
 frames(1);g.get('confirmTrainer').onclick();frames(3);assert(R('titleOn()'));g.get('workshop').onclick();frames(3)
 for(let i=0;i<40&&!R('indoors()');i++){g.get('skipStory').onclick?.();g.get('advance').onclick?.();R('speaking&&closeTalk()');frames(30)}
 assert(R('indoors()&&!inVault()'));assert.equal(R('routeGoal().label'),'Meet Mr. Cam')
 // Everything used is reached on foot: a flood fill from where the player stands must touch a spot that offers it.
 const reach=(what,n)=>{
  const ok=R(`(()=>{const a=team[0],st=.2,q=[[0,0]],seen=new Set(['0,0']);for(let h=0;h<q.length&&h<9000;h++){const [i,j]=q[h],x=a.x+i*st,z=a.z+j*st;const s=callSpots({x,z,y:0})[0];if(s&&s.call==='${what}'&&(${n}===undefined||s.n===${n})){a.x=x;a.z=z;return true}for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=(i+u)+','+(j+v);if(!seen.has(k)&&clearPath(x+u*st,z+v*st,.32)){seen.add(k);q.push([i+u,j+v])}}}return false})()`)
  assert(ok,'can walk to '+what+' '+n);frames(2);const s=R('interaction(team[0]).call');assert.equal(s,what)
 }
 const use=(w,n)=>{reach(w,n);R('interact()')}
 // The pose can be skipped with any key, and ends by itself. Mr. Cam then asks one question, and both answers are kind.
 let bows=0;const bow=()=>{assert(R('!!proud&&!desk'));if(bows++%2)frames(330);else{frames(45);key('Enter')}assert(R('!proud&&speaking&&!team[0].arms'));R(`answer(${bows%2})`);assert(R('speaking'));R('closeTalk()')}
 // Mr. Cam walks over and speaks first. Until then nothing else asks for attention.
 assert.deepEqual(plain('callSpots(team[0])'),[]);for(let i=0;i<400&&!R('speaking');i++)frames(1);assert(R('speaking&&!greet'));assert(R('distance(team[0],camGuide)<1.6'));
 R('answer(0)');R('answer(0)');assert(R("progress.has('vault-told')"));R('closeTalk()');frames(260);assert(R('distance(camGuide,shopSpot(shopSpots.cam))<.1'),'he goes back to his spot');
 // Machines that are not needed yet wait under their sheets and say so.
 for(const w of ['desk','shield','hatch'])  {use(w);assert(R(`!stationOpen('${w}')&&sheetUp['${w}']===0&&!desk&&!lab.active`),w)}
 for(const w of ['mat','portal','cam'])reach(w)
 assert(/faces/.test(R('shopPanel()')));use('portal');frames(3);assert(R('inVault()'))
 // A wild Pal blocks the way until it is beaten. Losing costs nothing, and winning gives a true clue.
 // An encounter is its own mode: the arena never starts, and every move is played as a scene.
 const until=(test,max=2500)=>{let n=0;while(!R(test)&&n++<max)frames(1);assert(R(test),test+' '+R('JSON.stringify(wild&&[wild.phase,wild.you,wild.foe])'))};
 const duel=skill=>{
  let turns=0;while(R('!!wild')&&turns++<60){
   until("!wild||['menu','tell'].includes(wild.phase)");if(!R('wild'))return turns;assert(R('exploring&&team.length===1&&!inDuel()'),'the arena stays closed');
   if(R("wild.phase==='menu'")){key(skill&&turns===1?'Digit3':R('wild.you.special')&&skill?'Digit2':'Digit1');continue}
   const plan=R('wild.plan');if(!skill){until("wild?.phase!=='tell'&&wild?.phase!=='charge'&&wild?.phase!=='stomp'");continue}
   until("wild.phase==='"+plan+"'&&wildU()>.4");key(plan==='charge'?'KeyD':'Space');until("wild.phase!=='"+plan+"'");assert(R('wild.dodged&&wild.open'),'a good dodge leaves it dizzy');
  }return turns};
 const fight=(lose)=>{if(!R('wildHere(call)'))return;const seen=R('call.stage'),at=plain('[team[0].x,team[0].z]');
  assert.deepEqual(plain('callSpots(vaultSpot(call.wild,call.k)).map(s=>s.call)'),['wild']);
  if(lose){loads();jumped();R('wild.foe.hp=wild.foe.max=9999');duel(false);assert(R('exploring&&!wild&&wildHere(call)&&!speaking'))}
  use('wild');duel(true);assert(R('exploring&&!wild&&team.length===1&&!team[0].arms'));assert(!R('speaking'),'no card after a fight');assert(R('call.tip'));assert.equal(R('call.stage'),seen);assert(R("call.wild.state==='calm'"))}
 // The load screen comes up for the dungeon, and not for the workshop or the way out.
 const loads=()=>{const was=plain('[team[0].x,team[0].z,cx,cz]');R("loadFor='';showLoad('dungeon')");assert.equal(R('loadFor'),'dungeon');R("loadFor='';settled=true;$('boot').hidden=true");assert(!/settled=false|showLoad/.test(R('String(arrive)+String(enterShop)+String(leaveShop)+String(leaveVault)+String(travel)+String(beginBoss)+String(startWild)')));assert(/showLoad\('dungeon'\)/.test(R('String(enterVault)')));assert.equal(R('newPlace(),loadFor'),plain("playing&&loadFor?'mode':''")||'');R("loadFor='';settled=true;$('boot').hidden=true");R('newPlace()');assert.equal(R('loadFor'),'','staying in play never brings it back');assert.deepEqual(plain('[team[0].x,team[0].z,cx,cz]'),was)};
 // A wild Pal that jumps out starts the same battle: one Pal each, and nobody else on stage.
 // On the way in, and after a hop, your Pal keeps clear of the trainer and of the wild Pal.
 const roomy=()=>{R('globalThis.keepWild=wild;wild={...wild}');const near=(p,q)=>R(`(()=>{let low=9;for(let i=0;i<=50;i++){wild.phase='${p}';wild.at=clock-i/50*wildTimes['${p}'];const n=wildPose(),q=${q};if(n.me.y<1.2)low=Math.min(low,Math.hypot(n.me.x-q.x,n.me.z-q.z))}return low})()`);assert(near('send','wild.st.t')>.9,'it runs around the trainer');R("Object.assign(wild,{plan:'charge',dodged:true,open:true,answer:{kind:'hop',u:.3}})");for(const p of ['charge','dizzy'])assert(near(p,'wild.st.t')>.9,p);assert(near('dizzy','n.it')>.8,'the dizzy one gets home first');R('wild=keepWild;delete globalThis.keepWild')};
 const jumped=()=>{const p=plain('[call.wild.x,call.wild.z]');assert(R('wildHere(call)&&!wild'));R(`{const s=vaultSpot({x:${p[0]}-.6,z:${p[1]}+2.2},call.k);Object.assign(team[0],{x:s.x,z:s.z});call.wild.at=clock-9;call.fixedAt=0}`);for(let i=0;i<120&&!R('!!wild');i++){R('step(1/60)');R('clock+=1/60')}assert(R('!!wild'),'it jumps out by itself');assert(R('escort===null'),'the walking Pal leaves the stage');until("wild.phase==='menu'");assert(R('escort===null'));assert.equal(R('wildActors().length'),2);roomy();R('interact()');assert(R('escort===null'))};
 const room=slip=>{
  const f=faults[R('call.fault')],k=R('call.k');assert(!R(`clearPath(0,roomZ(${k})-4.8,.3)`),'gate is shut')
  fight(slip);use('meet');assert.equal(R('speaking'),true);
  if(!R('run.daily')){
   // The story asks for one thing in each room. No tool kit, and the camera shows where to look.
   if(slip){R('answer(1)');assert(R('speaking'))}R('answer(0)');assert(!R('speaking')&&!R('desk'));assert.equal(R('call.stage'),'fix');if(R('wildHere(call)')){assert(R('!pan'),'the wild Pal comes first');if(k===0||slip){assert.equal(R('callSpots(team[0]).some(s=>s.call==="take")'),false)}fight()}assert(R('!!pan'));frames(330);assert(R('!pan'));
   const kind=R('call.fault'),a=R('call.puzzle.answer');
   if(kind==='plug'){assert.equal(R('routeGoal().label'),'Pick up the orange plug');use('take');assert.equal(R('call.held'),a);assert.equal(R('routeGoal().label'),'Plug it into the orange socket');use('socket');assert.equal(R('call.stage'),'test');assert(R('!callSpots(vaultSpot(roomSpots.comp,call.k)).some(s=>s.call==="test")'));frames(130)}
   else{
    assert(R('routeGoal().hunting'),'the marker never gives the answer away');const tryIt=i=>{if(kind==='name')use('point',i);else{use('take',i);use('socket')}};
    if(slip&&kind==='name'){const i=R("call.puzzle.sites.indexOf('mail')");tryIt(i);assert.equal(R('call.stage'),'fix');assert.equal(R('call.puzzle.aim'),i);frames(60);assert(!R(`callSpots(vaultSpot(nameSites[${i}],call.k)).some(s=>s.n===${i})`),'it already points there')}
    // A wrong sign hangs there for a moment so the letter can show why, then goes back to its pillar. The house stays dark.
    if(slip&&kind==='number')for(const i of [0,1,2])if(i!==a){tryIt(i);assert.equal(R('call.stage'),'fix');assert.equal(R('call.held'),null);assert.equal(R('mainAddress(call)'),R(`call.puzzle.tags[${i}][0]`));assert(R('sameAs(call)')>=0);frames(175);assert(R('!hanging(call)&&mainAddress(call)===call.puzzle.start'))}
    if(kind==='number'){use('take',a);assert.equal(R('routeGoal().label'),'Give it to the '+R('npcName(call.who)').split(' ').pop()+'’s computer');R('call.held=null')}
    tryIt(a);assert.equal(R('call.stage'),'test');if(kind==='name'){assert.equal(R('siteAddress(call.puzzle,call.puzzle.aim)'),'10.0.3.15');assert(!R(`gateOpen(${k})`));frames(230);assert(R('!pan'))}else if(R('!!pan')){assert.equal(R('callSpots(team[0]).length'),0);frames(175);assert(R('!pan&&sameAs(call)<0'),'nobody shares the address now')}if(kind!=='plug')frames(60);else{fight();assert(!R(`gateOpen(${k})`));use('test')}
   }
   assert.equal(R('call.stage'),'done');frames(130);assert(R(`gateOpen(${k})`))
  }else{
  R('answer(0)');R('answer(0)');assert(!R('speaking'));assert.equal(R('call.stage'),'look')
  R('Object.assign(team[0],{x:vaultSpot(roomSpots.post[call.fault],call.k).x,z:vaultSpot(roomSpots.post[call.fault],call.k).z+.9})');frames(3);assert(R('call.clues.lamp'))
  use('kit');assert(R('!!toolRing&&!desk'));key('ArrowRight');assert.equal(R('toolRing.pick'),1);
  // Each wrong tool really runs, says one true thing, and leaves its picture over the computer.
  if(slip)for(const [i,t] of tools.entries())if(t!==f.fix){const n=R('call.miss');key('Digit'+(i+1));frames(90);assert.equal(R('msg.textContent'),f.wrong[t]);assert.equal(R('call.stage'),'look');assert.equal(R('call.miss'),n+1);assert(R('call.clues.tried').includes(t))}
  key('Digit'+(tools.indexOf(f.fix)+1));assert(R('!!toolRing.act'));frames(90);assert(R('!toolRing'));assert.equal(R('call.stage'),'fix');fight();assert(R('routeGoal().hunting'),'the marker never gives the answer away')
  const a=R('call.puzzle.answer'),tryIt=i=>{if(R('call.fault')==='name')use('lever',i);else{use('take',i);assert.equal(R('call.held'),i);use('socket')}}
  for(let i=0;i<4;i++)if(slip&&i===(a+1)%4){tryIt(i);assert.equal(R('call.stage'),'fix');assert.equal(R('call.held'),null);frames(175)}
  tryIt(a);assert.equal(R('call.stage'),'test');if(R('!!pan')){assert.equal(R('callSpots(team[0]).length'),0);frames(175);assert(R('!pan&&sameAs(call)<0'),'nobody shares the address now')}fight();assert(!R(`gateOpen(${k})`));use('test');assert.equal(R('call.stage'),'done');frames(130);assert(R(`gateOpen(${k})`),R('JSON.stringify([pow,clock,halted,lastFault,call.wonAt,paused,speaking,playing])'))
  }
  // Walk through the gate.
  R(`Object.assign(team[0],{x:0,z:roomZ(${k})-3.9})`);R("keys.add('KeyW')");for(let i=0;i<260&&R('call.k')===k;i++)frames(1);R('keys.clear()');assert.equal(R('call.k'),k+1)
 }
 const before=R('coinBalance()');room(true);assert.equal(R('deskSave().part'),1);room(true)
 // Leaving keeps finished rooms, and the next visit starts at the first unfinished one.
 R('leaveVault();leaveShop()');assert(!R('indoors()'));assert.equal(R('routeGoal().label'),'Visit Mr. Cam’s Workshop');R('enterShop()');use('portal');frames(2);assert.equal(R('call.k'),2);room(true)
 assert.equal(R('call.stage'),'hunt')
 const hunt=slip=>{const b=R('call.box');if(slip){use('crate',(b+3)%7);assert.equal(R('call.stage'),'hunt')}
  R(`Object.assign(team[0],{x:0,z:roomZ(3)+3.6})`);const far=R('callHeat()');reach('crate',b);assert(R('callHeat()')>=4&&R('callHeat()')>=far);R('interact()');assert(R('wildHere(call)'));fight(slip);assert(R('!speaking&&call.open&&!desk'));frames(80);assert(R('[...boxPads,{x:0,z:.6}].every(p=>indoorClear(p.x,roomZ(3)+p.z,.3))'),'the crates sink out of the way');if(slip){const n=R('call.miss');use('pad',1);assert.equal(R('call.stage'),'hunt');assert.equal(R('call.miss'),n+1)}use('pad',0);assert.equal(R('call.stage'),'home');frames(5);use('exit');frames(3);assert(R('indoors()&&!inVault()'))}
 hunt(true);assert.equal(R('routeGoal().label'),'Tell Mr. Cam what you found');use('cam');R('answer(0)');assert(R('speaking'));R('closeTalk()')
 assert(R("progress.has('free-sky-off')"));
 // The portal stays open until the workshop quests are done too.
 assert(R('signalOff()&&!vaultCleared()'));assert.equal(R('sealsLit()'),1);assert.equal(R('routeGoal().label'),'Wake up Cog’s Hatch');use('portal');assert(R('speaking&&!closing'));R('closeTalk()');frames(80);assert(R("stationOpen('hatch')&&sheetUp.hatch===1&&!stationOpen('shield')"),'one sheet comes off at a time')
 R("mark('first-gate')");assert.equal(R('routeGoal().label'),'Build a shield');R("mark('shield-v1')");assert.equal(R('routeGoal().label'),'Earn a medal at the Help Desk');assert.equal(R('sealsLit()'),3)
 use('desk');R("startShift('mix');Object.assign(desk,{clean:3,served:4});endShift();closeDesk()");assert.equal(R('sealsLit()'),4);assert.equal(R('routeGoal().label'),'Close the portal');const shift=R('coinBalance()')-before
 use('portal');assert(R('closing'));frames(200);assert(R('vaultCleared()'));assert(R('speaking'));R('answer(0)');assert.equal(R('proud.medal'),2);assert.equal(R('coinBalance()')-before-shift,R('deskMedals[2][1]'));const base=shift;bow();
 assert(R('vaultCleared()'))
 // A better replay pays only the difference.
 use('portal');R('answer(1)');frames(2);assert(R('inVault()'));room();assert.equal(R('deskSave().part'),4,'a replay keeps what was earned');room();room();hunt();use('cam');R('answer(0)');assert.equal(R('proud.medal'),3);assert.equal(R('coinBalance()')-before-base,50);bow()
 // The daily visit pays once a day.
 for(const total of [80,80]){use('portal');R('answer(0)');frames(2);assert(R('run.daily'));room();room();room();hunt();use('cam');R('answer(0)');bow();assert.equal(R('coinBalance()')-before-base,total);assert.equal(R('run'),null)}
 // Five hidden sparks, one in each place, each paid once.
 const rich=R('coinBalance()');const grab=()=>{R('Object.assign(team[0],{x:placeAt(placeSparks[roomKey()]).x,z:placeAt(placeSparks[roomKey()]).z})');assert(R('clearPath(team[0].x,team[0].z,.3)'),'spark '+R('JSON.stringify([roomKey(),team[0].x,team[0].z,indoors(),exploring,playing])'));frames(3)};grab();R('enterVault(true)');for(let k=0;k<4;k++){R(`Object.assign(team[0],{x:0,z:roomZ(${k})+2.9})`);frames(3);grab();grab()}
 assert.equal(R('deskSave().sparks.length'),5);assert.equal(R('coinBalance()')-rich,25);R('leaveVault()')
 // A stray position in the vault without a run walks the player back instead of stopping the game.
 R('run=call=null;team[0].z=189');frames(3);assert(R('!halted&&indoors()&&!inVault()&&team[0].z<130'))
 // The machines open from inside and hand the player back.
 use('hatch');assert(R('lab.active'));R('lab.exit()');assert(R('indoors()'));use('mat');assert(!R('indoors()'));assert(R('ground(team[0].x,team[0].z)&&clearPath(team[0].x,team[0].z,.3)'))
 // Encounter rules, checked for every Pal and every wild Pal.
 R('reset(true,true);enterShop();enterVault(true);startWild()');until("wild.phase==='menu'");
 for(const id of plain('ids'))for(const calm of [false,true]){
  assert(R(`wildQuick['${id}']&&wildCastFx['${id}']&&true`),id);R(`globalThis.matchMedia=()=>({matches:${calm}})`);
  for(const move of [0,1]){R(`wild.you.id='${id}';wild.you.special=2;wild.foe.hp=wild.foe.max=80;wild.open=false;wildGo('menu');wildPick(${move})`);const w=R('wild.phase');while(R(`wild.phase==='${w}'`)){frames(6);assert(R('[wildNow?.me,wildNow?.it].every(q=>!q||Number.isFinite(q.x+q.y+q.z)&&q.y<2.2)'),id)}assert.equal(R('wild.foe.hp'),move?47:61)}
 }
 R('globalThis.matchMedia=undefined');
 for(const kinds of plain('Object.values(wildSpecies)'))for(const id of kinds)assert(R(`wildSigns['${id}']?.length`)===2,id+' has two signs');
 // A Puddle Imp on either side brings rain and puddles, dives out of sight, and comes up beside its target.
 for(const [you,foe,wet] of [['shadowpuff','puddleimp',true],['puddleimp','slimebun',true],['shadowpuff','slimebun',false]]){
  R(`wild.you.id='${you}';wild.foe.id='${foe}';wildGo('send')`);until("wild.phase!=='send'");assert.equal(R('wild.phase'),wet?'rain':'menu');
  // The camera looks straight up at the storm without sinking through the floor, even with a short screen's taller message panel.
  if(wet){R('height=390');until("wild.phase!=='rain'||wildU()>.58");assert(R('cam.focus+cam.dist*cam.down')>=.15);R('height=768')}
  until("wild.phase==='menu'");assert.equal(R('rainPower()'),wet?1:0)}
 R("wild.you.id='shadowpuff';wild.foe.id='puddleimp';wild.you.hp=100;wild.answer=null;wild.plan='charge';wildGo('charge')");until('wildU()>.3');R('wildActors()');assert(R('wildNow.it.y<-1'),'it hides in the water');until('wild.fx');R('wildActors()');assert(R('wildNow.it.y>-.3&&distance(wildNow.it,wildNow.me)<1.4'),'it bursts out beside the Pal');
 // Every strong move is made of solid pieces, all numbers are finite, and the camera's eye stays inside the room.
 for(const id of plain('ids')){R(`wild.you.id='${id}';wild.foe.id='slimebun';wild.foe.hp=80;wild.you.special=2;wildGo('menu');wildPick(1)`);until('wildU()>.5');R('fxList=[];wildActors();battleBits()');
  // Every strong move and every quick one puts real pieces in the air, all of them finite and on the picture sheet.
  const cards=()=>{assert(R('fxList.length')>5,id);assert(R('fxList.every(([d,v])=>Number.isFinite(d)&&v.length===42&&v.every((n,i)=>Number.isFinite(n)&&(![3,4].includes(i%7)||n>=0&&n<=1)&&(i%7!==5||n>=0&&n<2**23)))'),id);R('fxList=[];bitCount=0;crowns=[]')};cards();
  until('wildU()>.72');R('wildActors();battleBits()');cards();assert(R('castDark()')>.5&&R('castLamp().every(Number.isFinite)'),id);
  R("wildGo('menu');wildPick(0)");until('wild.fx');R('wildActors();battleBits()');cards()}
 // Nothing floats over a Pal that is winding up. Its body and the ring on the floor say it.
 R("wild.foe.id='bonepup';wild.plan='charge';wild.pop=null;wildGo('tell');wildActors();battleBits()");assert.equal(R('bitCount'),0);R('fxList=[]')
 for(const k of [0,1,2,3])for(const phase of Object.keys(plain('wildTimes')).filter(p=>p!=='swipe')){R(`wild.st=wildStage(run.rooms[${k}]);wild.big=${k===3};wild.shot=null;wildGo('${phase}');wildNow=wildPose()`);assert(R(`(()=>{const s=wildShot(),q=keepInside(s,${k});return eyeInRoom(q,${k})})()`),phase+' camera in room '+k)}
 R('wild.st=wildStage(wild.r);wild.big=false;wildGo("menu")');
 // The right dodge works only in its window; the wrong one, an early one and none at all do not.
 const turn=(plan,press,u)=>{R(`wild.you.hp=100;wild.you.shield=false;wild.open=false;wild.answer=null;wild.plan='${plan}';wildGo('${plan}')`);until(`wildU()>=${u}`);if(press)key(press);until("wild.fx");return R('wild.dodged')};
 for(const [plan,good,bad] of [['charge','KeyA','Space'],['stomp','Space','KeyA']]){assert(turn(plan,good,.3));assert(turn(plan,good,.5));assert(!turn(plan,bad,.4));assert(!turn(plan,good,.02));assert(!turn(plan,'',.4));assert(R('wild.you.hp<100&&!!wild.note'))}
 // A timed tap adds to the hit, the shield saves one bad hit, a snack heals once, and used-up moves stay shut.
 R("wild.foe.hp=wild.foe.max=80;wild.you.id='bonepup';wild.open=false;wildGo('menu');wildPick(0)");until("wildU()>=wildQuick.bonepup.hit-.05");key('Space');until("wild.fx");assert.equal(R('wild.foe.hp'),54);
 R("wild.you.hp=30;wild.you.shield=true;wild.answer=null;wild.plan='charge';wildGo('charge')");until('wild.fx');assert(R('wild.you.hp===30&&!wild.you.shield'));
 R("wild.you.special=0;wild.you.snack=1;wildGo('menu');wildPick(1)");assert.equal(R('wild.phase'),'menu');key('Digit4');assert.equal(R('wild.you.hp'),70);assert(R('wildMenu()[3].off'));
 R('enterShop();reset(false)');assert(!R('indoors()'));assert(R('camGuide.z<20&&!greet&&!pan'));R('reset(true,true);enterShop();enterVault(true);startWild();reset(false)');assert(R('!wild&&!indoors()'))
 // Unplugging the box is remembered, so a reload never brings its guardian back.
 R("progress.delete('portal-closed');{const d=deskSave();d.part=3;deskStore(d)}reset(true,true);enterShop();run=null;enterVault()");assert.equal(R('call.stage'),'home');R("mark('portal-closed');{const d=deskSave();d.part=4;deskStore(d)}reset(false)");
 const kept=g.store.get('dunpals.beacons.v3');g=boot(kept);await g.js;assert(g.run('vaultCleared()'))
 g=boot(JSON.stringify({flags:['desk:{"part":"x","case":-9e9}']}));await g.js;assert.equal(g.run('deskSave().part'),0)
 console.log('ok signal vault: 3 repairs, the hunt, medals, daily visits, saves')
})().catch(e=>{console.error(e);process.exit(1)})
