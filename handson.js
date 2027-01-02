// Things the player does with their hands in the vault, where there used to be pages to read. Tools float around the
// player and go to work on the computer. Clues hang over the machine as pictures. The strange box asks its question
// with two spots on the floor. A job well done is a pose and a medal, then one quick question from Mr. Cam.
let toolRing=null,proud=null;
const clueArt={screen:'M4 5h16v11H4zM9 20h6M12 16v4',lamp:'M12 3a6 6 0 0 0-3.500 10.900V16h7v-2.100A6 6 0 0 0 12 3zM10 20h4',changed:'M4 5h16v10H11l-4 4v-4H4z'};
const lineIcon=(d,size=24)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>';
const quickName={cable:'Cable',restart:'Restart',dhcp:'New address',dns:'Clear names'};

// ---- The tools
function openKit(){
 if(!call.clues.lamp){gameSound('paper');return say('Look at the cable light first. Is it on?',3)}
 toolRing={at:clock,pick:0,act:null};keys.clear();gameSound('paper');drawRing()
}
function closeRing(){toolRing=null;keys.clear();drawRing()}
function drawRing(){
 const el=$('ring');if(!el)return;el.className='';el.hidden=!toolRing||!!toolRing.act;if(el.hidden)return;
 const tried=call.clues.tried||[];
 el.innerHTML=callTools.map((id,i)=>'<button data-ring="'+i+'" class="'+(i===toolRing.pick?'on':'')+(tried.includes(id)?' tried':'')+'" style="--ink:'+deskTools[id][2]+';--i:'+i+'"><b>'+lineIcon(deskTools[id][3],30)+'</b><span>'+quickName[id]+'</span><kbd>'+(i+1)+'</kbd></button>').join('')
}
function ringUse(i){
 if(!toolRing||toolRing.act||!callTools[i])return;
 toolRing.pick=i;toolRing.act={id:callTools[i],at:clock};gameSound('dash');drawRing()
}
function ringKey(e){
 if(e.metaKey||e.ctrlKey||e.altKey||e.repeat)return;e.preventDefault?.();if(toolRing.act)return;
 const n=+(/^(?:Digit|Numpad)([1-4])$/.exec(e.code)?.[1]||0);
 if(n)return ringUse(n-1);
 if(['KeyA','ArrowLeft'].includes(e.code)||['KeyD','ArrowRight'].includes(e.code)){toolRing.pick=(toolRing.pick+(/A|Left/.test(e.code.slice(3))?3:1))%4;gameSound('paper');return drawRing()}
 if(['KeyE','Enter','Space'].includes(e.code))return ringUse(toolRing.pick);
 if(['Escape','KeyS','KeyW','ArrowUp','ArrowDown'].includes(e.code))closeRing()
}
// The tool really does its job on the computer. If that was not the trouble, the clue it leaves behind stays up.
function toolDone(){
 const id=toolRing.act.id,f=callFaults[call.fault];
 if(id!==f.fix){call.miss++;(call.clues.tried||=[]).includes(id)||call.clues.tried.push(id);toolRing.act=null;gameSound('wrong');say(f.wrong[id],5);call.shook=clock;return drawRing()}
 closeRing();call.stage='fix';gameSound('right',3);say(f.how,7);drawCase()
}

