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
 number:{fix:'dhcp',street:'10.0.2',screen:'Wrong number: 192.168.66.9|IPv4 192.168.66.9, wrong subnet',lamp:'On|Link up',room:'Number Street',
  task:'Bring a free number to the computer',how:'Every house here starts with 10.0.2. Carry the computer a tag that fits the street and isn’t taken.',
  wrong:{cable:'The cable light is on, so the cable is doing its job.',dns:'It can’t reach anything yet, by name or by number. Look at its own number.',restart:'It started up again with the same wrong number.'}},
 name:{fix:'dns',street:'10.0.3',screen:'The number is fine. The name goes to the wrong place|IP is valid, name resolves wrong',lamp:'On|Link up',room:'The Hall of Names',
  task:'Find the stone that doesn’t match',how:'The stones show what the computer remembers. Pull the lever on the one that doesn’t match the directory.',
  wrong:{cable:'The cable light is on, so the cable is doing its job.',dhcp:'Its number already fits this street. Look at the name.',restart:'It started up again and still remembers the wrong place.'}}
};
const callTools=['cable','restart','dhcp','dns'];
const callStory={
 plug:{who:'Seller',ask:'Hello? My fruit stand computer went dark! Can you help?',changed:'Something ran past and tripped on my cable! I saw a flash of purple.',note:'A flash of purple',how:'Look! The plug fell out. Carry it to the orange socket.',
  thanks:'It’s back! There’s a purple sticker on the plug. It says “Free Sky.” That isn’t mine.'},
 number:{who:'Apprentice',ask:'My computer has the wrong house number, so its mail gets lost!',changed:'I joined a new signal called Free Sky last night. It was free, so why not?',how:'This is Blue Street. Which blue number has no house yet?',note:'Joined “Free Sky” last night',
  thanks:'The carts are rolling! Free Sky gave my computer a wrong number. I won’t join strange signals again.'},
 name:{who:'Astronomer',ask:'I open my star map, and I get a page that sells hats! I like hats, but not tonight.',changed:'It began right after I joined Free Sky. That signal is hiding in this vault.',how:'One of these signs is lying! Check the True List.',note:'Free Sky is inside the vault',
  thanks:'My stars are back! Free Sky must be behind that gate. Go and find it.'}
};
const callDaily={
 plug:{ask:'My screen went dark while I was tidying up. Did I break it?',changed:'I moved a few things around, right by the cable.',note:'Moved things near the cable',thanks:'Just a loose cable! I was sure it was something terrible. Thank you!'},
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
const tagName=t=>(t.startsWith('192')?'red ':t.startsWith('10.0.9')?'green ':'blue ')+t.split('.')[3];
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
 plug:[[{x:3.95,z:-.2},1.2,'The radio hums the same song over and over. It isn’t a bad song.']],
 number:[[{x:-3.4,z:-3.55},1.5,'One tiny house has a welcome mat. It says “You found the right number!”']],
 name:[[{x:-3.1,z:-3.2},1.5,'The directory is neat and a little dusty. Somebody drew a star next to map.sky.']],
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
 msg.textContent='';until=0;cx=a.x;cz=a.z;cam.angle=0;cam.pitch=.52;cam.zoom=1;cam.dist=0;keys.clear();settled=false;map.style.display=indoors()?'none':'block';
 for(let j=0;j<4;j++)wallDrop[j]=a.z<roomZ(j)-roomPitch/2+.55?1:0;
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
 enterRoom(k)
}
function leaveVault(){enterShop('portal')}
// From the title, the adventure opens first and the workshop waits for the trainer.
function visitShop(){if(exploring&&playing)enterShop();else{startJourney();callWaiting=true}}
// Any new game, battle or menu puts the player back outside.
function leaveIndoors(){
 if(outsideCam){Object.assign(camGuide,outsideCam);outsideCam=null}
 globalThis.document?.body?.classList?.remove('indoors');globalThis.document?.body?.classList?.remove('inShop');greet=null;globalThis.document?.body?.classList?.remove('wildBattle');if($('wildHud'))$('wildHud').hidden=true;run=call=wild=closing=null;pow=[0,0,0,0];if($('placeRibbon'))$('placeRibbon').hidden=true;pan=null
}
function endRun(){run=null;call=null;drawCase()}

