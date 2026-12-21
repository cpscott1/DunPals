// Use the campaign flags for guidance. Explicit journal pins always take priority.
function routeGoal(){
 const chosen=destination();
 if(chosen)return chosen;
 if(district(team[0].x,team[0].z)===1&&!hasJourney())return {...keepers[1],label:'Meet Lyra'};
 if(progress.has('crown'))return null;
 const here=district(team[0].x,team[0].z);
 if(here===0&&lit(0))return {...bloomGoal(team[0]),label:'Return to Sunspire'};
 if(here!==1&&lit(here))return {...halls[here],label:'Return to Sunspire'};
 if(countLit()===4||countLit()>=2&&!progress.has('warden'))
  return {...halls[1],label:progress.has('warden')?'Challenge the Crown Regent':'Challenge the Moss Warden'};
 const i=here!==1?here:outer.find(j=>!lit(j)&&(found(j)||progress.has("talk"+j)))??outer.find(j=>!lit(j));
 if(i==null)return null;
 if(i===0)return bloomGoal(team[0]);
 const [house,keeper,,item]=sites[i];
 if(found(i)===2)return {...halls[i],label:'Light the beacon at '+house};
 if(!progress.has('talk'+i))return {...keepers[i],label:here===1?'Cross to '+districts[i]:'Meet '+keeper};
 return {...relics.find(r=>r.i===i&&!progress.has(r.key)),label:'Collect '+item+' · '+found(i)+'/2'}
}
function setLabel(id,value){
 const node=$(id);if(node.textContent!==value)node.textContent=value
}
function guidePlayer(a,i,near){
 const target=routeGoal(),marker=$('waypoint');
 setLabel('region',trainerName(trainer)+' + '+names[a.id]+'  /  '+districts[i]);
 setLabel('task',target?.label||'All four beacons restored');
 setLabel('reward',pin!==null?'Tracking · Q to change':target?.npc==='Lyra'?'Find the gold diamond':i===1&&target?.label.startsWith('Cross')?'Follow the gold arrow':i===1?'The Four Beacons':'Beacon reward · +10 boss charge');
 bloomGuide(a,target);
 const nearby=petalIndicator(a);
 // Pip already has a name tag in talking range.
 const pipTagged=target?.npc===keepers[0].npc&&target.x===keepers[0].x&&distance(a,target)<3.6;
 marker.hidden=pipTagged||nearby||!target||distance(a,target)<(target.petal&&revealPetal?.7:1.3);
 if(!marker.hidden){
  const [px,py]=project(target.x,target.z,1.96);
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
  setLabel('waypoint',off?'➤':'◆')
 }
 // Only offer a first-session nudge after a stationary pause.
 if(!countLit()&&!progress.has('talk0')&&pin===null&&!speaking&&!paused){
  if(!a.anchor||distance(a,a.anchor)>.2||a.anchor.verb!==near?.verb)
   a.anchor={x:a.x,z:a.z,verb:near?.verb,at:clock};
  if(clock-a.anchor.at>5&&!a.anchor.prompted&&clock>=until&&!retryBoss&&a.motion<.02){
   a.anchor.prompted=true;
   say(near?'Press E · '+near.verb:'W A S D to move · Follow the gold marker',3)
  }
 }
 setLabel('hints',retryBoss?'Enter · Retry boss   /   Move to explore':near?'E  ·  '+near.verb+(near.shop?'   /   G  ·  Talk':''):a.sprinting?'Running · Release Shift to walk · Space to jump':'Shift + WASD or arrows to run · Tap Shift alone to dodge · Space to jump')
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
 else setLabel('switchTrainer',trainerName(trainer)+'  ·  Change trainer');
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
 $('quests').hidden=$('guide').hidden=!exploring;
 $('waypoint').hidden=$('petalAlert').hidden=true;
 $('hints').hidden=home;
 $('tools').hidden=true;
 $('playbar').className=home?'':exploring?'explore':'duel';
 if(home){
  if(!openingStep)trainerMenu(!trainer);
  setLabel('tourLabel',hasJourney()?'Continue Adventure':'Start Adventure');
  setLabel('previewGoal',hasJourney()?(savedPal()?names[savedPal()]+' · ':'')+countLit()+' of 4 beacons restored':'Find your first Pal with Mr. Cam');
  setLabel('learn',progress.has('shield-v1')?'Shield equipped · Train Cog':'Code a shield with Mr. Cam');
  $('changePal').hidden=!hasJourney()||!!openingStep;
  setLabel('palIndex',(hasJourney()?'Arena fighter':'Your DunPal')+'  ·  '+(ids.indexOf(pick.value)+1)+' / '+ids.length);
  setLabel('trait',abilities[pick.value][0]);
 }else if(!exploring)setLabel('hints','J  Strike   ·   K  Special   ·   L  Guard   ·   Shift  Dodge')
}
function menu(open){
 $('tools').hidden=!open;paused=open;keys.clear();cam.drag=null;
 if(team[0]){team[0].strikeBuffer=0;team[0].shiftPress=null}
 if(!open)return;
 $('resetPetals').hidden=!exploring&&$('home').hidden;
 setLabel('resetPetals','Restart Bloomfall');
 $('restart').hidden=exploring||!$('home').hidden;
 $('returnHome').hidden=!$('home').hidden;
 setLabel('toolTitle',playing?'Paused':$('home').hidden?'Match over':'Settings');
 setLabel('resume',playing?'Resume':'Back');
 setLabel('controlList','WASD move · C slow walk · Space double jump · '+(exploring?'Shift + WASD or arrows to run · Tap Shift alone to dodge · E interact · Q quests · M face workshop in Sunspire.':'Shift dodge · J strike · K special · L guard · U ultimate at full charge. Release L to recharge guard. Collect ◆ for a full refill.')+' Drag to orbit. Scroll to zoom.');
}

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
function enterJourney(id){
 arenaPick=pick.value;pick.value=id;reset(true,true);tour.blur()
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
 tour.blur();
 previousPick=pick.value;
 if(hasJourney()){
  if(savedPal())enterJourney(savedPal());else choosePartner();
  return
 }
 openingStep='warning';storyStart=clock;chime();
 reset(false);
 team[0]=fighter('lanternwhisp',0);
 team[0].x=team[0].yaw=0;
 renderOpening();$("advance").focus?.()
}
const personalities={
 shadowpuff:'Playful trickster',bonepup:'Loyal scout',cogcritter:'Curious tinkerer',
 runturtle:'Steady protector',flufflelgolem:'Gentle giant',
 gemmuncher:'Treasure hunter',lanternwhisp:'Fearless guide',mistkitty:'Quiet explorer',
 puddleimp:'Mischief maker',slimebun:'Bouncy optimist'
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
 setLabel('line',choosing?move+' · '+effect+'.':openingStep==='warning'?'“Look across the west bridge! Bloomfall’s beacon has gone dark. The little Pals need that light to find their way home.”':'“I’m Mr. Cam. Pip needs two petals to relight the beacon. See those tracks? Follow a trail to meet a Pal who can help.”');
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
 for(const flag of progress)if(flag.startsWith('partner:'))progress.delete(flag);
 if(!hasJourney())progress.add('talk1');
 mark('partner:'+selected);
 if(musicEnabled)score.playStinger('newpal');
 leaveOpening();enterJourney(selected);
 say(names[selected]+' joined you!',2);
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
let searchKey=null,searchSince=0,revealPetal=false,restoredAt=-Infinity,reacted=false;
function nextPetal(){
 const preferred=progress.has('meadow-first')?1:0;
 return progress.has('find0'+preferred)?1-preferred:preferred
}
function bloomGoal(a){
 const hall=halls[0],pip=keepers[0];
 if(lit(0)||found(0)===2)return {...hall,i:0,z:hall.z+1.25,label:'Petal House',hint:lit(0)?'Beacon lit · E at the door to return':'Both petals found · E to restore'};
 if(!progress.has('talk0')){
  if(a.x>-7.2)return {...pip,x:-7.6,z:0,label:'Cross to Bloomfall',hint:'Take the west bridge to Pip'};
  return {...pip,label:district(a.x,a.z)===0?'Meet Pip':'Cross to Bloomfall',hint:'Find Pip by Petal House'}
 }
 const k=nextPetal(),path=petalPaths[k],r=relics[k];
 return {...r,...(revealPetal&&searchKey===r.key?{}:{x:path.x,z:path.z}),petal:true,label:path.name,hint:path.hint}
}
function askPip(){
 const n=found(0);
 if(n===2){say('Pip · Both petals! Fit them into the two sockets at Petal House.',5);return}
 function choose(k){
  if(k)progress.add('meadow-first');else progress.delete('meadow-first');
  mark('talk0');closeTalk();searchKey=null;
  const path=petalPaths[k],p=keepers[0];
  p.yaw=Math.atan2(path.x-p.x,path.z-p.z);
  say('Pip · '+path.hint+'!',4)
 }
 const routes=n?[nextPetal()]:[0,1];
 talk('Pip',n?'You found one! Let’s bring the other one home.':'Two little Pals are waiting for our light. The wind scattered both beacon petals. Which way should we look first?',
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
 setLabel('reward',(n?'●':'○')+(n===2?' ●':' ○')+'  '+target.hint);
 if(!key)return;
 const d=distance(a,relics[nextPetal()]);
 if(d<3.6){
  $('showPetal').hidden=true;
  setLabel('reward',n?'One more petal · Walk into the bloom':'First petal · Walk into the bloom')
 }
 if(d<2.9&&!reacted){
  reacted=true;say(names[a.id]+' spotted a petal nearby!',2.4)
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
 if(!exploring||distance(team[0],keepers[0])>14)return [];
 const models=[];
 if(!lit(0)){
  for(const r of relics){
   if(r.i!==0||progress.has(r.key)||distance(team[0],r)>6)continue;
   models.push(['PetalPatch',r.x,r.key==='find01'?.068:.015,r.z,.46,0])
  }
  return models
 }
 const {age}=bloomTiming();
 // Paired beds avoid Pip, the two returning Pals, mosaic and pond treads.
 const beds=[[-25.84,-.40],[-25.32,-1.96],[-25.33,-.15],[-24.68,-2.04],
  [-24.79,.19],[-23.97,-1.89],[-24.36,.66],[-23.38,-1.58],
  [-23.84,1.12],[-22.71,-1.47],[-23.14,1.43],[-22.04,-1.54]];
 for(let j=0;j<12;j++){
  if(env.low&&j%4>1)continue;
  const step=Math.floor(j/2);
  const t=Math.min(1,(age-.55-step*.17)/.55);
  if(t<=0)continue;
  // Stagger the two borders, keeping the footpath and Pip clear.
  const [x,z]=beds[j];
  const height=(.27+.08*C(j*4))*t*t*(3-2*t);
  models.push(['PetalPatch',x,-.01,z,height,j*2.4])
 }
 return models
}
function drawBloomfall(a){
 if(distance(a,keepers[0])>14)return;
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
function returningPals(){
 if(!lit(0)||distance(team[0],keepers[0])>9)return [];
 const quiet=still();
 return ['mistkitty','bonepup'].map((id,j)=>{
  const t=quiet?1:Math.min(1,Math.max(0,(clock-restoredAt-.4-j*.42)/2.9));
  const u=t*t*(3-2*t),stride=S(Math.PI*t);
  // The two Pals slow into their own places and turn toward the player.
  const x=-20.7-(3.05-j*.9)*u,z=-.8+j*1.03+.14*S(t*tau);
  const yaw=-Math.PI/2+(1.15-j*.28)*Math.max(0,(t-.7)/.3);
  return {...fighter(id,0),x,z,y:.065*Math.abs(S(u*19))*stride,yaw,phase:u*19,motion:stride,guest:true}
 })
}

function petalIndicator(a){
 const alert=$('petalAlert');
 const petal=!lit(0)&&relics.find(r=>r.i===0&&!progress.has(r.key)&&distance(a,r)<3.6);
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
 for(const key of ['talk0','find00','find01','meadow-first','lit0'])progress.delete(key);
 mark('talk1');
 restoredAt=-Infinity;searchKey=null;pin=0;
 menu(false);
 if(exploring)reset(true,true);else enterJourney(savedPal()||pick.value);
 const a=team[0];
 a.x=cx=-25.55;a.z=cz=-.77;checkpoint=0;
 guidePlayer(a,0,interaction(a));
 say('Bloomfall restarted · Talk to Pip or follow the flowers.',3)
};

// Practice swaps in two temporary fighters and never calls the campaign or KO loops.
let trialState=null,rewardAt=null,prizeOpen=false;
function beaconCharge(){return countLit()*10+(progress.has('sun-chest')?5:0)}
function offerCharge(result=null){
 rewardAt=null;prizeOpen=paused=true;keys.clear();cam.drag=null;
 $('prize').hidden=false;
 setLabel('prizeCount','PETAL HOUSE   /   '+countLit()+' OF 4 BEACONS');
 setLabel('prizeTitle',result?'Practice complete':'Bloomfall restored!');
 setLabel('prizeNote',result?result:'Pip and the little Pals are home. This beacon adds 10 points to your ultimate meter in boss battles.');
 setLabel('prizePoints',beaconCharge()+' starting charge');
 setLabel('prizeHelp',result?objective():'Try a special on the training dummy. No lives or shields at risk.');
 setLabel('practiceStart',result?'Try again · 20s':'Try my charge · 20s');
 $('practiceClass').hidden=progress.has('shield-v1');
 $('practiceStart').focus?.()
}
function closePrize(){
 $('prize').hidden=true;prizeOpen=paused=false;keys.clear();msg.textContent='';
}
$('practiceBack').onclick=()=>{closePrize();say('Use the Petal House door to return to Sunspire.',3)};
$('practiceClass').onclick=()=>{closePrize();pin='class';say('Mr. Cam · Follow the marker to code your Emergency Shield.',4)};
$('practiceStart').onclick=()=>{
 if(!prizeOpen)return;
 closePrize();
 const bonus=beaconCharge();
 trialState={team,cam:{...cam},cx,cz,particles,bonus,seconds:20,hits:0,earned:0,ultimates:0};
 team=[fighter(team[0].id,0),fighter('slimebun',1)];
 Object.assign(team[0],{x:-1.05,yaw:Math.PI/2,charge:bonus});
 team[1].x=1.05;
 cx=cz=0;particles=[];exploring=false;cam.classic=false;
 $('trial').hidden=false;trialHUD()
};
function trialHUD(){
 const t=trialState,a=team[0],charge=Math.floor(a.charge),start=t.ultimates?0:t.bonus;
 setLabel('trialTime','TRAINING   /   '+Math.ceil(t.seconds)+'s');
 setLabel('trialStats',t.bonus+' start  ·  +'+t.earned+' earned  ·  '+charge+'/100 now');
 $('trialBonus').style.width=start+'%';$('trialEarned').style.width=(charge-start)+'%';
 const busy=a.cd>0;
 $('trialJ').disabled=$('trialK').disabled=busy;
 $('trialU').disabled=busy||charge<100;
 setLabel('trialK',busy?'Wait '+a.cd.toFixed(1)+'s':'K · Special');
 setLabel('trialTip',charge===100?'Full charge! Press U to unleash your ultimate.':t.ultimates?'Ultimate landed! Try another before time runs out.':t.hits?'Hit '+t.hits+'  ·  '+(100-charge)+' more charge to unlock U.':'Press K to try '+abilities[a.id][0]+'.')
}
function practiceHit(type){
 if(!trialState)return;
 const [a,b]=team,t=trialState;
 if(a.cd>0||type===2&&a.charge<100)return;
 b.hp=0;
 const before=Math.floor(a.charge);
 strike(a,b,type);
 if(!b.hp)return;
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
 const result=t.hits+(t.hits===1?' hit':' hits')+' · +'+t.earned+' charge earned · '+t.ultimates+(t.ultimates===1?' ultimate':' ultimates');
 if(timeout)offerCharge(result);else say(result,3)
}
function stepTrial(dt){
 const t=trialState,[a,b]=team;
 t.seconds=Math.max(0,t.seconds-dt);
 for(const p of team)for(const key of ['attack','hit','veil','shell','burn','cd'])p[key]=Math.max(0,(p[key]||0)-dt);
 for(const q of particles){q.x+=q.dx*dt;q.y+=q.dy*dt;q.t-=dt}
 particles=particles.filter(q=>q.t>0);
 trialHUD();
 if(!t.seconds)endTrial(true)
}
for(const [i,key] of ['J','K','U'].entries())$('trial'+key).onclick=()=>practiceHit(i);
$('trialExit').onclick=()=>endTrial();

// Have the Pal follow the trainer’s path around corners and across narrow bridges.
let escort;
const companionGap=.86;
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
 let moved=0,budget=Math.min(gap,dt*p.speed);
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
 if(moved>.0001){
  const next=p.path[1]||p.path[0]||a;
  const turn=Math.atan2(next.x-p.x,next.z-p.z)-p.yaw;
  p.yaw+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-18*dt))
 }
 const run=Math.min(1,Math.max(0,(p.speed-1.55)/1.45));
 p.stride=(p.stride+moved*2*Math.PI/(1.26+.52*run))%(2*Math.PI);
 p.walk+=(Math.min(1,moved/Math.max(dt,.00001))*(.7+.3*run)-p.walk)*(1-Math.exp(-18*dt))
}

// The roster has its own lighting so an Adventure storm can't obscure faces.
function renderTrainerStage(){
 const id=previewTrainer,i=trainers.indexOf(id),t=still()?0:clock;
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
