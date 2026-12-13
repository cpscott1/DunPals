const adventurePalHeight=.93;
// Residents keep their own progress, independent of the beacon campaign.
function winterMarket(date){
 return date.getMonth()===11||(date.getMonth()===0&&date.getDate()<=6)
}
const people=[
 ['Nia','Nia',1,-2.51,3.95,1.55,'Repair the fountain'],
 ['Seller','Orchard Seller',0,-2.66,4.1,1.46,'Pack the harvest'],
 ['Apprentice','Foundry Apprentice',2,1.07,-2.49,1.51,'Sort the ore'],
 ['Astronomer','Astronomer',3,2.46,-1.34,1.62,'Read the sky'],
 ['Attendant','Pier Attendant',4,.48,3.46,1.54,'Check the pier'],
 ...(winterMarket(new Date())?[
 ['Noelle','Noelle',1,3.53,-1.37,1.48,'Cocoa cart'],
 ['Nick','Nick',1,3.78,1.48,1.65,'Clockwork toys'],
 ['Holly','Holly',4,2.36,-1.97,1.32,'Winter festival']
 ]:[])
].map(([id,npc,i,x,z,h,task])=>({id,npc,i,x:x+islands[i][0],z:z+islands[i][1],h,task,yaw:Math.atan2(-x,-z),near:false,wave:-10}))
const helperCog={x:-2.63,z:4.96,npc:'Cog Critter'};
function residentPose(m,t,wave,stride=0){
 const out=new Float32Array(256),a=wave>=0&&wave<1.5?Math.sin(Math.PI*wave/1.5):0;
 for(let k=0;k<16;k++){
  let rx=0,ry=0,rz=0;
  if(k===2)rx=.022*Math.sin(t*2.2)
  if(k===3){ry=.065*Math.sin(t*1.6);rx=a*.13+.018*Math.cos(t*2)}
  if(k===4||k===10){rx=-.035+.023*Math.sin(t*2);rz=(k===4?1:-1)*.115}
  if(m===studioAssets.mentor&&k===10){rx=0;rz=0}
  if(k===4)rx-=.25*a
  if(k===5)rx=-1.12*a
  if(k===6)rz=.32*a*Math.sin(wave*12)
  if(m===studioAssets.mentor){
   if(k===3)rx=.16*a+.018*Math.cos(t*2);
   if(k===4){rx=-.042*a;rz=-.039*a}
   if(k===5)rx=-.066*a
   if(k===6)rz=0
  }
  if(k===7||k===13)rx+=(k===7?1:-1)*stride*.39;
  if(k===4||k===10)rx-=(k===4?1:-1)*stride*.15;
  const local=rotation(...m.pivots[k],rx,ry,rz),p=m.parents[k]*16
  if(k===0){out.set(local);continue}
  for(let j=0;j<16;j++){
   const row=p+j%4,col=j-j%4;
   out[k*16+j]=out[row]*local[col]+out[row+4]*local[col+1]+out[row+8]*local[col+2]+out[row+12]*local[col+3]
  }
 }
 return out
}
let speaking=false,choices=[],speaker=null;
function closeTalk(){
 $('talk').hidden=true;paused=false;keys.clear();speaking=false;choices=[];
 if(speaker){speaker.wave=clock;speaker=null}
}
function answer(i){const choice=choices[i];if(choice)choice[1]()}
function talk(who,line,actions,art=false){
 speaking=true;paused=true;keys.clear();choices=[...actions,['Leave',closeTalk]]
 const el=$('talk');el.hidden=false;
 el.innerHTML='<section>'+(art?'<img alt="Nia and Cog at the Sunspire pump" src="data:image/jpeg;base64,/*QUEST_ART*/">':'')+'<small>DUNPALS　 /　 '+(durable?'ADVENTURE':'SESSION ONLY')+'</small><h2>'+who+'</h2><p>'+line+'</p>'+choices.map(([s],i)=>'<button data-answer="'+i+'">'+(i+1)+' · '+s+'</button>').join('')+'</section>'
 el.scrollTop=0;el.onclick=e=>{if(e.target.dataset.answer!==undefined)answer(+e.target.dataset.answer)}
}
function follow(id){pin=id;closeTalk();say('◆ '+destination().label+' • Follow the gold ring',2)}
function meetCam(){
 const done=progress.has('pump')
 function send(){mark('pump-start');follow('Nia')}
 talk('Mr. Cam',done?'Nia told me you got the pump running smoothly. Try her reverse sequence next.':'The fountain is skipping a beat. Nia could use a second pair of eyes. Want to help?',done?[['Find Nia',send]]:[['Show me',()=>talk('Mr. Cam','Step moves Cog one valve in the direction he faces. Turn reverses him without moving. Step, Turn, Step brings him right back.',[['Find Nia',send]])],['I’ll try it',send]])
}
function pumpTrial(hard=false){
 const goal=hard?1:2,start=hard?3:0;
 const plan=hard?['Turn','Step','Step','Turn','Step','Turn','Step']:['Step','Turn','Turn','Step'];
 let tile=start,dir=1;
 const trace=plan.map(a=>{if(a==='Turn')dir*=-1;else tile+=dir;return tile});
 if(tile!==goal)throw Error('Invalid valve route')
 const ask=()=>talk('Nia  /  Valve test','Cog starts at valve '+start+' facing right. Step moves one space. Turn reverses him in place.\n\n'+plan.join('  →  ')+'\n\nWhich valve will he reach? Select a valve below.', [0,1,2,3].map(n=>['Valve '+n,()=>{
  if(n!==tile)return talk('Nia','Cog reached valve '+tile+'. Here’s where he stood after each command.\n\n'+plan.map((a,j)=>a+' → '+trace[j]).join('    ')+'\n\nRemember, a turn changes direction only.',[['Retry',ask]])
  mark(hard?'pump-master':'pump');if(pin==='Nia')pin=null;
  talk('Nia',hard?'Perfect reverse sequence. You earned the Valve Master badge.':'That’s the one! Cog tightened the valve. Look for the glow on the water and crystal. You earned the Sunspire Pump badge.',[['See the fountain',closeTalk]],true)
 }]))
 ask()
}
const favors={
 Seller:['I pack three peaches per basket. How many fit in four baskets?', ['Seven','Twelve'],1,'Four groups of three make twelve.','The next petal hunt starts near the west grove.'],
 Apprentice:['The cart holds eight rocks. Five are aboard. How many more fit?', ['Three','Five'],0,'Eight minus five leaves three.','Tock needs two cogs. Check the northeast lookout.'],
 Astronomer:['My telescope turns a quarter circle each tick. When will it face home again?', ['Two ticks','Four ticks'],1,'Four quarter turns make a full circle.','Nyx watches the west rim and the telescope to the east.'],
 Attendant:['I check every second board, starting at 2. After 2 and 4, which comes next?', ['Board 5','Board 6'],1,'Each check adds two.','Reef last saw a shard by the southeast ice.'],
 Noelle:['Two mugs per tray. I have three trays. How many mugs?', ['Six','Five'],0,'Three pairs make six.','Find Nick near the workshop for the next festival stamp.'],
 Nick:['My toy flashes red, gold, red, gold. Which color comes next?', ['Gold','Red'],1,'The pair repeats from red.','Visit Holly in Frostveil for a winter stamp.'],
 Holly:['I need one bell per guest. Nine guests, seven bells. How many more?', ['Two','Three'],0,'Seven plus two makes nine.','Noelle is at the Sunspire market.']
}
function meet(p){
 speaker=p
 if(p.id==='Nia'){
  const fixed=progress.has('pump')
  return talk('Nia  /  Waterworks Keeper',fixed?'The pump is still holding! Want to test Cog on a longer sequence?':(progress.has('pump-start')?'Mr. Cam sent you! ':'')+'I’m Nia. Cog has the wrench. Help me predict which valve he’ll reach to steady the fountain.',[[fixed?'Reverse trial':'Help Cog',()=>pumpTrial(fixed)]],true)
 }
 const [q,opts,correct,why,hint]=favors[p.id],flag='met'+p.id;
 const greet=()=>talk(p.npc,q,opts.map((s,i)=>[s,()=>{
  if(i!==correct)return talk(p.npc,'Almost. '+why,[['Try again',greet]])
  mark(flag);if(pin===p.id)pin=null
  if(['Nick','Holly','Noelle'].every(n=>progress.has('met'+n)))mark('festival')
  talk(p.npc,'You got it! '+why+' '+hint+(progress.has('festival')&&p.i!==0&&['Nick','Holly','Noelle'].includes(p.id)?' Winter badge earned!':''),[])
 }]))
 if(progress.has(flag))talk(p.npc,'Welcome back! '+hint,[['Play again',greet]])
 else greet()
}