// ---- A run through the vault. The story has a set order. The daily visit shuffles rooms, callers and answers.
function newRun(daily,at=0){
 const order=daily?deskShuffle(['plug','number','name']):['plug','number','name'],who=daily?deskShuffle(['Seller','Apprentice','Astronomer','Attendant']):null;
 const rooms=order.map((fault,k)=>({k,fault,...(daily?callDaily[fault]:callStory[fault]),...(who?{who:who[k]}:{}),stage:k<at?'done':'go',clues:{},miss:0,wonAt:-99,held:null,puzzle:makePuzzle(fault,daily)}));
 rooms.forEach((r,k)=>{if(r.stage!=='done')r.wild=makeWild(['go','fix','test'][k])});
 rooms.push({k:3,fault:null,stage:'hunt',clues:{},miss:0,wonAt:-99,heat:0,tried:[],wild:makeWild('guard'),box:Math.floor(Math.random()*roomSpots.crates.length)});
 if(!daily&&at===3&&!vaultCleared()&&progress.has('free-sky-off'))Object.assign(rooms[3],{stage:'home',found:true,wild:{...rooms[3].wild,state:'calm',x:-1.9,z:-3}});
 return {daily,at,rooms,seen:-1}
}
function makeWild(when){const [a,b]=wildSpecies[when],id=a===team[0].id?b:a;return {id,when,x:when==='guard'?0:2.45,z:when==='guard'?0:-1.75,yaw:.2,state:'wait',seen:false,at:clock}}
const wildHere=r=>r?.wild?.state==='wait'&&(r.wild.when==='guard'?r.stage==='hunt'&&r.found:r.stage===r.wild.when);
const wildTitle=w=>(w.when==='guard'?'Static ':'wild ')+names[w.id];
function enterRoom(k){
 call=run.rooms[k];
 if(run.seen<k){run.seen=k;ribbon(placeName(),run.daily?'Daily visit':'Room '+(k+1)+' of 4');if(k===3)say('Did you hear that hum? Follow the bars through the haze.',4)}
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
  const free=12+pick(4),used=[11,12,13,14,15,16].filter(n=>n!==free).slice(0,4),taken=used[pick(4)];
  const tags=mix([[street+'.'+free,''],[street+'.'+taken,'Somebody already lives at number '+taken+'. Two computers can’t share!'],['192.168.66.'+free,'That one is red. This is the blue street, so the mail would get lost.'],['10.0.9.'+free,'That one is green. It belongs to another street.']]);
  return {kind,used,tags,answer:tags.findIndex(t=>!t[1])}
 }
 const pages=mix([['map.sky',15],['mail.sky',26],['clock.sky',37],['shop.sky',48]]),answer=daily?pick(4):pages.findIndex(p=>p[0]==='map.sky');
 return {kind,answer,rows:pages.map(([n,k],i)=>[n,street+'.'+k,i===answer?daily?street+'.'+String(k).split('').reverse().join(''):'192.168.66.1':street+'.'+k])}
}

