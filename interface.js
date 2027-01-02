// Use the campaign flags for guidance. Explicit journal pins always take priority.
function routeGoal(){
 const job=callGoal();if(job||indoors())return job;
 const field=skyGoal(team[0]);if(field)return field;
 const chosen=destination();
 if(chosen)return chosen;
 if(district(team[0].x,team[0].z)===1&&vaultFirst())return {...workshopRing,i:1,label:'Visit Mr. Cam’s Workshop'};
 if(district(team[0].x,team[0].z)===1&&!hasJourney())return {...camGuide,i:1,label:'Meet Mr. Cam'};
 if(progress.has('crown'))return null;
 const here=district(team[0].x,team[0].z);
 if(here===0&&lit(0))return {...bloomGoal(team[0]),label:'Return to Sunspire'};
 if(here!==1&&lit(here))return {...halls[here],label:'Return to Sunspire'};
 // Finish an island the player has started before sending them back to a boss.
 const started=here!==1&&(found(here)||progress.has('talk'+here));
 if(hallChallenge()&&!started)return hallGoal();
 const i=here!==1?here:outer.find(j=>!lit(j)&&(found(j)||progress.has("talk"+j)))??outer.find(j=>!lit(j));
 if(i==null)return null;
 if(i===0)return bloomGoal(team[0]);
 const [house,,,item]=sites[i];
 if(found(i)===2)return {...halls[i],i,label:'Light the beacon at '+house};
 if(!progress.has('talk'+i))return {...hosts[i],label:here===1?'Cross to '+districts[i]:'Meet '+hostName(i)};
 return {...relics.find(r=>r.i===i&&!progress.has(r.key)),label:'Collect '+item+' · '+found(i)+'/2'}
}
function setLabel(id,value){
 const node=$(id);if(node.textContent!==value)node.textContent=value
}
// Derive awards from one-time receipts, including milestones in older saves.
// Coins to spend are the ones earned, minus hats already bought at Sunspire Market.
const coinBalance=()=>coinsEarned()-coinsSpent();
// Coins from Beacon Desk shifts live in one save flag, capped so an edited save stays sensible.
function deskCoins(){
 const flag=[...progress].find(f=>f.startsWith('desk:'));
 try{const n=JSON.parse(flag.slice(5)).coins;return Number.isInteger(n)&&n>0?Math.min(n,99999):0}catch{return 0}
}
function coinsEarned(){
 let total=deskCoins()+(progress.has('winter-claimed')?150:0);
 for(const i of outer){
  if(lit(i)||progress.has('paid:lit'+i))total+=100;
  for(const k of [0,1])if(lit(i)||progress.has('find'+i+k)||progress.has('paid:find'+i+k))total+=10
 }
 return total
}
function objectiveMeter(target){
 const i=target?.i;
 const collecting=!target?.story&&!target?.task&&outer.includes(i)&&!lit(i)&&(target.petal||target.key||found(i)===2);
 let n=countLit(),max=4,label='Beacons';
 // A job in progress shows its own count.
 if(target?.call){
  [n,max,label]=callMeter()
 }else if(packing&&pin==='Seller'){n=packedCount();max=12;label='Peaches packed'}
 else if(loading&&pin==='Apprentice'){n=loading.round;max=cartPlan.length;label='Carts filled'}
 else if(gazing&&pin==='Astronomer'){n=gazing.done?skyTrips.length:gazing.trip;max=skyTrips.length;label='Sky signs'}
 else if(hopping&&pin==='Attendant'){n=hopping.done?5:hopping.step;max=5;label='Hops'}
 else if(collecting){
  n=found(i);max=2;label=i===0?'Bloomfall Petals':sites[i][3];
  if(n<2)setLabel('task',i===0?label:'Collect '+label);
  if(i!==0)setLabel('reward',n===2?'Both found · Light the beacon':'Follow the gold marker')
 }else if(target?.story){
  n=progress.has(target.story.clueKey)?1:0;max=2;label='Island story'
 }else if(target?.sky){n=target.sky-1;max=3;label='Skykeeper'}
 const bar=$('goalMeter');
 bar.max=max;bar.value=n;
 bar.setAttribute?.('aria-label',label);
 setLabel('goalCount',(max===4?'◆ ':'')+n+' / '+max);
 setLabel('coins',coinBalance()+' Coins')
}
let promptTarget=null;
function positionPrompt(near){
 const box=$('interactPrompt');
 promptTarget=null;box.hidden=true;
 if(!near||near.sky?.sky===2&&!skyReady())return;
 const p=near.basket||(near.crane?craneLever:near.scope?armSpot():near.hop?(hopping.held?team[0]:hopStart()):null)||near.person||near.story||near.sky||(near.guarded?meadowGuard:near.chest?sunChest:near.mentor?camGuide:near.otto?otto:near.market?marketSpot:near.shop?workshopRing:near.npc?keepers[near.i]:halls[near.i]);
 const [x,y,s]=project(p.x,p.z,near.basket?.95:near.crane?1.3:near.scope||near.hop?2.5:near.chest?1.2:near.person?near.person.h+.56:near.story?2.72:near.mentor?2.1:near.market?1.5:near.shop?1.2:near.npc||near.sky||near.guarded?1.65:2.45);
 if(!(s>0)||x<0||x>width)return;
 promptTarget=p;
 setLabel('promptVerb',near.verb);
 box.hidden=false;
 const margin=(box.offsetWidth||170)/2+8;
 box.style.left=Math.max(margin,Math.min(width-margin,x))+'px';
 box.style.top=Math.max(130,Math.min(height-92,y))+'px'
}
const retryHints={
 bonepup:'Echo Howl flashes pink. Dodge with Shift, then counter with J.',
 cogcritter:'Overclock flashes pink. Dodge with Shift, then counter with J.',
 shadowpuff:'Wait out Dusk Veil, then strike with J.',
 flufflelgolem:'Dodge Boulder Break, then counter with J.',
 gemmuncher:'Crystal Surge flashes pink. Dodge with Shift, then counter with J.',
 lanternwhisp:'Dodge the flames with Shift.',
 mistkitty:'Turn after Mist Step and counter with J.',
 puddleimp:'Undertow flashes pink. Dodge with Shift, then counter with J.',
 runturtle:'Wait for Shell Wall to fade before striking.',
 slimebun:'Dodge Spring Kick, then strike with J.',
 cuddlecrown:'Dodge Royal Drain to stop the heal.'
};
function showRetry(rival,level,fall){
 paused=true;keys.clear();cam.drag=null;
 $('retrySheet').hidden=false;
 setLabel('retryTip',fall?'Jump twice toward the center to recover.':level===1?'Jump over the ground wave with Space.':level===2?'Dodge the royal pulse with Shift.':retryHints[rival]||'Hold L to guard, then counter with J.');
 setLabel('retryFight',level?'Retry boss':'Retry battle');
 setLabel('retryLeave',level||savedPal()?'Return to Sunspire':'Main menu');
 behind(true);
 $('retryFight').focus?.()
}
$('retryFight').onclick=()=>{
 if(retryBoss)beginBoss(retryBoss);
 else enterArena()
};
$('retryLeave').onclick=()=>{
 // Without a partner there is no Adventure to return to yet, so keep the opening story.
 if(!retryBoss&&!savedPal()){reset(false);tour.focus?.();return}
 pick.value=savedPal()||pick.value;
 reset(true,true);reachIsland(1)
};
// After a win. Bosses keep their short celebration, so they only need Continue.
function showWin(bossWin){
 const show=(id,on)=>{$(id).hidden=!on};
 show('winAgain',!bossWin);show('winHome',!bossWin);show('winContinue',bossWin);show('winSunspire',!bossWin&&!!savedPal());
 $('winActions').className=still()?'calm':'';
 $('winActions').hidden=false;$(bossWin?'winContinue':'winAgain').focus?.()
}
$('winAgain').onclick=()=>enterArena();
$('winContinue').onclick=()=>endVictory();
$('endingCard').onclick=()=>endEnding();
$('winSunspire').onclick=()=>enterJourney(savedPal());
$('winHome').onclick=()=>{reset(false);tour.focus?.()};
// Tapping the prompt does the same as pressing E.
$('interactPrompt').onclick=()=>{if(playing&&exploring&&!paused&&!speaking&&clock>=doorAt)interact()};
// Keep Tab and screen readers inside an open panel.
function behind(open){
 for(const id of ['home','playbar','guide','winActions','ultimateAction'])$(id).inert=open
}
// Give focus back after a panel closes, but only to someone moving with Tab.
let tabbing=false,openedFrom=null;
globalThis.addEventListener?.('keydown',e=>{if(e.code==='Tab')tabbing=true},true);
globalThis.addEventListener?.('pointerdown',()=>{tabbing=false},true);
const rememberFocus=()=>{openedFrom=globalThis.document?.activeElement};
function returnFocus(){if(tabbing)openedFrom?.focus?.();openedFrom=null}
function guidePlayer(a,i,near){
 const target=routeGoal(),marker=$('waypoint');
 setLabel('region',trainerName(trainer)+' + '+adventureName(a.id)+'  /  '+(inVault()?'The Signal Vault':indoors()?'The Workshop':districts[i]));
 setLabel('task',target?.label||(progress.has('crown')?'Visit your neighbors':'All four beacons restored'));
 setLabel('reward',packing&&pin==='Seller'?packedCount()+' of 12 peaches packed':loading&&pin==='Apprentice'?'Cart '+(loading.round+1)+' of '+cartPlan.length:gazing&&pin==='Astronomer'?(gazing.done?'Full circle!':'Sky sign '+(gazing.trip+1)+' of '+skyTrips.length):hopping&&pin==='Attendant'?(hopping.done?'Both trips done!':'Trip '+(hopping.trip+1)+' of 2 · Count by '+hopTrips[hopping.trip].by+'s'):pin!==null?'Tracking · Q to change':target?.npc==='Lyra'?'Find the gold diamond':i===1&&target?.label.startsWith('Cross')?'Follow the gold arrow':i===1?'The Four Beacons':'Beacon reward · +10 boss charge');
 if(!target&&progress.has('crown'))setLabel('reward','Everyone has something new to say');
 if(target?.call)setLabel('reward',callHint());
 if(target?.hall)setLabel('reward',i===1?'Beacon Hall · E at the door':'Return to Sunspire Court');
 bloomGuide(a,target);
 if(target?.sky){
  setLabel('task','Skykeeper · '+names[target.id]);
  setLabel('reward',target.sky===1?'Calm · Walk close and press E':skyReady()?'Quiet · Press E to greet':'Shy · Hold C nearby to gain trust')
 }
 objectiveMeter(target);winterGuide(i,near);
 positionPrompt(near);
 const nearby=petalIndicator(a,target);
 // People already have a name tag in talking range.
 const tagged=hosts.some(p=>p.npc===target?.npc&&p.x===target.x)&&distance(a,target)<3.1;
 marker.className='';
 marker.hidden=!!promptTarget||!!target?.hunting||tagged||nearby||!target||distance(a,target)<(target.petal&&revealPetal?.7:1.3);
 if(greet||pan)marker.hidden=true;
 // Mr. Cam is about to speak, so the goal card does not ask the player to find him.
 $('guide').style.visibility=greet?'hidden':'';
 if(!marker.hidden){
  const [px,py]=project(target.x,target.z,target.h||1.96);
  const dx=target.x-a.x,dz=target.z-a.z;
  const side=dx*cam.c-dz*cam.s,along=dx*cam.s+dz*cam.c;
  const off=px<24||px>width-24||py<105||py>height-106;
  const angle=Math.atan2(along,side);
  const radius=Math.min(width*.39/Math.max(.01,Math.abs(C(angle))),height*.29/Math.max(.01,Math.abs(S(angle))));
  const [tx,ty]=project(a.x,a.z,a.y+1.86),[,feet]=project(a.x,a.z,a.y);
  const crowded=!off&&Math.abs(tx-px)<44&&py>ty-24&&py<feet+18;
  marker.style.left=(off?width/2+radius*C(angle):crowded?tx+(px<tx?-54:54):px)+'px';
  marker.style.top=(off?height/2+radius*S(angle):py+(still()?0:3*S(clock*3)))+'px';
  marker.style.transform='translate(-50%,-50%) rotate('+(off?angle:0)+'rad)';
  setLabel('waypoint',off?'➤':'◆');
  marker.className=off?'arrow':''
 }
 // Only offer a first-session nudge after a stationary pause.
 if(!countLit()&&!progress.has('talk0')&&pin===null&&!speaking&&!paused){
  if(!a.anchor||distance(a,a.anchor)>.2||a.anchor.verb!==near?.verb)
   a.anchor={x:a.x,z:a.z,verb:near?.verb,at:clock};
  if(clock-a.anchor.at>5&&!a.anchor.prompted&&clock>=until&&!retryBoss&&a.motion<.02){
   a.anchor.prompted=true;
   if(!near)say('W A S D to move · Follow the gold arrow',3)
  }
 }
 if(near?.guarded&&!target?.sky)setLabel('reward',progress.has('meadow-friend')?'Friendly · Rematch available':'Guarded · Optional friendly duel');
 if(target?.sky){
  const close=near?.sky;
  setLabel('hints',target.sky===1?(close?'Calm · Approach gently':'Follow the diamond to Bone Pup'):
   !close?'Hold C + move toward Mist Kitty':skyReady()?'Mist Kitty trusts you':quietSince===null?'Hold C · Let Mist Kitty settle':'Stay quiet…');
  return
 }
 setLabel('hints',packStatus(a)||oreStatus(a)||scopeStatus(a)||hopStatus(a)||(retryBoss?'Enter · Retry boss   /   Move to explore':a.sprinting?'Running · Release Shift to walk · Space to jump':'Shift + WASD Run · Tap Shift Dodge · Hold C Quiet Walk · Space Jump'))
}
const trainers=['hana','kai','leo','maya','sora','zuri'];
let trainer=trainers.find(n=>progress.has('trainer:'+n)),previewTrainer=trainer||trainers[0];
const trainerName=n=>n?n[0].toUpperCase()+n.slice(1):'You';
let previewStart=0;
function cycleTrainer(step){
 const n=trainers[(trainers.indexOf(previewTrainer)+step+trainers.length)%trainers.length];
 previewChoice(n);
}
$('priorTrainer').onclick=()=>cycleTrainer(-1);
$('nextTrainer').onclick=()=>cycleTrainer(1);
function previewChoice(n){
 previewStart=clock;
 setLabel('trainerLabel',trainerName(n));
 previewTrainer=n;
 for(const id of trainers)$('trainer-'+id).setAttribute?.('aria-pressed',String(id===n));
 setLabel('confirmTrainer','Play as '+trainerName(n)+'  →');
}
function trainerMenu(open){
 $('trainerCaption').hidden=$('trainers').hidden=!open;
 $('launchMenu').hidden=$('palRoster').hidden=$('prefs').hidden=open;
 $('cancelTrainer').hidden=!trainer;
 if(open)previewChoice(trainer||previewTrainer);
 else{
  setLabel('switchTrainer',trainerName(trainer)+'  ·  Change trainer');
  $('whoFace').src=$('trainer-'+trainer).querySelector?.('img')?.src||''
 }
}
for(const n of trainers)$('trainer-'+n).onclick=()=>previewChoice(n);
$('switchTrainer').onclick=()=>trainerMenu(true);
$('cancelTrainer').onclick=()=>trainerMenu(false);
$('confirmTrainer').onclick=()=>{
 if(trainer)progress.delete('trainer:'+trainer);
 trainer=previewTrainer;
 mark('trainer:'+trainer);
 trainerMenu(false);
 tour.focus?.()
};
function showMode(home){
 $('home').hidden=!home;
 $('prefs').textContent=home?'Settings':'Menu';
 $('retrySheet').hidden=$('interactPrompt').hidden=$('winActions').hidden=true;promptTarget=null;behind(false);
 $('coins').hidden=$('quests').hidden=$('guide').hidden=!exploring;
 $('waypoint').hidden=$('petalAlert').hidden=true;
 $('hints').hidden=home;
 $('tools').hidden=true;
 $('playbar').className=home?'':exploring?'explore':'duel';
 if(home){
  if(!openingStep)trainerMenu(!trainer);
  setLabel('tourLabel',hasJourney()?'Continue Adventure':'Start Adventure');
  setLabel('previewGoal',hasJourney()?(savedPal()?names[savedPal()]+' · ':'')+countLit()+' of 4 beacons restored':'Find your first Pal with Mr. Cam');
  $('changePal').hidden=!hasJourney()||!!openingStep;
  setLabel('palIndex',(hasJourney()?'Arena fighter':'Your DunPal')+'  ·  '+(ids.indexOf(pick.value)+1)+' / '+ids.length);
  setLabel('trait',abilities[pick.value][0]);
 }else if(!exploring)setLabel('hints','J  Strike   ·   K  Special   ·   L  Guard   ·   U  Ultimate   ·   Shift  Dodge')
}
function menu(open){
 if(open&&$('tools').hidden)rememberFocus();
 $('tools').hidden=!open;behind(open);paused=open;keys.clear();cam.drag=null;
 if(team[0]){team[0].strikeBuffer=0;team[0].shiftPress=null;team[0].ultimateQueued=false;ultimateControl()}
 if(!open){returnFocus();return}
 $('tools').querySelector?.('.sheet')?.scrollTo?.(0,0);
 $('resetPetals').hidden=!exploring||district(team[0].x,team[0].z)!==0;
 setLabel('resetPetals','Restart Bloomfall');
 $('restart').hidden=exploring||!$('home').hidden;
 $('returnHome').hidden=!$('home').hidden;
 const home=!$('home').hidden;
 $('tools').className=home?'home':'';
 $('preferences').open=home;
 setLabel('toolTitle',home?'Settings':playing?'Paused · Controls':'Match over');
 setLabel('resume',playing?(exploring?'Resume adventure':'Resume battle'):'Back');
 const rows=[['WASD','Move'],['Space','Double jump'],['C','Quiet walk']];
 if(exploring||home)rows.push(['Shift + move','Run'],['Tap Shift','Dodge'],['E','Interact'],['Q','Quests'],['M','Face workshop']);
 if(exploring&&team[0].id==='shadowpuff')rows.push(['P','Say hi to Shadow Puff']);
 if(!exploring&&!home)rows.push(['Shift','Dodge']);
 if(!exploring)rows.push(['J','Strike'],['K','Special'],['L','Hold to guard'],['U','Ultimate at 100%']);
 $('controlList').innerHTML=rows.map(([key,action])=>'<div><kbd>'+key+'</kbd>'+action+'</div>').join('')+
  (exploring?'':'<p>Release L to recharge guard. Collect ◆ for a full refill.</p><p>Gold flash: guard. Pink flash: dodge.</p>');
 $('resume').focus?.()
}