// ---- Clues hang over the computer as pictures
const cluePlain={plug:['No signal','Cable off'],number:['Wrong number','Cable on'],name:['Wrong page','Cable on']},clueJob={plug:['No link','Link down'],number:['Wrong subnet','Link up'],name:['Bad name','Link up']};
let cluesShown='';
function drawClues(){
 const el=$('clues');if(!el||asking)return;const r=call,show=inVault()&&run?.daily&&r?.fault&&!wild&&!wildHere(r)&&['look','fix','test'].includes(r.stage)&&!pan&&!conversationFocus&&!paused;
 el.hidden=!show;if(!show){cluesShown='';return}
 const c=r.clues,w=(deskSave().pro?clueJob:cluePlain)[r.fault],ok=r.stage==='test',chip=(kind,on,text,cls='')=>'<i class="'+(on?'on ':'')+cls+'">'+lineIcon(clueArt[kind],22)+'<em>'+(on?text:'?')+'</em></i>';
 const html=chip('screen',c.screen,ok?'Ready to test':w[0],ok?'good':'')+chip('lamp',c.lamp,w[1],w[1].endsWith('on')||w[1].endsWith('up')||ok?'good':'')+chip('changed',c.changed,r.note)+(c.tried||[]).map(t=>'<i class="no">'+lineIcon(deskTools[t][3],20)+'<em>Not it</em></i>').join('');
 if(html!==cluesShown){cluesShown=html;el.innerHTML=html}
 const p=vaultSpot(roomSpots.comp,r.k),[x,y]=project(p.x-.9,p.z,2.28),half=el.offsetWidth?el.offsetWidth/2:120;el.style.transform='translate(-50%,-100%) translate('+Math.round(Math.max(half+8,Math.min(width-half-8,x)))+'px,'+Math.round(Math.max(118,y))+'px)'
}
function drawTool(){
 if(!toolRing)return;const a=team[0],el=$('ring'),[x,y]=project(a.x,a.z,0),half=el?.offsetWidth?el.offsetWidth/2+6:190;if(el&&!el.hidden)el.style.transform='translate(-50%,0) translate('+Math.round(Math.max(half,Math.min(width-half,x)))+'px,'+Math.round(Math.max(150,Math.min(height-200,y+22)))+'px)';
 const t=toolRing.act;if(!t)return;
 // It flies over, then circles the machine while it works.
 const c=vaultSpot(roomSpots.comp,call.k),u=still()?1:Math.min(1,(clock-t.at)/.45),f=u*u*(3-2*u),w=clock*7,wx=u<1?0:.42*C(w),wz=u<1?0:.3*S(w),X=a.x+(c.x-a.x)*f+(still()?0:wx),Z=a.z+(c.z-a.z)*f+(still()?.4:wz),h=1.5+.9*S(Math.PI*f)*(u<1?1:0),[px,py,s]=project(X,Z,h);if(!(s>0))return;
 glowAt(X,Z,h,.9,'255,226,150',.8);const r=Math.max(15,.24*s);ctx.save();ctx.fillStyle=deskTools[t.id][2];ctx.strokeStyle='#fff3cf';ctx.lineWidth=3;ctx.beginPath();ctx.arc(px,py,r,0,tau);ctx.fill();ctx.stroke();
 if(typeof Path2D==='function'){ctx.translate(px-r*.62,py-r*.62);ctx.scale(r*1.24/24,r*1.24/24);ctx.lineWidth=2.4;ctx.lineCap=ctx.lineJoin='round';ctx.stroke(new Path2D(deskTools[t.id][3]))}ctx.restore()
}

// ---- The strange box. The crates sink away, the box sits in the middle, and the player stands on an answer.
const boxAt={x:0,z:-1.35},boxPads=[{x:-1.75,z:.05},{x:1.75,z:.05}],padWords=['Unplug it','Leave it on'];
function openBox(){
 const r=call;Object.assign(r,{open:true,openAt:clock,fuzz:-9});Object.assign(r.wild,{x:3.6,z:-2.5});gameSound('chest');clearOf(team[0]);cx=team[0].x;cz=team[0].z;drawCase();
 say(run.daily?'There’s a note: “Just a new antenna! Leave me on, okay?”':'A note says: “Free Wi-Fi! I only wanted visitors. Please leave me on!”',7)
}
function boxChoice(i){
 const r=call;if(!r.open||r.stage!=='hunt')return;
 if(i===1){r.miss++;r.fuzz=clock;gameSound('wrong');gameSound('hop','static');return say(npcName(run.rooms[2].who)+': “Hey! My computer went fuzzy again!” Nobody checked that signal, so it isn’t safe to share.',6)}
 r.stage='home';r.wonAt=clock;r.fuzz=-9;gameSound('spree');gameSound('charge');if(!run.daily)mark('free-sky-off');say('Click! Free Sky is off. Never join Wi-Fi nobody checked. Go tell Mr. Cam!',5);drawCase()
}
const padMesh=i=>raw=>{
 const {lathe,box,ring,material}=vaultParts(raw),c=['#2f7fe0','#f2a632'][i];lathe(0,0,0,[[.80,0],[.80,.045],[.74,.06],[0,.061]],[vaultInk.brass,vaultInk.rim,c],36);material(15);
 if(i===0){box(-.10,.06,0,.34,.03,.30,'#fff3cf');for(const s of [-1,1])box(.19,.06,s*.08,.22,.03,.06,'#fff3cf');box(-.36,.06,0,.2,.03,.08,'#fff3cf')}
 else{box(0,.06,.12,.07,.03,.42,'#fff3cf');for(const [r,n] of [[.17,1],[.32,2],[.47,3]])for(let j=0;j<7;j++)for(const s of [-1,1]){const a=-.62+j*1.24/7,b=a+1.24/7,at=(q,t)=>[s*q*C(t),.075,-.12+q*S(t)];raw.quad(at(r,a),at(r,b),at(r-.06,b),at(r-.06,a),'#fff3cf')}}
 material(0)
};
const crateSink=r=>r.open?(still()?1.3:Math.min(1.3,(clock-r.openAt)*1.6)):0;
function drawBoxFloor(r,z){
 if(!r.open||r.stage!=='hunt')return;const up=still()?0:Math.max(0,.14-(clock-r.openAt)*.2);
 boxPads.forEach((p,i)=>{const on=distance(team[0],{x:vaultAt.x+p.x,z:z+p.z})<.8;drawPlace(placeMesh('pad'+i,padMesh(i)),p.x,-up-(on?.03:0),z+p.z)})
}
function drawBoxMarks(r,z){
 if(!r.open)return;const x=boxAt.x,Z=z+boxAt.z,fuzz=clock-r.fuzz;
 if(r.stage==='hunt'){
  glowAt(x,Z,1,1.5,'255,120,226',.5+(still()?0:.15*S(clock*6)));
  boxPads.forEach((p,i)=>{const on=distance(team[0],{x:p.x,z:z+p.z})<.8;glowAt(p.x,z+p.z,.1,on?1.7:1.1,['110,180,255','255,205,110'][i],on?.8:.35);if(!on)vaultSign([padWords[i]],p.x,z+p.z+.95,.12,{size:15,back:['#2f7fe0','#b8740f'][i],tint:'#ffffff'})})
 }
 // A signal nobody checked: every screen and lamp in the room fizzes for a moment.
 if(fuzz<1.8){haze(.8*(1-fuzz/1.8));for(const [X,q] of [[x,Z],[-4.6,z+3.1],[4.6,z+3.2]])staticAt({x:X,z:q},1.2,1.0,true)}
}

