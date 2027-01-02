// Memory questions. The vault teaches cables, IP addresses and DNS once. Later, neighbors in the Court run into the
// same kinds of trouble, and the player picks the tool without being told. Always optional, with no timer or score.
// What stuck is kept inside the desk save, on this computer only.
const skills=['cable','dhcp','dns'],skillName={cable:'Cables',dhcp:'IP addresses',dns:'DNS'};
const skillRule={cable:'No cable, no connection!',dhcp:'No two computers on a network can share a number.',dns:'A name points to an IP address. That’s DNS.'};
// Each skill has a first story, a second one for anybody who missed it, and a harder one for after the ending.
const memoryAsks={
 cable:[
  {who:'Noelle',say:'My order screen went blank! Which tool do I need?',thanks:'It’s back on!'},
  {who:'Nick',say:'I swept the floor, and now my toy shop is offline. Which tool?',thanks:'We’re open again!'},
  {who:'Noelle',hard:true,say:'I moved my cart. Now it says “No signal.” Which tool?',thanks:'It wasn’t the computer at all!'}],
 dhcp:[
  {who:'Otto',say:'Two of my computers have the same number! Which tool?',thanks:'Every letter knows where to go again!'},
  {who:'Nia',say:'My fountain computer has a number somebody else is using. Which tool?',thanks:'The pumps are talking again!'},
  {who:'Otto',hard:true,say:'I need a free number for my new computer. Which one works?',thanks:'A number all its own!'}],
 dns:[
  {who:'Nia',say:'I open my pipe map, and I get a page of hats! Which tool?',thanks:'There’s my pipe map!'},
  {who:'Nick',say:'I type in my toy shop, and a bakery opens. Which tool?',thanks:'Toys, not muffins!'},
  {who:'Nia',hard:true,say:'The name map.sky should open the star map. Which number?',thanks:'Stars, right where they should be!'}]
};
const memoryClues={cable:[['screen','No signal|No link'],['lamp','Cable off|Link down']],dhcp:[['screen','Number taken|IP conflict'],['lamp','Cable on|Link up',1]],dns:[['screen','Wrong page|Bad name'],['lamp','Cable on|Link up',1]]};
const memoryWrong={
 cable:{dhcp:'The cable light is off, so it can’t ask for a number yet.',dns:'The cable light is off, so nothing gets through yet.',restart:'It started up again, and the cable light is still off.'},
 dhcp:{cable:'The cable light is on, so the cable is doing its job.',dns:'The names are fine. Two computers share one number.'},
 dns:{cable:'The cable light is on, so the cable is doing its job.',dhcp:'Its number is fine. The name leads to the wrong place.'}
};
const memorySpot=who=>who==='Otto'?otto:people.find(p=>p.id===who);
// ---- Which question is next, if any.
let asking=null,memoryRest=0,memorySnooze=0,memoryTold=null;
const learned=k=>deskSave().part>skills.indexOf(k);
function nextMemory(){
 const mem=deskSave().mem,n=countLit(),row=k=>{const m=mem[k];return m&&typeof m==='object'?m:{}};
 if(!n)return null;
 const first=skills.find((k,i)=>n>i&&learned(k)&&!row(k).n);
 if(first)return {skill:first,story:0};
 if(n<4)return null;
 const missed=skills.find(k=>row(k).again&&row(k).day!==deskToday());
 if(missed)return {skill:missed,story:1};
 // After the ending, one harder question a day, for whichever skill has had the least practice.
 if(!progress.has('crown')||mem.day===deskToday())return null;
 const pool=skills.filter(learned).sort((a,b)=>(row(a).n||0)-(row(b).n||0));
 return pool.length?{skill:pool[0],story:2}:null
}
function memoryCaller(){
 if(!exploring||indoors()||asking||rewardAt!==null||ending||speaking||clock<memoryRest||clock<memorySnooze||district(team[0].x,team[0].z)!==1)return null;
 const q=nextMemory();if(!q)return null;
 return {...q,...memoryAsks[q.skill][q.story]}
}
const memoryNear=a=>{const q=memoryCaller();return q&&distance(a,memorySpot(q.who))<(q.who==='Otto'?1.55:1.32)?{i:1,memory:q,verb:'Help '+q.who}:null};
// ---- Asking. The clues float over the neighbor, and the tools float under the player. Nothing starts picked.
function memoryChoices(q){
 if(!q.hard)return {clues:memoryClues[q.skill],right:q.skill,picks:skills.map(id=>({id,name:quickName[id]}))};
 if(q.skill==='cable')return {clues:memoryClues.cable,right:'cable',picks:deskShuffle(['cable','restart','dhcp','dns']).map(id=>({id,name:quickName[id]}))};
 if(q.skill==='dhcp'){
  const [a,b,free,far]=deskShuffle([11,14,17,21,23,27,31,34,38]),net='10.0.2.';
  return {clues:[['screen','Network 10.0.2'],['changed','Taken: '+Math.min(a,b)+' and '+Math.max(a,b)]],right:'free',picks:deskShuffle([
   {id:'taken',ink:'dhcp',name:net+a,why:'Another computer already has '+a+'. Two can’t share.'},
   {id:'free',ink:'dhcp',name:net+free},
   {id:'far',ink:'dhcp',name:'192.168.66.'+far,why:'That number is from a different network. Here they all start with 10.0.2.'}])}
 }
 const [s,m,h]=deskShuffle([12,15,26,33,41,48]),net='10.0.3.';
 return {clues:[['changed','Star map: '+net+s]],right:'map',picks:deskShuffle([
  {id:'map',ink:'dns',name:net+s},
  {id:'mail',ink:'dns',name:net+m,why:'That number opens the mail. Read the star map’s number again.'},
  {id:'hat',ink:'dns',name:net+h,why:'That number opens the hat shop. Read the star map’s number again.'}])}
}
function askMemory(q){
 const p=memorySpot(q.who);
 asking={...q,...memoryChoices(q),p,pick:-1,tried:[],miss:0,at:clock,done:null,shook:-9};
 keys.clear();cam.drag=null;p.wave=clock;gameSound('paper');
 team[0].yaw=Math.atan2(p.x-team[0].x,p.z-team[0].z);
 say(q.who+' · '+q.say,60);paintMemory()
}
function dropMemory(snooze=0){
 if(!asking)return;
 const open=asking.done===null;asking=null;if(open){keys.clear();until=clock}memorySnooze=clock+snooze;
 for(const id of ['ring','clues'])if($(id)){$(id).hidden=true;$(id).className=''}
}
function paintMemory(){
 const q=asking,r=$('ring'),c=$('clues');if(!q)return;
 const word=t=>{const [plain,job]=t.split('|');return deskSave().pro&&job?job:plain},chip=(kind,text,good)=>'<i class="on'+(good?' good':'')+'">'+lineIcon(clueArt[kind],22)+'<em>'+text+'</em></i>';
 if(c){c.hidden=false;c.className='town';c.innerHTML=q.done!==null?chip('screen','All fixed!',true):q.clues.map(([k,t,g])=>chip(k,word(t),g)).join('')}
 if(r){
  r.hidden=q.done!==null;r.className=q.hard&&q.skill!=='cable'?'numbers':'';
  r.innerHTML=q.picks.map((p,i)=>'<button data-ring="'+i+'" class="'+(i===q.pick?'on':'')+(q.tried.includes(i)?' tried':'')+'" style="--ink:'+deskTools[p.ink||p.id][2]+';--i:'+i+'"><b>'+lineIcon(deskTools[p.ink||p.id][3],30)+'</b><span>'+p.name+'</span><kbd>'+(i+1)+'</kbd></button>').join('')
 }
}
function pickMemory(i){
 const q=asking,p=q?.picks[i];if(!p||q.done!==null||paused)return;
 if(p.id!==q.right){
  q.pick=-1;q.miss++;q.shook=clock;if(!q.tried.includes(i))q.tried.push(i);gameSound('wrong');
  say(p.why||memoryWrong[q.skill][p.id],60);return paintMemory()
 }
 const d=deskSave(),row=d.mem[q.skill]||{},first=!row.n;
 // A miss is remembered, so the same skill comes round again with a new story.
 d.mem[q.skill]={n:(+row.n||0)+1,again:q.miss>0,...(q.story===1?{day:deskToday()}:{})};if(q.story===2)d.mem.day=deskToday();if(first)d.coins+=10;deskStore(d);
 q.pick=i;q.done=clock;q.p.wave=clock;memoryRest=clock+50;palCue=clock;gameSound('right',3);
 say(q.who+' · '+q.thanks+' '+skillRule[q.skill]+(first?' +10 Coins':''),6);paintMemory()
}
function memoryKey(e){
 if(e.metaKey||e.ctrlKey||e.altKey)return false;
 if(e.code==='Tab')return false;
 e.preventDefault?.();if(e.repeat)return true;
 const q=asking,n=+(/^(?:Digit|Numpad)([1-4])$/.exec(e.code)?.[1]||0),many=q.picks.length;
 if(n){pickMemory(n-1);return true}
 if(['KeyA','ArrowLeft','KeyD','ArrowRight'].includes(e.code)){
  const left=['KeyA','ArrowLeft'].includes(e.code);
  q.pick=q.pick<0?(left?many-1:0):(q.pick+(left?many-1:1))%many;gameSound('paper');paintMemory()
 }else if(['KeyE','Enter','Space'].includes(e.code)){if(q.pick>=0)pickMemory(q.pick);else say('Look at the two clues, then pick with A and D or the number keys.',60)}
 else if(['Escape','KeyS','KeyW','ArrowUp','ArrowDown'].includes(e.code)){gameSound('paper');dropMemory(20)}
 return true
}
function stepMemory(a){
 const q=asking;
 if(q&&(indoors()||speaking||distance(a,q.p)>2.4||q.done!==null&&clock-q.done>2.6))dropMemory();
 // Say it once, when the neighbor first waves.
 const next=memoryCaller(),key=next&&next.skill+next.story;
 if(next){
  const p=memorySpot(next.who);if(clock-(p.wave??-9)>5)p.wave=clock;
  if(memoryTold!==key&&clock>=until&&distance(a,p)<12){memoryTold=key;say(next.who+' is waving. Something’s wrong with a computer.',4)}
 }
}
function drawMemory(){
 const q=asking,next=q?null:memoryCaller();
 if(q){
  const c=$('clues'),r=$('ring'),a=team[0],shake=!still()&&clock-q.shook<.4?5*S((clock-q.shook)*48)*(1-(clock-q.shook)/.4):0;
  const [x,y]=project(q.p.x,q.p.z,(q.p.h||1.5)+.62),w=c?.offsetWidth?c.offsetWidth/2:90;
  if(c)c.style.transform='translate(-50%,-100%) translate('+Math.round(Math.max(w+8,Math.min(width-w-8,x))+shake)+'px,'+Math.round(Math.max(118,y))+'px)';
  const [u,v]=project(a.x,a.z,0),half=r?.offsetWidth?r.offsetWidth/2+6:150;
  if(r)r.style.transform='translate(-50%,0) translate('+Math.round(Math.max(half,Math.min(width-half,u)))+'px,'+Math.round(Math.max(150,Math.min(height-(height<500?228:200),v+22)))+'px)';
  return
 }
 if(!next||conversationFocus)return;
 const p=memorySpot(next.who),[x,y,s]=project(p.x,p.z,(p.h||1.5)+.78+(still()?0:.05*S(clock*3)));if(!(s>0))return;
 const r=Math.max(15,Math.min(26,s*.24));
 ctx.save();ctx.lineWidth=3;ctx.lineJoin='round';ctx.strokeStyle='#122744';ctx.fillStyle='#fff8e4';
 ctx.beginPath();ctx.roundRect?.(x-r*1.15,y-r,r*2.3,r*1.8,r*.6);ctx.moveTo(x-r*.35,y+r*.8);ctx.lineTo(x,y+r*1.35);ctx.lineTo(x+r*.35,y+r*.8);ctx.stroke();ctx.fill();
 ctx.translate(x-r*.66,y-r*.78);ctx.scale(r*1.32/24,r*1.32/24);ctx.strokeStyle='#c8442f';ctx.lineWidth=2.6;ctx.lineCap='round';
 if(typeof Path2D==='function')ctx.stroke(new Path2D(clueArt.screen+'M12 7.500v3.500M12 13.200v.1'));
 ctx.restore()
}
// ---- Quests shows what has stuck. Nothing here leaves this computer.
function skillRow(){
 if(!learned('cable'))return '';
 const mem=deskSave().mem;
 return '<div id="skillRow"><strong>Skills I remember</strong><div>'+skills.map(k=>{
  const m=mem[k]||{},state=!learned(k)?['Not yet','']:m.again?['Practicing','again']:m.n?['Remembered','got']:['Learned in the vault','new'];
  return '<span class="'+state[1]+'" style="--ink:'+deskTools[k][2]+'"><b>'+lineIcon(deskTools[k][3],22)+'</b><em>'+skillName[k]+'<small>'+state[0]+'</small></em></span>'}).join('')+'</div></div>'
}