// Save messages. The note never pauses play. The card stops this tab while another one is in use.
const saveNotes={
 unsaved:'This browser is not saving your progress. You can keep playing, but it will be gone when you close this tab.',
 damaged:'We could not read your saved game, so this is a new start. We kept a copy of the old save in this browser. Ask an adult if you want help with it.',
 partial:'Part of your saved game could not be read. The rest is here, and we kept a copy of the old save in this browser.',
 locked:'We could not read your saved game or make a copy of it. We left it alone, so new progress will not be saved.'
};
function saveNote(kind){
 saveNews=kind;
 const note=$('saveNote');
 note.innerHTML='<span>'+saveNotes[kind]+'</span><button id="saveNoteOk">OK</button>';
 note.hidden=false;
 $('saveNoteOk').onclick=()=>{note.hidden=true}
}
if(saveNews)saveNote(saveNews);
function holdTab(){
 if(!keepsSaves())return;
 tabHeld=true;keys.clear();cam.drag=null;
 globalThis.DunPalsAudio?.ctx?.suspend?.();
 const card=$('tabCard');
 card.innerHTML='<h2 id="tabTitle">DunPals is open in another tab</h2><p>This tab is paused so the two games do not erase each other. Your newest save is safe.</p><p>Close this tab, or continue here from the newest save.</p><button id="tabContinue">Continue here</button>';
 card.oncancel=e=>e.preventDefault();
 card.onclose=()=>card.showModal?.();
 $('tabContinue').onclick=()=>{$('tabContinue').disabled=true;location.reload()};
 card.showModal?.()
}
globalThis.addEventListener?.('storage',e=>{
 if(e.key===null&&savedText!==null||e.key===saveKey&&e.newValue!==savedText)holdTab()
});
// Runs before the game's own key handler. Tab and Enter still reach the button.
globalThis.addEventListener?.('keydown',e=>{
 if(!tabHeld)return;
 e.stopImmediatePropagation();if(e.code==='Escape')e.preventDefault()
},true);

