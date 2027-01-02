// The Signal Vault, the first dungeon. The player walks into Mr. Cam's Workshop and through the portal at the back.
// Three rooms each hold a neighbor's broken computer. Repairs happen in the room: follow a cable, carry a number tag,
// pull a lever. A tested computer sends its signal along the floor and lifts the next gate. The last room is a hunt.
// The steps follow the trade: find the problem, form an idea, try it, check that it worked, report back.
// Both places stand far south of the islands in the same world, so walking, talking and the camera work as they do outside.
const shopAt={x:0,z:110},vaultAt={x:0,z:190},roomPitch=9.6,indoorEdge=70;
const indoors=()=>exploring&&!!team?.[0]&&team[0].z>indoorEdge,inVault=()=>indoors()&&!!run&&team[0].z>135;
const roomZ=k=>vaultAt.z-k*roomPitch,roomOf=z=>Math.max(0,Math.min(3,Math.round((vaultAt.z-z)/roomPitch)));

// Text with a bar has everyday words first and job words second.
const callFaults={
 plug:{fix:'cable',street:'10.0.1',screen:'No signal|No link',lamp:'Off|Link down',room:'The Cable Room',
  task:'Follow the computer’s cable to its plug',how:'Follow the computer’s cable to its own plug. Carry that plug to the signal post.',
  wrong:{dhcp:'It can’t ask for a number yet. The cable light is off, so nothing gets through.',dns:'Names don’t matter yet. The cable light is off, so nothing gets through.',restart:'It started up again, and the cable light is still off.'}},
 number:{fix:'dhcp',street:'10.0.2',screen:'Wrong number: 192.168.66.9|IPv4 192.168.66.9, wrong subnet',lamp:'On|Link up',room:'Number Hall',
  task:'Give the computer a free IP address',how:'Every IP address in Number Hall starts with 10.0.2. Pick one that fits and that nobody else has.',
  wrong:{cable:'The cable light is on, so the cable is doing its job.',dns:'It can’t reach anything yet, by name or by number. Look at its own number.',restart:'It started up again with the same wrong number.'}},
 name:{fix:'dns',street:'10.0.3',screen:'The number is fine. The name goes to the wrong place|IP is valid, name resolves wrong',lamp:'On|Link up',room:'The Hall of Names',
  task:'Find the stone that doesn’t match',how:'The stones show what the computer remembers. Pull the lever on the one that doesn’t match the directory.',
  wrong:{cable:'The cable light is on, so the cable is doing its job.',dhcp:'Its number already fits this place. Look at the name.',restart:'It started up again and still remembers the wrong place.'}}
};
const callTools=['cable','restart','dhcp','dns'];
const callStory={
 plug:{who:'Seller',ask:'Hello? My fruit stand computer can’t connect to anything! Can you help?',changed:'Something ran past and tripped on my cable! I saw a flash of purple.',note:'A flash of purple',how:'The network cable came out. No cable, no connection! Plug it into the orange port.',
  thanks:'I’m connected again! There’s a purple sticker on the plug. It says “Free Sky.” That isn’t mine.'},
 number:{who:'Apprentice',ask:'My mail keeps getting lost! Look, another computer in here has the same IP address as mine.',changed:'I joined a new signal called Free Sky last night. It gave my computer a number that was already taken!',how:'An IP address is a computer’s number. No two on the same network can match. Get one nobody else has!',note:'Joined “Free Sky” last night',
  thanks:'My mail is here! Now my computer has its own IP address, so letters know where to go.'},
 name:{who:'Astronomer',ask:'I open my star map, and I get a page that sells hats! I like hats, but not tonight.',changed:'It began right after I joined Free Sky. That signal is hiding in this vault.',how:'A website name points to an IP address. That’s called DNS. Find the star map, and point map.sky at it!',note:'Free Sky is inside the vault',
  thanks:'My stars are back! The name leads to the right computer again. Free Sky must be behind that gate.'}
};
const callDaily={
 plug:{ask:'My computer went offline while I was tidying up. Did I break it?',changed:'I moved a few things around, right by the cable.',note:'Moved things near the cable',thanks:'Just a loose cable! I was sure it was something terrible. Thank you!'},
 number:{ask:'It says connected, but nothing loads. I’ve been staring at it all day.',changed:'It was in another building until this morning.',note:'Came from another building',thanks:'It just needed a new number for its new home. That makes sense!'},
 name:{ask:'One page keeps opening the wrong place. Everything else works.',changed:'That page moved to a new home last week.',note:'The page moved last week',thanks:'It was remembering the old address. You made that look easy!'}
};
// Room furniture, measured from the middle of a room. North is negative z.
const roomSpots={comp:{x:3.1,z:-3.1},post:{plug:{x:-2.35,z:-3.2},number:{x:1.75,z:-3.35},name:{x:1.75,z:-3.35}},
 plugs:[-1.55,-.2,1.15,2.5].map(z=>({x:-3.7,z})),cables:[-1.55,-.2,1.15,2.5],loose:{x:-1.75,z:.75},anchor:{x:.35,z:.95},stands:[-3.9,-1.3,1.3,3.9].map(x=>({x,z:1.1})),board:{x:-3.12,z:-3.75},
 crates:[[-4.1,-2.5],[-1.5,-1.5],[1.7,-2.1],[4.2,-.6],[-3.6,1.1],[.1,1.3],[2.9,2.3]].map(([x,z])=>({x,z})),exit:{x:0,z:-3.55},door:{x:-4.55,z:1.6}};
