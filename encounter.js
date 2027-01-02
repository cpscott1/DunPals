// Wild encounters. This is not Rift Rumble: no arena, no knockouts and none of its moves.
// The trainer sends a Pal out, picks a move, and the move plays as a scene. Then the wild Pal winds up, and the
// player reads it: hop aside from a charge, jump over a stomp. A clean dodge leaves it dizzy and open.
// Everything here is acted out with its own body motion. Distances run along the line from one Pal to the other.
const bump=(u,a=0,b=1)=>u<=a||u>=b?0:S(Math.PI*(u-a)/(b-a)),ease=(u,a,b)=>smooth(u,a,b);
const back=(u,a,b)=>1-ease(u,a,b);
// How each Pal travels to its target and home again. go 1 is touching distance, spin is [flip, roll, twist] in turns.
const wildQuick={
 // Climbs on fluttering wings, folds them, and swoops down through the target.
 shadowpuff:{name:'Night Swoop',hit:.52,at:u=>{const up=ease(u,.02,.28),dive=ease(u,.36,.53),home=ease(u,.64,.96);return {go:-.12*up+1.16*dive-1.04*home,y:.95*up*(1-dive)+.22*dive+.8*bump(u,.55,.95)-.22*home,spin:[.13*bump(u,.34,.6)-.05*bump(u,.05,.34),.5*bump(u,.62,.9),0],limbs:{arm:[0,(1-dive+home)*.75*S(u*64)]}}}},
 // Bounds like a puppy after a ball, then headbutts and skids back.
 bonepup:{name:'Bounding Headbutt',hit:.5,at:u=>{const run=ease(u,.10,.40),leap=ease(u,.38,.5),home=ease(u,.6,.98),r=bump(u,.08,.42);return {go:.66*run+.34*leap-home,y:.13*Math.abs(S(u*42))*r+.6*bump(u,.38,.52)+.42*bump(u,.52,.76)+.1*Math.abs(S(u*34))*bump(u,.74,.99),spin:[-.05*bump(u,.36,.46)+.09*bump(u,.45,.58)-.04*bump(u,.55,.75),0,0],run:r+bump(u,.72,1),limbs:{head:[-.45*bump(u,.3,.48)+.6*bump(u,.46,.58),0],arm:[.8*S(u*42)*r-.9*bump(u,.38,.52),0],leg:[-.8*S(u*42)*r+.9*bump(u,.38,.52),0]}}}},
 // Winds its own spring in jerky ticks, then lets go and whirls across.
 cogcritter:{name:'Wind-Up Whirl',hit:.55,at:u=>{const wind=bump(u,.02,.36),go=ease(u,.36,.54),home=ease(u,.68,.97),tick=Math.floor(u*34)%2?1:-1;return {go:go-home,y:.10*bump(u,.36,.56)+.05*Math.abs(S(u*50))*bump(u,.7,1),spin:[0,.022*tick*wind,-.08*Math.floor(u*22)/8*(u<.36?1:0)+3*ease(u,.34,.66)],tall:1-.10*wind,limbs:{arm:[-.4*wind,1.35*bump(u,.32,.72)],leg:[.5*S(u*40)*bump(u,.7,1),0]}}}},
 // Pulls everything in, spins flat like a tossed plate and ricochets home.
 runturtle:{name:'Shell Skim',hit:.5,at:u=>{const tuck=ease(u,.03,.16)*back(u,.84,.97);return {go:ease(u,.2,.5)-ease(u,.5,.84),y:.05*tuck+.55*bump(u,.5,.84),spin:[.03*S(u*60)*tuck,.08*bump(u,.5,.84),5*ease(u,.12,.88)],limbs:{tuck:1-.7*tuck},tall:1-.12*tuck}}},
 // Circles the target in a rising ribbon of light, then bonks it from above.
 lanternwhisp:{name:'Firefly Loop',hit:.62,at:u=>{const near=ease(u,.04,.2),home=ease(u,.7,.98),turn=ease(u,.18,.6)*tau*2,r=.62*(1-ease(u,.5,.62));return {go:near-home+(-S(turn)*r)*near*(1-home)*.55,side:1.0*r*S(turn+.9)*near*(1-home),y:.35*near+.75*ease(u,.2,.52)*back(u,.55,.62)+.6*bump(u,.62,.92)-.35*home,spin:[.14*bump(u,.54,.68),.12*S(turn),ease(u,.18,.6)*2],limbs:{head:[.5*S(u*40),.4*C(u*37)]}}}},
 // Belly to the floor, a wiggle, one long pounce, and a neat backflip off.
 mistkitty:{name:'Moonlit Pounce',hit:.52,at:u=>{const low=ease(u,.02,.12)*back(u,.36,.42),fly=ease(u,.38,.52),home=ease(u,.58,.9);return {go:.2*ease(u,.04,.32)+.8*fly-home,y:.85*bump(u,.37,.54)+.8*bump(u,.55,.9),spin:[-.07*bump(u,.36,.48)+.08*bump(u,.46,.58)-1*ease(u,.58,.88),.018*S(u*90)*bump(u,.2,.38),0],tall:1-.3*low,wide:1+.12*low,limbs:{arm:[-1.3*bump(u,.38,.58),.25],leg:[.9*bump(u,.38,.52),.1]}}}},
 // Curls into a gem and rolls, clipping the floor as it goes.
 gemmuncher:{name:'Geode Roll',hit:.55,at:u=>{const curl=ease(u,.06,.2)*back(u,.8,.94);return {go:-.14*bump(u,.05,.26)+ease(u,.22,.55)-ease(u,.58,.86),y:.4*bump(u,.04,.2)+.16*Math.abs(S(u*30))*bump(u,.2,.56)+.7*bump(u,.55,.78)+.2*bump(u,.78,.9),spin:[3*ease(u,.18,.56)-1*ease(u,.58,.86),0,0],tall:1-.1*curl,limbs:{arm:[-1.1*curl,-.2*curl],leg:[-.9*curl,0],head:[.35*curl,0]}}}},
 // Dives into a puddle, races along underwater, and bursts up under the target's feet.
 puddleimp:{name:'Puddle Jump',hit:.55,at:u=>{const dive=ease(u,.12,.24),up=ease(u,.49,.56),home=ease(u,.62,.9),under=dive*(1-up);return {deep:true,go:ease(u,.24,.46)-home,y:.75*bump(u,.02,.22)-1.75*under+1.15*bump(u,.52,.74)+.7*bump(u,.7,.92),spin:[.5*ease(u,.08,.2)*(1-up),0,ease(u,.5,.74)],tall:1+.16*bump(u,.49,.66)-.2*bump(u,.9,1),limbs:{arm:[-2.5*Math.max(bump(u,.06,.24),bump(u,.48,.74)),.3]}}}},
 // Two big hops that shake the room and a belly flop.
 flufflelgolem:{name:'Boulder Flop',hit:.56,at:u=>{const h=(a,b)=>bump(u,a,b),sq=bump(u,.0,.08)+bump(u,.22,.29)+bump(u,.4,.46);return {go:.3*ease(u,.07,.23)+.3*ease(u,.27,.41)+.4*ease(u,.45,.56)-ease(u,.68,.98),y:.42*h(.06,.24)+.55*h(.26,.42)+1.05*h(.44,.565)+.28*h(.57,.67)+.2*Math.abs(S(u*30))*h(.7,1),spin:[.2*ease(u,.47,.56)*back(u,.6,.72),0,0],tall:1-.16*sq-.2*h(.555,.65),wide:1+.1*sq+.14*h(.555,.65),limbs:{arm:[-2.3*h(.42,.62),.5*h(.42,.62)],leg:[.4*h(.44,.6),.1]}}}},
 // Three bounces, each one higher, then a landing right on the head.
 slimebun:{name:'Triple Bounce',hit:.57,at:u=>{const b=[[.05,.18,.4],[.2,.35,.75],[.37,.57,1.35]],y=b.reduce((n,[p,q,h])=>n+h*bump(u,p,q),0),sq=bump(u,0,.06)+bump(u,.17,.21)+bump(u,.34,.38)+bump(u,.56,.63);return {go:.3*ease(u,.05,.18)+.3*ease(u,.2,.35)+.4*ease(u,.37,.57)-ease(u,.61,.9),y:y+.5*bump(u,.565,.61)+1.25*bump(u,.6,.92),tall:1-.42*sq+.16*bump(u,.4,.56),wide:1+.28*sq-.08*bump(u,.4,.56),spin:[-ease(u,.62,.88),0,0],limbs:{head:[.35*S(u*36),0],arm:[-.8*bump(u,.37,.6),.6]}}}}
};
wildQuick.cuddlecrown=wildQuick.mistkitty;
// Special moves stay home and send something across. Shape, path, tint.
const wildCastFx={shadowpuff:['Moonfeather Drift','feather','swirl','#9a84ff'],bonepup:['Echo Call','ring','line','#ffe6b0'],cogcritter:['Gear Shower','gear','rain','#ffc04d'],runturtle:['Tide Stones','stone','arc','#66e6d2'],lanternwhisp:['Ember Ribbon','flame','orbit','#ffa04a'],mistkitty:['Starlight Claws','claw','line','#d3bcff'],gemmuncher:['Crystal Rain','gem','rain','#ff9adb'],puddleimp:['Bubble Burst','bubble','arc','#74c3ff'],flufflelgolem:['Moss Tumble','moss','bounce','#a9d86a'],slimebun:['Jelly Lob','jelly','bounce','#9be04e'],cuddlecrown:['Crown Lights','gem','swirl','#ffa9d2']};
const castPose={
 swirl:u=>({y:.55*bump(u,.05,.8),spin:[0,0,ease(u,.12,.62)],limbs:{arm:[0,1.1*bump(u,.1,.7)]}}),
 line:u=>({y:.12*bump(u,.3,.5),spin:[-.06*bump(u,.05,.34)+.05*bump(u,.32,.55),0,0],tall:1-.12*bump(u,.02,.3)+.1*bump(u,.3,.5),limbs:{head:[-.75*bump(u,.12,.66),0],arm:[-1.2*bump(u,.26,.55),.1]}}),
 rain:u=>({y:.32*bump(u,.18,.42),tall:1-.18*bump(u,.02,.2),wide:1+.08*bump(u,.02,.2),limbs:{arm:[-2.5*bump(u,.12,.72),.5*bump(u,.12,.72)],head:[-.4*bump(u,.12,.7),0]}}),
 arc:u=>({y:.2*bump(u,.2,.4),spin:[.05*bump(u,.02,.22)-.05*bump(u,.2,.42),0,0],wide:1+.18*bump(u,.02,.24),tall:1-.2*bump(u,.02,.24)+.14*bump(u,.22,.42),limbs:{arm:[-1.7*bump(u,.16,.6),.35]}}),
 orbit:u=>({y:.5*bump(u,.02,.9),spin:[0,.05*S(u*22),2*ease(u,.05,.7)],limbs:{head:[.5*S(u*30),.4*C(u*28)]}}),
 bounce:u=>({y:.5*bump(u,.08,.3)+.25*bump(u,.34,.5),tall:1-.2*bump(u,.28,.36),wide:1+.14*bump(u,.28,.36),limbs:{arm:[-2.1*bump(u,.06,.45),.3],leg:[.6*bump(u,.1,.3),.1]}})
};
// What Cam's advice says about each wild Pal. Both halves are always true.
const wildSigns={
 slimebun:['flattens like a pancake','puffs up tall'],bonepup:['drops its chin and scrapes the floor','rears up on its back legs'],puddleimp:['dives into a puddle','rides up on a fountain'],
 gemmuncher:['tucks in its arms','throws both arms up'],flufflelgolem:['leans in and stomps its feet','raises its arms over its head'],runturtle:['pulls into its shell','rears up and wobbles']
};
const wildTimes={swipe:.75,appear:1.7,send:1.75,rain:3.3,act:1.75,cast:2.9,look:2.6,snack:1.5,tell:1.35,charge:1.35,stomp:1.45,dizzy:1.1,ouch:.9,win:3.0,lose:2.3};