// Keep adventure choices in the existing save, independent of Arena picks.
let openingStep=null,previousPick,arenaPick,demo,storyStart=0;
const motionPreference=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
let reduceMotion=false;
try{reduceMotion=localStorage.getItem('dunpals-motion')==='reduced'}catch{}
const still=()=>reduceMotion||motionPreference?.matches;
function motionLabel(){setLabel('motion',reduceMotion?'Motion · Reduced':'Motion · System')}
motionLabel();
$('motion').onclick=()=>{
 reduceMotion=!reduceMotion;motionLabel();
 try{localStorage.setItem('dunpals-motion',reduceMotion?'reduced':'system')}catch{}
};
function enterJourney(id,resume=false){
 arenaPick=pick.value;pick.value=id;reset(true,true);
 if(resume&&!winterReplay&&resumeIsland!==1){
  travel(resumeIsland);
  guidePlayer(team[0],checkpoint,interaction(team[0]))
 }else if(!resume)reachIsland(1);
 tour.blur()
}
function chime(){
 if(!env.sound||!audioBus)return;
 const {ac,masterNode}=audioBus;
 for(const [delay,hz] of [[0,784],[.35,523]]){
  const t=ac.currentTime+delay,note=ac.createOscillator(),gain=ac.createGain();
  note.frequency.value=hz;gain.gain.setValueAtTime(.2,t);gain.gain.exponentialRampToValueAtTime(.001,t+.85);
  note.connect(gain);gain.connect(masterNode);note.start(t);note.stop(t+.9)
 }
}
function savedPal(){return ids.find(id=>progress.has('partner:'+id))}
function hasJourney(){
 return progress.has('talk1')||countLit()>0||outer.some(i=>found(i)||progress.has('talk'+i))
}
function startJourney(){
 callWaiting=null;
 tour.blur();
 previousPick=pick.value;
 if(hasJourney()){
  if(savedPal()){enterJourney(savedPal(),true);jobReminder()}else choosePartner();
  return
 }
 openingStep='warning';storyStart=clock;chime();
 reset(false);
 team[0]=fighter('lanternwhisp',0);
 team[0].x=team[0].yaw=0;
 renderOpening();$("advance").focus?.()
}
const palReactions={
 shadowpuff:'flutters in a circle',bonepup:'perks up and points',cogcritter:'clicks twice',
 runturtle:'nods toward the flowers',flufflelgolem:'gives a gentle stomp',gemmuncher:'sniffs out a sparkle',
 lanternwhisp:'glows brighter',mistkitty:'pounces softly',puddleimp:'splashes with delight',
 slimebun:'bounces twice',cuddlecrown:'gives a happy wiggle'
};
// A clean start for the next student. Sound, motion and graphics settings stay as they are.
function startFresh(){
 clearSave();
 progress.clear();winterReplay=false;
 trainer=undefined;previewTrainer=trainers[0];
 pin=arenaPick=demo=openingStep=null;round=0;pick.value=ids[0];
 searchKey=null;restoredAt=-Infinity;reviewWinter=false;
 resetHints();
 if(cam.classic)toggleCamera();
 reset(false);$('trainer-'+previewTrainer).focus?.()
}
$('newPlayer').onclick=()=>{
 const card=$('freshCard');
 setLabel('freshNote','This clears '+trainerName(trainer)+'’s trainer, Pals, beacons, badges and coins on this computer. It can’t be undone. Sound and graphics settings stay the same.');
 card.onkeydown=e=>e.stopPropagation();
 card.showModal();$('freshCancel').focus?.()
};
$('freshCancel').onclick=()=>$('freshCard').close();
$('freshStart').onclick=()=>{$('freshCard').close();startFresh()};
// The journal previews a name decoration. Closing it discards the preview.
const puffTags={plain:'',star:'★ ',moon:'☾ '};
const puffKey='tag:shadowpuff:';
function puffTag(){
 return progress.has(puffKey+'star')?'star':progress.has(puffKey+'moon')?'moon':'plain'
}
function adventureName(id){
 return (id==='shadowpuff'?puffTags[puffTag()]:'')+names[id]
}
function puffJournal(){
 return '<section id="puffCard"><small>YOUR PAL</small><strong id="puffName">'+adventureName('shadowpuff')+'</strong>'+
  '<fieldset><legend>Choose a name tag</legend>'+Object.keys(puffTags).map(tag=>
   '<label><input type="radio" name="puffTag" value="'+tag+'" '+(tag===puffTag()?'checked':'')+'><span>'+
   puffTags[tag]+tag[0].toUpperCase()+tag.slice(1)+'</span></label>').join('')+'</fieldset>'+
  '<button id="puffHello">Say hi · P</button><p>Say hi to keep the tag. Close to cancel.</p></section>'
}
function setupPuffJournal(){
 let choice=puffTag();
 $('puffCard').onchange=e=>{
  choice=e.target.value;
  setLabel('puffName',puffTags[choice]+names.shadowpuff)
 };
 $('puffHello').onclick=()=>{
  if(choice!==puffTag()){
   progress.delete(puffKey+puffTag());
   mark(puffKey+choice)
  }
  journal();greetPuff()
 }
}
function greetPuff(){
 palCue=clock;
 gameSound('hello');
 say(adventureName('shadowpuff')+(still()?' chirps a happy hello!':' does a happy twirl!'),2.6)
}
let palCue=-Infinity;
function companionReaction(a){
 const t=clock-palCue;
 if(still()||t<0||t>=.95)return a;
 const beat=S(Math.PI*t/.95),bounce=Math.abs(S(t*tau/.95));
 return {...a,y:a.y+beat*bounce*(a.id==='slimebun'?.44:.19),
  yaw:a.yaw+(a.id==='shadowpuff'?tau*t/.95:.4*beat*S(t*tau/.95)),motion:beat,phase:t*10}
}
const personalities={
 shadowpuff:'Playful trickster',bonepup:'Loyal scout',cogcritter:'Curious tinkerer',
 runturtle:'Steady protector',flufflelgolem:'Gentle giant',
 gemmuncher:'Treasure hunter',lanternwhisp:'Fearless guide',mistkitty:'Quiet explorer',
 puddleimp:'Mischief maker',slimebun:'Bouncy optimist',cuddlecrown:'Kindhearted friend'
};
function renderOpening(){
 const choosing=openingStep==='selection';
 $('opening').hidden=false;
 $('launchMenu').hidden=$('prefs').hidden=true;
 $('palRoster').hidden=!choosing;
 $('changePal').hidden=true;
 $('tryMove').hidden=$('styles').hidden=!choosing;
 setLabel('tryMove','Preview special');
 $('skipStory').hidden=choosing;
 setLabel('chapter',choosing?'Mr. Cam  /  Try a trail or browse all '+ids.length:openingStep==='warning'?'Bloomfall  /  Two fading chimes':'Mr. Cam  /  Sunspire Court');
 const [move,,,effect]=abilities[pick.value];
 setLabel('beat',choosing?names[pick.value]:openingStep==='warning'?'A light went out':'Welcome, '+trainerName(trainer)+'!');
 setLabel('line',choosing?move+' · '+effect+'.':openingStep==='warning'?'“Bone Pup and Mist Kitty are lost across the west bridge. Can you bring Bloomfall’s light back?”':'“I’m Mr. Cam. Pick a partner, then meet me in my workshop.”');
 setLabel('advance',choosing?'Adventure with '+names[pick.value]:openingStep==='warning'?'How can I help?':'Follow the tracks');
 if(choosing){
  setLabel('palIndex',personalities[pick.value]+'  ·  '+(ids.indexOf(pick.value)+1)+' / '+ids.length);
  setLabel('trait','Browse all '+ids.length)
 }
}
function refreshPal(){
 demo=null;
 reset(false);
 if(openingStep==='selection')renderOpening()
}
function choosePartner(){
 openingStep='selection';refreshPal();$('advance').focus?.()
}
function leaveOpening(){
 openingStep=null;demo=null;
 $('opening').hidden=true;
 $('launchMenu').hidden=$('prefs').hidden=$('palRoster').hidden=false;
 pick.value=previousPick;reset(false);tour.focus?.()
}
$('leaveStory').onclick=leaveOpening;
$('skipStory').onclick=choosePartner;
for(const [button,id] of [['quick','shadowpuff'],['tank','runturtle'],['gear','cogcritter']]){
 $(button).onclick=()=>{pick.value=id;refreshPal()}
}
$('advance').onclick=()=>{
 if(openingStep==='warning'){openingStep='request';renderOpening();return}
 if(openingStep==='request'){choosePartner();return}
 if(openingStep!=='selection')return;
 const selected=pick.value;
 const previous=savedPal();
 if(previous)progress.add('book:'+previous);
 for(const flag of progress)if(flag.startsWith('partner:'))progress.delete(flag);
 if(!hasJourney())progress.add('talk1');
 mark('partner:'+selected);
 if(musicEnabled)score.playStinger('newpal');
 leaveOpening();enterJourney(selected,true);
 palCue=clock;say(names[selected]+' joined you! '+(vaultFirst()?'Mr. Cam needs you in the workshop. Follow the gold marker.':progress.has('talk0')||found(0)?'Check your guide for the next step.':'Press A and follow the gold arrow west to the Orchard Seller.'),4);
 if(!still())$('guide').animate?.([{opacity:0,translate:'0 -12px'},{opacity:1,translate:'0 0'}],{duration:360,easing:'ease-out'})
};
$('changePal').onclick=()=>{
 previousPick=pick.value;pick.value=savedPal()||previousPick;choosePartner()
};

function openingCamera(narrow,focal){
 if(!$('trainers').hidden){
  unit=Math.min(width*(narrow?.24:.145),height*(narrow?.098:.207));
  Object.assign(cam,{up:1,down:0,x:narrow?0:-width*.221/unit,focus:1.45-height*(narrow?.316:.032)/unit,dist:22});
  return
 }
 if(openingStep==='request'){
  cam.focus=(narrow?1.34-height*.19/unit:1.42);
  return
 }
 if(openingStep!=='warning'&&!demo)return;
 if(openingStep==='warning'){
  const t=still()?1:Math.min(1,(clock-storyStart)/2.3);
  const glide=t*t*(3-2*t);
  unit=Math.min(width*.049,height*.079);
  cam.x=-13-12*glide-(narrow?0:width*.18/unit);
  cam.z=0;cam.up=C(.58);cam.down=S(.58);
  cam.focus=narrow?1-height*.17/unit:1;
 }else{
  const mix=demo.frame;
  unit+=(Math.min(width*.118,height*(narrow?.098:.135))-unit)*mix;
  cam.x=narrow?0:-width*(.23-.025*mix)/unit;
  cam.focus=narrow?1-height*(.17-.02*mix)/unit:1.06-.06*mix;
 }
 cam.dist=focal/unit
}
function drawOutage(){
 if(openingStep!=='warning')return;
 const [x,y]=project(halls[0].x,halls[0].z,3.6);
 const light=still()?0:Math.max(0,Math.min(1,(2.65-clock+storyStart)*1.6));
 ctx.save();ctx.textAlign='center';ctx.font='bold 14px system-ui';
 ctx.shadowBlur=16*light;ctx.shadowColor='#ffe68a';
 ellipse(x,y,13,13,'#192843','#fff4c7');
 ctx.globalAlpha=light;
 ellipse(x,y,13+8*light,13+8*light,'#ffdf73','#fff4c7');
 ctx.globalAlpha=1;
 ctx.fillStyle=light>.5?'#49301d':'#fff';ctx.fillText(light>.5?'✦':'×',x,y+5);
 ctx.restore()
}