const shopSpots={portal:{x:0,z:-1.4},cam:{x:1.5,z:.25},desk:{x:3.1,z:-1.45},shield:{x:-3.1,z:-1.4},hatch:{x:-3.1,z:1.35},mat:{x:0,z:3.0},start:{x:0,z:1.7}};
let wild=null,closing=null,sealCount=-1,caseAt=0;
let call=null,run=null,pow=[0,0,0,0],callWaiting=null,callBeep=0,outsideCam=null,caseShown='';
const callWord=text=>{const [plain,job]=text.split('|');return deskSave().pro&&job?job:plain};
const callDone=()=>Math.min(4,deskSave().part),signalOff=()=>callDone()>=4;
// Four seals hold the portal open. Each one lights when a workshop quest is done, and four lit seals let the player close it.
const seals=()=>[['vault','Quiet the Signal Vault',signalOff()],['hatch','Wake up Cog’s Hatch',progress.has('first-gate')||progress.has('vault1-rewards')],['shield','Build a shield',progress.has('shield-v1')],['desk','Earn a medal at the Help Desk',Object.values(deskSave().medal).some(m=>m>0)]];
const sealsLit=()=>seals().filter(s=>s[2]).length,vaultCleared=()=>progress.has('portal-closed');
// Curious players find things. Each place has something to look at and one spark tucked out of the way.
const places=['shop','plug','number','name','hunt'],sparkPay=5;
const placeSparks={shop:{x:-3.4,z:2.95},plug:{x:4.75,z:3.75},number:{x:-4.75,z:3.6},name:{x:4.75,z:3.6},hunt:{x:4.7,z:-3.6}};
const placeLooks={
 shop:[[{x:4.1,z:1.35},1.1,()=>callDone()?'Thank-you gifts from the neighbors. There’s room for more!':'An empty shelf. A tiny sign says “Thank-you gifts go here.”'],[{x:-4.0,z:2.75},1,'The plant’s name tag says “Fern Gully.” It is not a fern.']],
 plug:[[{x:3.95,z:-.2},1.2,()=>run?.daily?'The radio hums the same song over and over. It isn’t a bad song.':'A fallen column. Somebody carved a tiny plug into it.']],
 number:[[{x:0,z:.25},1.7,'The post box hums. It reads the IP address on each letter and sends it to that computer.']],
 name:[[{x:-3.1,z:-3.2},1.5,()=>run?.daily?'The directory is neat and a little dusty. Somebody drew a star next to map.sky.':'It says DNS: names point to IP addresses. Somebody drew a star next to it.']],
 hunt:[[{x:-4.35,z:2.7},1.7,'The antenna points at nothing at all. It looks proud anyway.']]
};
const roomKey=()=>inVault()?call?.fault||'hunt':'shop',placeAt=p=>inVault()?vaultSpot(p,call.k):shopSpot(p);
const placeName=()=>inVault()?call?.fault?callFaults[call.fault].room:'The Hidden Signal':'Mr. Cam’s Workshop';
// Wild Pals are only spooked by the static. A battle shakes it off, and a calm Pal shares what it knows.
const wildSpecies={go:['slimebun','bonepup'],fix:['puddleimp','slimebun'],test:['gemmuncher','puddleimp'],guard:['flufflelgolem','runturtle']};

const vaultSpot=(p,k)=>({x:vaultAt.x+p.x,z:roomZ(k)+p.z}),shopSpot=p=>({x:shopAt.x+p.x,z:shopAt.z+p.z});
const npcName=id=>people.find(p=>p.id===id)?.npc||id;

// ---- Getting around
function fadeThrough(color){
 const el=$('portalFade');if(still()||!el?.animate)return;
 el.style.background=color;el.hidden=false;el.animate([{opacity:1},{opacity:0}],{duration:620,easing:'ease-out'}).onfinish=()=>{el.hidden=true}
}
function arrive(p,yaw,color){
 const a=team[0];escort=null;Object.assign(a,{x:p.x,z:p.z,y:0,vx:0,vz:0,vy:0,yaw,dodge:0,shiftPress:null});
 msg.textContent='';until=0;cx=a.x;cz=a.z;cam.angle=0;cam.pitch=.52;cam.zoom=1;cam.dist=0;keys.clear();map.style.display=indoors()?'none':'block';
 for(let j=0;j<4;j++){wallDrop[j]=a.z<roomZ(j)-roomPitch/2+.55?1:0;backDrop[j]=a.z<roomZ(j)-roomPitch/2-.5?1:0}
 globalThis.document?.body?.classList?.toggle('indoors',indoors());globalThis.document?.body?.classList?.toggle('inShop',inShop());followPal(a,0);if(escort&&indoors())Object.assign(escort,{x:a.x-1.05,z:a.z+.25,yaw});fadeThrough(color);drawCase()
}
// Mr. Cam steps inside with the player, and goes back to his rounds afterward.
function enterShop(from='door'){
 if(!exploring)return;
 if(!outsideCam)outsideCam={x:camGuide.x,z:camGuide.z,yaw:camGuide.yaw};
 Object.assign(camGuide,shopSpot(shopSpots.cam),{yaw:-.5,stop:null,walk:0,busy:0,wave:clock+.5});
 if(from==='portal')arrive(shopSpot({x:0,z:.35}),0,'#7ff5e6');else arrive(shopSpot(shopSpots.start),Math.PI,'#14202e');
 gameSound('paper');
 ribbon('Mr. Cam’s Workshop');sealCount=sealsLit();resetShop();
 if(!progress.has('vault-told'))greet={at:clock}
}
function leaveShop(){
 if(outsideCam){Object.assign(camGuide,outsideCam,{stop:null});outsideCam=null}
 arrive({x:workshopRing.x-.35,z:workshopRing.z-.35},-2.3,'#14202e');gameSound('paper')
}
function enterVault(daily=false){
 const d=deskSave();
 if(!run||run.daily!==daily)run=newRun(daily,daily?0:Math.min(3,d.part%4));
 pow=run.rooms.map(r=>r.stage==='done'?1:0);
 const k=Math.min(3,run.at);arrive(vaultSpot(k?{x:0,z:2.9}:{x:-3.1,z:1.7},k),k?Math.PI:Math.PI/2,'#7ff5e6');gameSound('chest');
 // Every wild Pal in here is fetched now, so no battle has to wait for one.
 for(const r of run.rooms)if(r.wild)data[r.wild.id].early=true;
 showLoad('dungeon');enterRoom(k)
}
function leaveVault(){enterShop('portal')}
// From the title, the adventure opens first and the workshop waits for the trainer.
function visitShop(){if(exploring&&playing)enterShop();else{startJourney();callWaiting=true}}
// Any new game, battle or menu puts the player back outside.
function leaveIndoors(){
 dropHands();
 if(outsideCam){Object.assign(camGuide,outsideCam);outsideCam=null}
 globalThis.document?.body?.classList?.remove('indoors');globalThis.document?.body?.classList?.remove('inShop');greet=null;globalThis.document?.body?.classList?.remove('wildBattle');if($('wildHud'))$('wildHud').hidden=true;run=call=wild=closing=null;pow=[0,0,0,0];if($('placeRibbon'))$('placeRibbon').hidden=true;pan=null
}
function endRun(){toolRing=null;run=null;call=null;drawCase()}