// ---- What can be used from here
function callSpots(a){
 if(!indoors())return [];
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
 if(r.stage==='hunt')roomSpots.crates.forEach((p,i)=>{if(!r.tried.includes(i))put('crate','Look inside',at(p),.75,1.25,{n:i})});
 else if(r.stage==='home')put('exit','Step through the portal',at(roomSpots.exit),2.2,1.6);
 if(wildHere(r)){list.splice(0,list.length,...list.filter(q=>q.call==='back'));put('wild','Battle the '+wildTitle(r.wild),at(r.wild),r.wild.when==='guard'?1.7:1.15,2.15);return list.sort((p,q)=>p.d-q.d)}
 if(k===3)return withLooks(list,put);
 const f=callFaults[r.fault],comp=at(roomSpots.comp);
 if(r.stage==='go')put('meet','Answer the call',comp,1.45,1.8);
 else if(r.stage==='look')put('kit','Open the tool kit',comp,1.45,1.8);
 else if(r.stage==='test'){if(!r.auto)put('test',run.daily?'Test it':'Turn it on',comp,1.45,1.8)}
 else if(r.stage==='fix'){
  if(r.fault==='plug'){
   if(r.held!==null)put('socket','Plug it in',at(roomSpots.post.plug),1.4,1.75);
   if(!run.daily){if(r.held===null)put('take','Pick up the plug',at(roomSpots.loose),.35,1.2,{n:r.puzzle.answer})}
   else roomSpots.plugs.forEach((p,i)=>{if(i!==r.held)put('take',r.held===null?'Pick up this plug':'Swap plugs',at(p),.35,1,{n:i})})
  }else if(r.fault==='number'){
   if(r.held!==null)put('socket','Give it '+(run.daily?r.puzzle.tags[r.held][0]:tagName(r.puzzle.tags[r.held][0])),comp,1.45,1.8);
   roomSpots.stands.forEach((p,i)=>{if(i!==r.held)put('take',(r.held===null?'Take ':'Swap for ')+(run.daily?r.puzzle.tags[i][0]:tagName(r.puzzle.tags[i][0])),at(p),1.55,1.25,{n:i})})
  }else roomSpots.stands.forEach((p,i)=>put('lever',run.daily?'Clear '+r.puzzle.rows[i][0]+' · '+r.puzzle.rows[i][2]:'Fix '+r.puzzle.rows[i][0]+' → '+(([,right,shown])=>shown.split('.')[right===shown?3:2])(r.puzzle.rows[i]),at(p),1.75,1.25,{n:i}))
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
 else if(what==='take'){r.held=near.n;msg.textContent='';until=0;gameSound('paper');if(run.daily||r.fault!=='plug')say(r.fault==='plug'?'Is this the end of the computer’s cable?':r.puzzle.tags[near.n][0],2.5)}
 else if(what==='socket')tryPart(r.held);
 else if(what==='lever')tryPart(near.n);
 else if(what==='test')finishRoom(r)
}
function finishRoom(r){
  r.stage='done';r.wonAt=clock;run.at=Math.max(run.at,r.k+1);gameSound('spree');drawCase();
  if(!run.daily){const d=deskSave();if(!vaultCleared())d.part=Math.max(d.part%4,r.k+1);d.miss+=r.miss;r.miss=0;deskStore(d);drawCase()}
  say(npcName(r.who)+': “'+r.thanks+'”',8)
}
// A wrong try undoes itself and says what the room already shows.
function tryPart(i){
 const r=call,q=r.puzzle;if(r.stage!=='fix'||!(i>=0&&i<4))return;
 r.held=null;
 if(i===q.answer&&q.kind==='plug'&&!run.daily){r.stage='test';r.fixedAt=clock;r.auto=clock+(still()?.3:1.5);gameSound('right',4);gameSound('charge');msg.textContent='';until=0;return drawCase()}
 if(i===q.answer){r.stage='test';r.fixedAt=clock;gameSound('right',4);say(['It clicks into place. The cable light is on!','The computer has its own number!','The old name is gone.'][['plug','number','name'].indexOf(q.kind)]+(wildHere(r)?' But something is hiding by the computer!':run.daily?' Now test the computer.':' Now turn the computer on.'),5);return drawCase()}
 r.miss++;r.bad={i,at:clock};gameSound('wrong');
 say(q.kind==='plug'?'The '+q.things[q.order.indexOf(i)]+' switches on. That was its plug. Start at the computer and follow its cable.':q.kind==='number'?q.tags[i][1]:q.rows[i][0]+' matches the '+(run.daily?'directory':'True List')+'. Look for the one that doesn’t.',5)
}
function openCrate(i){
 const r=call;
 if(i!==r.box){r.tried.push(i);gameSound('paper');say(['Spare gears. The signal is coming from somewhere else.','Just lamp oil. Watch the bars.','Old maps. Keep looking.'][r.tried.length%3],3);return}
 r.found=true;const p=roomSpots.crates[i];Object.assign(r.wild,{x:p.x*.72,z:p.z+(p.z>0?-1.1:1.1),at:clock});gameSound('medal',1);drawCase();
 if(r.wild.state==='calm')return openBox();
 say('The crate rattles. Something big is guarding it!',3)
}
function openBox(){openDesk();Object.assign(desk,{view:'box',note:''});gameSound('chest');drawDesk()}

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
 if(!vaultCleared())return progress.has('vault-told')?talk('Mr. Cam',callDone()?callDone()===3?'All three are back online! Now find what made the static.':callDone()+' down, '+(3-callDone())+' to go. Nice work!':'The portal is ready when you are.',[['Step through',()=>{closeTalk();enterVault()}],['Any advice?',()=>{speaker=camGuide;talk('Mr. Cam',['Check the cable first. With no cable, nothing else works.','Every computer on a street needs its own number.','Check each sign against the True List.','Follow the signal bars. More bars means closer.'][Math.min(3,callDone())],[])}]]):tellVault();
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
 const pay=d.got.call?0:30;d.got.call=30;d.coins+=pay;deskStore(d);endRun();gameSound('medal',2);
 talk('Mr. Cam','Three calls, all tested and working. That’s how it’s done!'+(pay?' (+30 coins)':''),[])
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
 talk('Mr. Cam',line,[['See how I did',()=>{closeTalk();openDesk();Object.assign(desk,{view:'case',medal,pay});gameSound('medal',medal);drawDesk()}]])
}