// Both fighters belong only to the non-playing menu. Rebuild them on exit.
$('tryMove').onclick=()=>{
 if(openingStep!=='selection')return;
 const a=fighter(pick.value,0),b=fighter(pick.value==='slimebun'?'bonepup':'slimebun',1);
 a.x=0;b.x=a.id==='mistkitty'?0:1.16;a.yaw=Math.PI/2;b.yaw=-Math.PI/2;
 a.hp=a.id==='cuddlecrown'?32:0;b.guard=a.id==='flufflelgolem';
 team=[a,b];particles=[];demo={frame:0,rivalScale:0,elapsed:0,hit:false,returnHit:false};
 setLabel('tryMove','Replay special');
 setLabel('line',abilities[a.id][0]+' · '+abilities[a.id][3]+'.');
 if(still()){stepDemo(.43);stepDemo(.48)}
};
function stepDemo(dt){
 const [a,b]=team;
 demo.elapsed+=dt;
 const t=demo.elapsed, cat=a.id==='mistkitty',left=cat?-2.12:-1.16;
 const frame=demo.frame=still()?1:ramp(t,0,.39)*(1-ramp(t,2.12,2.65));
 demo.rivalScale=still()?1:ramp(t,.21,.41)*(1-ramp(t,1.94,2.15));
 if(!demo.hit)a.x=left*frame;
 for(const p of team)for(const key of ['attack','hit','veil','shell','burn','cd'])p[key]=Math.max(0,(p[key]||0)-dt);
 if(!demo.hit&&t>=.42){
  demo.hit=true;a.x=left;strike(a,b,1);particles=[];
  if(a.cast)Object.assign(a.cast,{duration:1.08,preview:true});
  a.attack=b.hit=0;
  const results={cuddlecrown:'Damage 32 → '+a.hp,gemmuncher:'Charge +'+Math.round(a.charge),
   flufflelgolem:'Guard broken',mistkitty:'Slipped behind the rival',cogcritter:'Ready again in '+a.cd+'s'};
  setLabel('line',abilities[a.id][0]+' · '+(results[a.id]||abilities[a.id][3])+'.')
 }
 if(!demo.returnHit&&t>=.89&&(a.veil||a.shell)){
  demo.returnHit=true;strike(b,a,0);particles=[];
  setLabel('line',a.veil?'Dusk Veil · Counterattack avoided.':'Shell Wall · Reduced knockback.')
 }
 if(still()){a.attack=b.attack=0;if(cat){a.x=2.12;b.yaw=1.25}return;}
 // Stage the reaction separately from the immediate combat calculation.
 const contact={lanternwhisp:.88,slimebun:.86,bonepup:.99,flufflelgolem:.68,mistkitty:.79}[a.id]??.74;
 const age=t-contact, pull=a.id==='puddleimp',kick=a.id==='slimebun';
 const recoil=ramp(age,0,pull?.56:.32)*(1-ramp(t,1.7,2.1));
 const arc=Math.min(1,Math.max(0,age/(kick?.84:.49)));
 b.hit=age<0?0:.19*(1-ramp(age,0,.24));
 b.x=cat?-.42*recoil:1.16+(pull?-.64:.52)*recoil;
 b.y=4*arc*(1-arc)*(kick?1.18:pull?0:.24);
 const cross=cat?ramp(t,.42,.8):0;
 a.x=(left+(cat?4.24*cross:0)-(a.id==='runturtle'?.24*ramp(t,.89,1.14):0))*frame;
 const idle=-.24+.22*S(clock*.95);
 a.yaw=idle+((1-2*cross)*1.26-idle)*frame;
 b.yaw=-1.25+2.5*cross;
 if(cat)a.y=1.48*S(Math.PI*cross);
 if(t>2.65)refreshPal()
}

// Bloomfall uses the existing collectible flags. Only the preferred route is saved.
const petalPaths=[
 {name:'West grove',hint:'Check the flower table west of Petal House',x:-27.1,z:-1.25},
 {name:'Southeast meadow',hint:'Follow the petals past the pond',x:-20,z:3.25}
];
const petalLawn={x:-24.55,z:-1.22};
let searchKey=null,searchSince=0,revealPetal=false,restoredAt=-Infinity,reacted=false;
function nextPetal(){
 const preferred=progress.has('meadow-first')?1:0;
 return progress.has('find0'+preferred)?1-preferred:preferred
}
function bloomGoal(a){
 const hall=halls[0],host=hosts[0];
 if(lit(0)||found(0)===2)return {...hall,i:0,z:hall.z+1.25,label:'Petal House',hint:lit(0)?'Beacon lit · E at the door to return':'Both petals found · E to restore'};
 if(!progress.has('talk0')){
  if(a.x>-7.2)return {...host,x:-7.6,z:0,label:'Cross to Bloomfall',hint:'Take the west bridge to meet the Orchard Seller'};
  return {...host,label:district(a.x,a.z)===0?'Meet the Orchard Seller':'Cross to Bloomfall',hint:'Find the Orchard Seller and Pip by the peach trees'}
 }
 const k=nextPetal(),path=petalPaths[k],r=relics[k];
 return {...r,...(revealPetal&&searchKey===r.key?{}:{x:path.x,z:path.z}),petal:true,label:path.name,hint:path.hint}
}
// The Orchard Seller asks. Pip turns to look the way you choose.
function askPetals(){
 const n=found(0),who=hosts[0];speaker=who;
 if(n===2){mark('talk0');return talk(who.npc,'You have both petals! Fit them into the two sockets at Petal House.',[])}
 function choose(k){
  if(k)progress.add('meadow-first');else progress.delete('meadow-first');
  mark('talk0');closeTalk();searchKey=null;
  const path=petalPaths[k],p=keepers[0];
  p.yaw=Math.atan2(path.x-p.x,path.z-p.z);
  say(who.npc+' · '+path.hint+'!',4)
 }
 const routes=n?[nextPetal()]:[0,1];
 const show=progress.has('talk0')?talk:storyTalk;
 show(who.npc,(n?'You found one! Let’s bring the other one home.':(helpedInVault('Seller')?vaultThanks.Seller+' ':'Welcome! ')+'Pip and I look after Bloomfall. Two little Pals are waiting for our light, but the wind scattered both beacon petals. Which way should we look first?'),
 routes.map(k=>[petalPaths[k].name,()=>choose(k)]))
}
function showPetal(){
 if(!exploring||paused||!routeGoal()?.petal)return;
 revealPetal=true;setLabel('showPetal','Following petal');$('showPetal').blur?.()
}
$('showPetal').onclick=showPetal;
function bloomGuide(a,target){
 const key=target?.petal?target.key:null;
 if(searchKey!==key){
  searchKey=key;searchSince=clock;reacted=revealPetal=false;
  setLabel('showPetal','H · Show me')
 }
 $('showPetal').hidden=!key;
 if(!target?.hint)return;
 const n=found(0);
 setLabel('reward',target.hint);
 if(!key)return;
 const d=distance(a,relics[nextPetal()]);
 if(d<3.6){
  $('showPetal').hidden=true;
  setLabel('reward',n?'One more petal · Walk into the bloom':'First petal · Walk into the bloom')
 }
 if(d<2.9&&!reacted){
  reacted=true;palCue=clock;say(names[a.id]+' '+(palReactions[a.id]||'looks up')+' · Petal nearby!',2.8)
 }
 if(!revealPetal&&clock-searchSince>=20)setLabel('showPetal','Need a clue? H · Show me')
}
// One continuous path, including at the loop boundary. Fade at both ends.
function petalPoint(path,r,t){
 const arc=S(Math.PI*t);
 return [path.x+(r.x-path.x)*t,path.z+(r.z-path.z)*t+.13*S(t*tau)*arc,
         .19+.42*t+.19*arc,arc]
}
function drawPetal(x,y,size,angle){
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);
 ctx.beginPath();ctx.moveTo(0,0);
 ctx.bezierCurveTo(-size,-size*.66,-size*.45,-size*1.6,0,-size*1.37);
 ctx.bezierCurveTo(size*.45,-size*1.6,size,-size*.66,0,0);
 ctx.fillStyle='#fff0df';ctx.fill();ctx.strokeStyle='#eb91a1';ctx.lineWidth=1;ctx.stroke();
 ctx.restore()
}
function flower(x,y,size){
 for(let j=0;j<5;j++)drawPetal(x,y,size,tau*j/5);
 ellipse(x,y,size*.39,size*.39,'#ffcb54')
}
function bloomTiming(){
 const age=still()?Infinity:clock-restoredAt;
 return {age,light:Math.min(1,Math.max(0,(age-.28)/.42))}
}
// Reuse the bundled Meshy PetalPatch mesh. Keep quest plants out of the
// collision index so collecting a flower never blocks the path to the door.
function bloomModels(){
 if(!exploring||distance(team[0],petalLawn)>14)return [];
 const models=[];
 if(!lit(0)){
  for(const r of relics){
   if(r.i!==0||progress.has(r.key)||distance(team[0],r)>6)continue;
   models.push(['PetalPatch',r.x,r.key==='find01'?.068:.015,r.z,.46,0])
  }
  return models
 }
 const {age}=bloomTiming();
 // Paired beds avoid the two returning Pals, mosaic and pond treads.
 const beds=[[-25.84,-.40],[-25.32,-1.96],[-25.33,-.15],[-24.68,-2.04],
  [-24.79,.19],[-23.97,-1.89],[-24.36,.66],[-23.38,-1.58],
  [-23.84,1.12],[-22.71,-1.47],[-23.14,1.43],[-22.04,-1.54]];
 for(let j=0;j<12;j++){
  if(env.low&&j%4>1)continue;
  const step=Math.floor(j/2);
  const t=Math.min(1,(age-.55-step*.17)/.55);
  if(t<=0)continue;
  // Stagger the two borders, keeping the footpath clear.
  const [x,z]=beds[j];
  const height=(.27+.08*C(j*4))*t*t*(3-2*t);
  models.push(['PetalPatch',x,-.01,z,height,j*2.4])
 }
 return models
}
function drawBloomfall(a){
 if(distance(a,petalLawn)>14)return;
 const h=halls[0],done=lit(0),{age,light}=bloomTiming();
 const [x,y,p]=project(h.x,h.z,2.65);
 // Show sockets only during the quest, beside a readable house label.
 if(p>0&&distance(a,h)<=5&&(done||found(0)||progress.has('talk0'))&&
    $('petalAlert').hidden&&y>120&&x>76&&x<width-76){
  for(let k=0;k<2;k++){
   const u=x+17*(k?1:-1);
   ellipse(u,y,14,14,'#162b49','#ffe09c');
   if(done||progress.has('find0'+k)){
    const pulse=done&&age<.45?S(Math.PI*age/.45):0;
    flower(u,y,7+1.3*pulse)
   }
  }
  if(done&&light>0){
   ctx.save();ctx.globalAlpha=light;ctx.shadowBlur=14*light;ctx.shadowColor='#ffdf73';
   ellipse(x,y-36,18,18,'#ffde6999','#fff2a5');
   ctx.fillStyle='#fff9c5';ctx.font='bold 23px system-ui';ctx.textAlign='center';ctx.fillText('✦',x,y-28);
   ctx.restore()
  }
 }
 if(done||!searchKey)return;
 const k=nextPetal(),path=petalPaths[k],r=relics[k];
 if(distance(a,r)>6)return;
 const phase=still()?.1:clock/2.6;
 ctx.save();
 for(let j=0;j<5;j++){
  const t=(phase+j/5)%1;
  const [px,pz,py,alpha]=petalPoint(path,r,t);
  const [u,v,s]=project(px,pz,py);
  if(s<=0)continue;
  ctx.globalAlpha=alpha;
  drawPetal(u,v,Math.min(7,s*.062),.6*S(t*tau))
 }
 ctx.restore()
}
// Off the walking lane, with a clear approach from the second petal.
const meadowGuard={x:-20.35,z:4.85,guest:true};
function meadowVisitor(a){
 // The dialogue renderer identifies the speaker by object identity.
 if(conversationFocus?.p.guest&&conversationFocus.p.id==='runturtle')return [conversationFocus.p];
 const d=distance(a,meadowGuard);
 if(d>11)return [];
 const friendly=progress.has('meadow-friend');
 return [{...fighter('runturtle',0),...meadowGuard,y:marketHeight(meadowGuard.x,meadowGuard.z),
   guard:!friendly&&d<2.6,yaw:d<3?Math.atan2(a.x-meadowGuard.x,a.z-meadowGuard.z):-.6,
   phase:clock*4,motion:still()?0:friendly?.42:.08}]
}
function returningPals(){
 if(!lit(0)||distance(team[0],petalLawn)>9)return [];
 const quiet=still();
 return ['mistkitty','bonepup'].map((id,j)=>{
  const t=quiet?1:Math.min(1,Math.max(0,(clock-restoredAt-.4-j*.42)/2.9));
  const u=t*t*(3-2*t),stride=S(Math.PI*t);
  // The two Pals slow into their own places beside the road, never on it, and turn toward the player.
  const x=-20.7-(3.05-j*.9)*u,z=-.8+j*.5-(1.75-j*.35)*u+.14*S(t*tau);
  const yaw=-Math.PI/2+(1.15-j*.28)*Math.max(0,(t-.7)/.3);
  const greeting=skyActive&&j===(progress.has('sky-calm')?0:1)&&distance(team[0],{x,z})<2;
  const nearby=distance(team[0],{x,z})<2.6;
  const alert=nearby&&j===0&&!down('KeyC')&&!trust&&!progress.has('sky-shy');
  const face=greeting||nearby?Math.atan2(team[0].x-x,team[0].z-z):yaw;
  const hop=!quiet&&skyBounce.id===id ? .15*Math.max(0,S(Math.PI*Math.min(1,(clock-skyBounce.at)/.46))):0;
  return {...fighter(id,0),x,z,y:hop+(!quiet&&nearby&&j===1?.065*Math.max(0,S(clock*4)):0)+.065*Math.abs(S(u*19))*stride,yaw:face+(alert?1.12:0),phase:u*19,motion:stride,guest:true}
 })
}