// ---- A run through the vault. The story has a set order. The daily visit shuffles rooms, callers and answers.
function newRun(daily,at=0){
 const order=daily?deskShuffle(['plug','number','name']):['plug','number','name'],who=daily?deskShuffle(['Seller','Apprentice','Astronomer','Attendant']):null;
 const rooms=order.map((fault,k)=>({k,fault,...(daily?callDaily[fault]:callStory[fault]),...(who?{who:who[k]}:{}),stage:k<at?'done':'go',clues:{},miss:0,wonAt:-99,held:null,puzzle:makePuzzle(fault,daily)}));
 rooms.forEach((r,k)=>{if(r.stage!=='done')r.wild=makeWild(['go','go',daily?'test':'fix'][k],['go','fix','test'][k])});
 rooms.push({k:3,fault:null,stage:'hunt',clues:{},miss:0,wonAt:-99,heat:0,tried:[],wild:makeWild('guard'),box:Math.floor(Math.random()*roomSpots.crates.length)});
 if(!daily&&at===3&&!vaultCleared()&&progress.has('free-sky-off'))Object.assign(rooms[3],{stage:'home',found:true,wild:{...rooms[3].wild,state:'calm',x:-1.9,z:-3}});
 return {daily,at,rooms,seen:-1}
}
function makeWild(when,level=when){const [a,b]=wildSpecies[level],id=a===team[0].id?b:a;return {id,when,level,x:when==='guard'?0:2.45,z:when==='guard'?0:-1.75,yaw:.2,state:'wait',seen:false,at:clock}}
const wildHere=r=>r?.wild?.state==='wait'&&(r.wild.when==='guard'?r.stage==='hunt'&&r.found:r.stage===r.wild.when);
const wildTitle=w=>(w.when==='guard'?'Static ':'wild ')+names[w.id];
function enterRoom(k){
 call=run.rooms[k];
 if(run.seen<k){run.seen=k;ribbon(placeName(),run.daily?'Daily visit':'Room '+(k+1)+' of 4');if(k===3)say('Somebody’s free Wi-Fi is making all this static. '+(still()?'More bars means closer!':'Follow the pink waves!'),4)}
 drawCase()
}
function makePuzzle(kind,daily){
 const pick=n=>Math.floor(Math.random()*n),street=callFaults[kind].street,mix=deskShuffle;
 if(kind==='plug'){
  // Four cables of one color cross each other. order[i] is the plug at the end of cable i, and cable 0 is the computer's.
  const order=mix([0,1,2,3]);if(order[0]===0)order.push(order.shift());
  const a=mix([0,1,2,3]),b=mix([0,1,2,3]);
  return {kind,order,answer:order[0],bend:order.map((_,i)=>[a[i],b[i]]),things:['computer','lamp','radio','fan']}
 }
 if(kind==='number'){
  // Three other computers have addresses. In the story the neighbor's shows one of theirs. Only one tag is free and fits.
  const n=mix(Array.from({length:28},(_,i)=>11+i)).slice(0,5),at=[n[0],n[1],null,n[2]],free=n[3],twin=daily?-1:1,taken=[n[0],n[1],n[2]].filter((_,i)=>daily||[0,1,3][i]!==twin),no=t=>[street+'.'+t,'Number '+t+' is taken! Now two computers have the same IP address.'],far=net=>[net+'.'+free,'That one starts with '+net+'. Every IP address in here starts with 10.0.2.'];
  const tags=mix([[street+'.'+free,''],...(daily?[no(taken[pick(3)]),far('10.0.9'),far('192.168.66')]:taken.map(no))]);
  return {kind,at,twin,used:[n[0],n[1],n[2]],start:daily?'192.168.66.9':street+'.'+at[twin],tags,answer:tags.findIndex(t=>!t[1])}
 }
 if(!daily)return storyNames();
 const pages=mix([['map.sky',15],['mail.sky',26],['clock.sky',37],['shop.sky',48]]),answer=daily?pick(4):pages.findIndex(p=>p[0]==='map.sky');
 return {kind,answer,rows:pages.map(([n,k],i)=>[n,street+'.'+k,i===answer?daily?street+'.'+String(k).split('').reverse().join(''):'192.168.66.1':street+'.'+k])}
}