// ---- A job well done
function proudPose(a){
 const m=studioAssets[trainer+'Stride'];if(!m?.pivots||!m.clips)return;const j=still()?0:.05*S(clock*13),t=Math.min(1,(clock-proud.at)/.3);
 Object.assign(a,{arms:[{...reachArm(m,0,[-.20,1.12-j,.10]),w:t},{...reachArm(m,1,[.20,1.12+j,.10]),w:t}],bend:0,lean:0,nod:0})
}
function startProud(medal,pay,then){
 proud={at:clock,medal,then};keys.clear();gameSound('medal',medal);team[0].yaw=0;const el=$('proud');if(!el)return;
 el.innerHTML='<div class="won">'+medalMark(medal,104)+'<strong>'+deskMedals[medal][0]+'</strong>'+(pay?'<em>+'+pay+' coins</em>':'')+'</div><div class="did">'+[['screen','You looked first',true],['cable','You fixed the right thing',medal===3],['check','You tested it',true]].map(([k,t,on],i)=>'<i class="'+(on?'on':'')+'" style="--i:'+i+'">'+lineIcon(k==='check'?'M4 13l5 5L20 6':k==='cable'?deskTools.cable[3]:clueArt.screen,28)+'<span>'+(on?t:'Fewer tries next time')+'</span></i>').join('')+'</div>';el.hidden=false
}
function endProud(){const then=proud.then;proud=null;delete team[0].arms;Object.assign(team[0],{bend:0,lean:0,nod:0});if($('proud'))$('proud').hidden=true;keys.clear();then?.()}
function proudView(){
 const a=team[0],u=still()?1:Math.min(1,(clock-proud.at)/.5),f=u*u*(3-2*u);Object.assign(cam,{x:a.x,z:a.z,c:1,s:0,angle:0,up:C(.22),down:S(.22),focus:1.12,dist:7.3-2.9*f});unit=height*1.11/cam.dist
}
// One question, asked out loud. Saying the answer yourself is what makes it stick.
const recall=[
 ['Quick one! A friend’s computer stops working. What do you do first?','Look, and ask what changed','Try every tool',0,'That’s it. The clue is almost always right there.','Tempting! But look first. The clue is almost always right there.'],
 ['Say you fixed a friend’s computer. What comes next?','Pack up and go','Test it before I leave',1,'Every time. Fixed means tested.','Not yet! Test it first, or you may be back in five minutes.'],
 ['A free signal pops up, and nobody knows whose it is. Join it?','Leave it, and tell someone','Sure, it’s free!',0,'Smart. If nobody knows whose it is, it isn’t worth the risk.','Free isn’t the same as safe. Leave it, and tell someone you trust.']
];
function askRecall(){
 const d=deskSave(),[q,a,b,good,yes,no]=recall[(d.days+d.sparks.length+Math.floor(d.coins/10))%recall.length],reply=i=>()=>{speaker=camGuide;gameSound(i===good?'right':'paper',3);talk('Mr. Cam',i===good?yes:no,[])};
 speaker=camGuide;talk('Mr. Cam',q,[[a,reply(0)],[b,reply(1)]])
}
function stepHands(){
 if(toolRing){if(!inVault()||call.stage!=='look')closeRing();else if(toolRing.act&&clock-toolRing.act.at>(still()?.35:1.25))toolDone()}
 if(proud){keys.clear();proudPose(team[0]);if(clock-proud.at>5.2)endProud()}
}
function handsKey(e){
 if(proud){if(!e.repeat&&clock-proud.at>.6&&!e.metaKey&&!e.ctrlKey&&!e.altKey){e.preventDefault?.();endProud()}return true}
 if(toolRing){ringKey(e);return true}
 return false
}
function dropHands(){toolRing=null;if(proud&&team?.[0])delete team[0].arms;proud=null;for(const id of ['ring','clues','proud'])if($(id))$(id).hidden=true}
if($('ring'))$('ring').onclick=e=>{const b=e.target.closest?.('button');if(b&&asking)pickMemory(+b.dataset.ring);else if(b&&toolRing)ringUse(+b.dataset.ring)};
if($('proud'))$('proud').onclick=()=>{if(proud&&clock-proud.at>.6)endProud()};