function petalIndicator(a,target){
 const alert=$('petalAlert');
 const petal=!target?.story&&!lit(0)&&relics.find(r=>r.i===0&&!progress.has(r.key)&&distance(a,r)<3.6);
 alert.hidden=!petal;
 if(!petal)return false;
 const [x,y]=project(petal.x,petal.z,.68);
 // Keep the pickup visible even when projected just beneath the HUD.
 const below=y<170;
 const [trainerX,trainerY]=project(a.x,a.z,a.y+1.82);
 // Nudge the card sideways when its edge would cover the trainer tag.
 const close=Math.abs(x-trainerX)<115&&Math.abs(y+(below?49:-49)-trainerY)<41;
 const left=Math.max(88,Math.min(width-88,x+(close?(x<trainerX?-57:57):0)));
 alert.style.setProperty?.('--tip',Math.max(-58,Math.min(58,x-left))+'px');
 alert.className=below?'below':'';
 alert.style.left=left+'px';
 alert.style.top=(below?Math.max(105,y+24):Math.min(height-86,y-24))+'px';
 return true
}
$('resetPetals').onclick=()=>{
 if($('resetPetals').textContent==='Restart Bloomfall'){
  setLabel('resetPetals','Confirm reset of petals and Bloomfall beacon');
  return
 }
 for(const key of ['find00','find01','lit0'])if(progress.has(key)||lit(0))progress.add('paid:'+key);
 for(const id of bookIds())progress.add('book:'+id);
 if(keeperMet(0))progress.add('keeper:'+sites[0][2]);
 for(const key of ['sky-calm','sky-shy','sky-pass','talk0','find00','find01','meadow-first','lit0'])progress.delete(key);
 mark('talk1');
 restoredAt=-Infinity;searchKey=null;pin=0;
 menu(false);
 if(exploring)reset(true,true);else enterJourney(savedPal()||pick.value);
 const a=team[0];
 a.x=cx=-25.55;a.z=cz=-.77;reachIsland(0);
 guidePlayer(a,0,interaction(a));
 say('Bloomfall restarted · Talk to the Orchard Seller or follow the flowers.',3)
};

// Only completed steps persist. Returning to Pip's practice resumes the next one.
let skyActive=false,quietSince=null,trust=false,skyBounce={};
function stopSky(){skyActive=false;quietSince=null;trust=false;skyBounce={}}
function skyGoal(a){
 if(!skyActive||!exploring)return null;
 const shy=progress.has('sky-calm'),pal=returningPals()[shy?0:1];
 return pal&&{...pal,sky:shy?2:1,label:'Greet '+names[pal.id]}
}
function skyReady(){return trust}
function watchSky(a){
 if(!skyActive)return;
 const g=skyGoal(a);
 if(!g){stopSky();return}
 if(g.sky!==2||distance(a,g)>=1.55||a.y>=.2||a.dodge||a.sprinting){
  quietSince=null;trust=false;return
 }
 if(!down('KeyC')){quietSince=null;return}
 quietSince??=clock;
 if(clock-quietSince>=.65)trust=true
}
function greetSky(g){
 if(g.sky===2&&!skyReady()){say('Hold C beside Mist Kitty, then press E to greet her.',4);return}
 logPal(g.id);
 skyBounce={id:g.id,at:clock};
 mark(g.sky===1?'sky-calm':'sky-shy');gameSound('item');
 if(g.sky===1)say('Bone Pup bounds up to you! Mist Kitty prefers quiet footsteps.',3);
 else {stopSky();speaker=hosts[0];talk(speaker.npc,'Mist Kitty trusts you! Now help '+names[team[0].id]+' land one special on the practice dummy.',[
  ['Practice · Step 3',()=>{closeTalk();startPractice(true)}],
  ['Finish later',closeTalk]])}
}
$('skyStart').onclick=()=>{
 if(!prizeOpen)return;
 closePrize();
 if(progress.has('sky-shy'))return startPractice(true);
 skyActive=true;quietSince=null;
 say(progress.has('sky-calm')?'Hold C near Mist Kitty.':'Greet Bone Pup first. Follow the diamond.',3)
};