// ---- What can be used from here
function callSpots(a){
 if(!indoors()||pan?.aside)return [];
 const list=[],put=(what,verb,at,h,reach,more)=>{const d=distance(a,at);if(d<reach)list.push({call:what,verb,person:{x:at.x,z:at.z,h},i:1,d,...more})};
 if(!inVault()){
  if(closing)return [];
  const s=k=>shopSpot(shopSpots[k]);if(greet)return [];
  put('portal',vaultCleared()?'Open the portal':sealsLit()===4?'Close the portal':signalOff()?'Check the seals':'Step through the portal',s('portal'),2.35,1.5);
  put('cam','Talk to Mr. Cam',camGuide,1.55,1.75);put('desk',stationOpen('desk')?'Work at the Help Desk':'Peek under the sheet',s('desk'),1.3,1.55);
  put('shield',!stationOpen('shield')?'Peek under the sheet':progress.has('shield-v1')?'Emergency Shield · Replay':'Build a shield',s('shield'),1.6,1.5);
  put('hatch',stationOpen('hatch')?'Open Cog’s hatch':'Peek under the sheet',s('hatch'),.75,1.45);put('mat','Go outside',s('mat'),.5,.7);
  return withLooks(list,put)
 }
 const r=call,k=r.k,at=p=>vaultSpot(p,k);
 if(k===0)put('back','Back to the workshop',at(roomSpots.door),1.75,1.3);
 if(r.open&&r.stage==='hunt')boxPads.forEach((p,i)=>put('pad',padWords[i],at(p),1.75,.85,{n:i}));
 else if(r.stage==='hunt')roomSpots.crates.forEach((p,i)=>{if(!r.tried.includes(i))put('crate','Look inside',at(p),.75,1.25,{n:i})});
 else if(r.stage==='home')put('exit','Step through the portal',at(roomSpots.exit),2.2,1.6);
 if(wildHere(r)){list.splice(0,list.length,...list.filter(q=>q.call==='back'));put('wild','Battle the '+wildTitle(r.wild),at(r.wild),r.wild.when==='guard'?1.7:1.15,2.15);return list.sort((p,q)=>p.d-q.d)}
 if(k===3)return withLooks(list,put);
 const f=callFaults[r.fault],comp=at(roomSpots.comp);
 if(r.stage==='go')put('meet','Answer the call',comp,1.45,1.8);
 else if(r.stage==='look')put('kit',r.clues.lamp?'Use a tool':'Look at the cable light first',comp,1.45,1.8);
 else if(r.stage==='test'){if(!r.auto)put('test',run.daily?'Test it':'Turn it on',comp,1.45,1.8)}
 else if(r.stage==='fix'){
  if(r.fault==='plug'){
   if(r.held!==null)put('socket','Plug it in',at(roomSpots.post.plug),1.4,1.75);
   if(!run.daily){if(r.held===null)put('take','Pick up the plug',at(roomSpots.loose),.35,1.2,{n:r.puzzle.answer})}
   else roomSpots.plugs.forEach((p,i)=>{if(i!==r.held)put('take',r.held===null?'Pick up this plug':'Swap plugs',at(p),.35,1,{n:i})})
  }else if(r.fault==='number'){
   if(r.held!==null)put('socket','Give it '+r.puzzle.tags[r.held][0],comp,2.55,1.9);
   tagSpots().forEach((p,i)=>{if(i!==r.held&&!hanging(r))put('take',(r.held===null?'Take ':'Swap for ')+r.puzzle.tags[i][0],at(p),1.95,1.25,{n:i})})
  }else if(isPointer(r))nameSites.forEach((p,i)=>{if(i!==r.puzzle.aim)put('point','Point map.sky here · '+siteAddress(r.puzzle,i),at(p),2.85,1.75,{n:i})})
  else roomSpots.stands.forEach((p,i)=>put('lever','Clear '+r.puzzle.rows[i][0]+' · '+r.puzzle.rows[i][2],at(p),1.75,1.25,{n:i}))
 }
 return withLooks(list,put)
}
// Things to look at only show when nothing more useful is in reach.
function withLooks(list,put){if(!list.length)for(const [p,h,text] of placeLooks[roomKey()])put('look','Take a look',placeAt(p),h,1.15,{text});return list.sort((p,q)=>p.d-q.d)}
// The computer speaks for the neighbor on the other end of the line.
const caller=r=>({id:r.who,npc:npcName(r.who),...vaultSpot(roomSpots.comp,r.k),h:1.45,yaw:0,onScreen:true,shot:{x:vaultSpot(roomSpots.comp,r.k).x-.35,z:vaultSpot(roomSpots.comp,r.k).z+.35,angle:-.5,pitch:.24,focus:.86,span:3.3}});
function callAct(near){
 const what=near.call,r=call;
 if(what==='portal'){if(vaultCleared())return portalMenu();if(sealsLit()===4)return closePortal();if(signalOff())return checkSeals();return progress.has('vault-told')?enterVault():tellVault(true)}
 if(what==='look'){gameSound('paper');return say(typeof near.text==='function'?near.text():near.text,5)}
 if(what==='wild')return startWild();
 if(what==='cam')return camInside();
 if(stationLook[what]&&!stationOpen(what)){gameSound('paper');return say({hatch:'Something under there goes tick, tick, tick. One job at a time!',shield:'It hums a little. Mr. Cam will show you later.',desk:'A bell! You can’t ring it yet.'}[what],3.5)}
 if(what==='desk'){openDesk();return}
 if(what==='shield')return lab.enter('bench');
 if(what==='hatch')return lab.enter('hatch');
 if(what==='mat')return leaveShop();
 if(what==='back'||what==='exit')return leaveVault();
 if(what==='crate')return openCrate(near.n);
 if(what==='pad')return boxChoice(near.n);
 const f=callFaults[r.fault];
 if(what==='meet'){
  gameSound('paper');speaker=caller(r);
  const who=npcName(r.who);
  if(!run.daily){
   // One idea at a time: hear the problem, then see it. The tool kit waits for the practice visits.
   const go=()=>{closeTalk();if(wildHere(r))return say('Watch out! Something is hiding by the computer.',4);startPan(r);say(r.how,7)};Object.assign(r.clues,{screen:true,changed:true,lamp:true});r.stage='fix';drawCase();
   return talk(who,r.ask,[['I’ll fix it!',go],['What happened?',()=>{speaker=caller(r);talk(who,r.changed,[['I’ll fix it!',go]])}]])
  }
  talk(who,r.ask,[['What changed today?',()=>{speaker=caller(r);talk(who,r.changed,[['Let me take a look',()=>{closeTalk();say('The screen says: '+callWord(f.screen)+'.',5)}]])}]]);
  Object.assign(r.clues,{screen:true,changed:true});r.stage='look';drawCase()
 }else if(what==='kit')openKit();
 else if(what==='take'){r.held=near.n;msg.textContent='';until=0;gameSound('paper');if(run.daily||r.fault!=='plug')say(r.fault==='plug'?'Is this the end of the computer’s cable?':'Does any other computer have '+lastPart(r.puzzle.tags[near.n][0])+'?',3)}
 else if(what==='socket')tryPart(r.held);
 else if(what==='lever')tryPart(near.n);
 else if(what==='point')pointName(near.n);
 else if(what==='test')finishRoom(r)
}
function finishRoom(r){
  r.stage='done';r.wonAt=clock;run.at=Math.max(run.at,r.k+1);gameSound('spree');drawCase();
  if(!run.daily){const d=deskSave();if(!vaultCleared())d.part=Math.max(d.part%4,r.k+1);d.miss+=r.miss;r.miss=0;deskStore(d);drawCase()}
  say(npcName(r.who)+': “'+r.thanks+'”',8)
}
// A wrong try undoes itself and says what the room already shows.
function tryPart(i){
 const r=call,q=r.puzzle;if(r.stage!=='fix'||!(i>=0&&i<4)||r.fault==='number'&&hanging(r))return;
 r.held=null;
 if(i===q.answer&&q.kind==='plug'&&!run.daily){r.stage='test';r.fixedAt=clock;r.auto=clock+(still()?.3:1.5);gameSound('right',4);gameSound('charge');msg.textContent='';until=0;return drawCase()}
 if(i===q.answer&&q.kind==='number'&&!run.daily){r.stage='test';r.fixedAt=clock;r.auto=clock+(still()?1.2:2.9);gameSound('right',4);watchMail(r);say('The letter landed! It has its own IP address now.',3);return drawCase()}
 if(i===q.answer){r.stage='test';r.fixedAt=clock;gameSound('right',4);if(q.kind==='number')watchMail(r);say(['It clicks into place. The cable light is on!','The letter landed! It has its own IP address now.','The old name is gone.'][['plug','number','name'].indexOf(q.kind)]+(wildHere(r)?' But something is hiding by the computer!':run.daily?' Now test the computer.':' Now turn the computer on.'),5);return drawCase()}
 r.miss++;r.bad={i,at:clock};gameSound('wrong');if(q.kind==='number')watchMail(r);
 say(q.kind==='plug'?'The '+q.things[q.order.indexOf(i)]+' switches on. That was its plug. Start at the computer and follow its cable.':q.kind==='number'?q.tags[i][1]:q.rows[i][0]+' matches the directory. Look for the one that doesn’t.',5)
}
function openCrate(i){
 const r=call;
 if(i!==r.box){r.tried.push(i);gameSound('paper');say(['Spare gears. The signal is coming from somewhere else.','Just lamp oil. Watch the bars.','Old maps. Keep looking.'][r.tried.length%3],3);return}
 r.found=true;const p=roomSpots.crates[i];Object.assign(r.wild,{x:p.x*.72,z:p.z+(p.z>0?-1.1:1.1),at:clock});gameSound('medal',1);drawCase();
 if(r.wild.state==='calm')return openBox();
 say('The crate rattles. Something big is guarding it!',3)
}

