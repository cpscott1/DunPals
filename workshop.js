// Tumbleton and Vault 1 share the world renderer and save flags.
const lab=(()=>{
 const root=$('studio'),rooms=/*VAULT_DATA*/;
 let active=false,room=-2,plan=[],pos=0,targets=[],guess=-1,run=false,demo=false,won=false,
   index=0,elapsed=0,t=0,message='',bubble='',react=0,asked=false,gate=0,
   // A failed plan holds Cog in place before he returns. fault marks the blocked command.
   hold=0,fault=-1,stopLabel='',
   // Focus survives a redraw. want is the last chosen button, landed is where focus was put.
   seek=false,want='',landed='',tabbed=false,
   savedCam,prevPause,tone,stepMode=false,clunk=0,bumped=0,celebrate=0,slide=0;
 const cog=fighter('cogcritter',0),cache=new Map();
 const ticks=()=>3-[1,2,3].filter(i=>progress.has('lookahead'+i)).length;
 function storedPlan(){
  const flag=[...progress].find(f=>f.startsWith('savedPlan:'+room+':'));
  return flag?.split(':')[2]
 }
 // Rooms 0–3 keep their original save and plan keys.
 const starter=4,advanced=3;
 const done=i=>progress.has(i===starter?'first-gate':'vault1-'+i);
 const rewarded=()=>progress.has('vault1-rewards')||done(advanced);
 const predicts=()=>room>0&&room!==starter;
 const unlocked=i=>i===starter||i===0||done(i)||done(i-1)||(i===advanced&&done(starter));
 const finishTile=()=>rooms[room][1]-(room===0||room===starter?1:2);
 const tile=i=>1.32*(i-(rooms[room][1]-1)/2);
 function chirp(freq=540,length=.09){
  if(soundOff||!tone)return;
  const o=tone.createOscillator(),g=tone.createGain(),now=tone.currentTime;
  o.type='sine';o.frequency.value=freq;g.gain.value=.045;
  g.gain.exponentialRampToValueAtTime(.0001,now+length);
  o.connect(g);g.connect(tone.destination);o.start();o.stop(now+length)
 }
 let cue=-10;
 function mentorExpression(now,age){
  const blink=Math.min(Math.abs(now%8.7-3.15),Math.abs(now%8.7-7.03));
  mentorGreets=age;
  gl.uniform2f(u('expression'),still()?0:Math.max(0,1-blink/.105),0)
 }
 function greet(words){
  if(asked)return;asked=true;cue=t;bubble=words;react=t+2;
  chirp(580)
 }
 // inside may name a machine, so the walk-in workshop can open it directly.
 function enter(inside=false){
  if(active||!team)return;
  active=seek=true;want=landed='';tabbed=false;prevPause=paused;paused=false;keys.clear();savedCam={...cam,drag:null,unit};
  if(audioBus)audioBus.master.setTargetAtTime(0,audioBus.ac.currentTime,.04);
  document.body?.classList.add('inWorkshop');root.hidden=false;
  change(inside?-1:-2);if(typeof inside==='string')act(inside)
 }
 function exit(){
  // The tracked visit is over once the shield or First Gate is done.
  if(pin==='class'&&(progress.has('shield-v1')||progress.has('first-gate')))pin=null;
  active=false;root.hidden=true;document.body?.classList.remove('inWorkshop');
  Object.assign(cam,savedCam);unit=savedCam.unit;paused=prevPause;keys.clear();soundLevel();
  if($('home').hidden===false)showMode(true);
  view(0);render()
 }
 function rewind(){
  bumped=celebrate=clunk=hold=0;fault=-1;
  pos=0;targets=room<0?[]:rooms[room][2].slice();index=0;elapsed=0;gate=0;
  run=won=stepMode=false;clunk=0
 }
 let bench=false,op='',limit=0,result='',sample=-1,testing=false,wait=0;
 const samples=[40,74,75,88];
 function testShield(){
  const damage=samples[++sample],on=shieldRule(damage,op,limit);
  if(on!==shieldRule(damage)){
   testing=false;clunk=t+.42;chirp(145);
   result=op==='<'?'At '+damage+' damage the shield was '+(on?'on':'off')+'. Less than is true when damage is low. Cog needs help when damage is high.':
    on?'At '+damage+' damage the shield was on too early. '+damage+' passes your test. Try a bigger number.':
    damage===limit?'So close! '+damage+' is not greater than '+limit+'. Which comparison counts '+damage+' too?':
    'At '+damage+' damage the shield was still off. '+damage+' has not reached '+limit+'. Try a smaller number.';
  }else if(sample===samples.length-1){
   testing=false;result='passed';mark('shield-v1');greet('Cog is protected!');chirp(920,.32)
  }else{wait=.82;chirp(on?780:470)}
  ui()
 }
 function shieldPanel(row){
  const code='<pre class="program">'+('if damage '+(op||'?')+' '+(limit||'?')+':').replace('<','&lt;')+'<br>    activate_shield()</pre>';
  if(result==='passed')return '<p class="note">✓ All four tests passed · Emergency Shield equipped</p>'+code+'<p>This is a conditional. The shield runs only when the test is true. In battle, a hit that would bring your Pal to 75 or more turns it on. It absorbs up to 15 damage, once per battle.</p><p class="note">Try in Battle leaves the workshop and opens the Rift Rumble.</p>'+row(button('fight','Try in Battle','primary')+button('inside','Back to workshop'));
  const choice=(id,label,selected)=>button(id,(selected?'✓ ':'')+label,selected?'chosen':'',testing);
  return '<p class="labPrompt"><strong>Mr. Cam</strong> Cog loses a life at 100 damage. Turn on his shield at 75 or higher. Once the rule works, your own Pal gets it too.</p>'+
   code+
   row(['<','>','>='].map((v,i)=>choice('op'+i,['&lt; less than','&gt; greater than','&gt;= at least'][i],op===v)).join(''))+
   row([50,75,90].map(v=>choice('limit'+v,v,limit===v)).join('')+button('test',testing?'Testing…':'Test on Cog','primary',testing||!op||!limit))+
   '<p class="note" aria-live="polite">'+(result||(testing?'Damage '+samples[sample]+' · Shield '+(shieldRule(samples[sample],op,limit)?'ON':'OFF'):'Choose a comparison and a number. The indented line runs only when the condition is true.'))+'</p>'
 }
 let intro=false,coaching=false,newPin=false;
 function change(i,replayLesson=false){
  if(i>=0&&(!rooms[i]||!unlocked(i)))return;
  bench=testing=false;sample=-1;
  intro=i===0&&(replayLesson||!progress.has('vault-demo'));
  coaching=intro;
  cue=t;room=i;guess=-1;asked=demo=false;message=bubble='';react=0;slide=intro?1.28:0;
  plan=i===2?['S','S','B']:[];rewind();ui()
 }
 function button(id,label,style='',disabled=false){
  return '<button data-act="'+id+'" class="'+style+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
 }
 function firstGateHint(){
  const correct='SBSS';
  const tips=['Start with Step to stand next to the dummy.',
   'Now Bump. Cog clears the dummy without moving.',
   'The path is clear. Step onto the empty tile.',
   'One more Step reaches the gold finish.'];
  const wrong=plan.findIndex((move,i)=>move!==correct[i]);
  if(wrong>=0)return 'Change command '+(wrong+1)+'. '+tips[wrong];
  return tips[plan.length]||'Your plan is ready. Choose Run or try Trace one command at a time.'
 }
 function ui(){
  const r=rooms[room],level=room<0?'SUNSPIRE COURT':room===starter?'FIRST MISSION':room===advanced?'OPTIONAL CHALLENGE':('WIND-UP VAULTS  /  1'+'ABCD'[room]);
  const title=bench?'Emergency Shield':room===-2?'Mr. Cam’s Clockwork Workshop':room===-1?'The workshop floor':r[0];
  const row=s=>'<div class="row">'+s+'</div>';
  let panel='';
  if(bench)panel=shieldPanel(row);
  else if(room===-2)panel='<p>Meet Mr. Cam and program Cog Critter in the Wind-Up Vaults.</p>'+button('inside','Enter workshop  ·  E','primary');
  else if(room===-1){
   const cleared=rooms.slice(0,starter).filter((_,i)=>done(i)).length;
   panel=row(button('hatch',(done(starter)?'Replay':'Start')+' Cog’s First Gate · E','primary')+
    button('bench',progress.has('shield-v1')?'✓ Shield equipped · Replay':'Build Emergency Shield','step'))+
    '<p class="note">Optional vaults · '+cleared+' / 4 rooms complete'+(rewarded()?' · Workshop Pin · '+ticks()+' Lookahead Ticks':'')+'</p>'+
    row(rooms.slice(0,starter).map((r,i)=>button('room'+i,(done(i)?'✓ ':'')+(i===advanced?'Advanced · ':'1'+'abc'[i]+'  ')+r[0],'',!unlocked(i))).join('')+
     button('tutorial','Quick tutorial'))
  }else if(won&&room===starter){
   panel='<p class="note">Gate open!'+(newPin?' · Workshop Pin earned':'')+'</p><p>You moved Cog with Step. Bump cleared the dummy while Cog stayed put.</p>'+
    row(button('retry','Replay')+button('room3','Optional · Advanced Gate Trial')+button('next','Back to workshop','primary'))
  }else if(won){
   panel='<p class="note">'+message+'</p><p>'+['You wrote a program! Three Steps took Cog from tile 1 to tile 4. Next, try Bump to clear a dummy.','Bump reached forward while Cog stayed put.','Removing one Step fixed the plan.','Workshop Pin  ·  '+ticks()+' Lookahead Ticks  ·  1 saved plan slot'][room]+'</p>'+
    row((rewarded()&&predicts()?button('save','Save plan'):'')+button('retry','Replay')+button('next',room===3?'Return to Mr. Cam':'Next room  →','primary'))
  }else if(intro){
   panel='<p><strong>Mr. Cam · Quick tutorial</strong></p><p>Let’s wind Cog up! A program is a list of instructions. Cog reads them from left to right. Each Step moves him one tile.</p><p class="note">He starts on tile 1. Can you get him to tile 4?</p>'+row(button('demo','Watch Cog','primary')+button('skip','Skip tutorial'))
  }else{
   const extras=rewarded()&&predicts();
   const hint=demo?'Watch the gold outline. Cog follows one instruction at a time.':
    coaching&&!run&&!stepMode?(plan.length<3?'Your turn! Choose Step (1) '+['three times','two more times','once more'][plan.length]+'.':'Choose Run to play all three Steps, or Trace to try one at a time.'):
    room===starter&&plan.length?'Bump clears a dummy on the next tile. Cog stays put. Step moves him forward.':
    room===1&&!done(1)?'Stop on the gold tile and clear the dummy beside it. Bump reaches one tile ahead without moving Cog. Predict where he will stop, then run.':r[4];
   panel='<p aria-live="polite">'+hint+'</p>';
   if(predicts())panel+=row('<span class="tag">⚑ Predict Cog’s last tile</span>'+Array.from({length:r[1]},(_,i)=>button('guess'+i,(guess===i?'⚑ ':'')+'Tile '+(i+1),guess===i?'chosen':'',run||stepMode)).join(''));
   panel+='<div class="row rail">'+Array.from({length:r[3]},(_,i)=>{
    const v=plan[i];return button('cut'+i,v?(fault===i?'✕ ':'')+(v==='S'?'➜ Step':'✦ Bump'):'Command '+(i+1),'slot '+(v==='S'?'step':v?'bump':'')+(fault===i?' fault':'')+((run||stepMode)&&index===i?' current':''),!v||run||stepMode)
   }).join('')+'</div>';
   panel+=row(run?button('stop',demo?'Skip demo':'Stop'):stepMode?button('stop','Reset')+button('single',room===starter?'Next command':'Next tile','primary'):
    button('S','➜ Step  ·  1','step',plan.length>=r[3])+(room?button('B','✦ Bump  ·  2','bump',plan.length>=r[3]):'')+
    (room===starter?button('hint','Hint'):'')+button('undo','Undo','',!plan.length)+button('clear','Clear','',!plan.length)+button('single','Trace','',!plan.length)+button('go','Run  ▶','primary',!plan.length));
   if(extras&&!run&&!stepMode)panel+=row(button('save','Save plan','',!plan.length)+button('recall','Load plan','',!storedPlan())+button('peek','Look ahead · '+ticks(),'',!ticks()||!plan.length));
   panel+='<p class="note" aria-live="polite">'+(message||(room===starter?'Hint helps with the next move. Undo removes the last command.':coaching?'Undo removes the last Step. Clear lets you start over.':extras?'Look ahead checks your plan without running it. '+(ticks()?'Uses left: '+ticks()+'.':'No uses left.'):'Select a command to add it. Click a filled slot to remove it.'))+'</p>'
  }
  const at=root.contains?.(document.activeElement)?document.activeElement.dataset.act:'';
  if(at&&at!==landed)want=at;
  root.innerHTML='<div class="strip"><div><small>'+level+'</small><h2>'+title+'</h2></div>'+row(
   (room>=0||bench?button('inside','Rooms'):'')+button('blips',soundOff?'Sound off':'Sound on')+
   button('leave','Exit  ×'))+'</div><div class="panel">'+panel+'</div>';
  if(!at&&!seek)return;
  // Return to the same button. If it is gone, use the main one. While every button is off, try again on the next redraw.
  const find=q=>root.querySelector?.(q);
  const next=(want&&find('[data-act="'+want+'"]:enabled'))||find('.panel .primary:enabled')||find('.panel button:enabled');
  next?.focus?.({preventScroll:true});landed=next?.dataset?.act||'';seek=!next
 }
 function start(single){
  if(!plan.length||won||run)return;
  if(predicts()&&guess<0){message='Predict first. Pick the tile where Cog will stop.';ui();return}
  if(!stepMode)rewind();run=true;stepMode=single;elapsed=0;message=demo?'Watch the highlighted tile.':'Running command '+(index+1)+' of '+plan.length;ui()
 }
 // Hold Cog where he stopped, then frame() sends him back to the start.
 function fail(reason,tip,label,blocked=true){
  run=stepMode=false;message=reason;hold=1.2;stopLabel=label;
  fault=blocked?index:-1;
  if(blocked)clunk=t+.44;
  greet(tip);chirp(blocked?145:330,blocked?.24:.14);ui()
 }
 // The plan ended early, or walked too far, but no command was blocked.
 function shortfall(){
  const end=finishTile(),where=room===starter?'':' on tile '+(pos+1);
  if(targets.includes(pos+1))return fail('Good start! Every command worked, but the plan ended'+where+'. The dummy is next. What clears it?','What comes next?','Plan ended',false);
  if(pos>end)return fail('Every command worked, but Cog walked past the gold tile. Which command can you remove?','One too many!','Too far',false);
  fail(targets.length?'Good start! Every command worked, but the plan ended'+where+'. A dummy is still ahead.':
   'So far so good! The path is clear. Cog still needs to reach the '+(room===starter?'finish.':'gold tile.'),'What comes next?','Plan ended',false)
 }
 function whyTile(){
  const n=plan.filter(v=>v==='S').length;
  return 'Only Step changes his tile. '+['Zero','One','Two','Three','Four','Five','Six'][n]+' Step'+(n===1?'':'s')+' from tile 1 is tile '+(pos+1)+'.'
 }
 function advance(){
  const r=rooms[room],action=plan[index],next=pos+1;
  if(action==='S'){
   if(targets.includes(next))return fail('Command '+(index+1)+' stopped Cog. A dummy is on the next tile. What could you do before that Step?','Look at the next tile.','Blocked');
   if(next>=r[1])return fail('Command '+(index+1)+' would take Cog off the path. How many Steps does he need?','Count the tiles.','Path ends');
   pos++;chirp(430+pos*65)
  }else{
   if(!targets.includes(next))return fail('Command '+(index+1)+' was a Bump, but no dummy is on the next tile. '+(targets.length?'Where should Cog stand to bump it?':pos===finishTile()?'Cog is already done. Which command can you remove?':'The path is clear. What moves Cog forward?'),targets.length?'Get beside it first.':'The path is clear.','Nothing to bump');
   targets=targets.filter(k=>k!==next);bumped=t+.32;chirp(810,.22)
  }
  index++;elapsed=0;
  if(index===plan.length){
   if(demo){demo=false;rewind();plan=[];message='Your turn. Build your own plan.';ui();return}
   if(targets.length||pos!==finishTile())return shortfall();
   run=stepMode=false;won=true;
   newPin=!rewarded();
   mark(room===starter?'first-gate':'vault1-'+room);
   if((room===starter||room===advanced)&&newPin)mark('vault1-rewards');
   message='Gate open! '+(guess<0?'':guess===pos?'Your prediction matched.':'You guessed '+(guess+1)+'. Cog stopped on '+(pos+1)+'. '+whyTile());
   celebrate=t+.65;greet('You cracked the sequence!');chirp(990,.45)
  }else{if(stepMode)run=false;message=(run?'Running command ':'Next command ')+(index+1)+' of '+plan.length}
  ui()
 }
 function act(id){
  if(!active)return;
  if(hold){const f=fault;rewind();fault=f}
  if(!soundOff&&!tone&&globalThis.AudioContext){try{tone=new AudioContext()}catch{}}
  if(id==='leave')return exit();
  if(id==='inside')return change(-1);
  if(id!=='blips'&&id!=='hint')fault=-1;
  if(id==='blips'){toggleSound();return ui()}
  if(bench){
   if(id==='fight'&&result==='passed'){exit();reset(true);return}
   if(testing||result==='passed')return;
   if(id==='test'&&op&&limit){sample=-1;testing=true;return testShield()}
   if(id.startsWith('op'))op=['<','>','>='][+id.slice(2)];
   else if(id.startsWith('limit'))limit=+id.slice(5);
   else return;
   result='';sample=-1;return ui()
  }
  if(id==='bench'&&room===-1){asked=false;cue=t;bench=true;op=result='';limit=0;return ui()}
  if(id==='tutorial'&&room===-1)return change(0,true);
  if(id==='hatch')return change(starter);
  if(id.startsWith('room'))return change(+id.slice(4));
  if(room<0)return;
  if(id==='stop'){rewind();if(demo){plan=[];coaching=false}demo=false;message='';return ui()}
  if(run||intro&&id!=='demo'&&id!=='skip')return;
  if(rewarded()&&room!==starter&&id==='save'&&plan.length){
   for(const f of progress)if(f.startsWith('savedPlan:'))progress.delete(f);
   mark('savedPlan:'+room+':'+plan.join(''));message='Plan saved for this room.';return ui()
  }
  if(rewarded()&&room!==starter&&id==='recall'&&storedPlan()){plan=storedPlan().split('');message='Plan restored.';return ui()}
  if(rewarded()&&room!==starter&&id==='peek'&&ticks()&&plan.length){
   let k=0,ds=targets.slice(),fault=-1;
   for(let i=0;i<plan.length;i++){
    const blocked=ds.includes(k+1);
    if(plan[i]==='S'&&!blocked&&k+1<rooms[room][1])k++;
    else if(plan[i]==='B'&&blocked)ds=ds.filter(d=>d!==k+1);
    else{fault=i;break}
   }
   mark('lookahead'+ticks());message=fault<0?'Preview ends on tile '+(k+1)+'.':'Watch command '+(fault+1)+'. Cog will clunk.';return ui()
  }
  if(id==='next'&&won)return change(room>=advanced?-1:room+1);
  if(id==='retry')return change(room);
  if(intro&&(id==='demo'||id==='skip')){
   intro=false;coaching=id==='demo';
   mark('vault-demo');if(id==='demo'){demo=true;plan=['S','S','S'];return start(false)}
   return ui()
  }
  if(won||intro)return;
  if(id==='single'||id==='go')return start(id==='single');
  if(stepMode)return;
  if(id==='hint'&&room===starter){message=firstGateHint();return ui()}
  if(id.startsWith('guess')&&predicts())guess=+id.slice(5);
  else if(id.startsWith('cut'))plan.splice(+id.slice(3),1);
  else if(id==='undo')plan.pop();
  else if(id==='clear')plan=[];
  else if((id==='S'||id==='B'&&room>0)&&plan.length<rooms[room][3]){plan.push(id);chirp(id==='S'?605:389)}
  message='';ui()
 }
 root.onpointerdown=()=>{tabbed=false};
 root.onclick=e=>{
  if(e.target.dataset.act)return act(e.target.dataset.act);
  if(e.target!==root)return;
  const [x,y,r]=project(.55,.35,.26);
  if(room===-1&&!bench){
   const [bx,by,bp]=project(0,-2.16,1.51);
   if(Math.abs(e.clientX-bx)<bp*1.6&&Math.abs(e.clientY-by)<bp*1.45)return act('bench')
  }
  if(room===-1&&Math.hypot((e.clientX-x)/r,(e.clientY-y)/(r*.55))<1.7)act('hatch');
  else if(room===-2&&Math.abs(e.clientX-width/2)<unit*2.5)act('inside')
 };
 function key(e){
  if(e.repeat){if(e.code==='Enter')e.preventDefault();return}
  if(e.code==='Tab')tabbed=true;
  if(e.code==='Escape'&&bench)return change(-1);
  if(e.code==='Escape')return room>=0?change(-1):exit();
  if(e.code==='KeyE'&&room<0)return act(room===-2?'inside':'hatch');
  // Space runs the plan, unless the player tabbed to a button.
  if(e.code==='Space'&&(e.target?.tagName!=='BUTTON'||!tabbed&&room>=0&&!bench&&!intro)){e.preventDefault();return act(won?'next':'go')}
  if(e.code==='Digit1')act('S');if(e.code==='Digit2')act('B');
  if(e.code==='Backspace'){e.preventDefault();act('undo')}
 }
 // Build the instrument as part of the cached room mesh. The lit facets use
 // the actual shield rule, so failed comparisons also show the player's result.
 function shieldStation({box,drum,tri,quad,halo,material}){
  const navy='#102637',blue='#215465',edge='#397482',brass='#ce8740',rim='#ffda83',wood='#743e28';
  const z=-2.16;
  function dial(x,y,Z,r,color){
   for(let i=0;i<40;i++){
    const pt=a=>[x+r*C(a),y+r*S(a),Z];
    tri([x,y,Z],pt(i*tau/40),pt((i+1)*tau/40),color)
   }
  }
  // Chamfered cabinet, copper edging and recessed drawers.
  function casework(y,w,h,d,col){
   const points=[[w-.14,d],[-w+.14,d],[-w,d-.14],[-w,-d+.14],[-w+.14,-d],[w-.14,-d],[w,-d+.14],[w,d-.14]];
   const at=(i,Y)=>[points[i%8][0],Y,z+points[i%8][1]];
   for(let i=0;i<8;i++){
    quad(at(i,y),at(i+1,y),at(i+1,y+h),at(i,y+h),col,[.88,.72,.55,.5,.48,.66,.68,1][i]);
    tri([0,y+h,z],at(i,y+h),at(i+1,y+h),col)
   }
  }
  casework(.01,1.47,.12,.59,navy);casework(.13,1.49,.045,.61,brass);
  casework(.175,1.44,.72,.56,blue);
  for(const side of [-1,1]){
   for(let j=0;j<2;j++){
    const x=side*.91,y=.22+j*.33;
    box(x,y,-1.58,.8,.30,.06,navy);
    box(x,y+.025,-1.54,.74,.24,.04,edge);
    box(x,y+.14,-1.49,.29,.047,.08,rim)
   }
   box(side*1.335,.18,-1.59,.045,.7,.08,brass)
  }
  for(let j=0;j<6;j++)box(0,.25+.1*j,-1.587,.83,.052,.06,navy);
  casework(.89,1.58,.13,.67,wood);casework(1.02,1.59,.042,.68,rim);
  casework(1.062,1.55,.055,.64,blue);
  // Twin energy cells, brass compression fittings and terminal switches.
  for(const side of [-1,1]){
   const x=side*1.17;
   drum(x,1.117,z,.28,.22,.16,32,navy);
   drum(x,1.27,z,.183,.183,.91,32,blue);
   for(let i=0;i<5;i++){
    material(15);drum(x,1.32+i*.161,z,.207,.207,.115,32,'#ffffff');material(0)
   }
   for(const y of [1.23,2.13])drum(x,y,z,.25,.25,.094,32,brass,rim);
   drum(x,2.224,z,.21,.09,.13,32,blue);drum(x,2.354,z,.095,.07,.07,24,rim);
   for(const dx of [-.174,.174])box(x+dx,1.31,z+.135,.036,.82,.045,brass);
   for(let j=0;j<3;j++)drum(side*(.77+j*.21),1.117,-1.73,.074,.065,.078,16,navy,j===0?rim:'#e57b43')
  }
  const y=2.02;
  box(0,1.1,-2.5,.62,1.04,.29,brass);
  dial(0,y,-2.32,.924,navy);halo(0,y,-2.3,.91,brass);
  dial(0,y,-2.28,.797,blue);dial(0,y,-2.26,.73,navy);
  for(let i=0;i<36;i++){
   const a=i*tau/36;
   dial(.766*C(a),y+.766*S(a),-2.24,i%3?.013:.031,rim)
  }
  // Domed enamel escutcheon with a raised gold border and crystal core.
  const outline=[[0,.57],[.51,.39],[.48,-.05],[.39,-.29],[.23,-.45],[0,-.61],[-.23,-.45],[-.39,-.29],[-.48,-.05],[-.51,.39]];
  const point=(i,r,Z)=>[outline[i%10][0]*r,y+outline[i%10][1]*r,Z];
  for(let i=0;i<10;i++){
   quad(point(i,1,-2.21),point(i+1,1,-2.21),point(i+1,.85,-2.13),point(i,.85,-2.13),i<5?brass:rim);
   material(15);tri(point(i,.85,-2.13),point(i+1,.85,-2.13),[0,y,-1.99],'#ffffff',i<5?.61:.91);material(0)
  }
  for(const side of [-1,1])tri([0,y+.32,-1.97],[.19*side,y,-1.97],[0,y-.33,-1.97],side<0?'#fffae4':rim);
  for(let j=0;j<8;j++)box((j-3.5)*.146,1.118,-1.74,.12,.045,.22,j%3?rim:'#61cabe')
 }
 const gold='#e7ab51',oak='#804a39',teal='#186568',coal='#282138',ivory='#ffdc87';
 function scenery(parts){
  const {box,drum,ring,halo,pool,tri,quad}=parts;
  const outside=room===-2;
  if(outside){
   const slate='#465064',grass='#729f62',light='#ecd6ac';
   drum(0,-2.3,-.5,7,10.8,2.3,48,'#473b51',grass);
   // Paved forecourt with brass rim and staggered radial masonry.
   drum(0,0,2.05,4.32,4.27,.075,56,slate,'#907359');
   const at=(r,a,y)=>[r*C(a),y,2.05+r*S(a)];
   for(let j=0;j<9;j++){
    const n=8+j*4,r=.35+j*.42;
    for(let i=0;i<n;i++){
     const a=(i+j*.51)*tau/n,b=a+tau/n-.014/r;
     quad(at(r,a,.082),at(r,b,.082),at(r+.405,b,.082),at(r+.405,a,.082),['#e4c398','#f1d8aa','#e9cca2','#d5b58b'][(i*13+j*7+i%3)%4])
    }
   }
   drum(0,.08,2.05,.37,.37,.014,24,teal);
   ring(0,.10,2.05,4.16,.067,gold);ring(0,.092,2.05,3.72,.045,teal);
   ring(0,.092,2.05,1.47,.085,teal);ring(0,.094,2.05,1.34,.044,gold);
   for(let k=0;k<12;k++){
    const a=k*tau/12;
    tri(at(.35,a-.22,.098),at(1.25,a,.098),at(.35,a,.098),gold);
    tri(at(.35,a+.22,.098),at(1.25,a,.098),at(.35,a,.098),k%3?light:teal)
   }
   for(let j=0;j<6;j++)box(0,.01,5.52+j*.55,3.35,.065,.525,j%2?light:'#dab783');
   for(const k of [-1,1]){
    for(let j=0;j<12;j++){
     const x=k*(4.85+.37*S(j*.47)),z=-3.4+j*.68;
     drum(x,.01,z,.61,.55,.25,8,'#387259','#568c52');
     for(let f=0;f<5;f++){
      const X=x+C(4*f+j)*.38,Z=z+.35*S(j+2*f);
      drum(X,.24,Z,.14,.10,.15+.09*C(j*3+f),6,'#457c48',[ivory,'#ff9675','#ffe9bb','#ed6371'][j*f%4])
     }
    }
    for(const z of [-.35,3.55]){
     const x=k*4.04;
     drum(x,.04,z,.28,.20,.36,8,slate);drum(x,.4,z,.115,.08,.98,8,teal);
     drum(x,1.38,z,.22,.23,.08,8,gold);drum(x,1.46,z,.15,.21,.42,8,'#ffc15e',ivory);
     drum(x,1.88,z,.3,.075,.23,8,teal);drum(x,2.11,z,.085,0,.17,8,gold)
    }
    for(let j=0;j<10;j++){
     const x=k*(5.7+.29*j),z=3.28-j*.68;
     box(x,0,z,.32,.77,.32,slate);box(x,.77,z,.42,.1,.42,light);
     box(x,.34,z-.32,.13,.13,.75,oak)
    }
   }
   for(const [x,z] of [[-2.05,3.07],[1.95,3.02]]){
    pool(x,z,.67,.35,'#b39170',.104);pool(x,z,.47,.26,'#856750',.106)
   }
   return
  }
  walls(parts);for(const x of [-5.8,5.8])shelf(parts,x);furnish(parts)
 }
 function walls({box,halo,tri,quad}){
  box(0,-.21,2,32,.21,18,oak);
  box(0,0,-4.5,32,11,.36,'#162c39');
  // Framed wall panels, brass chair rail, and illuminated clock faces.
  for(let j=-6;j<=6;j++){
   const x=j*2.52;
   box(x,.04,-4.24,2.45,7,.12,'#224653');
   box(x,.03,-4.15,2.38,1.18,.11,'#493029');
   box(x-1.26,0,-4.12,.16,7,.28,'#573022');
   box(x-1.26,.1,-3.97,.034,7,.025,gold);
   if(j%2===0){
    for(let k=-2;k<=2;k++)box(x+k*.36,1.56,-4.12,.315,2.35,.09,'#376271');
    for(const y of [1.56,2.31,3.06,3.81])box(x,y,-4.03,1.87,.045,.1,gold);
   }else{
    const at=(a,r,z)=>[x+r*C(a),2.79+r*S(a),z];
    for(let k=0;k<64;k++)tri([x,2.79,-3.95],at(k*tau/64,.76,-3.95),at((k+1)*tau/64,.76,-3.95),'#12323e');
    halo(x,2.79,-3.93,.79,gold);halo(x,2.79,-3.92,.19,oak);
    function hand(a,r,w,col,z){
     const end=at(a,r,z),b=at(a+Math.PI/2,w,z),d=at(a-Math.PI/2,w,z);
     tri(b,d,end,col);tri(b,d,at(a,-.11,z),col)
    }
    for(let k=0;k<12;k++){
     const a=k*tau/12;
     quad(at(a-.035,.58,-3.9),at(a+.035,.58,-3.9),at(a+.035,.68,-3.9),at(a-.035,.68,-3.9),ivory)
    }
    hand(2.56,.43,.061,gold,-3.87);hand(.87,.56,.041,ivory,-3.85);
   }
  }
  for(const y of [.16,1.21,4.08]){
   box(0,y,-4,32,.14,.21,'#693826');box(0,y+.14,-3.98,32,.03,.24,gold)
  }
  }
 function shelf({box,drum},x){
   box(x,.025,-2.45,2.04,1.39,.98,'#452b28');
   for(const side of [-1,1]){
    box(x+side*.48,.14,-1.94,.91,1.17,.1,teal);
    box(x+side*.16,.69,-1.84,.09,.22,.08,gold);
    box(x+side*.95,1.39,-2.72,.09,1.5,.14,oak)
   }
   for(const y of [1.39,2.16,2.91]){
    box(x,y,-2.4,2.16,.11,1.17,oak);box(x,y+.02,-1.8,2.1,.026,.035,gold)
   }
   for(let k=-4;k<=4;k++){
    const h=.48+.095*C(k*4+x);
    box(x+.19*k,1.5,-2.13,.17,h,.42,[teal,'#963f31',ivory,'#35475a'][(k+4)&3]);
    box(x+.19*k,1.62,-1.91,.16,.025,.024,gold)
   }
   for(let k=-2;k<=2;k++){
    const h=.32+.09*S(k*3+x),X=x+.36*k;
    drum(X,2.27,-2.33,.145,.145,h,24,k%2?teal:'#a95834');
    drum(X,2.27+h,-2.33,.15,.12,.056,24,gold)
   }
  }
  function furnish(parts){
  const {box,drum,ring,pool}=parts;
  if(room===-1){
   for(const [x,z,r] of [[-2.27,.15,.69],[2.45,.39,.53]]){
    pool(x,z,r,r*.64,'#663827',.004,40);pool(x,z,r*.74,r*.45,'#492b24',.007,40)
   }
  }
  if(room===-1){
   shieldStation(parts);
   drum(.55,0,.35,1.91,1.85,.1,52,coal);ring(.55,.11,.35,1.86,.08,ivory);
   for(let j=0;j<12;j++)drum(.55+1.75*C(j*tau/12),.11,.35+1.75*S(j*tau/12),.055,.055,.045,8,gold)
  }else{
   box(0,0,0,9.6,.07,2.16,coal);
   for(let i=0;i<rooms[room][1];i++){
    const x=tile(i),finish=i===finishTile();
    box(x,.07,0,1.26,.13,1.8,gold);box(x,.2,0,1.16,.05,1.7,i===0?teal:finish?'#b47426':'#40506a');
    ring(x,.258,0,.444,.044,finish?ivory:'#72ddcb',24)
   }
  }
 }
 function stage(){
  if(!cache.has(room)){
   const points=makeLand(scenery),vao=gl.createVertexArray();gl.bindVertexArray(vao);
   gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,points,gl.STATIC_DRAW);
   for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===2?1:3,gl.FLOAT,false,28,i*12)}
   cache.set(room,{vao,count:points.length/7})
  }
  return cache.get(room)
 }
 function draw(m,x,y,z,h,yaw=0,bones=identityBones){
  if(!readyModel(m,closeBy(x,z,h)))return;
  const H=m.hi[1]-m.lo[1];
  gl.bindVertexArray(m.vao);gl.bindTexture(gl.TEXTURE_2D,m.texture);
  gl.uniform3f(u('origin'),(m.hi[0]+m.lo[0])/2,m.lo[1],(m.hi[2]+m.lo[2])/2);
  gl.uniform3f(u('base'),x-cam.x,y,z-cam.z);
  gl.uniform1f(u('scale'),h*arriving(m));gl.uniform1f(u('modelHeight'),H);
  gl.uniformMatrix4fv(u('bones[0]'),false,m.fingers&&bones!==identityBones?closeFingers(m,bones):bones);
  gl.vertexAttrib4f(3,0,0,0,0);gl.vertexAttrib4f(4,1,0,0,0);
  gl.uniform1f(u('yaw'),yaw);gl.uniform1f(u('flash'),0);
  if(m===studioAssets.mentor)gl.uniform1i(u('branded'),1);
  if(m.face)setFace(m);
  drawModel(m,farAway(x,z));
  if(outlineNext)drawOutline(m);
  if(m===studioAssets.mentor)gl.uniform1i(u('branded'),0);
  if(m.face)clearFace()
 }
 function badge(text,x,z,y,color='#ffe3a1'){
  const [a,b]=project(x,z,y);
  ctx.font='bold 14px system-ui';ctx.textAlign='center';const w=(ctx.measureText(text)?.width||text.length*8)+18;
  if(exploring&&!active&&trainer){
   const p=team[0],[px,top]=project(p.x,p.z,p.y+1.86),[,bottom]=project(p.x,p.z,p.y);
   if(Math.abs(a-px)<w/2+32&&b>top-23&&b<bottom+16)return
  }
  ctx.fillStyle='#10192dec';ctx.fillRect(a-w/2,b-16,w,23);ctx.fillStyle=color;ctx.fillText(text,a,b)
 }
 function paint(){
  const outside=room===-2,vault=room>=0;
  Object.assign(cam,{classic:false,angle:0,x:0,z:outside?1.98:vault?1.45:1.1,focus:outside?2.54:vault?.24:.5,c:1,s:0,dist:13,up:C(outside?.235:vault?.49:.53),down:S(outside?.235:vault?.49:.53)});
  unit=Math.min(width/(vault?12.8:11.4),height/(outside?11.7:8.8));
  const compact=room===starter&&width<650&&height>width;
  if(compact)unit=Math.min(width/9.7,height/8.8);
  if(bench){
   cam.up=C(.26);cam.down=S(.26);cam.focus=.59;cam.z=.4;
   unit=Math.min(width/8.7,height/7.3)
  }
  ctx.clearRect(0,0,width,height);if(outside)drawSky(climate(26,1));else{bg.fillStyle='#21182b';bg.fillRect(0,0,width,height)}
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform2f(u('size'),2*unit/width,2*unit/height);
  gl.uniform4f(u('axes'),1,0,cam.up,cam.down);gl.uniform2f(u('lens'),cam.focus,cam.dist);
  gl.uniform3f(u('illumination'),1,.97,.92);gl.uniform3f(u('sunDir'),-.35,.66,.72);gl.uniform3f(u('hazeColor'),.63,.45,.31);
  gl.uniform1f(u('haze'),0);gl.uniform1f(u('night'),0);gl.uniform1i(u('lite'),1);gl.uniform1i(u('actor'),0);
  gl.uniform1i(u('hallMesh'),0);gl.uniform1f(u('time'),t);
  gl.uniform1f(u('shieldState'),bench&&sample>=0?Number(shieldRule(samples[sample],op,limit)):-1);
  gl.uniform1i(u('interior'),!outside);gl.uniform1i(u('labFloor'),room===-1);
  const mx=outside?-2.05:vault?(compact?-3.78:-4.54)+slide:-2.27,mz=outside?3.07:vault?-1.45:.15,mh=outside?2.04:vault?2.65:3.08;
  gl.uniform2f(u('mentorFeet'),mx,mz);
  const land=stage();gl.uniform1i(u('land'),1);gl.uniform3f(u('base'),0,0,-cam.z);
  gl.bindVertexArray(land.vao);gl.drawArrays(gl.TRIANGLES,0,land.count);gl.uniform1i(u('land'),0);
  gl.uniform1i(u('interior'),0);
  const {ClockWorkshop:house,VaultHatch:hatch,VaultDummy:dummy,VaultGate:door,mentor}=studioAssets;
  if(outside){
   draw(grove.Laurel,-4.95,0,-3.7,4.9,.35);
   draw(grove.Blossom,-5.64,0,-.8,4.2,-.6);
   draw(grove.Blossom,4.97,0,-3.45,5.26,.32);
   draw(grove.Laurel,5.8,0,-.7,3.65,-.8);
   draw(house,0,.092,-1.53,7.48);
  }
  if(room===-1){

   if(!bench)badge('Shield lab',0,-2.16,3.13,'#89fff0');
   draw(hatch,.55,.11,.35,hatch.thickness);
   if(!bench)badge('Open hatch  ·  E',.55,1.96,.12)
  }
  if(vault){
   draw(door,3.27,-gate*2.85,-3,2.72);
   for(const k of targets)draw(dummy,tile(k),.265,0,1.48,-.35);
   if(room===starter)badge('Finish',tile(finishTile()),compact?1.68:.99,.18,'#ffdb76');
   else for(let k=0;k<rooms[room][1];k++)badge((k===guess?'⚑ ':'')+(k+1),tile(k),.99,.18,k===guess?'#ffcc56':'#fff');
  }
  const age=t-cue,quiet=still();
  const beat=quiet||age>=2?0:S(Math.PI*age/2);
  const wave=quiet||!(won||outside||demo)?-1:won?t-celebrate+.65:age;
  mentorExpression(t,age);
  const bones=residentPose(mentor,quiet?0:t,wave,0,0,0,{explain:outside?0:beat,beat:0,tilt:0});
  draw(mentor,mx,outside?.11:clunk>t&&!still()?.055*S(t*38):.015,mz,mh,Math.atan2(-mx,cam.z+cam.dist*cam.up-mz),bones);
  badge(react>t?bubble:'Mr. Cam',mx,mz,mh+.18);
  const f=Math.min(1,elapsed/.56),moving=run&&plan[index]==='S'&&!targets.includes(pos+1)&&pos+1<rooms[room][1];
  const x=vault?tile(pos)+(moving?1.32*f:run?.24*S(f*Math.PI):0):outside?1.95:2.45;
  cog.phase=t*10;cog.motion=moving?1:0;cog.attack=run&&!moving?.23*(1-f):0;
  const reaction=hold>0&&(fault>=0||bumped<=t)?stopLabel:celebrate>t?'Gate open':bumped>t?'Bump':'';
  if(vault&&reaction)badge(reaction,x,0,1.28);
  cog.hit=clunk>t&&!still()?.22*(clunk-t)/.44:0;
  if(bumped>t&&!still())cog.attack=.23*(bumped-t)/.32;
  const hop=celebrate>t&&!still()?.32*S(Math.PI*(celebrate-t)/.65):0;
  draw(data.cogcritter,x+(clunk>t&&!still()?.12*S(t*55):0),vault?.27+hop:outside?.11:.05,vault?0:outside?3.02:.39,mh*adventurePalHeight/1.58,vault?1.12:-.44,pose(cog,t));
  if(bench&&sample>=0){
   const on=shieldRule(samples[sample],op,limit),[px,py,u]=project(x,.39,.95);
   if(on)ellipse(px,py,u*1.18,u*1.18,'#47ffe935','#76fff0');
   badge(samples[sample]+' damage · '+(on?'ON':'OFF'),x,.39,2.18,on?'#87fff0':'#ffdb80')
  }
  if(won&&!still()&&gate<1)for(let i=0;i<22;i++){
   const a=tau*i/22,[px,py]=project(3.27,-3,1.3);
   ellipse(px+C(a)*gate*unit*1.8,py+S(a)*gate*unit*1.7-gate*unit,3,3,i%2?'#ffe283':'#80fff2')
  }

 }
 function frame(dt){
  t+=dt;
  if(testing&&(wait-=dt)<=0)testShield();
  if(!demo&&progress.has("vault-demo"))slide=Math.max(0,slide-2.3*dt);
  if(won)gate=Math.min(1,gate+dt*1.65);
  if(hold>0&&(hold-=dt)<=0){const f=fault;rewind();fault=f}
  if(run){elapsed+=dt;if(elapsed>=.56)advance()}
  paint()
 }
 function guide(clock){
  const {x,z}=camGuide, player=team[0];
  const near=distance(player,camGuide)<2.6;
  const yaw=camGuide.yaw;
  if(near&&!camGuide.near)camGuide.wave=clock;
  camGuide.near=near;
  const mentor=studioAssets.mentor;
  mentorExpression(clock,clock-(camGuide.wave??-10));
  const said=speaks(camGuide)?speakerPose('mentor'):null;
  if(said)draw(mentor,x,.04+.05*said.hop,z,1.58,yaw,armPose(mentor,clock,said));
  else draw(mentor,x,.04,z,1.58,yaw,residentPose(mentor,clock,clock-(camGuide.wave??-10),camGuide.stride,camGuide.walk,0,taskPose(camGuide,clock)));
  if(promptTarget!==camGuide&&!conversationFocus&&!greet&&!wild)badge('Mr. Cam',x,z,1.82)
 }
 function resident(p,t){
  const a=team[0],d=distance(p,a),m=studioAssets[p.id];
  const delta=Math.atan2(a.x-p.x,a.z-p.z)-p.yaw;
  // Nia turns inside stepCourt, so she can face her work until you arrive.
  if(d<5&&p.id!=='Nia')p.yaw+=Math.atan2(S(delta),C(delta))*.14;
  if(d<2.6&&!p.near)p.wave=t;
  p.near=d<2.6;
  const y=marketHeight(p.x,p.z)+.035;
  const said=speaks(p)?speakerPose(p.id):null;
  if(said)draw(m,p.x,y+.05*said.hop,p.z,p.h,p.yaw,armPose(m,t,said));
  else draw(m,p.x,y,p.z,p.h,p.yaw,p.id==='Nia'?residentPose(m,t,t-p.wave,p.stride,p.walk,0,taskPose(p,t)):residentPose(m,t+p.x,t-p.wave));
  if(p.id==='Nia'){
   cog.motion=0;cog.phase=t*2;cog.attack=0;
   // Mirror the player's companion for the shot only. Keep Cog's interaction point fixed.
   let {x,z}=helperCog;
   if(conversationFocus?.p===p&&nearCog()){
    const side=(p.x-cam.x)*cam.c-(p.z-cam.z)*cam.s>=0?1:-1;
    x=p.x+side*.84*cam.c-.25*cam.s;z=p.z-side*.84*cam.s-.25*cam.c
   }
   draw(data.cogcritter,x,.04,z,adventurePalHeight,Math.atan2(p.x-x,p.z-z)+.28*S(t),pose(cog,t))
  }
  if(!conversationFocus&&promptTarget!==p&&(d<3.1||pin===p.id))badge(p.npc,p.x,p.z,y+p.h+.23)
 }
 function showHuman(id,x,z,h,t,yaw,y=0,phase=0,walk=0,run=0,gesture=null){
  if(!readyModel(studioAssets[id],closeBy(x,z,h)))return;
  for(const look of looks(id))drawHuman(look,x,z,h,t,yaw,y,phase,walk,run,gesture)
 }
 function drawHuman(id,x,z,h,t,yaw,y,phase,walk,run,gesture){
  const m=studioAssets[id];
  if(id==='mentor')mentorExpression(t,gesture?.age??-1);
  draw(m,x,y+.008,z,h,yaw,m.clips?(gesture?.arms?armPose(m,t,gesture):stridePose(m,t,phase,walk,run,gesture)):residentPose(m,t,gesture?.wave??-1,phase,walk,run,gesture))
 }
 // Use the existing Pal mesh and idle pose without swapping the live team.
 // Each finished picture is kept, so opening the Pal Book again copies it instead of drawing the Pal again.
 const portraits={};
 function portrait(canvas,id){
  const kept=portraits[id],sharp=!!data[id].fine;
  if(kept&&kept.sharp===sharp){canvas.getContext('2d').drawImage(kept.picture,0,0);return}
  const size=Math.min(240,world.width,world.height);
  gl.viewport(0,0,size,size);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform1i(u('actor'),1);gl.uniform1i(u('land'),0);gl.uniform1i(u('hallMesh'),0);
  gl.uniform4f(u('axes'),1,0,.99,.14);gl.uniform2f(u('lens'),1,0);
  const zoom=id==='shadowpuff'?.57:.76;
  gl.uniform2f(u('size'),zoom,zoom);
  draw(data[id],cam.x,0,cam.z,2,-.22,pose(fighter(id,0),0));
  canvas.getContext('2d').drawImage(world,0,world.height-size,size,size,0,0,180,180);
  const picture=document.createElement('canvas');picture.width=picture.height=180;picture.getContext('2d').drawImage(canvas,0,0);portraits[id]={picture,sharp}
 }
 return {build:{walls,shelf,shield:shieldStation},prop:draw,enter,exit,key,frame,guide,resident,showHuman,badge,portrait,get active(){return active}}
})();