function wildStage(r){
 const hunt=r.wild.when==='guard',A=hunt?{x:-1.45,z:2.15}:{x:-.05,z:1.72},B=hunt?{x:-.3,z:-.4}:{x:.35,z:-1.3};
 const a=vaultSpot(A,r.k),b=vaultSpot(B,r.k),d=Math.hypot(b.x-a.x,b.z-a.z);
 return {a,b,d,ux:(b.x-a.x)/d,uz:(b.z-a.z)/d,t:{x:a.x-1.08,z:a.z+.95}}
}
// Come close and it comes to you: a jump, a landing right in front of the player, and the battle is on. After a loss it
// waits until the player takes a few steps, so there is always time for a breath.
const ambushTime=()=>still()?.35:.62;
function stepAmbush(r,dt){
 const w=r.wild,a=team[0];if(!w||speaking||pan||toolRing||proud)return false;
 if(w.state==='calm'&&!r.open){
  // A calm Pal steps aside instead of blocking the way.
  const p=vaultSpot(w,r.k),d=distance(p,a);if(d<.95){const t=d<.05?0:Math.atan2(p.x-a.x,p.z-a.z);for(const k of [0,.9,-.9,1.7,-1.7]){const x=p.x+S(t+k)*dt*3.2,z=p.z+C(t+k)*dt*3.2;if(indoorClear(x,z,.28)){w.x+=x-p.x;w.z+=z-p.z;break}}}
  return false
 }
 if(!wildHere(r))return false;
 if(w.leap){
  keys.clear();a.yaw=Math.atan2(vaultSpot(w.leap.to,r.k).x-a.x,vaultSpot(w.leap.to,r.k).z-a.z);
  if(clock-w.leap.at>ambushTime()){Object.assign(w,w.leap.to);w.leap=null;startWild()}
  return true
 }
 const p=vaultSpot(w,r.k),d=distance(p,a),range=w.when==='guard'?2.7:3.1;
 if(w.wary){w.gap??=d;if(Math.abs(d-w.gap)>.6){w.wary=false;w.gap=null}return false}
 if(d>range||clock-Math.max(w.at,r.fixedAt||0)<1.1)return false;
 // It lands an arm's length away, on the side it came from.
 const far=Math.max(.01,d),reach=Math.min(1.25,far*.8),c=vaultSpot({x:0,z:0},r.k);w.den={x:w.x,z:w.z};
 w.leap={at:clock,from:{x:w.x,z:w.z},to:{x:a.x+(p.x-a.x)/far*reach-c.x,z:a.z+(p.z-a.z)/far*reach-c.z}};
 msg.textContent='';until=0;keys.clear();gameSound('hop',w.id);gameSound('ping',5);return true
}
// The battle has its own camera once the screen is full of static. Until then the room is still seen from above.
const inBattle=()=>!!wild&&(wild.phase!=='swipe'||wildAge()>=.38);
function startWild(){
 const r=call,w=r.wild,a=team[0],big=w.when==='guard',at=vaultSpot(w,r.k);
 if(speaking)closeTalk();w.den||={x:w.x,z:w.z};w.leap=null;w.wary=false;
 const st=wildStage(r);
 wild={r,w,st,big,back:{x:a.x,z:a.z,yaw:a.yaw},home:{x:at.x,z:at.z},phase:'swipe',at:clock,turns:0,shake:0,shot:null,
  you:{id:a.id,hp:100,special:2,snack:1,shield:progress.has('shield-v1')},foe:{id:w.id,hp:big?150:{go:62,fix:74,test:84}[w.level],max:big?150:{go:62,fix:74,test:84}[w.level]},pick:0,note:'',plan:null,looked:false,first:!wildMet()};
 keys.clear();escort=null;particles=[];cam.drag=null;msg.textContent='';until=0;$('interactPrompt').hidden=true;promptTarget=null;$('waypoint').hidden=true;if($('placeRibbon'))$('placeRibbon').hidden=true;
 globalThis.document?.body?.classList?.add('wildBattle');drawCase();gameSound('charge');gameSound('ping',5);drawWildHud()
}
const wildMet=()=>deskSave().met;
function wildGo(phase,extra={}){Object.assign(wild,{phase,at:clock,fx:false},extra);drawWildHud()}
const wildAge=()=>clock-wild.at,wildU=()=>Math.max(0,Math.min(1,wildAge()/(wildTimes[wild.phase]||1)));
const palWord=()=>adventureName(wild.you.id),foeWord=()=>(wild.big?'Static ':'wild ')+names[wild.foe.id],cap=s=>s[0].toUpperCase()+s.slice(1);