// ---- Mr. Cam and the portal
function tellVault(go){
 speaker=camGuide;
 talk('Mr. Cam','There you are! Three neighbors just lost their signal.',[['What happened?',()=>{speaker=camGuide;talk('Mr. Cam','Something is making static in there. The computers can’t hear each other.',[['How do I help?',()=>{speaker=camGuide;mark('vault-told');talk('Mr. Cam','Find each computer and see what’s wrong. '+adventureName(team[0].id)+' will help. You can’t break anything!',[['Let’s go!',()=>{closeTalk();enterVault()}]])}]])}]])
}
function camInside(){
 speaker=camGuide;
 if(run&&!run.daily&&run.rooms[3].stage==='home')return finishStory();
 if(run?.daily&&run.rooms[3].stage==='home')return finishDaily();
 if(signalOff()&&!vaultCleared())return checkSeals();
 if(!vaultCleared())return progress.has('vault-told')?talk('Mr. Cam',callDone()?callDone()===3?'All three are back online! Now find what made the static.':callDone()+' down, '+(3-callDone())+' to go. Nice work!':'The portal is ready when you are.',[['Step through',()=>{closeTalk();enterVault()}],['Any advice?',()=>{speaker=camGuide;talk('Mr. Cam',['Check the cable first. No cable, no connection!','Every computer needs its own IP address.','A website name should point to the right IP address.','Follow the signal bars. And never trust Wi-Fi nobody checked!'][Math.min(3,callDone())],[])}]]):tellVault();
 const got=dailyDone();
 talk('Mr. Cam',got?'All quiet in the vault. Go back in any time to practice.':'The vault is calling again. Want to take a look?',[['Visit the vault',()=>{closeTalk();enterVault(true)}],['Work a shift',()=>{closeTalk();openDesk()}]])
}
const dailyDone=()=>{const d=deskSave();return d.day===deskToday()&&!!d.got.call};
// What is still holding the portal open, with a nudge toward the next workshop quest.
function checkSeals(){
 const left=seals().filter(s=>!s[2]);speaker=camGuide;
 if(!left.length)return talk('Mr. Cam','All four seals are glowing. Go ahead. You earned this one.',[['I’ll close it',closeTalk]]);
 const why={hatch:'Let’s wake up Cog’s Hatch.',shield:'Next up, the Shield Bench.',desk:'Last one! The Help Desk needs you.',vault:'Go quiet the vault first.'};
 talk('Mr. Cam',(left.length===3?'You did it! But the portal needs four lights to close. ':'')+why[left[0][0]],[['On it!',closeTalk],['Visit the vault again',()=>{closeTalk();enterVault(true)}]])
}
function closePortal(){closing={at:clock,done:false};keys.clear();gameSound('chest');say('Four seals, one switch. The portal is closing!',3)}
function portalMenu(){
 speaker=camGuide;
 talk('The Signal Vault',dailyDone()?'You’ve earned today’s coins. The rooms still change on every visit.':'Three new calls are waiting. Today’s first visit pays 30 coins.',[['Enter the vault',()=>{closeTalk();enterVault(true)}],run&&!run.daily?['Continue the story',()=>{closeTalk();enterVault()}]:['Play the story again',()=>{closeTalk();const d=deskSave();d.miss=0;deskStore(d);run=newRun(false);enterVault()}]])
}
function finishDaily(){
 const d=deskSave(),today=deskToday();if(d.day!==today){d.day=today;d.got={}}
 const pay=d.got.call?0:30,miss=run.rooms.reduce((n,r)=>n+r.miss,0);d.got.call=30;d.coins+=pay;deskStore(d);endRun();camGuide.wave=clock;
 talk('Mr. Cam','Three calls, all tested and working. That’s how it’s done!',[['Thanks!',()=>{closeTalk();startProud(miss<=1?3:miss<=4?2:1,pay,askRecall)}]])
}
function finishStory(){
 const d=deskSave();d.miss+=run.rooms[3].miss;d.part=4;deskStore(d);endRun();camGuide.wave=clock;speaker=camGuide;
 // A replay after the portal has closed goes straight to the score.
 if(vaultCleared())return award('Clean work, start to finish. Let’s see how it compares.');
 talk('Mr. Cam','So that was Free Sky! The Regent’s Helper only wanted someone to talk to. I sent an invitation for cocoa.',[['Is it over?',()=>{speaker=camGuide;checkSeals()}]])
}
function award(line){
 const d=deskSave(),medal=d.miss<=1?3:d.miss<=4?2:1,worth=deskMedals[medal][1],pay=Math.max(0,worth-(+d.case||0));
 d.case=Math.max(+d.case||0,worth);d.coins+=pay;d.miss=0;deskStore(d);camGuide.wave=clock;speaker=camGuide;
 talk('Mr. Cam',line,[['Thanks!',()=>{closeTalk();startProud(medal,pay,askRecall)}]])
}