// ---- Wild Pals. The encounters themselves are in encounter.js.
// Every clue is true for this room. It narrows the choice without giving the answer away.
function wildTip(r){
 const q=r.puzzle,w=r.wild.when;
 if(w==='guard')return 'It noses the crate toward you. It only wanted the noise to stop.';
 if(w==='test')return 'It taps the computer. Always test it before you walk away!';
 if(r.fault==='plug')return !run.daily?'It points at a loose orange plug!':w==='go'?'It points at the signal post. The light on top is worth a look.':'It bats at the '+q.things[1]+'’s cable. That one ends at the '+['back','second','third','front'][q.order[1]]+' plug, so it isn’t the one you want.';
 if(r.fault==='number')return w==='go'?'It counts the little houses and shakes its head. No two can share a number.':'It hides behind the tag that ends in '+q.tags.find(t=>t[1].startsWith('Somebody'))[0].split('.')[3]+'. Somebody already lives there.';
 return w==='go'?'It stares at the directory on the wall. That list is the one to trust.':'It sniffs '+q.rows[(q.answer+1)%4][0]+' and yawns. Nothing is wrong with that one.'
}
function ribbon(title,small=''){
 const el=$('placeRibbon');if(!el)return;el.innerHTML='<strong>'+title+'</strong>'+(small?'<span>'+small+'</span>':'');el.hidden=false;ribbon.until=clock+3.2;
 if(!still())el.animate?.([{opacity:0,transform:'translate(-40px,0)'},{opacity:1,transform:'none'}],{duration:320,easing:'cubic-bezier(.2,.8,.2,1)'})
}