// Practice swaps in two temporary fighters and never calls the campaign or KO loops.
let trialState=null,rewardAt=null,prizeOpen=false;
function beaconCharge(){return countLit()*10+(progress.has('sun-chest')?5:0)+(progress.has('winter-claimed')?10:0)}
function offerCharge(result=null,skyResult=false){
 stopSky();
 const passed=progress.has('sky-pass');
 setLabel('sparStart','Friendly duel · First to 3');
 $('skyStart').hidden=passed;
 setLabel('skyStart',progress.has('sky-shy')?'Skykeeper 3/3 · Land a special':progress.has('sky-calm')?'Skykeeper 2/3 · Meet Mist Kitty':'Skykeeper Trial · Meet the Pals');
 rewardAt=null;prizeOpen=paused=true;keys.clear();cam.drag=null;behind(true);
 $('prize').hidden=false;
 setLabel('prizeCount','PETAL HOUSE   /   '+countLit()+' OF 4 BEACONS');
 setLabel('prizeTitle',result?(skyResult?(passed?'Skykeeper Trial passed!':'One step left'):'Practice complete'):'Bloomfall restored!');
 setLabel('prizeNote',result?result:'Pip and the little Pals are home. This beacon adds 10 points to your ultimate meter in boss battles.');
 setLabel('prizePoints',(passed?'Skykeeper ◆ ':'')+beaconCharge()+' starting charge');
 setLabel('prizeHelp',skyResult&&!passed?'Choose Skykeeper 3/3 to try again.':result?objective():passed?'Try a special on the training dummy. No lives or shields at risk.':'Next: meet Pip’s little Pals in the Skykeeper Trial.');
 setLabel('practiceStart',skyResult?'Free practice · 20s':result?'Try again · 20s':'Try my charge · 20s');
 $('practiceClass').hidden=progress.has('shield-v1');
 $(passed?'practiceStart':'skyStart').focus?.()
}
function closePrize(){
 $('prize').hidden=true;prizeOpen=paused=false;keys.clear();msg.textContent='';behind(false);
}
$('practiceBack').onclick=()=>{closePrize();say('Use the Petal House door to return to Sunspire.',3)};
$('practiceClass').onclick=()=>{closePrize();pin='class';say('Mr. Cam · Follow the marker to code your Emergency Shield.',4)};
$('practiceStart').onclick=()=>{
 if(!prizeOpen)return;
 closePrize();
 startPractice(false)
};
$('sparStart').onclick=()=>{
 if(!prizeOpen)return;
 closePrize();startPractice(false,true)
};
function startPractice(sky,spar=false,meadow=false){
 stopSky();
 const bonus=beaconCharge();
 trialState={sky,spar,meadow,roundTime:0,score:0,rival:0,team,cam:{...cam},cx,cz,particles,bonus,seconds:20,hits:0,earned:0,ultimates:0};
 team=[fighter(team[0].id,0),fighter(meadow?'runturtle':spar&&team[0].id==='slimebun'?'bonepup':'slimebun',1)];
 Object.assign(team[0],{x:-1.05,yaw:Math.PI/2,charge:bonus});
 team[1].x=1.05;team[1].yaw=-Math.PI/2;
 $('trialGuard').hidden=!spar;$('trialU').hidden=false;
 $('trialBonus').style.width='0%';$('trialEarned').style.width='0%';
 cx=cz=0;particles=[];exploring=false;cam.classic=false;
 $('trial').hidden=false;trialHUD()
};
function trialHUD(){
 const t=trialState,a=team[0],charge=Math.floor(a.charge),start=t.ultimates?0:t.bonus;
 if(t.spar){
  const b=team[1],counter=t.roundTime>=2.4;
  $('trialU').disabled=charge<100||!counter||!!t.feedback||a.guard;
  setLabel('trialU',charge>=100?'U · Ultimate ready':'U · Ultimate '+charge+'%');
  setLabel('trialTime','FRIENDLY DUEL   /   FIRST TO 3'+(t.rounds>=5?'   /   ROUND '+(t.rounds+1)+' OF '+duelRounds:''));
  setLabel('trialStats',names[a.id]+'  '+t.score+'  ·  '+t.rival+'  '+names[b.id]);
  setLabel('trialTip',t.feedback|| (counter?(a.guard&&charge<100?'Let go of L, then press J or K to counter':charge>=100?'Release L and press U for your ultimate!':'Counter with J or K · +50 ultimate charge'):a.guard?'Guard up · Wait for the hit':'Incoming! Hold L or tap Guard'));
  $('trialBonus').style.width=(counter?0:t.roundTime*100/2.4)+'%';
  $('trialEarned').style.width=(counter&&!t.feedback?(4.6-t.roundTime)*100/2.2:0)+'%';
  $('trialJ').disabled=$('trialK').disabled=!counter||!!t.feedback||a.guard;
  $('trialGuard').disabled=counter||!!t.feedback;
  setLabel('trialK','K · Special');setLabel('trialExit','Exit · Esc');return
 }
 setLabel('trialExit',t.passed?'See badge · Esc':'Exit · Esc');
 setLabel('trialTime',(t.sky?'SKYKEEPER 3/3   /   ':'TRAINING   /   ')+Math.ceil(t.seconds)+'s');
 setLabel('trialStats',t.bonus+' start  ·  +'+t.earned+' earned  ·  '+charge+'/100 now');
 $('trialBonus').style.width=start+'%';$('trialEarned').style.width=(charge-start)+'%';
 const busy=a.cd>0;
 $('trialJ').disabled=$('trialK').disabled=busy;
 $('trialU').disabled=charge<100;
 setLabel('trialU',a.ultimateQueued?'U · Queued':charge>=100?'U · Ultimate ready':'U · Ultimate '+charge+'%');
 setLabel('trialK',busy?'Wait '+a.cd.toFixed(1)+'s':'K · Special');
 setLabel('trialTip',t.sky?(t.passed?'Special landed! Trial passed · Esc to return':'Target: training dummy · K to use '+abilities[a.id][0]):charge===100?'Full charge! Press U to unleash your ultimate.':t.ultimates?'Ultimate landed! Try another before time runs out.':t.hits?'Hit '+t.hits+'  ·  '+(100-charge)+' more charge to unlock U.':'Press K to try '+abilities[a.id][0]+'.')
}
function practiceHit(type){
 if(!trialState)return;
 const [a,b]=team,t=trialState;
 if(t.spar&&(t.feedback||t.roundTime<2.4||down('KeyL')||a.guard))return;
 if(type===2&&a.charge<100)return;
 if(a.cd>0){if(type===2)a.ultimateQueued=true;return}
 a.ultimateQueued=false;
 b.hp=0;
 const before=Math.floor(a.charge);
 strike(a,b,type);
 if(!b.hp)return;
 if(t.sky&&type===1&&!t.passed){
  mark('sky-pass');mark('scout-pin');t.passed=true;t.celebrate=.65;gameSound('quest')
 }
 if(t.spar){if(type!==2)a.charge=Math.min(100,before+50);t.score++;t.feedback=type===2?'Ultimate landed!':'Counter landed!';t.roundTime=4.6}
 t.hits++;if(type===2)t.ultimates++;
 t.earned+=Math.floor(a.charge)-(type===2?0:before);
 trialHUD()
}
function endTrial(timeout=false){
 if(!trialState)return;
 const t=trialState;
 team=t.team;particles=t.particles;cx=t.cx;cz=t.cz;Object.assign(cam,t.cam);
 trialState=null;exploring=true;keys.clear();$('trial').hidden=true;
 hud();guidePlayer(team[0],district(cx,cz),interaction(team[0]));
 const result=t.sky?(t.passed?'You earned your Skykeeper badge with '+names[team[0].id]+'!':'Press K to land a special. Steps 1 and 2 are saved.'):t.hits+(t.hits===1?' hit':' hits')+' · +'+t.earned+' charge earned · '+t.ultimates+(t.ultimates===1?' ultimate':' ultimates');
 if(t.spar&&!timeout){say('Friendly duel ended · No lives spent.',2);return}
 if(t.meadow&&timeout){
  if(t.score===3)mark('meadow-friend');
  view(0);render();
  talk(turtleTitle,t.score+' to '+t.rival+' · '+(t.score===3?'You earned the Meadow Friend badge! The turtle lowers its guard.':'Guard first, then release L and counter with J or K. Your adventure is safe.'),
   [['Rematch',()=>{closeTalk();startPractice(false,true,true)}],['Keep exploring',closeTalk]]);
  return
 }
 if(t.spar&&timeout){
  offerCharge(t.score===3?'Nice counters! No lives spent.':'Guard the hit, then release L and strike.');
  setLabel('prizeTitle',t.score===3?'Friendly win!':'Good practice!');
  setLabel('prizePoints',t.score+' to '+t.rival);setLabel('sparStart','Rematch · First to 3');
  setLabel('practiceStart','Dummy practice · 20s');$('sparStart').focus?.();return
 }
 if(t.passed&&!progress.has('scout-shown')&&$('winterCard')?.showModal)return;
 if(timeout||t.passed)offerCharge(result,t.sky);else say(result,3)
}
$('trialGuard').onclick=()=>{if(trialState?.spar&&trialState.roundTime<2.4)trialState.block=true};
// A duel ends after this many rounds, even if nobody reaches three points.
const duelRounds=8;
function stepSpar(t,a,b,dt){
 const prev=t.roundTime;t.roundTime+=Math.min(dt,.1);
 a.guard=!!(down('KeyL')||t.block);
 b.tell=t.roundTime<2.4?t.roundTime/2.4:0;
 const retreat=t.feedback?Math.min(1,(t.roundTime-4.6)/1.2):0;
 b.x=1.05+(still()?0:.44*(t.roundTime<2.4?1-b.tell:retreat));
 b.motion=still()?0:b.tell;b.phase=clock*7;
 if(prev<2.4&&t.roundTime>=2.4){
  b.attack=.23;b.move=0;b.range=2.5;b.tell=0;t.block=false;
  if(a.guard){gameSound('block');a.guard=down('KeyL')}
  else {a.hit=.26;t.rival++;t.feedback='Point to '+names[b.id]+' · Guard before the hit';t.roundTime=4.6;gameSound('impact')}
 }
 if(!t.feedback&&t.roundTime>=4.6)t.feedback=a.guard?'Good guard! Next time, let go of L and press J or K.':'Guarded! Counter with J or K next time.';
 if(t.roundTime>=5.8){
  t.rounds=(t.rounds||0)+1;
  if(t.score>=3||t.rival>=3||t.rounds>=duelRounds)return endTrial(true);
  t.roundTime=0;t.feedback='';b.hp=0;b.tell=0
 }
 trialHUD()
}
function stepTrial(dt){
 const t=trialState,[a,b]=team;
 t.seconds=Math.max(0,t.seconds-dt);
 for(const p of team)for(const key of ['attack','hit','veil','shell','burn','cd'])p[key]=Math.max(0,(p[key]||0)-dt);
 for(const q of particles){q.x+=q.dx*dt;q.y+=q.dy*dt;q.t-=dt}
 if(particles.length)particles=particles.filter(q=>q.t>0);
 if(t.sky&&t.passed&&(t.celebrate-=dt)<=0)return endTrial();
 if(t.spar)return stepSpar(t,a,b,dt);
 if(a.ultimateQueued&&!a.cd)practiceHit(2);
 trialHUD();
 if(!t.seconds)endTrial(true)
}
for(const [i,key] of ['J','K','U'].entries())$('trial'+key).onclick=()=>practiceHit(i);
$('trialExit').onclick=()=>endTrial();