// ---- Wild Pals. The encounters themselves are in encounter.js.
// Every clue is true for this room. It narrows the choice without giving the answer away.
function wildTip(r){
 const q=r.puzzle,w=r.wild.when;
 if(w==='guard')return 'It noses the crate toward you. It only wanted the noise to stop.';
 if(w==='test')return 'It taps the computer. Always test it before you walk away!';
 if(r.fault==='plug')return !run.daily?'It points at a loose orange plug!':w==='go'?'It points at the signal post. The light on top is worth a look.':'It bats at the '+q.things[1]+'’s cable. That one ends at the '+['back','second','third','front'][q.order[1]]+' plug, so it isn’t the one you want.';
 if(r.fault==='number')return run.daily?'It taps the big 10.0.2 on every board. All the addresses in here start that way.':'It points at two computers and scratches its head. They have the same number!';
 if(isPointer(r))return 'It hugs the computer with the star on top!';
 return w==='go'?'It stares at the directory on the wall. That list is the one to trust.':'It sniffs '+q.rows[(q.answer+1)%4][0]+' and yawns. Nothing is wrong with that one.'
}
function ribbon(title,small=''){
 const el=$('placeRibbon');if(!el)return;el.innerHTML='<strong>'+title+'</strong>'+(small?'<span>'+small+'</span>':'');el.hidden=false;ribbon.until=clock+2.6;
 if(!still())el.animate?.([{opacity:0},{opacity:1}],{duration:380,easing:'ease-out'})
}

