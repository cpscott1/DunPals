// Tumbleton and Vault 1 share the world renderer and save flags.
const lab=(()=>{
 const root=$('studio'),rooms=[
  ['Three Steps',4,[],3,'Reach the glowing fourth tile. Step moves Cog one tile right.'],
  ['Clunk',4,[3],3,'Stop beside the dummy. Bump hits the next tile without moving.'],
  ['Too Close',3,[2],3,'The dummy moved closer. Fix the old plan. Empty slots are fine.'],
  ['Gate Trial',6,[2,5],6,'Clear both dummies and finish on the brass tile in six commands.']
 ];
 let active=false,room=-2,plan=[],pos=0,targets=[],guess=-1,run=false,demo=false,won=false,
   index=0,elapsed=0,t=0,message='',bubble='',react=0,asked=false,gate=0,
   savedCam,prevPause,voice=false,blips=true,tone,stepMode=false,clunk=0,slide=0;
 const cog=fighter('cogcritter',0),cache=new Map();
 const ticks=()=>3-[1,2,3].filter(i=>progress.has('lookahead'+i)).length;
 function storedPlan(){
  const flag=[...progress].find(f=>f.startsWith('savedPlan:'+room+':'));
  return flag?.split(':')[2]
 }
 const done=i=>progress.has('vault1-'+i);
 const unlocked=i=>i===0||done(i-1);
 const tile=i=>1.32*(i-(rooms[room][1]-1)/2);
 function chirp(freq=540,length=.09){
  if(!blips||!tone)return;
  const o=tone.createOscillator(),g=tone.createGain(),now=tone.currentTime;
  o.type='sine';o.frequency.value=freq;g.gain.value=.045;
  g.gain.exponentialRampToValueAtTime(.0001,now+length);
  o.connect(g);g.connect(tone.destination);o.start();o.stop(now+length)
 }
 function greet(words){
  if(asked)return;asked=true;bubble=words;react=t+2;
  chirp(580);if(voice&&globalThis.speechSynthesis)speechSynthesis.speak(new SpeechSynthesisUtterance(words))
 }
 function enter(inside=false){
  if(active||!team)return;
  active=true;prevPause=paused;paused=false;keys.clear();savedCam={...cam,drag:null,unit};
  if(audioBus)audioBus.master.setTargetAtTime(0,audioBus.ac.currentTime,.04);
  document.body?.classList.add('inWorkshop');root.hidden=false;
  change(inside===true?-1:-2)
 }
 function exit(){
  active=false;root.hidden=true;document.body?.classList.remove('inWorkshop');
  if(voice)globalThis.speechSynthesis?.cancel();
  Object.assign(cam,savedCam);unit=savedCam.unit;paused=prevPause;keys.clear();soundLevel();
  if($('home').hidden===false)showMode(true);
  view(0);render()
 }
 function rewind(){
  pos=0;targets=room<0?[]:rooms[room][2].slice();index=0;elapsed=0;gate=0;
  run=won=stepMode=false;clunk=0
 }
 let bench=false,op='',limit=0,result='',sample=-1,testing=false,wait=0;
 const samples=[40,74,75,88];
 function testShield(){
  const damage=samples[++sample],on=shieldRule(damage,op,limit);
  if(on!==shieldRule(damage)){
   testing=false;clunk=t+.42;chirp(145);
   result='At '+damage+' damage your shield was '+(on?'on too early. Save it until 75.':'off. '+(damage===75?'Include 75 itself.':'Protect Cog above 75 too.'));
  }else if(sample===samples.length-1){
   testing=false;result='passed';mark('shield-v1');greet('Cog is protected!');chirp(920,.32)
  }else{wait=.82;chirp(on?780:470)}
  ui()
 }
 function shieldPanel(row){
  if(result==='passed')return '<p class="note">✓ All four tests passed · Emergency Shield equipped</p><p>When a hit would bring damage to 75 or more, your shield absorbs up to 15 damage across hits. Once per battle. Watch the meter!</p>'+row(button('fight','Try in Battle','primary')+button('inside','Back to workshop'));
  const choice=(id,label,selected)=>button(id,label,selected?'chosen':'',testing);
  const code='if damage '+(op||'?')+' '+(limit||'?')+':';
  return '<p><strong>Mr. Cam</strong> · At 100 damage Cog loses a life. Turn his shield on at 75 damage or higher.</p>'+
   '<pre class="program">'+code.replace('<','&lt;')+'<br>    activate_shield()</pre>'+
   row(['<','>','>='].map((v,i)=>choice('op'+i,['&lt; less than','&gt; greater than','≥ at least'][i],op===v)).join(''))+
   row([50,75,90].map(v=>choice('limit'+v,v,limit===v)).join('')+button('test',testing?'Testing…':'Test on Cog','primary',testing||!op||!limit))+
   '<p class="note" aria-live="polite">'+(result||(testing?'Damage '+samples[sample]+' · Shield '+(shieldRule(samples[sample],op,limit)?'ON':'OFF'):'Choose a comparison and a number. The indented line runs only when the condition is true.'))+'</p>'
 }
 let intro=false,coaching=false;
 function change(i,replayLesson=false){
  if(i>=0&&(!rooms[i]||!unlocked(i)))return;
  bench=testing=false;sample=-1;
  intro=i===0&&(replayLesson||!progress.has('vault-demo'));
  coaching=intro;
  room=i;guess=-1;asked=demo=false;message=bubble='';react=0;slide=intro?1.28:0;
  plan=i===2?['S','S','B']:[];rewind();ui()
 }
 function button(id,label,style='',disabled=false){
  return '<button data-act="'+id+'" class="'+style+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
 }
 function ui(){
  const r=rooms[room],level=room<0?'SUNSPIRE COURT':('WIND-UP VAULTS  /  1'+'ABCD'[room]);
  const title=bench?'Emergency Shield':room===-2?'Mr. Cam’s Clockwork Workshop':room===-1?'The workshop floor':r[0];
  const row=s=>'<div class="row">'+s+'</div>';
  let panel='';
  if(bench)panel=shieldPanel(row);
  else if(room===-2)panel='<p>Meet Mr. Cam and program Cog Critter in the Wind-Up Vaults.</p>'+button('inside','Enter workshop  ·  E','primary');
  else if(room===-1){
   const next=rooms.findIndex((_,i)=>!done(i));
   panel='<p>Open the brass hatch to enter the classroom. Choose a room to replay it.</p>'+
    row(rooms.map((r,i)=>button('room'+i,(done(i)?'✓ ':'')+'1'+'abcd'[i]+'  '+r[0],next===i?'primary':'',!unlocked(i))).join(''))+
    '<p class="note">'+(done(3)?'Workshop Pin  ·  '+ticks()+' Lookahead Ticks  ·  1 saved plan slot':'Vault 1   •   '+rooms.filter((_,i)=>done(i)).length+' / 4 rooms complete')+'</p>'+
    row(button('hatch',next===-1?'Replay Vault 1  ·  E':'Open hatch  ·  E','primary')+button('tutorial','Quick tutorial')+button('bench',progress.has('shield-v1')?'✓ Shield equipped · Replay':'Build Emergency Shield','step'))
  }else if(won){
   panel='<p class="note">'+message+'</p><p>'+['You wrote a program! Three Steps took Cog from tile 1 to tile 4. Next, try Bump to clear a dummy.','Bump reached forward while Cog stayed put.','Removing one Step fixed the plan.','Workshop Pin  ·  '+ticks()+' Lookahead Ticks  ·  1 saved plan slot'][room]+'</p>'+
    row((done(3)?button('save','Save plan'):'')+button('retry','Replay')+button('next',room===3?'Return to Mr. Cam':'Next room  →','primary'))
  }else if(intro){
   panel='<p><strong>Mr. Cam · Quick tutorial</strong></p><p>Let’s wind Cog up! A program is a list of instructions. Cog reads them from left to right. Each Step moves him one tile.</p><p class="note">He starts on tile 1. Can you get him to tile 4?</p>'+row(button('demo','Watch Cog','primary')+button('skip','Skip tutorial'))
  }else{
   const hint=demo?'Watch the gold outline. Cog follows one instruction at a time.':
    coaching&&!run&&!stepMode?(plan.length<3?'Your turn! Choose Step (1) '+['three times','two more times','once more'][plan.length]+'.':'Choose Run to play all three Steps, or Trace to try one at a time.'):
    room===1&&!done(1)?'Step moves one tile. Bump clears a dummy one tile ahead without moving. Pick the tile where Cog will stop before you run.':r[4];
   panel='<p aria-live="polite">'+hint+'</p>';
   if(room>0)panel+=row('<span class="tag">⚑ Predict Cog’s last tile</span>'+Array.from({length:r[1]},(_,i)=>button('guess'+i,i+1,guess===i?'chosen':'',run||stepMode)).join(''));
   panel+='<div class="row rail">'+Array.from({length:r[3]},(_,i)=>{
    const v=plan[i];return button('cut'+i,v?(v==='S'?'➜ Step':'✦ Bump'):i+1,'slot '+(v==='S'?'step':v?'bump':'')+((run||stepMode)&&index===i?' current':''),!v||run||stepMode)
   }).join('')+'</div>';
   panel+=row(run?button('stop',demo?'Skip demo':'Stop'):stepMode?button('stop','Reset')+button('single','Next tile','primary'):
    button('S','➜ Step  ·  1','step',plan.length>=r[3])+(room?button('B','✦ Bump  ·  2','bump',plan.length>=r[3]):'')+
    button('undo','Undo','',!plan.length)+button('clear','Clear','',!plan.length)+button('single','Trace','',!plan.length)+button('go','Run  ▶','primary',!plan.length));
   if(done(3)&&!run&&!stepMode)panel+=row(button('save','Save plan','',!plan.length)+button('recall','Load plan','',!storedPlan())+button('peek','Look ahead · '+ticks(),'',!ticks()||!plan.length));
   panel+='<p class="note" aria-live="polite">'+(message||(coaching?'Undo removes the last Step. Clear lets you start over.':'Select a command to add it. Click a filled slot to remove it.'))+'</p>'
  }
  root.innerHTML='<div class="strip"><div><small>'+level+'</small><h2>'+title+'</h2></div>'+row(
   (room>=0||bench?button('inside','Rooms'):'')+button('blips',blips?'Blips on':'Blips off')+
   (globalThis.speechSynthesis?button('voice',voice?'Voice on':'Voice off'):'')+button('leave','Exit  ×'))+'</div><div class="panel">'+panel+'</div>'
 }
 function start(single){
  if(!plan.length||won||run)return;
  if(room>0&&guess<0){message='Place your Guess Flag on a number first.';ui();return}
  if(!stepMode)rewind();run=true;stepMode=single;elapsed=0;message=demo?'Watch the highlighted tile.':'Running command '+(index+1)+' of '+plan.length;ui()
 }
 function fail(reason){
  const n=Math.min(index+1,plan.length),where=pos+1;
  rewind();clunk=t+.44;
  message='Clunk on command '+n+' at tile '+where+'. '+reason+' '+(room===3?'Bump from one tile away, then walk through.':'');
  greet('Try a different order.');chirp(145,.24);ui()
 }
 function advance(){
  const r=rooms[room],action=plan[index],next=pos+1;
  if(action==='S'){
   if(targets.includes(next))return fail('A dummy blocks that Step.');
   if(next>=r[1])return fail('That Step leaves the path.');
   pos++;chirp(430+pos*65)
  }else{
   if(!targets.includes(next))return fail('No dummy directly ahead.');
   targets=targets.filter(k=>k!==next);chirp(810,.22)
  }
  index++;elapsed=0;
  if(index===plan.length){
   if(demo){demo=false;rewind();plan=[];message='Your turn. Build your own plan.';ui();return}
   if(targets.length)return fail('The gate still needs a Bump.');
   if(pos!==(room? r[1]-2:r[1]-1))return fail('Check where Cog stopped.');
   run=stepMode=false;won=true;mark('vault1-'+room);
   if(room===3)mark('vault1-rewards');
   message='Gate open! '+(guess<0?'':guess===pos?'Your prediction matched.':'You guessed '+(guess+1)+'. Cog stopped on '+(pos+1)+'.');
   greet('You cracked the sequence!');chirp(990,.45)
  }else{if(stepMode)run=false;message=(run?'Running command ':'Next command ')+(index+1)+' of '+plan.length}
  ui()
 }
 function act(id){
  if(!active)return;
  if(blips&&!tone&&globalThis.AudioContext){try{tone=new AudioContext()}catch{}}
  if(id==='leave')return exit();
  if(id==='inside')return change(-1);
  if(id==='voice'){voice=!voice;if(!voice)globalThis.speechSynthesis?.cancel();return ui()}
  if(id==='blips'){blips=!blips;return ui()}
  if(bench){
   if(id==='fight'&&result==='passed'){exit();reset(true);return}
   if(testing||result==='passed')return;
   if(id==='test'&&op&&limit){sample=-1;testing=true;return testShield()}
   if(id.startsWith('op'))op=['<','>','>='][+id.slice(2)];
   else if(id.startsWith('limit'))limit=+id.slice(5);
   else return;
   result='';sample=-1;return ui()
  }
  if(id==='bench'&&room===-1){asked=false;bench=true;op=result='';limit=0;return ui()}
  if(id==='tutorial'&&room===-1)return change(0,true);
  if(id==='hatch'){const i=rooms.findIndex((_,i)=>!done(i));return change(i<0?0:i)}
  if(id.startsWith('room'))return change(+id.slice(4));
  if(room<0)return;
  if(id==='stop'){rewind();if(demo){plan=[];coaching=false}demo=false;message='';return ui()}
  if(run||intro&&id!=='demo'&&id!=='skip')return;
  if(done(3)&&id==='save'&&plan.length){
   for(const f of progress)if(f.startsWith('savedPlan:'))progress.delete(f);
   mark('savedPlan:'+room+':'+plan.join(''));message='Plan saved for this room.';return ui()
  }
  if(done(3)&&id==='recall'&&storedPlan()){plan=storedPlan().split('');message='Plan restored.';return ui()}
  if(done(3)&&id==='peek'&&ticks()&&plan.length){
   let k=0,ds=targets.slice(),fault=-1;
   for(let i=0;i<plan.length;i++){
    const blocked=ds.includes(k+1);
    if(plan[i]==='S'&&!blocked&&k+1<rooms[room][1])k++;
    else if(plan[i]==='B'&&blocked)ds=ds.filter(d=>d!==k+1);
    else{fault=i;break}
   }
   mark('lookahead'+ticks());message=fault<0?'Preview ends on tile '+(k+1)+'.':'Watch command '+(fault+1)+'. Cog will clunk.';return ui()
  }
  if(id==='next'&&won)return change(room===3?-1:room+1);
  if(id==='retry')return change(room);
  if(intro&&(id==='demo'||id==='skip')){
   intro=false;coaching=id==='demo';
   mark('vault-demo');if(id==='demo'){demo=true;plan=['S','S','S'];return start(false)}
   return ui()
  }
  if(won||intro)return;
  if(id==='single'||id==='go')return start(id==='single');
  if(stepMode)return;
  if(id.startsWith('guess'))guess=+id.slice(5);
  else if(id.startsWith('cut'))plan.splice(+id.slice(3),1);
  else if(id==='undo')plan.pop();
  else if(id==='clear')plan=[];
  else if((id==='S'||id==='B'&&room>0)&&plan.length<rooms[room][3]){plan.push(id);chirp(id==='S'?605:389)}
  message='';ui()
 }
 root.onclick=e=>{
  if(e.target.dataset.act)return act(e.target.dataset.act);
  if(e.target!==root)return;
  const [x,y,r]=project(.55,.35,.26);
  if(room===-1&&!bench){
   const [bx,by,bp]=project(0,-2.16,1.1);
   if(Math.abs(e.clientX-bx)<bp*1.6&&Math.abs(e.clientY-by)<bp*1.1)return act('bench')
  }
  if(room===-1&&Math.hypot((e.clientX-x)/r,(e.clientY-y)/(r*.55))<1.7)act('hatch');
  else if(room===-2&&Math.abs(e.clientX-width/2)<unit*2.5)act('inside')
 };
 $('workshop').onclick=enter;
 function key(e){
  if(e.repeat)return;
  if(e.code==='Escape'&&bench)return change(-1);
  if(e.code==='Escape')return room>=0?change(-1):exit();
  if(e.code==='KeyE'&&room<0)return act(room===-2?'inside':'hatch');
  if(e.code==='Space'&&e.target?.tagName!=='BUTTON'){e.preventDefault();return act(won?'next':'go')}
  if(e.code==='Digit1')act('S');if(e.code==='Digit2')act('B');
  if(e.code==='Backspace'){e.preventDefault();act('undo')}
 }
 function scenery({box,drum,ring,halo,pool,tri,quad}){
  const gold='#e7ab51',oak='#804a39',teal='#186568',coal='#282138',ivory='#ffdc87';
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
  for(let i=0;i<28;i++)box(0,-.21,-7+i*.53,25,.21,.512,['#78422f','#65382c','#884d33'][i%3]);
  box(0,0,-4.42,28,11,.4,coal);
  for(let j=-7;j<=7;j++){
   const x=j*1.65;
   box(x,.06,-4.16,1.56,6,.11,j%2?'#244553':'#21434a');
   box(x-.8,0,-4,.13,7,.25,oak);box(x-.8,.1,-3.85,.047,7,.03,gold);
   if(j%2===0){
    box(x,2.1,-3.74,.46,1.55,.28,ivory);
    for(let k=0;k<4;k++)box(x,2.08+k*.5,-3.55,.53,.064,.12,oak)
   }else{
    halo(x,3.15,-3.66,.62,gold);
    for(let k=0;k<12;k++)box(x+.63*C(k*tau/12),3.06+.63*S(k*tau/12),-3.65,.16,.18,.14,gold)
   }
  }
  for(const x of [-5.8,5.8]){
   for(let k=0;k<3;k++)box(x,k*.75,-2.29,1.54,.12,1.2,oak);
   for(let k=-2;k<=2;k++)drum(x+.27*k,1.62,-2.25,.1,.15,.34+.07*k,8,k%2?gold:teal)
  }
  if(room===-1){
   drum(.55,0,.35,1.91,1.85,.1,52,coal);ring(.55,.11,.35,1.86,.08,ivory);
   for(let j=0;j<12;j++)drum(.55+1.75*C(j*tau/12),.11,.35+1.75*S(j*tau/12),.055,.055,.045,8,gold)
  }else{
   box(0,0,0,9.6,.07,2.16,coal);
   for(let i=0;i<rooms[room][1];i++){
    const x=tile(i),last=i===rooms[room][1]-1;
    box(x,.07,0,1.26,.13,1.8,gold);box(x,.2,0,1.16,.05,1.7,i===0?teal:last?'#b47426':'#40506a');
    ring(x,.258,0,.444,.044,last?ivory:'#72ddcb',24)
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
  const H=m.hi[1]-m.lo[1];
  gl.bindVertexArray(m.vao);gl.bindTexture(gl.TEXTURE_2D,m.texture);
  gl.uniform3f(u('origin'),(m.hi[0]+m.lo[0])/2,m.lo[1],(m.hi[2]+m.lo[2])/2);
  gl.uniform3f(u('base'),x-cam.x,y,z-cam.z);
  gl.uniform1f(u('scale'),h);gl.uniform1f(u('modelHeight'),H);
  gl.uniformMatrix4fv(u('bones[0]'),false,bones);
  gl.vertexAttrib4f(3,0,0,0,0);gl.vertexAttrib4f(4,1,0,0,0);
  gl.uniform1f(u('yaw'),yaw);gl.uniform1f(u('flash'),0);
  gl.drawElements(gl.TRIANGLES,m.count,gl.UNSIGNED_INT,0)
 }
 function badge(text,x,z,y,color='#ffe3a1'){
  const [a,b]=project(x,z,y);
  ctx.font='bold 14px system-ui';ctx.textAlign='center';const w=(ctx.measureText(text)?.width||text.length*8)+18;
  ctx.fillStyle='#10192dec';ctx.fillRect(a-w/2,b-16,w,23);ctx.fillStyle=color;ctx.fillText(text,a,b)
 }
 function paint(){
  const outside=room===-2,vault=room>=0;
  Object.assign(cam,{classic:false,angle:0,x:0,z:outside?1.98:vault?1.45:1.1,focus:outside?2.54:vault?.24:.5,c:1,s:0,dist:13,up:C(outside?.235:vault?.49:.53),down:S(outside?.235:vault?.49:.53)});
  unit=Math.min(width/(vault?12.8:11.4),height/(outside?11.7:8.8));
  ctx.clearRect(0,0,width,height);if(outside)drawSky(climate(26,1));else{bg.fillStyle='#21182b';bg.fillRect(0,0,width,height)}
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform2f(u('size'),2*unit/width,2*unit/height);
  gl.uniform4f(u('axes'),1,0,cam.up,cam.down);gl.uniform2f(u('lens'),cam.focus,cam.dist);
  gl.uniform3f(u('illumination'),1,.97,.92);gl.uniform3f(u('sunDir'),-.35,.66,.72);gl.uniform3f(u('hazeColor'),.63,.45,.31);
  gl.uniform1f(u('haze'),0);gl.uniform1f(u('night'),0);gl.uniform1i(u('lite'),1);gl.uniform1i(u('actor'),0);
  gl.uniform1i(u('hallMesh'),0);gl.uniform1i(u('scenery'),0);gl.uniform1f(u('time'),t);
  const land=stage();gl.uniform1i(u('land'),1);gl.uniform3f(u('base'),0,0,-cam.z);
  gl.bindVertexArray(land.vao);gl.drawArrays(gl.TRIANGLES,0,land.count);gl.uniform1i(u('land'),0);
  const {ClockWorkshop:house,VaultHatch:hatch,VaultDummy:dummy,VaultGate:door,mentor}=studioAssets;
  if(outside){
   draw(grove.Laurel,-4.95,0,-3.7,4.9,.35);
   draw(grove.Blossom,-5.64,0,-.8,4.2,-.6);
   draw(grove.Blossom,4.97,0,-3.45,5.26,.32);
   draw(grove.Laurel,5.8,0,-.7,3.65,-.8);
   draw(house,0,.092,-1.53,7.48);
  }
  if(room===-1){
   draw(studioAssets.ShieldBench,0,0,-2.16,2.18,0);
   if(!bench)badge('Shield lab',0,-2.16,2.35,'#89fff0');
   draw(hatch,.55,.11,.35,hatch.thickness);
   if(!bench)badge('Open hatch  ·  E',.55,1.96,.12)
  }
  if(vault){
   draw(door,3.27,-gate*2.85,-3,2.72);
   for(const k of targets)draw(dummy,tile(k),.265,0,1.48,-.35);
   for(let k=0;k<rooms[room][1];k++)badge((k===guess?'⚑ ':'')+(k+1),tile(k),.99,.18,k===guess?'#ffcc56':'#fff');
  }
  const mx=outside?-2.05:vault?-4.54+slide:-2.27,mz=outside?3.07:vault?-1.45:.15,mh=outside?2.04:vault?2.65:3.08;
  const waving=won||outside||demo;
  const bones=residentPose(mentor,t,waving?t%3.6:-1);
  draw(mentor,mx,outside?.11:clunk>t?.055*S(t*38):.015,mz,mh,Math.atan2(-mx,cam.z+cam.dist*cam.up-mz),bones);
  badge(react>t?bubble:'Mr. Cam',mx,mz,mh+.18);
  const f=Math.min(1,elapsed/.56),moving=run&&plan[index]==='S'&&!targets.includes(pos+1)&&pos+1<rooms[room][1];
  const x=vault?tile(pos)+(moving?1.32*f:run?.24*S(f*Math.PI):0):outside?1.95:2.45;
  cog.phase=t*10;cog.motion=moving?1:0;cog.attack=run&&!moving?.23*(1-f):0;
  draw(data.cogcritter,x+(clunk>t?.12*S(t*55):0),vault?.27:outside?.11:.05,vault?0:outside?3.02:.39,mh*adventurePalHeight/1.58,vault?1.12:-.44,pose(cog,t));
  if(bench&&sample>=0){
   const on=shieldRule(samples[sample],op,limit),[px,py,u]=project(x,.39,.95);
   if(on)ellipse(px,py,u*1.18,u*1.18,'#47ffe935','#76fff0');
   badge(samples[sample]+' damage · '+(on?'ON':'OFF'),x,.39,2.18,on?'#87fff0':'#ffdb80')
  }
  if(won&&gate<1)for(let i=0;i<22;i++){
   const a=tau*i/22,[px,py]=project(3.27,-3,1.3);
   ellipse(px+C(a)*gate*unit*1.8,py+S(a)*gate*unit*1.7-gate*unit,3,3,i%2?'#ffe283':'#80fff2')
  }
  if(clunk>t)badge('CLUNK',x,0,1.96,'#ff9076')
 }
 function frame(dt){
  t+=dt;
  if(testing&&(wait-=dt)<=0)testShield();
  if(!demo&&progress.has("vault-demo"))slide=Math.max(0,slide-2.3*dt);
  if(won)gate=Math.min(1,gate+dt*1.65);
  if(run){elapsed+=dt;if(elapsed>=.56)advance()}
  paint()
 }
 function guide(clock){
  const {x,z}=camGuide, player=team[0];
  const yaw=Math.atan2(player.x-x,player.z-z);
  const near=distance(player,camGuide)<2.6;
  if(near&&!camGuide.near)camGuide.wave=clock;
  camGuide.near=near;
  const mentor=studioAssets.mentor;
  draw(mentor,x,.04,z,1.58,yaw,residentPose(mentor,clock,clock-(camGuide.wave??-10)));
  badge('Mr. Cam',x,z,1.82)
 }
 function resident(p,t){
  const a=team[0],d=distance(p,a),m=studioAssets[p.id];
  const delta=Math.atan2(a.x-p.x,a.z-p.z)-p.yaw;
  if(d<5)p.yaw+=Math.atan2(S(delta),C(delta))*.14;
  if(d<2.6&&!p.near)p.wave=t;
  p.near=d<2.6;
  const y=marketHeight(p.x,p.z)+.035;
  draw(m,p.x,y,p.z,p.h,p.yaw,residentPose(m,t+p.x,t-p.wave));
  if(p.id==='Nia'){
   cog.motion=0;cog.phase=t*2;cog.attack=0;
   draw(data.cogcritter,helperCog.x,.04,helperCog.z,adventurePalHeight,Math.atan2(p.x-helperCog.x,p.z-helperCog.z)+.28*S(t),pose(cog,t))
  }
  if(d<3.1||pin===p.id)badge(p.npc,p.x,p.z,y+p.h+.23)
 }
 function showHuman(id,x,z,h,t,yaw,y=0,stride=0){
  const m=studioAssets[id];
  draw(m,x,y+.02,z,h,yaw,residentPose(m,t,-1,stride))
 }
 return {enter,exit,key,frame,guide,resident,showHuman,get active(){return active}}
})();