// Have the Pal follow the trainer’s path around corners and across narrow bridges.
let escort;
const companionGap=.86;
// World distance per stride, from an easy walk to full pursuit. Bounded
// phase keeps the gait continuous across speed changes and corners.
const followStride={
 bonepup:[1.08,1.57],runturtle:[.73,1.04],mistkitty:[.95,1.28],
 gemmuncher:[.89,1.24],slimebun:[.98,1.37],puddleimp:[.83,1.16],
 cogcritter:[.94,1.29],flufflelgolem:[1.02,1.45],cuddlecrown:[.96,1.34],
 shadowpuff:[1.44,2.1],lanternwhisp:[1.64,2.35]
};
function faceTrail(p,target,dt,rate){
 const delta=Math.atan2(target.x-p.x,target.z-p.z)-p.yaw;
 const angle=Math.atan2(Math.sin(delta),Math.cos(delta));
 const turn=Math.max(-9*dt,Math.min(9*dt,angle*(1-Math.exp(-rate*dt))));
 p.yaw+=turn;
 const bank=turn/Math.max(.0001,9*dt);
 p.bank=(p.bank||0)+(bank-(p.bank||0))*(1-Math.exp(-11*dt))
}
// Yield to actual travel after wall sliding. Only the companion moves aside.
function yieldToTrainer(p,a,dx,dz){
 const step=Math.hypot(dx,dz);
 if(!step||p.hop)return;
 const u=dx/step,v=dz/step,x=p.x-a.x,z=p.z-a.z;
 const ahead=x*u+z*v,side=z*u-x*v;
 const lane=companionGap+.09;
 if(ahead<=0||ahead>1.55||Math.abs(side)>=lane)return;
 p.path.length=0;p.speed=0;
 const free=q=>ground(q.x,q.z)&&openLine(p,q,.32);
 // Commit to the nearer shoulder so a second turn cannot pull the Pal
 // straight through the trainer. Probe the full sidestep before starting.
 const sign=side<0?-1:1;
 for(const dir of [sign,-sign]){
  if(dir!==sign&&Math.abs(side)>.08)break;
  const shift=dir*lane-side;
  if(!free({x:p.x-v*shift,z:p.z+u*shift}))continue;
  // A late sidestep after landing needs enough lateral clearance this frame.
  const clearance=Math.sqrt(Math.max(0,companionGap**2-ahead**2));
  const travel=Math.min(Math.abs(shift),Math.max(step*1.16,clearance-dir*side));
  p.x-=v*dir*travel;p.z+=u*dir*travel;
  p.sidestep=(p.sidestep||0)+travel;
  return
 }
 // On a single-file crossing, vault back along the clear approach.
 for(const back of [1.18,.92]){
  const target={x:a.x-u*back,z:a.z-v*back};
  if(!free(target))continue;
  p.hop={x:p.x,z:p.z,target,t:0};return
 }
}
function followPal(a,dt){
 if(!trainer)return;
 if(!escort||distance(escort,a)>10){
  escort=null;
  for(const [dx,dz] of [[-1.05,1.05],[1.05,1.05],[0,-1.3],[0,1.3]]){
   const x=a.x+dx,z=a.z+dz;
   if(ground(x,z)&&clearPath(x,z,.32)&&openLine(a,{x,z},.22)){
    escort={x,z,yaw:Math.atan2(-dx,-dz),stride:0,walk:0,speed:0,path:[]};break
   }
  }
 }
 const p=escort;
 if(!p)return;
 if(p.hop){
  const h=p.hop;
  // A second reversal may put the trainer on the landing spot. Retrace
  // the same clear arc toward the far end instead of landing inside them.
  const landing=h.reverse?h:h.target,other=h.reverse?h.target:h;
  if(distance(a,landing)<companionGap+.15&&distance(a,other)>1.18)h.reverse=!h.reverse;
  const t=h.t=Math.max(0,Math.min(1,h.t+(h.reverse?-dt:dt)/.46));
  p.x=h.x+(h.target.x-h.x)*t;p.z=h.z+(h.target.z-h.z)*t;
  p.lift=2.12*4*t*(1-t);
  // Keep the takeoff stride briefly and turn to face the trainer before touchdown.
  p.walk*=Math.exp(-dt*12);p.sidestep=0;p.landing=0;
  p.pitch=(h.reverse?-1:1)*(2*t-1)*p.lift*.13;
  faceTrail(p,Math.abs(t-.5)<.12?landing:a,dt,15);
  if(t===1||t===0){p.hop=null;p.landing=.22}
  return
 }
 // Drop stale footprints when the Pal doubles back past the trainer.
 if(distance(p,a)<1.1&&openLine(p,a,.22))p.path.length=0;
 const end=p.path.at(-1)||p;
 if(distance(end,a)>.09&&ground(a.x,a.z))p.path.push({x:a.x,z:a.z});
 // Track remaining trail length instead of switching between zero and full speed.
 let remaining=0,prev=p;
 for(const point of p.path){remaining+=distance(prev,point);prev=point}
 const gap=Math.max(0,remaining-1.28);
 // Ease into a brisk walk. Keep a small reserve for catching up after a dodge.
 const speed=Math.min(3.45,Math.sqrt(20*gap),gap*6);
 p.speed+=Math.max(-12*dt,Math.min(9*dt,speed-p.speed));
 let moved=p.sidestep||0,budget=Math.min(gap,dt*p.speed);
 p.sidestep=0;
 while(p.path.length&&budget>0){
  const target=p.path[0],d=distance(p,target);
  if(d<.00001){p.path.shift();continue}
  const step=Math.min(d,budget);
  const x=p.x+(target.x-p.x)*step/d,z=p.z+(target.z-p.z)*step/d;
  // A looping trail can cross the trainer even when its remaining length is long.
  const nextGap=Math.hypot(x-a.x,z-a.z);
  if(nextGap<companionGap&&nextGap<distance(p,a)){
   p.path.length=0;p.speed=0;break
  }
  p.x=x;p.z=z;
  budget-=step;moved+=step;
  if(step===d)p.path.shift()
 }
 p.landing=Math.max(0,(p.landing||0)-dt);
 // Look around a bend while moving, then face the trainer even after a sidestep.
 const moving=moved>.0001;
 faceTrail(p,moving?(p.path[1]||p.path[0]||a):a,dt,moving?14:7);
 const run=Math.min(1,Math.max(0,(p.speed-1.55)/1.45));
 const [walkLength,runLength]=followStride[a.id]||[1.26,1.78];
 p.stride=(p.stride+moved*2*Math.PI/(walkLength+(runLength-walkLength)*run))%(2*Math.PI);
 p.walk+=(Math.min(1,moved/Math.max(dt,.00001))*(.7+.3*run)-p.walk)*(1-Math.exp(-18*dt))
}

// The roster has its own lighting so an Adventure storm can't obscure faces.
function renderTrainerStage(){
 const id=previewTrainer,i=trainers.indexOf(id),t=still()?0:clock;
 // Until this trainer has arrived the stage waits, then the entrance plays from its start.
 if(!studioAssets[id].texture)previewStart=clock;
 const age=still()?2:Math.max(0,t-previewStart),p=Math.min(1,age/1.16);
 const beat=Math.sin(Math.PI*p)**2,tilt=Math.sin(2*Math.PI*p)*Math.sin(Math.PI*p);
 const [x,y]=project(0,0),r=unit*1.39,mid=y-r;
 const hue=['#4e9889','#4296b0','#cb8542','#c57484','#547fc6','#a173ae'][i];
 const gradient=bg.createLinearGradient(0,0,width,height*.34);
 gradient.addColorStop(0,'#091d38');gradient.addColorStop(.56,'#163c5a');gradient.addColorStop(1,hue);
 bg.fillStyle=gradient;bg.fillRect(0,0,width,height);
 bg.save();bg.translate(x,mid);
 function circle(radius,line,fill){
  bg.beginPath();bg.arc(0,0,radius,0,tau);
  if(fill){bg.fillStyle=fill;bg.fill()}
  bg.strokeStyle=line;bg.stroke()
 }
 circle(r*1.08,'#ffffff4a','#ffffff12');circle(r*1.15,'#ffffff40');
 for(let k=0;k<48;k++){
  bg.rotate(tau/48);bg.fillStyle=k%6?'#ffffff57':'#ffe499';
  bg.fillRect(-1,r*1.1,2,r*(k%6?.021:.054))
 }
 for(let k=0;k<12;k++){
  const a=k*2.4+t*.036,rad=r*(.65+.36*(k%3)+beat*.17);
  bg.save();bg.translate(rad*C(a),rad*S(a));bg.rotate(.785);
  bg.fillStyle=k%2?'#fff3bd':'#cafffa';const size=3+beat*4+S(t*2+k);
  bg.fillRect(-size/2,-size/2,size,size);bg.restore()
 }
 bg.beginPath();bg.ellipse(0,r,unit*.84,unit*.104,0,0,tau);bg.fillStyle='#041d3966';bg.fill();bg.restore();
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.uniform2f(u('size'),2*unit/width,2*unit/height);
 gl.uniform4f(u('axes'),1,0,1,0);gl.uniform2f(u('lens'),cam.focus,cam.dist);
 gl.uniform3f(u('illumination'),1.12,1.09,1.06);gl.uniform3f(u('sunDir'),-.4,.53,.75);
 for(const key of ['land','hallMesh'])gl.uniform1i(u(key),0);
 gl.uniform1i(u('actor'),1);
 const yaw=.11*S(t*.9)+[.46,-.64,.7,-.38,.42,-.75][i]*tilt;
 const hop=[.045,.17,.09,.12,0,.06][i]*beat;
 lab.showHuman(id,0,0,2.85,t,yaw,hop,0,0,0,{id,age,beat,tilt})
}