// ---- Screens that share the desk's look and keys: the tool kit, the mystery box and the result.
function openKit(){openDesk();Object.assign(desk,{view:'kit',note:''});drawDesk()}
function useTool(id){
 const f=callFaults[call.fault];if(desk.view!=='kit'||!callTools.includes(id))return;
 if(!call.clues.lamp){desk.note='Look at the signal post first. Is its light on?';gameSound('paper');return drawDesk()}
 if(id!==f.fix){call.miss++;desk.note=f.wrong[id];gameSound('wrong');return drawDesk()}
 gameSound('stamp');closeDesk();call.stage='fix';say(f.how,8);drawCase()
}
function boxChoice(i){
 if(desk.view!=='box')return;
 if(i===1){call.miss++;desk.note='It’s free, but it mixed up three neighbors today. A signal nobody checked isn’t safe to share.';gameSound('wrong');return drawDesk()}
 gameSound('stamp');closeDesk();call.stage='home';call.wonAt=clock;if(!run.daily)mark('free-sky-off');say('Free Sky is off, and the way home is open. Tell Mr. Cam.',6);drawCase()
}
const callRow=(label,value,on=false)=>'<div class="row'+(on?' clue':'')+'"><dt>'+label+'</dt><dd>'+value+'</dd></div>';
function caseRows(){
 const r=call,f=callFaults[r.fault],c=r.clues,no='<em>Not checked yet</em>',ok=r.stage==='test'||r.stage==='done';
 if(ok)return callRow(callWord('Computer screen|Status'),r.stage==='done'?'Working':'Ready to test',true)+callRow(callWord('Cable light|Link light'),callWord('On|Link up'),true);
 return callRow(callWord('Computer screen|Status'),c.screen?callWord(f.screen):no)+callRow(callWord('Cable light|Link light'),c.lamp?callWord(f.lamp):no)+callRow('What changed',c.changed?r.note:no)
}
function callMarkup(){
 const q=desk,r=call,head=(t,leave='Step back')=>'<header class="run call"><h2 id="deskTitle">'+t+'</h2><span class="time"></span><button data-do="close">'+leave+'</button></header>';
 if(q.view==='kit')return head('Tool Kit')+'<div class="counterTop"><article class="ticket">'+deskFace(r.who)+'<div><h3>'+npcName(r.who)+'</h3><p>“'+r.ask.split(/(?<=[.!?]) /).filter(s=>s.length>22)[0]+'”</p></div></article><dl class="record"><h3>What you found</h3>'+caseRows()+'</dl></div>'+
  '<footer><h3>'+(q.note||'Which tool fits the clues?')+'</h3><div class="stamps">'+callTools.map((id,i)=>'<button data-tool="'+id+'" style="--ink:'+deskTools[id][2]+'"><span class="knob"></span><span class="block">'+deskIcon(id)+'<b>'+toolName(id)+'</b></span><kbd>'+(i+1)+'</kbd></button>').join('')+'</div></footer>';
 if(q.view==='box')return head('The Mystery Box')+'<div class="counterTop one"><article class="ticket">'+deskFace('?')+'<div><h3>A note is taped to the lid</h3><p>“'+(run.daily?'Just testing a new antenna. Please unplug me when you’re done. Your friend, the Regent’s Helper.':'Hi! I’m new here. I made Free Sky so that people would come and visit me. From the Regent’s Helper.')+'”</p></div></article></div>'+
  '<footer><h3>'+(q.note||'What should happen to this signal?')+'</h3><div class="replies"><button data-part="0"><kbd>1</kbd><span>Unplug it, and tell Mr. Cam who sent it.</span></button><button data-part="1"><kbd>2</kbd><span>Leave it on. Everybody likes a free signal.</span></button></div></footer>';
 return '<div class="done"><div class="prize">'+medalMark(q.medal,112)+'<h2 id="deskTitle">Signal Keeper</h2><p class="gain">'+(q.pay?'+'+q.pay+' coins':'Dungeon complete')+'</p></div><div class="facts"><h3>'+(q.medal<3?'Gold takes one wrong try or fewer':'What you did, step by step')+'</h3><ul>'+
  [['Found the problem','You asked and looked before touching anything.'],['Had an idea and tried it','You matched one tool to the clues.'],['Checked that it worked','You tested each computer before leaving.'],['Reported back','You told Mr. Cam what was wrong in plain words.']].map(([a,b])=>'<li><b>'+a+'</b> '+b+'</li>').join('')+
  '</ul><p>Help desk technicians use these same steps every day.</p><div class="actions"><button data-do="close">Back to the workshop</button></div></div></div>'
}
function callKey(n){
 if(desk.view==='kit'&&n>=1&&n<=4)useTool(callTools[n-1]);
 else if(desk.view==='box'&&(n===1||n===2))boxChoice(n-1)
}