// ---- Choices
const wildMenu=()=>[
 {id:'quick',name:wildQuick[wild.you.id].name,about:'Reliable. Tap Space on the ring for more'},
 {id:'special',name:wildCastFx[wild.you.id][0],about:wild.you.special?'Strong · '+wild.you.special+' left':'All used up',off:!wild.you.special},
 {id:'look',name:'Look closely',about:wild.looked?'You know its moves':'Learn how it attacks'},
 {id:'snack',name:'Share a snack',about:wild.you.snack?'Restores 40 energy · 1 left':'All gone',off:!wild.you.snack}
];
function wildPick(i){
 if(wild?.phase!=='menu')return;
 const m=wildMenu()[i];if(!m||m.off){gameSound('wrong');return}
 wild.pick=i;wild.tap=null;gameSound('stamp');
 if(m.id==='quick'){gameSound('swing',wild.you.id);return wildGo('act',{note:palWord()+' uses '+m.name+'!'})}
 if(m.id==='special'){wild.you.special--;gameSound('special',wild.you.id,true);return wildGo('cast',{note:palWord()+' uses '+m.name+'!'})}
 if(m.id==='look'){wild.looked=true;const [c,s]=wildSigns[wild.foe.id]||['crouches low','rises up tall'];return wildGo('look',{note:'When it '+c+', it charges. Hop aside! When it '+s+', it stomps. Jump!'})}
 wild.you.snack--;wild.you.hp=Math.min(100,wild.you.hp+40);gameSound('item');wildGo('snack',{note:palWord()+' shares a peach and feels better.'})
}
// The wild Pal chooses, and its body shows which one is coming.
function wildTurn(){
 const w=wild;w.turns++;w.plan=w.plan==='charge'?(Math.random()<.68?'stomp':'charge'):Math.random()<.68?'charge':'stomp';if(w.turns===1)w.plan='charge';
 w.answer=null;gameSound('ping',2);wildGo('tell',{note:cap(foeWord())+' '+(wildSigns[w.foe.id]||['crouches low','rises up tall'])[w.plan==='charge'?0:1]+'.'})
}
function wildAnswer(kind){
 const w=wild;if(!w||w.answer||!['tell','charge','stomp'].includes(w.phase))return;
 // Nothing lands during the wind-up, so a press that comes too soon only warns the player.
 if(w.phase==='tell'){if(!w.early){w.early=clock;gameSound('paper')}return}
 w.answer={kind,at:clock,u:wildU()};gameSound('gust')
}
const wildContact={charge:.58,stomp:.62};
const wildGood=w=>!!w.answer&&w.answer.kind===(w.plan==='charge'?'hop':'jump')&&w.answer.u>=wildContact[w.plan]-.44&&w.answer.u<=wildContact[w.plan]+.015;
function wildHurt(amount,bonus){
 const w=wild,open=w.open?1.6:1,n=Math.round(amount*open*(bonus?1.35:1));w.foe.hp=Math.max(0,w.foe.hp-n);w.pop={n,at:clock,bonus:bonus||w.open,foe:true};w.shake=clock;w.open=false;gameSound('impact',w.you.id);drawWildHud()
}
function stepWild(dt){
 // Only the Pal in the battle is on stage. The one that walks behind the trainer waits.
 escort=null;
 const w=wild,p=w.phase,t=wildAge(),u=wildU();
 for(const q of particles){q.x+=q.dx*dt;q.y+=q.dy*dt;q.t-=dt}if(particles.length)particles=particles.filter(q=>q.t>0);
 if(p==='menu')return;
 if(p==='act'||p==='cast'){
  const hit=p==='act'?wildQuick[w.you.id].hit:.66;
  if(!w.fx&&u>=hit){w.fx=true;const good=w.tap!==null&&Math.abs(w.tap-hit)<=(p==='cast'?.058:.085);w.nice=good;wildHurt(p==='act'?19:33,good);if(good)w.note='Perfect timing!';drawWildHud()}
 }
 if((p==='charge'||p==='stomp')&&!w.fx&&u>=wildContact[p]){
  w.fx=true;const ok=wildGood(w);w.dodged=ok;
  if(ok){w.open=true;gameSound('right',4)}
  else{
   let n=(p==='charge'?24:20)+(w.big?6:0);
   if(w.you.shield&&w.you.hp-n<=25){w.you.shield=false;w.saved=clock;n=0;gameSound('block',w.you.id);w.note='The Emergency Shield caught it!'}
   else{gameSound('impact',w.foe.id);w.note=w.answer?w.answer.kind===(p==='charge'?'hop':'jump')?'A little too soon!':p==='charge'?'That was a charge. Hop aside!':'That was a stomp. Jump over it!':p==='charge'?'It charged! Next time, hop aside.':'It stomped! Next time, jump.'}
   w.you.hp=Math.max(0,w.you.hp-n);if(n){w.pop={n,at:clock,foe:false};w.shake=clock}drawWildHud()
  }
 }
 if(t<(wildTimes[p]||1)*(still()&&p!=='cast'?.7:1))return;
 if(p==='swipe'){gameSound('special',w.foe.id,true);return wildGo('appear',{note:'A '+foeWord()+' is buzzing with static!'})}
 if(p==='appear'){gameSound('hello');return wildGo('send',{note:'“'+palWord()+', you’re up!”'})}
 if(p==='send'&&wildRain()){gameSound('gust');return wildGo('rain',{note:cap(w.foe.id==='puddleimp'?foeWord():palWord())+' calls the rain. Watch the puddles!'})}
 if(p==='send'||p==='rain')return wildGo('menu',{note:'What should '+palWord()+' do?'});
 if(p==='act'||p==='cast'){if(w.foe.hp<=0){gameSound('spree');return wildGo('win',{note:'The static pops like a bubble!'})}return wildTurn()}
 if(p==='look')return wildGo('menu',{note:'What should '+palWord()+' do?'});
 if(p==='snack')return wildTurn();
 if(p==='tell')return wildGo(w.plan);
 if(p==='charge'||p==='stomp'){
  if(w.you.hp<=0)return wildGo('lose',{note:palWord()+' needs to sit down for a minute.'});
  if(w.dodged){gameSound('ping',4);return wildGo('dizzy',{note:'Clean dodge! It’s dizzy. Your next move hits harder.'})}
  if(w.big&&w.foe.hp<w.foe.max/2&&!w.again){w.again=true;w.plan=w.plan==='charge'?'stomp':'charge';w.answer=null;gameSound('ping',2);return wildGo('tell',{note:'It isn’t finished! It '+(wildSigns[w.foe.id]||['crouches low','rises up tall'])[w.plan==='charge'?0:1]+'.'})}
  w.again=false;return wildGo('ouch')
 }
 if(p==='dizzy'||p==='ouch'){w.again=false;return wildGo('menu',{note:w.open?'It’s dizzy! What should '+palWord()+' do?':'What should '+palWord()+' do?'})}
 if(p==='win')return endWild(true);
 if(p==='lose')return endWild(false)
}
// The guardian can leap out right where the player stood, so step to the nearest open floor afterwards.
function clearOf(a){
 for(let r=0;r<2.4;r+=.2)for(let i=0;i<(r?16:1);i++){const x=a.x+r*S(i*tau/16),z=a.z+r*C(i*tau/16);if(indoorClear(x,z,.34)){a.x=x;a.z=z;return}}
}
// A calm Pal rests near the computer, clear of the puzzle and the gate.
const calmSpot={plug:{x:1.85,z:-3.45},number:{x:4.3,z:-.35},name:{x:4.25,z:-.75}};
function endWild(won){
 const {r,w,back,you}=wild,a=team[0],id=you.id;wild=null;globalThis.document?.body?.classList?.remove('wildBattle');if($('wildHud'))$('wildHud').hidden=true;
 delete a.arms;Object.assign(a,{x:back.x,z:back.z,yaw:Math.PI});a.bend=a.nod=a.look=a.lean=0;cx=a.x;cz=a.z;cam.dist=0;cam.angle=0;cam.pitch=.52;particles=[];keys.clear();escort=null;followPal(a,0);
 clearOf(a);cx=a.x;cz=a.z;
 // A calmed Pal is a Pal you have met.
 if(won&&names[w.id]&&ids.includes(w.id))logPal(w.id);
 const d=deskSave();if(!d.met){d.met=true;deskStore(d)}
 if(!won){Object.assign(w,{...w.den,wary:true,gap:null,at:clock});say(adventureName(id)+' needs a breather. Nothing is lost. Try again when you’re ready.',5);return drawCase()}
 Object.assign(w,{state:'calm',at:clock,...(w.when==='guard'?{x:w.x,z:w.z}:calmSpot[r.fault])});r.tip=wildTip(r);gameSound('hello');drawCase();
 clearOf(a);cx=a.x;cz=a.z;const tip=names[w.id]+' calms down. '+r.tip;
 // The calm Pal says it with a hop, and play goes straight on.
 drawCase();
 if(w.when==='guard'){openBox();return}
 if(r.stage==='fix'&&!run.daily){startPan(r);say(r.how,7)}else say(tip,6)
}
function wildKey(e){
 if(!wild||e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.code==='Escape'){if(!e.repeat)menu(!paused);return}
 if(paused)return;
 const k=e.code;if(['Space','Enter','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k))e.preventDefault?.();
 if(e.repeat)return;
 if(wild.phase==='menu'){
  const n=/^(?:Digit|Numpad)([1-4])$/.exec(k);if(n)return wildPick(+n[1]-1);
  const step={ArrowUp:-2,KeyW:-2,ArrowDown:2,KeyS:2,ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1}[k];
  if(step){wild.pick=(wild.pick+step+4)%4;gameSound('paper');return drawWildHud()}
  if(['Enter','Space','KeyE','KeyJ'].includes(k))wildPick(wild.pick);return
 }
 wildTap(['KeyA','KeyD','ArrowLeft','ArrowRight'].includes(k)?'hop':['Space','KeyW','ArrowUp'].includes(k)?'jump':['KeyE','KeyJ','Enter'].includes(k)?'hit':'')
}
function wildTap(kind){
 const w=wild;if(!w||!kind)return;
 if(w.phase==='act'||w.phase==='cast'){if(kind!=='hop'&&w.tap===null)w.tap=wildU();return}
 if(kind!=='hit')return wildAnswer(kind);
 // Impatient players can move the introductions along.
 if(['appear','send','rain','look','snack','dizzy','ouch'].includes(w.phase)&&wildAge()>.45)w.at=clock-(wildTimes[w.phase]||1)
}

// ---- The words and buttons
let wildHtml='';
function drawWildHud(){
 const el=$('wildHud');if(!el||!wild)return;const w=wild,p=w.phase,bar=(n,max,c)=>'<i class="bar '+c+'"><b style="width:'+Math.max(0,100*n/max).toFixed(1)+'%"></b></i>';
 const intro=p==='swipe',guard=['tell','charge','stomp'].includes(p),teach=guard&&(w.looked||w.first&&w.turns<3),want=w.plan==='charge'?'hop':'jump';
 const h=(intro?'':'<div class="plate foe"><strong>'+cap(foeWord())+'</strong><small>Static</small>'+bar(w.foe.hp,w.foe.max,'static')+'</div>'+(p==='appear'?'':'<div class="plate you"><strong>'+palWord()+'</strong><small>Energy '+Math.ceil(w.you.hp)+' / 100'+(w.you.shield?' · Shield ready':'')+'</small>'+bar(w.you.hp,100,w.you.hp<=30?'low':'energy')+'</div>'))+
  (intro?'':'<div class="panel"><p aria-live="polite">'+w.note+'</p>'+(p==='menu'?'<div class="moves">'+wildMenu().map((m,i)=>'<button data-move="'+i+'"'+(m.off?' disabled':'')+(i===w.pick?' class="on"':'')+'><kbd>'+(i+1)+'</kbd><span><b>'+m.name+'</b><small>'+m.about+'</small></span></button>').join('')+'</div>':
   guard?'<div class="moves two"><button data-tap="hop"'+(teach&&want==='hop'?' class="on"':'')+'><kbd>A D</kbd><span><b>Hop aside</b></span></button><button data-tap="jump"'+(teach&&want==='jump'?' class="on"':'')+'><kbd>Space</kbd><span><b>Jump</b></span></button></div>':
   (p==='act'||p==='cast')&&!w.fx?'<div class="moves two"><button data-tap="jump"><kbd>Space</kbd><span><b>Tap when the rings meet</b></span></button></div>':'')+'</div>');
 if(h!==wildHtml||el.hidden){wildHtml=h;el.innerHTML=h;el.hidden=false;el.onclick=e=>{const b=e.target.closest?.('button');if(!b||paused)return;if(b.dataset.move!==undefined)wildPick(+b.dataset.move);else wildTap(b.dataset.tap)}}
}

// ---- Acting
// Where both Pals and the trainer are right now.
function wildPose(){
 const w=wild,{a,b,d,ux,uz,t}=w.st,p=w.phase,u=wildU(),T=still()?0:clock,quiet=still(),face=Math.atan2(ux,uz);
 const place=(from,s,m,far)=>({x:from.x+s*ux*(m.go||0)*far+uz*(m.side||0),z:from.z+s*uz*(m.go||0)*far-ux*(m.side||0),y:m.deep?m.y||0:Math.max(0,m.y||0)});
 const idle=(k)=>({y:0,spin:[0,0,0],tall:1+.012*S(T*3.1+k),wide:1-.008*S(T*3.1+k)});
 let me=idle(0),it=idle(2),far=d-(w.big?1.05:.82);const jitter=!w.open&&!['win','lose'].includes(p)?.018*S(T*41):0;
 if(p==='appear'){const h=bump(u,.05,.42);it={y:1.3*h,spin:[0,0,ease(u,.05,.42)],tall:1-.32*bump(u,.40,.56)+.05*h,wide:1+.22*bump(u,.40,.56),limbs:{head:[.3*S(T*24)*ease(u,.5,.7)*back(u,.85,1),.25*S(T*31)*ease(u,.5,.7)],arm:[-.5*bump(u,.5,1),.4*bump(u,.5,1)]}}}
 if(p==='send'){
  // It runs out from behind the trainer, leaps and lands ready.
  const run=ease(u,.18,.52),leap=ease(u,.5,.74);me={y:.09*Math.abs(S(u*44))*bump(u,.16,.52)+1.0*bump(u,.5,.75),spin:[ease(u,.5,.74)*(wildQuick[w.you.id]===wildQuick.mistkitty||w.you.id==='slimebun'?1:0),0,w.you.id==='shadowpuff'?ease(u,.5,.74):0],tall:1-.24*bump(u,.73,.86),wide:1+.16*bump(u,.73,.86),run:bump(u,.16,.54)};
  // The way runs in a curve around the trainer, never through. It faces where it is going, then turns to the wild Pal.
  const [from,by]=w.r.wild.when==='guard'?[[-1.25,.5],[-1.2,-1.9]]:[[.85,1.1],[1.45,.1]],s=.58*run+.42*leap,q=1-s,at=n=>n[0]*q*q+n[1]*2*q*s+n[2]*s*s,xs=[t.x+from[0],t.x+by[0],a.x],zs=[t.z+from[1],t.z+by[1],a.z];
  me.at={x:at(xs),z:at(zs)};const way=Math.atan2((xs[1]-xs[0])*q+(xs[2]-xs[1])*s,(zs[1]-zs[0])*q+(zs[2]-zs[1])*s)-face;me.turn=Math.atan2(S(way),C(way))*back(u,.5,.72)
 }
 if(p==='rain'){const k=ease(u,.03,.14)*back(u,.88,1),m={y:.10*Math.abs(S(u*38))*k,tall:1+.08*k,spin:[-.03*k,.03*S(u*24)*k,quiet?0:ease(u,.04,.30)*2],limbs:{arm:[-2.6*k,.55*k+.15*S(u*30)*k],head:[-.4*k,0]}};if(w.foe.id==='puddleimp')it=m;else me=m}
 if(p==='act'){
  const q=wildQuick[w.you.id],m=q.at(u);me=quiet?{go:bump(u,.3,.8),y:0}:m;
  const f=(u-q.hit)/.3;if(f>0&&f<1.3)it={...it,go:-.10*bump(f,0,1.2),y:.16*bump(f,0,.7),spin:[-.07*bump(f,0,1),0,0],tall:1-.2*bump(f,0,.5),wide:1+.14*bump(f,0,.5),limbs:{head:[-.5*bump(f,0,1),0],arm:[.8*bump(f,0,1),.5*bump(f,0,1)]}}
 }
 if(p==='cast'){me=quiet?me:castPose[wildCastFx[w.you.id][2]](u);const f=(u-castHit)/.26;if(f>0&&f<1.25)it={...it,go:-.14*bump(f,0,1.2),y:.24*bump(f,0,.9),spin:[-.05*bump(f,0,1),.06*S(f*22)*bump(f,0,1.2),0],tall:1-.16*bump(f,0,.6),wide:1+.12*bump(f,0,.6),limbs:{arm:[.6*bump(f,0,1),.7*bump(f,0,1)]}}}
 if(p==='look')it={...it,limbs:{head:[.12*S(T*2),.25*S(T*1.6)]}};
 if(p==='snack')me={...me,y:.22*Math.abs(S(u*Math.PI*3))*back(u,.75,1),tall:1-.08*Math.abs(S(u*Math.PI*6)),limbs:{head:[.4*Math.abs(S(u*Math.PI*4)),0]}};
 const flat={slimebun:.5,puddleimp:.3}[w.foe.id]??.8;
 if(p==='tell'){const k=ease(u,.05,.4),s=S(T*(w.plan==='charge'?17:29));
  it=w.plan==='charge'?{go:-.10*k,y:0,tall:1-(1-flat)*k,wide:1+(1-flat)*.6*k,spin:[.045*k,.012*s*k,0],limbs:{tuck:w.foe.id==='runturtle'?1-.65*k:1,arm:w.foe.id==='gemmuncher'?[-1.1*k,-.2*k]:[.5*s*k,.1],leg:[-.55*s*k,0],head:[.42*k,0]}}:
   {y:.05*Math.abs(s)*k,tall:1+.26*k,wide:1-.10*k,spin:[-.055*k,.016*s*k,0],limbs:{arm:[-2.4*k,.45*k],head:[-.42*k,0]}}}
 if(p==='charge'){
  // The first beat holds the wind-up, so the player always sees it leave.
  const hit=wildContact.charge,go=ease(u,.14,hit),q=wildQuick[w.foe.id],v=u<hit?q.hit*(.32+.68*ease(u,.10,hit)):q.hit+(1-q.hit)*ease(u,hit,1),m=quiet?{}:q.at(v),ok=w.fx&&w.dodged;
  it={...m,go:ok?go*(1+.2*bump(u,hit,1)):go-(w.fx?ease(u,.66,.98):0),side:ok?0:(m.side||0)*.5,y:Math.min(m.y||0,ok?.4:1.4)*(ok?back(u,hit,.72):1)};
  if(ok)it.spin=[.10*bump(u,hit,.9),.22*bump(u,hit,1),ease(u,hit,.95)]
 }
 if(w.foe.id==='puddleimp'&&(p==='tell'||p==='charge'||p==='stomp'))it=impMoves(w,p,u,quiet);
 else if(p==='stomp'){const up=ease(u,.06,.24),down=ease(u,.30,.38),land=bump(u,.37,.52);it={y:1.2*up*(1-down),tall:1+.2*(1-down)*back(u,.0,.3)-.34*land,wide:1+.24*land,spin:[quiet?0:.06*bump(u,.05,.36),0,quiet?0:ease(u,.05,.34)],limbs:{arm:[-2.4*(1-down),.5*(1-down)+.4*land],leg:[.5*bump(u,.08,.36),.2]}}}
 if(p==='charge'||p==='stomp'){
  const n=w.answer;if(n){const v=Math.max(0,Math.min(1,(u-n.u)/Math.max(.42,(wildContact[p]-n.u)/(n.kind==='hop'?.68:.55))));if(n.kind==='hop')me={side:-1.05*ease(v,0,.5)*(p==='charge'&&!(w.fx&&!w.dodged)?1:back(v,.7,1)),y:.42*bump(v,0,.55)+.16*bump(v,.7,1),spin:[0,(quiet?0:.07)*bump(v,0,.6),0],tall:1-.14*bump(v,.45,.7),limbs:{arm:[-.4*bump(v,0,.6),.6*bump(v,0,.6)]}};else me={y:.85*bump(v,.02,.92),spin:[0,0,quiet?0:ease(v,.05,.9)*(w.you.id==='shadowpuff'||w.you.id==='mistkitty'?1:0)],tall:1+.1*bump(v,.05,.5)-.18*bump(v,.88,1),limbs:{leg:[-.8*bump(v,.1,.8),.2],arm:[-1.3*bump(v,.05,.8),.6]}}}
  if(w.fx&&!w.dodged){const f=(u-wildContact[p])/.34;me={...me,go:-.12*bump(f,0,1.3),y:.35*bump(f,0,.8),spin:[-.09*bump(f,0,1),quiet?0:.03*S(f*26)*bump(f,0,1.2),0],tall:1-.2*bump(f,0,.5),wide:1+.14*bump(f,0,.5),limbs:{arm:[.9*bump(f,0,1),.6*bump(f,0,1)],head:[-.5*bump(f,0,1),0]}}}
 }
 if(p==='dizzy'||p==='menu'&&w.open)it={...it,spin:[.03*S(T*3.1),.05*C(T*3.1),0],tall:.95,limbs:{head:[.35*S(T*3.1),.4*C(T*3.1)],arm:[.25,.3]},go:p==='dizzy'&&w.plan==='charge'?back(u,.05,.7):0,side:p==='dizzy'&&w.plan==='charge'&&w.foe.id==='puddleimp'?.85*back(u,.05,.7):0};
 // After a hop it waits to the side until the wild Pal has staggered home.
 if(p==='dizzy'&&w.plan==='charge')me={...me,side:-1.05*back(u,.5,.95),y:.16*bump(u,.5,.95)};
 if(p==='win'){const burst=bump(u,.02,.26),sit=ease(u,.5,.68);it={y:.5*burst+.22*Math.abs(S((u-.68)*22))*ease(u,.68,.72),spin:[0,quiet?0:.03*S(T*46)*back(u,.22,.34)+.045*S(T*19)*bump(u,.3,.5),0],tall:1+.12*burst-.10*sit*bump(u,.5,.72),limbs:{head:[.3*S(T*15)*bump(u,.3,.5),.2*S(T*2.4)*sit],arm:[-1.1*ease(u,.7,.78)*Math.abs(S(T*5)),.4*sit]}};me={y:.42*Math.abs(S(u*Math.PI*5))*ease(u,.35,.45),spin:[0,0,quiet?0:ease(u,.5,.72)],tall:1-.06*Math.abs(S(u*Math.PI*10))}}
 if(p==='lose'){const k=ease(u,.08,.4);me={y:0,tall:1-.30*k,wide:1+.12*k,spin:[.05*k,.02*S(T*2)*k,0],limbs:{head:[.55*k,.12*S(T*2)*k],arm:[.35*k,.2*k],leg:['bonepup','mistkitty'].includes(w.you.id)?[-.15*k,.1*k]:[-.8*k,.3*k]}}}
 const A=me.at?{...me.at,y:me.y}:place(a,1,me,far),B=place(b,-1,it,far);B.x+=quiet?0:jitter;
 return {me:{...me,...A},it:{...it,...B},face}
}
// The Puddle Imp fights with its own weather. A crouch becomes a dive, and it comes up out of the puddle beside you.
function impMoves(w,p,u,quiet){
 const arms=k=>({arm:[-2.4*k,.4*k]});
 if(w.plan==='charge'){
  if(p==='tell'){const d=ease(u,.72,.94);return {deep:true,y:.95*bump(u,.42,.86)-1.75*d,spin:[quiet?0:.5*ease(u,.5,.84),.02*S(u*60)*back(u,.4,.5),0],tall:1-.22*bump(u,.02,.46),wide:1+.12*bump(u,.02,.46),limbs:arms(ease(u,.42,.6))}}
  const hit=wildContact.charge,out=ease(u,hit-.09,hit+.02),ok=w.fx&&w.dodged,fall=ease(u,hit+.1,.92);
  return {deep:true,go:.9*ease(u,.04,hit-.12)+.1*out-(w.fx&&!ok?ease(u,.68,.98):0),side:ok?.85*fall:0,y:-1.75*(1-out)+(ok?1.25*bump(u,hit-.06,.94):1.0*bump(u,hit-.06,.78)+(w.fx?.5*bump(u,.7,1):0)),spin:[ok&&!quiet?ease(u,hit,.92):0,ok?.12*fall:0,quiet||ok?0:ease(u,hit-.05,.8)],tall:1+.2*bump(u,hit-.08,.72)-(ok?.35*bump(u,.86,1):0),wide:1+(ok?.25*bump(u,.86,1):0),limbs:arms(bump(u,hit-.08,.9))}
 }
 if(p==='tell'){const k=ease(u,.25,.8);return {y:.55*k+.04*S(u*50)*k,tall:1+.06*k,spin:[0,.03*S(u*40)*k,0],limbs:arms(k)}}
 const down=ease(u,.28,.38),land=bump(u,.37,.52);return {y:(.55+.75*ease(u,0,.2))*(1-down),tall:1+.12*(1-down)-.34*land,wide:1+.24*land,spin:[quiet?0:.06*bump(u,.05,.36),0,0],limbs:arms(1-down)}
}
// ---- Rain and puddles
const wildRain=()=>wild&&(wild.foe.id==='puddleimp'||wild.you.id==='puddleimp');
// Where the puddles lie: along the line from your Pal to the wild one, then to the side, then their size.
function rainPuddles(w){
 const {d}=w.st,out=[[1,0,.72],[(w.big?1.05:.82)/d,0,.62],[.66,.95,.4],[.60,-.92,.46],[1.12,-1.3,.42],[1.0,1.35,.44],[-.12,1.35,.46]];if(w.you.id==='puddleimp')out.push([0,0,.66]);
 return out.map(([s,side,r])=>({x:w.st.a.x+w.st.ux*s*d+w.st.uz*side,z:w.st.a.z+w.st.uz*s*d-w.st.ux*side,r}))
}
const rainPower=()=>{const p=wild.phase,u=wildU();return !wildRain()||['swipe','appear','send'].includes(p)?0:p==='rain'?ease(u,.52,.97):p==='win'?back(u,.05,.45):1};
// A disc whose colour channel runs from 0 in the middle to 1 at the shore, so the shader can grow it and light its rim.
function puddleBuffer(n){
 const v=[],at=(i,q)=>{const a=i*tau/44,r=q*(1+.11*S(a*3+n*2.1)+.07*S(a*5+n));return [r*C(a),0,r*S(a)]},put=(i,q)=>v.push(...at(i,q),q,(n%7)/7,0,35);
 for(let i=0;i<44;i++)for(const [f,g] of [[0,.5],[.5,1]]){put(i,f);put(i+1,g);put(i,g);put(i,f);put(i+1,f);put(i+1,g)}
 return new Float32Array(v)
}
const spoutMesh=h=>{const v=[],t=still()?0:clock,put=(a,y)=>{const r=.34+.10*S(y*7-t*9)*.5+.16*(1-y/h)**3+.1*(y/h)**6;v.push(r*C(a),y,r*S(a),.25+.3*(y/h),.5,1,35)};for(let j=0;j<7;j++)for(let i=0;i<14;i++){const a=i*tau/14,b=(i+1)*tau/14,y=h*j/7,z=h*(j+1)/7;put(a,y);put(a,z);put(b,z);put(a,y);put(b,z);put(b,y)}return new Float32Array(v)};
function drawPuddles(){
 if(!wildRain())return;const g=rainPower();if(g<=0)return;
 rainPuddles(wild).forEach((p,i)=>drawPlace(placeMesh('puddle'+i,puddleBuffer(i),p.r),p.x,.022+.0015*i,p.z,Math.max(.01,Math.min(1,g*1.5-i*.07))));
 const q=wildNow?.it;if(q&&wild.foe.id==='puddleimp'&&wild.plan==='stomp'&&['tell','stomp'].includes(wild.phase)&&q.y>.12){const m=liveMesh('spout',()=>{},spoutMesh(q.y+.06));drawPlace(m,q.x,.03,q.z,1)}
}
function drawRain(){
 if(!wildRain())return;const w=wild,g=rainPower(),p=w.phase,u=wildU(),n=wildNow;if(g<=0&&p!=='rain'||!n)return;
 const mine=w.you.id==='puddleimp',theirs=w.foe.id==='puddleimp',imp=theirs?n.it:n.me;
 if(!still()){
  if(p==='rain')mistSwirl(imp,u,theirs?wildTall(w):1.06);mistWash();if(g>0)rainFall(g);
 }
 // Underwater, only a racing ripple gives it away.
 const wake=(q,far)=>{for(let i=0;i<3;i++){const f=((still()?.4:clock*2.4)+i/3)%1,[X,Y,s]=project(q.x,q.z,.05);if(s>0){ctx.save();ctx.globalAlpha=1-f;ctx.strokeStyle='#eafaff';ctx.lineWidth=3.5;ctx.beginPath();ctx.ellipse(X,Y,s*(.12+.42*f),s*(.06+.2*f),0,0,tau);ctx.stroke();ctx.restore()}}};
 if(theirs&&n.it.y<-.7)wake(n.it);if(mine&&n.me.y<-.7)wake(n.me);
}
let wildNow=null;
function wildActors(){
 const w=wild,n=wildPose(),old=wildNow;
 // Nobody blinks from one place to another: each new move starts where the last one ended.
 if(w.stepKey!==w.phase+w.at){w.slide=w.stepKey&&old?{at:clock,me:['appear','swipe'].includes(w.lastPhase)?null:old.me,it:w.lastPhase==='swipe'?null:old.it}:null;w.stepKey=w.phase+w.at;w.lastPhase=w.phase}
 const f=w.slide?(clock-w.slide.at)/.32:1;if(f<1&&f>=0)for(const who of ['me','it']){const o=w.slide[who];if(o){const k=smooth(f,0,1),q=n[who];q.x=o.x+(q.x-o.x)*k;q.y=o.y+(q.y-o.y)*k;q.z=o.z+(q.z-o.z)*k}}
 wildNow=n;
 const actor=(id,m,yaw,tall,side)=>({...fighter(id,side),x:m.x,z:m.z,y:m.y,yaw,phase:clock*rigs[id][6]*.95,motion:m.run?.9*Math.min(1,m.run):0,guest:true,tall,
  pose:(q,bones)=>{if(m.limbs)applyLimbs(id,bones,{tuck:0,...m.limbs,...(m.limbs.tuck===undefined||m.limbs.tuck>=1?{tuck:undefined}:{})});return bodyMotion(bones,0,1,m.spin||[0,0,0],{tall:m.tall||1,wide:m.wide||1})}});
 const out=[];if(w.phase!=='swipe'||wildAge()>.38){out.push(actor(w.foe.id,n.it,n.face+Math.PI+(w.phase==='win'?.35:0),wildTall(w),1));if(w.phase!=='swipe'&&w.phase!=='appear')out.push(actor(w.you.id,n.me,n.face+(n.me.turn||0),1.06,0))}
 return out
}
const wildTall=w=>w.big?1.85:1.16;
// The trainer calls the moves: a point to send out, a sweep for each move, a cheer and a worried lean.
function wildTrainer(){
 const w=wild,a=team[0],m=studioAssets[trainer+'Stride'],p=w.phase,u=wildU(),{t}=w.st,f=Math.atan2(w.st.b.x-t.x,w.st.b.z-t.z);
 Object.assign(a,{x:t.x,z:t.z,y:0,yaw:f,blend:0,runMix:0,vy:0,airMix:0,jumps:0});cx=t.x;cz=t.z;
 if(!m?.pivots||!m.clips)return;
 const arm=(s,goal,k)=>({...reachArm(m,s,goal),w:k}),none=null;let L=none,R=none,bend=0,lean=0,nod=0;
 if(p==='send'){const k=ease(u,.10,.3)*back(u,.82,1),wind=bump(u,.02,.26);R=arm(1,[.10+.05*wind,.70+.22*wind,.42-.30*wind],Math.max(k,wind));L=arm(0,[-.2,.46,.12],k);bend=.10*k;lean=-.05*wind}
 if(p==='act'||p==='cast'){const k=bump(u,.0,.5);R=arm(1,[.22-.22*ease(u,.1,.3),.80,.34],k);bend=.12*k}
 if(p==='look'){R=arm(1,[.09,.90,.15],ease(u,.05,.2)*back(u,.86,1));bend=.16;nod=.1}
 if(p==='snack'){const k=bump(u,0,.8);R=arm(1,[.06,.58,.36],k);L=arm(0,[-.06,.58,.36],k);bend=.2*k}
 if((p==='charge'||p==='stomp')&&w.fx&&!w.dodged||p==='ouch'||p==='lose'){R=arm(1,[.05,.80,.16],.9);L=arm(0,[-.05,.80,.16],.9);bend=.12}
 if(p==='win'||p==='dizzy'){const j=still()?0:.05*S(clock*13);R=arm(1,[.20,1.12+j,.10],ease(u,.05,.25)*(p==='dizzy'?back(u,.7,1):1));L=p==='win'?arm(0,[-.20,1.12-j,.10],ease(u,.05,.25)):none;if(p==='win'&&!still())a.y=.10*Math.abs(S(clock*8))}
 if(L||R)Object.assign(a,{arms:[L,R],bend,lean,nod});else delete a.arms
}

// ---- Camera. Each beat has a shot, and quiet moments drift a little.
function wildShot(){
 const w=wild,{a,b}=w.st,p=w.phase,u=wildU(),t=w.st.t,f=Math.atan2(a.x-b.x,a.z-b.z),mid=k=>({x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k}),tall=width<height?1.35:1,big=w.big?1.18:1;
 const shot=(at,turn,pitch,dist,focus)=>({x:at.x,z:at.z,angle:f+turn,pitch,dist:dist*tall,focus});
 const n=wildNow;
 if(p==='swipe')return wildAge()<.38?null:shot(b,.12,.10,3.0*big,.62*big);
 if(p==='appear')return shot(b,.12+.10*u,.10,(3.3-.35*u)*big,.68*big);
 if(p==='send')return shot({x:(t.x+a.x)/2+.1,z:(t.z+a.z)/2-.25},w.big?.78-.10*u:-.62+.08*u,.20,3.9,.80);
 if(p==='rain'){const foe=w.foe.id==='puddleimp',q=foe?b:a;
  // The caster, then straight up at the gathering cloud, then the whole wet room.
  if(u<.30||still())return shot({x:q.x,z:q.z+.1},foe?.62-.2*u:1.75,.13,3.7*big,.92);
  if(u<.62){const f=ease(u,.30,.44);const o=stormEye(w);return {x:o.x,z:o.z,angle:.66-.4*(u-.30),pitch:-.50-.30*f,dist:3.3,focus:2.62}}
  return shot(mid(.5),.42-.10*u,.24,5.5*(w.big?1.08:1),.72)}
 if(p==='act'){const m=n?.me||a,h=Math.max(0,m.y||0),q=.5+.12*bump(u,.4,.8);return shot({x:m.x+(b.x-m.x)*q,z:m.z+(b.z-m.z)*q},.98-.22*u,.18,(4.7-.5*bump(u,.4,.8)+.55*h)*(w.big?1.12:1),.66+.32*h)}
 if(p==='cast'){const k=ease(u,.52,.68);return u<.32?shot({x:a.x-.1,z:a.z+.1},1.00+.3*u,.13,3.75,.76):shot(mid(.62+.30*k),.66-.16*u,.17,(4.9-1.15*k)*(w.big?1.12:1),.80)}
 if(p==='look')return shot(b,.62-.12*u,.11,(3.1-.3*u)*big,.62*big);
 // After a hop the camera eases around behind, so the wild Pal is seen rushing past.
 if((p==='charge'||p==='dizzy'&&u<.6)&&w.plan==='charge'&&w.answer?.kind==='hop')return shot(mid(.30),.06,.30,5.0*(w.big?1.08:1),.62);
 if(p==='tell'||p==='charge'||p==='stomp')return shot(mid(p==='tell'?.52:.46),.76,.24,5.0*(w.big?1.08:1),.62);
 if(p==='win')return shot(mid(.72),.86-.2*u,.14,(4.3-.4*u)*big,.7*big);
 if(p==='lose')return shot({x:a.x-.35,z:a.z+.15},1.05,.16,3.3,.62);
 return shot(mid(.46),.70+(still()?0:.05*S(clock*.45)),.23,5.0*(w.big?1.08:1),.66)
}
const wildGlide={menu:3.2,tell:4.5,charge:4.5,stomp:4.5,dizzy:3.2,ouch:3.2};
function wildView(dt){
 const s=wildShot();if(!s)return false;
 const w=wild,key=w.phase==='rain'&&!still()?'rain'+(wildU()<.30?0:wildU()<.62?1:2):w.phase==='cast'?'cast'+(wildU()<.32):w.phase==='swipe'?'appear':w.phase,cut=!w.shot||w.shot.key!==key&&(!wildGlide[w.phase]||w.shot.key==='send');
 const k=cut||still()?1:1-Math.exp(-dt*(wildGlide[w.phase]||9)),q=w.shot||{};
 if(cut||q.key!==key){const k0=keepInside(s,w.r.k);w.nudge=[k0.turned||0,k0.near||1]}s.angle+=w.nudge[0];s.dist*=w.nudge[1];
 const mix=(n)=>cut||q[n]===undefined?s[n]:q[n]+(s[n]-q[n])*k,angle=cut?s.angle:q.angle+Math.atan2(S(s.angle-q.angle),C(s.angle-q.angle))*k;
 w.shot={key,x:mix('x'),z:mix('z'),angle,pitch:mix('pitch'),dist:mix('dist'),focus:mix('focus')};
 const c=w.shot,age=clock-w.shake,j=still()||age>.32?0:(.32-age)*.22;
 Object.assign(cam,{x:c.x+j*S(clock*71),z:c.z,c:C(c.angle),s:S(c.angle),up:C(c.pitch),down:S(c.pitch),focus:c.focus+j*S(clock*83),dist:c.dist});
 // Leave room under the action for the message panel.
 cam.focus-=(w.lift=(w.lift??.05)+((w.phase==='menu'?height<=480?.2:.125:height<=480?.12:.05)-(w.lift??.05))*(still()?1:1-Math.exp(-dt*6)))*c.dist*.9;
 // Low shots never dip through the floor.
 cam.focus=Math.max(cam.focus,.16-cam.dist*cam.down);unit=height*1.11/cam.dist;return true
}

function drawWild(){
 const w=wild,p=w.phase,u=wildU(),n=wildNow||wildPose(),quiet=still(),tall=wildTall(w),{a,b}=w.st;
 const at=(q,h)=>project(q.x,q.z,q.y+h);
 // Static clings to the wild Pal until it is beaten.
 if(p!=='win'&&p!=='lose'&&!w.open&&n.it.y>-.3&&cam.down>0)staticAt({x:n.it.x,z:n.it.z},n.it.y+tall*.5,tall*.58,w.big);
 if(p==='win'&&u<.3){const [X,Y,s]=at(n.it,tall*.5);if(s>0)flash(X,Y,s*(w.big?2.2:1.5),u/.3,'255,170,240')}
 drawRain();
 // The timing ring closes on the moment of the hit.
 if((p==='act'||p==='cast'&&u>=.36)&&!w.fx&&w.tap===null){const hit=p==='act'?wildQuick[w.you.id].hit:.66,left=(hit-u)/(p==='cast'?.26:.36);if(left<1&&left>-.1){const [X,Y,s]=at({x:b.x,z:b.z,y:0},tall*.5);if(s>0)wildRing(X,Y,s*.42,Math.max(0,left),Math.abs(hit-u)<=(p==='cast'?.058:.085))}}
 if(w.pop&&clock-w.pop.at<.26&&['act','cast','charge','stomp'].includes(p)){const q=w.pop.foe?n.it:n.me,[X,Y,s]=at(q,(w.pop.foe?tall:1.06)*.5);if(s>0)flash(X,Y,s*.55,(clock-w.pop.at)/.26,w.pop.foe?'255,236,170':'255,190,170')}
 // The floor ring marks the Pal that is winding up, and a ring of light closes around yours.
 if(p==='charge'||p==='stomp'){
  if(p!=='tell'&&!w.fx&&!w.answer){const c=wildContact[p],left=(c-u)/.44;const [x,y,q]=at({x:a.x,z:a.z,y:0},.52);if(q>0&&left<1)wildRing(x,y,q*.5,Math.max(0,left),left<.98)}
 }
 if(w.saved&&clock-w.saved<1){const [x,y,s]=at(n.me,.5),f=clock-w.saved;if(s>0){ctx.save();ctx.globalAlpha=1-f;flash(x,y,s*1.1,f,'90,240,255');softRing(x,y,s*.75,3,'170,255,248',1-f);ctx.restore()}}
 if(w.pop&&clock-w.pop.at<1.1){const f=clock-w.pop.at,[x,y,s]=at(w.pop.foe?n.it:n.me,(w.pop.foe?tall:1.06)+.25+(quiet?0:.35*(1-Math.exp(-f*5))));if(s>0){const z=Math.min(46,s*.32)*(quiet?1:1+.5*Math.max(0,1-f/.12));ctx.save();ctx.globalAlpha=Math.min(1,(1.1-f)/.3);ctx.font='italic 900 '+z+'px Kanit,system-ui';ctx.textAlign='center';ctx.lineWidth=7;ctx.lineJoin='round';ctx.strokeStyle='#1b1f45';ctx.strokeText('−'+w.pop.n,x,y);ctx.fillStyle=w.pop.foe?w.pop.bonus?'#ffd12b':'#ffffff':'#ff9a8a';ctx.fillText('−'+w.pop.n,x,y);ctx.restore()}}
 if(p==='swipe')drawSwipe(wildAge()/wildTimes.swipe)
}
function wildRing(x,y,r,left,ready){softRing(x,y,r,2.4,'255,255,255',.95);softRing(x,y,r*(1+1.7*left),ready?5:3.4,ready?'127,245,196':'255,209,43',1)}
// The screen fills with bars of static from both sides, holds for a blink, and clears on the wild Pal.
function drawSwipe(f){
 const n=13,h=height/n,shut=still()?(f<.7?1:0):f<.5?ease(f,0,.42):back(f,.58,1);ctx.save();
 for(let i=0;i<n;i++){const q=Math.max(0,Math.min(1,shut*1.5-.5*(((i*5)%n)/n))),w=width*q*1.02,left=i%2;ctx.fillStyle=['#1a1036','#ff7be5','#26184a','#7ff5e6','#33205f'][(i*3)%5];ctx.fillRect(left?0:width-w,i*h-1,w,h+2);ctx.fillStyle='#ffffff30';if(!still())for(let j=0;j<5;j++){const v=S(i*37.7+j*91.3+Math.floor(f*22)*7.1)*43758.5,r=v-Math.floor(v);ctx.fillRect((left?0:width-w)+r*w*.9,i*h+h*.2,w*.06,h*.5)}}
 ctx.restore()
}