// Winter progress is derived from the existing guest flags. Each reward has one durable receipt.
function winterCount(){return ['Noelle','Nick','Holly'].filter(n=>progress.has('met'+n)).length}
function winterGuide(i,near){
 const el=$('winterStrip');
 if(!el)return;
 const names=['Noelle','Nick','Holly'],n=winterCount();
 el.hidden=!(people.some(p=>p.id==='Holly')&&(i===4||names.includes(pin)||names.includes(near?.person?.id)||n>0&&!progress.has('winter-claimed')));
 if(el.hidden)return;
 const claimed=progress.has('winter-claimed');
 const state=names.map(k=>Number(progress.has('met'+k))).join('')+Number(claimed);
 if(el.festivalState===state)return;
 el.festivalState=state;
 const guests=names.map(k=>{
  const done=progress.has('met'+k);
  return '<li class="'+(done?'done':'pending')+'" aria-label="'+k+(done?' complete':' pending')+'">'+k+'</li>'
 }).join('');
 el.innerHTML='<header><strong>Winter Festival</strong><output>'+n+'/3</output></header>'+
  '<ul>'+guests+'</ul>'+(n===3?'<footer>'+(claimed?'Badge earned':'Badge ready')+'</footer>':'')
}
// The festival counts toward the demo only while its hosts are in town.
const festivalOpen=()=>people.some(p=>p.id==='Holly');
function demoReady(){return ['scout-pin','lit0','shield-v1',...(festivalOpen()?['winter-claimed']:[])].every(k=>progress.has(k))}
function winterPanel(kind,html){
 const panel=$('winterCard');
 paused=true;keys.clear();cam.drag=null;msg.textContent='';
 panel.className=kind;panel.innerHTML=html;panel.oncancel=e=>e.preventDefault();
 // A key still held from play must not press the button.
 panel.onkeydown=e=>{e.stopPropagation();if(e.repeat&&/^(Enter|NumpadEnter|Space)$/.test(e.code))e.preventDefault()};
 panel.showModal();panel.querySelector('button').focus()
}
function dismissWinter(){
 $('winterCard').close();document.body.classList.remove('winterHome');keys.clear();paused=false
}
function winterReward(festival){
 guidePlayer(team[0],district(team[0].x,team[0].z),interaction(team[0]));
 view(0);render();
 if(festival){
  const arms=Array.from({length:6},(_,i)=>'<path transform="rotate('+60*i+' 50 55)" d="M50 55V25 M41 33L50 41L59 33"/>').join('');
  winterPanel('festivalAward',`
   <div class="festivalStatus"><span aria-hidden="true">❄︎</span> Frostveil <em>${winterCount()}/3</em></div>
   <svg class="iceMedal" aria-hidden="true" viewBox="0 0 100 110">
    <path fill="#df932d" stroke="#ffd56b" stroke-width="5" stroke-linejoin="round" d="M50 3L95 29V81L50 107L5 81V29Z"/>
    <path fill="#337fc1" stroke="#195887" stroke-width="4" d="M50 12L87 34V76L50 98L13 76V34Z"/>
    <path fill="#53b6ed" opacity=".5" d="M50 14V55L15 75V35Z M50 55L85 35V75Z"/>
    <g fill="none" stroke="white" stroke-width="5" stroke-linecap="round">${arms}</g>
   </svg>
   <div class="festivalCopy"><div><small>Badge earned</small><h2 id="winterTitle">Winter Festival</h2></div>
    <div class="festivalLoot">
     <span><svg aria-hidden="true" viewBox="0 0 24 24"><path fill="#ffdf77" stroke="#ec9e31" stroke-width="2" d="M8 2H16L22 8V16L16 22H8L2 16V8Z"/><circle cx="12" cy="12" r="7" fill="#ffc24a" stroke="#eaa030"/></svg>150 Coins</span>
     <span><svg aria-hidden="true" viewBox="0 0 24 24"><path fill="#79faff" d="M1 9L7 3H17L23 9L12 23Z"/><path fill="#04b6db" d="M1 9H23L12 23Z"/><path fill="#42faff" d="M8 9H16L12 23Z"/><path fill="#efffff" d="M8 9L12 3L16 9Z"/></svg>+10 Beacon Charge</span>
    </div>
   </div>
   <button id="winterClaim">Claim</button>`)
 }else{
  const icon='<path fill="#fff5bf" d="M60 26L69 49L94 51L75 67L81 92L60 78L39 92L45 67L26 51L51 49Z"/>';
  winterPanel('award','<small>✦ Skykeeper Trial passed ✦</small><h2 id="winterTitle">Rank Up: Scout!</h2>'+
   '<svg viewBox="0 0 120 120" width="114" aria-hidden="true"><defs><linearGradient id="iceGold" x2=".35" y2="1"><stop stop-color="#fff3ac"/><stop offset="1" stop-color="#db8120"/></linearGradient></defs><path d="M60 5 Q76 22 105 25 L111 76 Q95 97 60 114 Q25 97 9 76 L15 25 Q44 22 60 5Z" fill="url(#iceGold)" stroke="#ffda6d" stroke-width="5"/><g stroke="#fff5bf" stroke-width="5" stroke-linecap="round" fill="none">'+icon+'</g></svg>'+
   '<b>Scout lapel pin unlocked</b><p>Your rank and pin are in Quests.</p><button id="winterClaim">Continue</button>')
 }
 $('winterClaim').onclick=()=>{
  mark(festival?'winter-claimed':'scout-shown');dismissWinter();
  if(festival)say('Winter Festival · '+coinBalance()+' Coins · '+beaconCharge()+' starting charge',3)
 }
}
// Only confirmed partners and direct adventure encounters count. Older saves
// seeded talk1 on departure, so that flag alone doesn't establish a visit.
function keeperMet(i){
 return progress.has('keeper:'+sites[i][2])||(i!==1&&progress.has('talk'+i))
}
function bookIds(){
 const known=new Set([savedPal()]);
 sites.forEach((site,i)=>{if(keeperMet(i))known.add(site[2])});
 if(progress.has('sky-calm'))known.add('bonepup');
 if(progress.has('sky-shy'))known.add('mistkitty');
 if(progress.has('meadow-friend'))known.add('runturtle');
 return ids.filter(id=>known.has(id)||progress.has('book:'+id))
}
// Meeting a new kind of Pal adds it to the Pal Book. A small notice says so, apart from what anybody is saying.
function logPal(id,keeper=false){
 const fresh=!bookIds().includes(id);
 const key=(keeper?'keeper:':'book:')+id;
 if(!progress.has(key))mark(key);
 const el=$('bookNews');if(fresh&&el){el.innerHTML='<span><b>'+names[id]+'</b> added to your Pal Book</span>';el.hidden=false}
 return fresh
}
function palCaption(id){
 const roles=[];
 if(id===savedPal())roles.push('Your partner');
 const i=sites.findIndex(site=>site[2]===id);
 if(i>=0&&keeperMet(i))roles.push(sites[i][1]+' · '+(i===1?'Mr. Cam':'The '+hosts[i].npc)+'’s Pal');
 return roles.join(' / ')||personalities[id]
}
function palRecord(id){
 const [move,,,effect]=abilities[id];
 return '<div class="palRecord">'+palFigure(id)+
  '<details><summary aria-label="Field notes for '+names[id]+'">Field notes</summary>'+
  '<div>Near a petal, '+names[id]+' '+palReactions[id]+'.</div>'+
  '<div><b>K · '+move+'</b><br>'+effect+'.</div></details></div>'
}
function palFigure(id){
 return '<figure><canvas data-pal="'+id+'" width="180" height="180" aria-hidden="true"></canvas><figcaption><b>'+names[id]+'</b><span>'+palCaption(id)+'</span></figcaption></figure>'
}
function paintBook(panel){
 const canvases=Array.from(panel.querySelectorAll('canvas[data-pal]'));
 if(!canvases.length)return;
 if(loadingScene){
  requestAnimationFrame(()=>{if(panel.open)paintBook(panel)});
  return
 }
 // Pages streams models. Request only the species that are actually displayed.
 // Each portrait appears as soon as its Pal is here.
 const ready=canvases.filter(c=>{
  const m=data[c.dataset.pal];
  if(m.texture||!m.pack)return !c.painted;
  m.missed=true;return false
 });
 if(canvases.some(c=>data[c.dataset.pal].missed&&!data[c.dataset.pal].texture))setTimeout(()=>{if(panel.open)paintBook(panel)},150);
 if(!ready.length)return;
 try{
  for(const canvas of ready){lab.portrait(canvas,canvas.dataset.pal);canvas.painted=true}
 }finally{
  gl.viewport(0,0,world.width,world.height);
  render()
 }
}
function openPalBook(){
 const panel=$('palBook'),known=bookIds(),left=ids.length-known.length;
 const next=sites.findIndex(site=>!known.includes(site[2]));
 const tip=!known.length?'Choose a partner or talk to a neighbor to log your first Pal.':
  !left?'You’ve logged every species!':next>=0?'Visit '+hostName(next)+' and '+sites[next][1]+' in '+districts[next]+' to log '+names[sites[next][2]]+'.':
  'Choose a different adventure partner to log a new species.';
 setLabel('bookRank',(progress.has('scout-pin')?'Scout':'Recruit')+' · '+known.length+' / '+ids.length+' species');
 setLabel('bookTip',tip);
 $('palEntries').innerHTML=known.map(palRecord).join('');
 $('bookNote').textContent=(winterReplay?'Temporary replay · ':!durable?'Session only · ':'')+'Choose partners or greet Pals in Adventure. Each species counts once.';
 panel.showModal();panel.scrollTop=0;
 panel.onkeydown=e=>{
  e.stopPropagation();
  if(e.code==='KeyQ'||e.code==='Escape'){e.preventDefault();panel.close()}
 };
 $('bookBack').onclick=()=>panel.close();
 paintBook(panel)
}
function winterSummary(){
 const partner=savedPal()||team[0].id;
 const roster=bookIds();
 const preview=[...new Set([partner,...roster])].filter(id=>roster.includes(id)).slice(0,3);
 pin=null;arenaPick=null;demo=null;pick.value=partner;reset(false);trainerMenu(false);
 document.body.classList.add('winterHome');
 winterPanel('finish','<small>The Four Beacons · '+(festivalOpen()?'Christmas ':'')+'Demo</small><h2 id="winterTitle">Demo Complete<br>Scout Rank Earned! <span>★</span></h2>'+
 ['Bloomfall Beacon Restored',progress.has('winter-claimed')?'Winter Festival 3/3':'Skykeeper Trial Passed','Workshop Shield Coded'].map(t=>'<div class="tick"><span>✓</span> '+t+'</div>').join('')+
 '<small>Pal Book Preview · '+roster.length+' / '+ids.length+'</small><div class="portraits">'+preview.map(palFigure).join('')+
 '</div><button id="winterStay">Keep Exploring Sunspire →</button><button id="winterReplay">Play Again</button><p class="replayNote">Replay is temporary. Reload to return to your adventure.</p>');
 $('winterStay').onclick=()=>{mark('demo-seen');dismissWinter();enterJourney(partner)};
 $('winterReplay').onclick=()=>{
  mark('demo-seen');dismissWinter();winterReplay=true;progress.clear();mark('trainer:'+trainer);
  reset(false);startJourney()
 };
 paintBook($('winterCard'))
}
let reviewWinter=false;
function winterUpdate(){
 if(!playing||!exploring||paused||speaking||trialState||prizeOpen||rewardAt!==null)return;
 if(progress.has('sky-pass')&&!progress.has('scout-pin'))mark('scout-pin');
 if(progress.has('scout-pin')&&!progress.has('scout-shown'))return winterReward(false);
 if(winterCount()===3&&!progress.has('winter-claimed'))return winterReward(true);
 if(demoReady()&&(reviewWinter||!progress.has('demo-seen'))){
  reviewWinter=false;winterSummary()
 }
}

function winterHint(){
 const open=festivalOpen();
 let goal='Restore the Bloomfall beacon with the Orchard Seller and Pip.';
 if(lit(0)){
  const next=['Noelle','Nick','Holly'].find(n=>!progress.has('met'+n));
  if(!progress.has('scout-pin'))goal='Visit Pip in Bloomfall and choose the Skykeeper Trial.';
  else if(open&&next)goal='Track '+next+' in '+(next==='Holly'?'Frostveil':'Sunspire Court')+' for the Winter Festival ('+winterCount()+'/3).';
  else if(open&&!progress.has('winter-claimed'))goal='Claim your Winter Festival rewards.';
  else goal='Build the Emergency Shield in Mr. Cam’s Workshop.';
 }
 return '<span class="demoHint">'+goal+'</span>'
}