// ---- Guidance
// The vault comes first in a new adventure. Nothing is locked, so a player who heads for a bridge can carry on.
const vaultFirst=()=>!vaultCleared()&&countLit()===0&&!outer.some(i=>found(i)||progress.has('talk'+i));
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
  return dailyDone()?to(shopSpot(shopSpots.mat),'Mr. Cam’s Workshop'):to(shopSpot(shopSpots.portal),'Visit the Signal Vault')
 }
 const r=call,at=p=>vaultSpot(p,r.k);
 if(wildHere(r))return to(at(r.wild),'Battle the '+wildTitle(r.wild));
 if(r.stage==='hunt')return {...to(team[0],'Find the hidden signal'),hunting:true};
 if(r.stage==='home')return to(at(roomSpots.exit),'Go tell Mr. Cam');
 if(r.stage==='done')return r.k<3?to(vaultSpot({x:0,z:-roomPitch/2},r.k),'Go through the gate'):null;
 if(r.stage==='go')return to(at(roomSpots.comp),'Answer the call');
 if(r.stage==='look')return !r.clues.lamp?to(at(roomSpots.post[r.fault]),'Check the cable light'):to(at(roomSpots.comp),'Choose a tool');
 if(r.stage==='test')return to(at(roomSpots.comp),r.auto?'Here comes the power!':'Turn the computer on');
 if(!run.daily&&r.fault==='plug')return r.held===null?{...to(at(roomSpots.loose),'Pick up the orange plug'),h:.8}:{...to(at(roomSpots.post.plug),'Plug it into the orange socket'),h:2.35};
 // During a repair the marker stays off the answer. It only shows where a carried part goes.
 return r.held!==null?to(at(r.fault==='plug'?roomSpots.post.plug:roomSpots.comp),r.fault==='plug'?'Take it to the signal post':'Take it to the computer'):{...to(team[0],run.daily?callFaults[r.fault].task:r.fault==='number'?'Find the blue number with no house':'Find the sign that’s lying'),hunting:true}
}
const callHeat=()=>{const d=distance(team[0],vaultSpot(roomSpots.crates[call.box],3));return Math.max(0,Math.min(5,Math.ceil(5.7-d/1.45)))};
function callHint(){
 if(!inVault())return run?.rooms[3].stage==='home'?'Report back':vaultCleared()?dailyDone()?'Today’s coins earned':'Three new calls · 30 coins':!signalOff()?['Three neighbors need your help','Two neighbors still need help','One neighbor still needs help','Find what made the static'][callDone()]:sealsLit()===4?'All four are lit!':'Light all four to close the portal';
 const s=call.stage;if(wildHere(call))return call.wild.when==='guard'?'It’s guarding the crate':'The static has it spooked';
 if(s==='hunt')return ['No signal here','Faint signal','Getting warmer','Strong signal','Very close!','It’s right here!'][call.heat||0];
 return {go:callFaults[call.fault]?.room,look:'Look before you choose a tool',fix:run.daily||call.fault!=='plug'?call.miss?'A wrong try is fine. Look again':'Take your time':call.held===null?'It fell out of its socket':'Look for the big orange ring',test:'Always check that it worked',done:'The signal opened the gate',home:'Free Sky is off'}[s]
}
function callMeter(){
 if(!inVault())return [sealsLit(),4,'Portal seals'];
 return call.stage==='hunt'?[call.heat||0,5,'Signal bars']:[Math.min(4,run.rooms.filter(r=>r.stage==='done'||r.stage==='home').length),4,'Vault rooms']
}
function stepCalls(dt=1/60){
 if(pan&&(!inVault()||clock-pan.at>pan.time))pan=null;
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
 const r=call;
 if(r.auto&&clock>r.auto){r.auto=0;finishRoom(r)}
 if(r.stage==='look'&&!r.clues.lamp&&distance(a,vaultSpot(roomSpots.post[r.fault],r.k))<1.55){r.clues.lamp=true;gameSound('paper');say('The cable light is '+(r.fault==='plug'?'off. Nothing is getting through.':'on. The cable is working.'),4);drawCase()}
 if(r.stage==='hunt'){
  const heat=callHeat();
  if(heat&&clock>callBeep){callBeep=clock+[9,1.7,1.2,.8,.5,.34][heat];gameSound('ping',heat)}
  if(heat!==r.heat){r.heat=heat;drawCase()}
 }
}
function drawCase(){
 const el=$('casebook');if(!el)return;
 const shop=inShop()&&!!shopPanel();
 const hide=!shop&&(!call||!inVault()||!!wild||call.stage==='home');let h='';
 if(shop)h=shopPanel();
 else if(!hide)h=call.stage==='hunt'?'<h3>Hidden signal</h3><div class="bars">'+[1,2,3,4,5].map(i=>'<i'+(i<=(call.heat||0)?' class="on"':'')+'></i>').join('')+'</div>':(run.daily?'<h3>'+npcName(call.who)+'’s computer</h3><dl>'+caseRows():neighborPanel()+'<dl>')+(call.tip&&call.stage!=='done'?callRow(names[call.wild.id]+'’s tip',call.tip):'')+'</dl>';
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
 if(!wild&&wildHere(r)&&round(at(r.wild),r.wild.when==='guard'?.6:.4))return false;
 if(!wild&&r.wild?.state==='calm'&&round(at(r.wild),.36))return false;
 if(k===3)return !roomSpots.crates.some(p=>slab(at(p),.36,.33))&&!slab(at({x:0,z:-4.1}),1.5,.25);
 if(round(at(roomSpots.comp),.42)||round(at(roomSpots.post[r.fault]),.24))return false;
 if(r.fault==='plug')return ![1,2,3].some(i=>round(at({x:4.55,z:roomSpots.cables[i]}),.34));
 return !roomSpots.stands.some(p=>round(at(p),r.fault==='name'?.34:.28))
}