// ---- Guidance
// The vault comes first in a new adventure. Nothing is locked, so a player who heads for a bridge can carry on.
const vaultFirst=()=>!vaultCleared()&&countLit()===0&&!outer.some(i=>found(i)||progress.has('talk'+i));
const headOut=()=>vaultCleared()&&countLit()===0;
function callGoal(){
 if(!exploring)return null;
 if(!indoors())return null;
 const to=(p,label)=>({x:p.x,z:p.z,i:1,label,call:true});
 if(!inVault()){
  if(run?.rooms[3].stage==='home')return to(camGuide,'Tell Mr. Cam what you found');
  if(!vaultCleared()){
   if(!progress.has('vault-told'))return to(camGuide,'Meet Mr. Cam');
   const next=seals().find(s=>!s[2]);return to(shopSpot(shopSpots[!next||next[0]==='vault'?'portal':next[0]]),next?next[0]==='vault'?'Step through the portal':next[1]:'Close the portal')
  }
  // Right after the vault, Mr. Cam asks for help on Bloomfall, so the marker agrees. Fresh calls can wait.
  if(headOut())return to(shopSpot(shopSpots.mat),'Cross to Bloomfall');
  return dailyDone()?to(shopSpot(shopSpots.mat),'Mr. Cam’s Workshop'):to(shopSpot(shopSpots.portal),'Visit the Signal Vault')
 }
 const r=call,at=p=>vaultSpot(p,r.k);
 if(wildHere(r))return r.stage==='go'&&!r.wild.wary?{...to(at(roomSpots.comp),'Answer the call'),h:r.fault==='number'||isPointer(r)?2.9:undefined}:to(at(r.wild),'Battle the '+wildTitle(r.wild));
 if(r.stage==='hunt')return {...to(team[0],r.open?'Stand on your answer':still()?'Follow the signal bars':'Follow the pink waves'),hunting:true};
 if(r.stage==='home')return to(at(roomSpots.exit),'Go tell Mr. Cam');
 if(r.stage==='done')return r.k<3?to(vaultSpot({x:0,z:-roomPitch/2},r.k),'Go through the gate'):null;
 if(r.stage==='go')return {...to(at(roomSpots.comp),'Answer the call'),h:r.fault==='number'||isPointer(r)?2.9:undefined};
 if(r.stage==='look')return !r.clues.lamp?to(at(roomSpots.post[r.fault]),'Check the cable light'):to(at(roomSpots.comp),'Choose a tool');
 if(r.stage==='test')return {...to(at(roomSpots.comp),r.auto?{number:'The letter got through!',name:'The name leads to the stars!'}[r.fault]||'The signal is coming back!':'Turn the computer on'),h:r.fault==='number'||isPointer(r)?2.9:undefined};
 if(!run.daily&&r.fault==='plug')return r.held===null?{...to(at(roomSpots.loose),'Pick up the orange plug'),h:.8}:{...to(at(roomSpots.post.plug),'Plug it into the orange port'),h:2.35};
 // During a repair the marker stays off the answer. It only shows where a carried part goes.
 return r.held!==null?{...to(at(r.fault==='plug'?roomSpots.post.plug:roomSpots.comp),r.fault==='plug'?'Take it to the signal post':'Give it to the '+npcName(r.who).split(' ').pop()+'’s computer'),h:r.fault==='plug'?undefined:2.9}:{...to(team[0],run.daily?callFaults[r.fault].task:r.fault==='number'?'Get a number nobody else has':'Find the star map’s computer'),hunting:true}
}
const callHeat=()=>{const d=distance(team[0],vaultSpot(roomSpots.crates[call.box],3));return Math.max(0,Math.min(5,Math.ceil(5.7-d/1.45)))};
function callHint(){
 if(!inVault())return run?.rooms[3].stage==='home'?'Report back':vaultCleared()?headOut()?'Two little Pals need you · Walk out the door':dailyDone()?'Today’s coins earned':'Three new calls · 30 coins':!signalOff()?['Three neighbors need your help','Two neighbors still need help','One neighbor still needs help','Find what made the static'][callDone()]:sealsLit()===4?'All four are lit!':'Light all four to close the portal';
 const s=call.stage;if(wildHere(call))return call.wild.when==='guard'?'It’s guarding the crate':call.wild.wary?'Get ready, then try again':'Careful! Something is waiting there';
 if(call.open&&s==='hunt')return 'Nobody checked this Wi-Fi. Is it safe?';
 if(s==='hunt')return ['No signal here','Faint signal','Getting warmer','Strong signal','Very close!','It’s right here!'][call.heat||0];
 return {go:callFaults[call.fault]?.room,look:'Look before you choose a tool',fix:!run.daily&&call.fault==='number'?'Every computer needs its own IP address':isPointer(call)?'A name points to an IP address':run.daily||call.fault!=='plug'?call.miss?'A wrong try is fine. Look again':'Take your time':call.held===null?'No cable, no connection':'Look for the big orange ring',test:'Always check that it worked',done:'The signal opened the gate',home:'Free Sky is off'}[s]
}
function callMeter(){
 if(!inVault())return [sealsLit(),4,'Portal seals'];
 return call.stage==='hunt'?[call.heat||0,5,'Signal bars']:[Math.min(4,run.rooms.filter(r=>r.stage==='done'||r.stage==='home').length),4,'Vault rooms']
}
function stepCalls(dt=1/60){
 stepHands();
 if(pan&&(!inVault()||clock-pan.at>pan.time))pan=null;
 if(pan?.aside){const a=team[0],k=1-Math.exp(-dt*7);a.x+=(pan.aside.x-a.x)*k;a.z+=(pan.aside.z-a.z)*k;a.yaw=pan.face}
 if(callWaiting&&playing&&exploring&&!speaking&&!openingStep&&!ending){callWaiting=null;enterShop()}
 if(ribbon.until&&clock>ribbon.until){ribbon.until=0;$('placeRibbon').hidden=true}
 if(!indoors())return;
 // Nobody belongs in the vault without a run. Walk them back to the workshop instead of stopping the game.
 if(!run&&team[0].z>135)return enterShop('portal');
 if(wild)return;
 if(closing){
  if(!closing.done&&clock-closing.at>(still()?.4:2.6)){closing.done=true;mark('portal-closed');closing=null;gameSound('medal',3);drawCase();award('You did it! The portal is closed and the islands are quiet. This Signal Keeper badge is my word that you’re ready. Bloomfall could use you next.')}
  return
 }
 const gem=placeSparks[roomKey()],key=roomKey();
 if((inVault()?run:true)&&distance(team[0],placeAt(gem))<.75&&!deskSave().sparks.includes(key)){
  const d=deskSave();d.sparks.push(key);d.coins+=sparkPay;deskStore(d);gameSound('right',3);say('You found a hidden spark! '+d.sparks.length+' of 5 · +'+sparkPay+' coins',3);drawCase()
 }
 if(!inVault()){
  stepShop(dt);
  if(clock>caseAt){caseAt=clock+.4;drawCase();const n=sealsLit();if(sealCount>=0&&n>sealCount){gameSound('medal',2);say(n===4?'All four seals are lit. You can close the portal!':'A light turns on! '+n+' of 4',4)}sealCount=n}
  return
 }
 if(!run)return;
 const a=team[0],k=roomOf(a.z);
 if(run.rooms[k]!==call&&Math.abs(a.z-roomZ(k))<roomPitch/2-.3)enterRoom(k);
 for(const r of run.rooms){const goal=(r.stage==='done'||r.stage==='home')&&clock>r.wonAt+.15?1:0;pow[r.k]=still()?goal:Math.max(0,Math.min(1,pow[r.k]+(goal?dt/1.15:-dt)))}
 const r=call;if(stepAmbush(r,dt))return;
 if(r.auto&&clock>r.auto){r.auto=0;finishRoom(r)}
 if(r.stage==='look'&&!r.clues.lamp&&distance(a,vaultSpot(roomSpots.post[r.fault],r.k))<1.55){r.clues.lamp=true;gameSound('paper');say('The cable light is '+(r.fault==='plug'?'off. Nothing is getting through.':'on. The cable is working.'),4);drawCase()}
 if(r.stage==='hunt'&&!r.open){
  const heat=callHeat();
  if(heat&&clock>callBeep){callBeep=clock+[9,1.7,1.2,.8,.5,.34][heat];gameSound('ping',heat)}
  if(heat!==r.heat){r.heat=heat;drawCase()}
 }
}
function drawCase(){
 const el=$('casebook');if(!el)return;
 const shop=inShop()&&!!shopPanel();
 const hide=!shop&&(!call||!inVault()||!!wild||call.stage==='home'||call.open||['fix','test'].includes(call.stage)&&!wildHere(call)||run.daily&&call.stage!=='hunt');let h='';
 if(shop)h=shopPanel();
 else if(!hide)h=call.stage==='hunt'?'<h3>Hidden signal</h3><div class="bars">'+[1,2,3,4,5].map(i=>'<i'+(i<=(call.heat||0)?' class="on"':'')+'></i>').join('')+'</div>':neighborPanel();
 if(h!==caseShown||el.hidden!==hide){caseShown=h;el.hidden=hide;el.innerHTML=h}
}

// ---- Walls and furniture that stop the player
const gateOpen=k=>pow[k]>=1;
function indoorClear(x,z,pad){
 const round=(p,r)=>Math.hypot(x-p.x,z-p.z)<r+pad,slab=(p,w,d)=>Math.abs(x-p.x)<w+pad&&Math.abs(z-p.z)<d+pad;
 if(z<135){
  const q={x:x-shopAt.x,z:z-shopAt.z},s=shopSpots,hit=(p,w,d)=>Math.abs(q.x-p.x)<w+pad&&Math.abs(q.z-p.z)<d+pad;
  if(Math.abs(q.x)>shopRoom.w-.1-pad||q.z<-1.8+pad||q.z>shopRoom.front-pad)return false;
  return !hit({x:0,z:-1.7},1.5,.4)&&!hit(s.desk,1.05,.4)&&!hit(s.shield,.86,.4)&&!hit({x:4.3,z:1.35},.36,1.28)&&Math.hypot(q.x+4.18,q.z-2.95)>.28+pad&&Math.hypot(q.x-s.hatch.x,q.z-s.hatch.z)>.72+pad
 }
 const k=roomOf(z),c=roomZ(k),half=roomPitch/2-.42;
 const inRoom=j=>j>=0&&j<4&&Math.abs(x)<5.2-pad&&Math.abs(z-roomZ(j))<half-pad;
 const doorway=j=>j>=0&&j<3&&gateOpen(j)&&Math.abs(x)<1.12-pad&&Math.abs(z-(roomZ(j)-roomPitch/2))<.45+pad+.05;
 if(!inRoom(k)&&!doorway(k)&&!doorway(k-1))return false;
 const at=p=>({x:p.x,z:c+p.z}),r=run?.rooms[k];if(!r)return true;
 if(k===0&&slab(at({x:-5.05,z:1.6}),.25,1.0))return false;
 // Wild Pals and calm ones are not solid. They jump out or step aside, so nobody gets stuck behind one.
 if(r.fault==='plug'&&slab(at({x:-4.18,z:-4.0}),.84,.36)||r.fault==='number'&&(slab(at({x:-3.25,z:-4.15}),1.72,.32)||round(at(postBox),.50)||hallOthers.some(i=>round(at(deskAt(i)),.34))||[-1,1].some(s=>round(at({x:s*4.72,z:4.15}),.12)))||k===3&&(round(at({x:-2.25,z:-3.65}),.28)||round(at({x:2.25,z:-3.65}),.28)||round(at({x:-4.6,z:3.1}),.32)||round(at({x:4.6,z:3.2}),.32)))return false;
 if(k===3&&r.open)return !slab(at(boxAt),.42,.34)&&!slab(at({x:0,z:-4.1}),1.5,.25);
 if(k===3)return !roomSpots.crates.some(p=>slab(at(p),.36,.33))&&!slab(at({x:0,z:-4.1}),1.5,.25);
 if(round(at(roomSpots.comp),.42)||round(at(roomSpots.post[r.fault]),.24))return false;
 if(r.fault==='plug')return run.daily?![1,2,3].some(i=>round(at({x:4.55,z:roomSpots.cables[i]}),.34)):!round(at({x:4.2,z:1.3}),.50);
 if(isPointer(r))return !round(at(nameStand),.62)&&!nameSites.some(p=>round(at(p),.34));
 return r.fault==='number'||!roomSpots.stands.some(p=>round(at(p),.34))
}

// ---- A short look around. The camera glides from the trouble to the thing that fixes it, then back to the player.
let pan=null;
function startPan(r){
 if(still()||run.daily)return;const at=(x,z,focus,dist)=>({...vaultSpot({x,z},r.k),focus,dist}),c=roomSpots.comp,home={x:team[0].x,z:team[0].z,focus:1.12,dist:8.9};
 const stops={plug:[at(c.x-.3,c.z+.9,1,5),at(1.2,.2,.7,6),at(roomSpots.loose.x-.3,-.6,.9,6)],number:(o=>[at(c.x-.6,c.z+.6,1.45,5.0),at(o.x*.82,o.z+.3,1.45,5.0),at(-3.0,-3.2,1.2,5.0)])(deskAt(Math.max(0,r.puzzle?.twin||0))),name:[at(c.x-.4,c.z+.6,1.7,5.0),at(0,.4,1.5,5.4),at(nameSites[r.puzzle?.aim||0].x*.9,nameSites[r.puzzle?.aim||0].z,1.7,5.2)]}[r.fault];
 pan={at:clock,time:stops.length*1.15+.7,stops:[...stops,home]};keys.clear()
}
function panView(){
 const p=pan,u=Math.min(p.stops.length-1.001,Math.max(0,(clock-p.at-.35)/(p.rate||1.15))),i=Math.floor(u),f=smooth(u-i,.25,1),a=p.stops[i],b=p.stops[i+1],mix=k=>a[k]+(b[k]-a[k])*f;
 const turn=(a.turn||0)+((b.turn||0)-(a.turn||0))*f;Object.assign(cam,{x:mix('x'),z:mix('z'),c:C(turn),s:S(turn),angle:0,up:C(.5),down:S(.5),focus:mix('focus'),dist:mix('dist')});unit=height*1.11/cam.dist
}