// ---- A short look around. The camera glides from the trouble to the thing that fixes it, then back to the player.
let pan=null;
function startPan(r){
 if(still()||run.daily)return;const at=(x,z,focus,dist)=>({...vaultSpot({x,z},r.k),focus,dist}),c=roomSpots.comp,home={x:team[0].x,z:team[0].z,focus:1.12,dist:8.9};
 const stops={plug:[at(c.x-.3,c.z+.9,1,5),at(1.2,.2,.7,6),at(roomSpots.loose.x-.3,-.6,.9,6)],number:[at(-3.0,-3.2,1.4,5.6),at(-1.5,1.0,1,7)],name:[at(-3.0,-3.0,1.4,5.2),at(-.6,1.0,.9,7.4)]}[r.fault];
 pan={at:clock,time:stops.length*1.15+.7,stops:[...stops,home]};keys.clear()
}
function panView(){
 const p=pan,u=Math.min(p.stops.length-1.001,Math.max(0,(clock-p.at-.35)/1.15)),i=Math.floor(u),f=smooth(u-i,.25,1),a=p.stops[i],b=p.stops[i+1],mix=k=>a[k]+(b[k]-a[k])*f;
 Object.assign(cam,{x:mix('x'),z:mix('z'),c:1,s:0,angle:0,up:C(.5),down:S(.5),focus:mix('focus'),dist:mix('dist')});unit=height*1.11/cam.dist
}
