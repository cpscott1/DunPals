// Short, self-contained voices. No samples or API calls during play.
let fxBus=null, nearbyKey=null, nextDiscovery=0;
function enableEffects(){
 if(!score)return;
 try{
  score.initAudioContext();
  if(score.prefs.nature)audioBus??=buildSound(score.ctx);
  if(!fxBus){
   const ac=score.ctx, out=ac.createGain(), noise=ac.createBuffer(1,Math.ceil(ac.sampleRate*.55),ac.sampleRate);
   const samples=noise.getChannelData(0);
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
   out.gain.value=score.prefs.sfx;out.connect(ac.destination);
   fxBus={ac,out,noise};
  }
 }catch{ /* Audio disabled by browser */ }
}
if(score){
 const nature=$('natureVol'),fieldButton=$('sound');
 nature.value=Math.round(score.prefs.nature*100);
 nature.oninput=()=>{
  score.setVolume('nature',nature.value/100);
  enableEffects();soundLevel()
 };
 function fieldLabel(){
  const label=score.prefs.fieldMusic===2?'Continuous':score.prefs.fieldMusic===1?'Adaptive':'Off';
  fieldButton.textContent='Exploration music · '+label;
  fieldButton.setAttribute('aria-pressed',String(!!score.prefs.fieldMusic))
 }
 fieldButton.onclick=()=>{
  const next=score.prefs.fieldMusic===2?1:score.prefs.fieldMusic===1?0:2;
  score.setVolume('fieldMusic',next);
  fieldLabel();updateScore();fieldButton.blur()
 };
 fieldLabel();
 const steps=$('footstepVol');
 steps.value=Math.round(100*score.prefs.footsteps);
 steps.oninput=()=>score.setVolume('footsteps',steps.value/100);
 steps.onchange=()=>gameSound('step',1);
 const level=$('effectVol');
 level.value=Math.round(100*score.prefs.sfx);
 level.oninput=()=>{
  enableEffects();score.setVolume('sfx',level.value/100);
  if(fxBus)fxBus.out.gain.setTargetAtTime(level.value/100,fxBus.ac.currentTime,.02)
 };
 level.onchange=()=>gameSound('item');
 for(const event of ['pointerdown','keydown'])window.addEventListener(event,enableEffects,{once:true});
 window.addEventListener('blur',()=>{if(fxBus)fxBus.out.gain.setTargetAtTime(0,fxBus.ac.currentTime,.025)});
 window.addEventListener('focus',()=>{if(fxBus)fxBus.out.gain.setTargetAtTime(score.prefs.sfx,fxBus.ac.currentTime,.025)});
}
function gameSound(kind,id,hit=false){
 fieldMoment(kind);
 if(soundOff||!fxBus||!musicFocus||!score.prefs.sfx)return;
 const {ac,noise,out}=fxBus,now=ac.currentTime+.004;
 function voice(start,end,len,vol,delay=0,type='sine'){
  const t=now+delay,g=ac.createGain(),air=type==='air';
  const s=air?ac.createBufferSource():ac.createOscillator();
  let pitch;
  if(air){
   s.buffer=noise;
   const f=ac.createBiquadFilter();f.type='bandpass';f.Q.value=.84;
   s.connect(f).connect(g);pitch=f.frequency
  }else{s.type=type;s.connect(g);pitch=s.frequency}
  pitch.setValueAtTime(start,t);pitch.exponentialRampToValueAtTime(end,t+len);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.006);
  g.gain.exponentialRampToValueAtTime(.0001,t+len);
  g.connect(out);s.start(t);s.stop(t+len+.01)
 }
 const bells=(notes,gap,level,delay=0)=>notes.forEach((hz,i)=>{
  voice(hz,hz,.44,level,delay+i*gap);voice(hz*2.01,hz*2,.11,level*.18,delay+i*gap)
 });
 if(kind==='step'){
  if(!score.prefs.footsteps)return;
  const pitch=([540,850,720,920,1100,400][id]||700)*(.86+.28*Math.random());
  voice(pitch,pitch*.55,.09,.016*score.prefs.footsteps,0,'air');
 }else if(kind==='near')bells([784,1175],.12,.038);
 else if(kind==='hello'){
  voice(587,880,.12,.048);voice(784,1175,.16,.042,.13)
 }
 else if(kind==='item')bells([659,880,1319],.067,.078);
 else if(kind==='quest')bells([523,659,880,784,1047,1319],.129,.085);
 else if(kind==='chest'){
  voice(600,160,.1,.13,0,'triangle');voice(280,770,.34,.14,.06,'air');
  voice(190,87,.18,.09,.26);bells([392,587,784,988,1175],.085,.079,.31)
 }else if(kind==='impact'){
  voice(182,52,.15,.11);voice(1480,250,.095,.09,0,'air')
 }else if(kind==='stamp'){
  // A rubber stamp: soft wood, a little paper.
  voice(230,78,.11,.12,0,'triangle');voice(1900,480,.055,.07,0,'air');voice(460,300,.05,.035)
 }else if(kind==='paper'){
  voice(2600,1300,.09,.035,0,'air');voice(1700,2600,.07,.022,.06,'air')
 }else if(kind==='right'){
  // Each clean ticket in a row steps up one note.
  const hz=[587,659,740,880][Math.min(3,((id||1)-1)%5)];bells([hz],.05,.05,.05)
 }else if(kind==='spree')bells([740,880,1175],.075,.062,.05);
 else if(kind==='ping')voice(420+110*(id||1),440+120*(id||1),.075,.026+.005*(id||1),0,'sine');
 else if(kind==='wrong')voice(262,208,.17,.045,.05);
 else if(kind==='medal')bells([[523,659],[523,659,784],[523,659,784,1047,1319]][(id||1)-1],.13,.075,.45);
 else if(kind==='block'){
  bells([587,880],.045,.045)
 }else if(kind==='ultimate'){
  voice(175,940,.23,.085,0,'air');bells([330,494,659],.052,.048);
  if(hit){voice(175,48,.49,.13,.14,'triangle');bells([784,988,1318],.06,.043,.18)}
 }else if(kind==='swing'){
  voice(1250,340,.1,.05,0,'air')
 }else if(kind==='gust'){
  voice(260,1150,.17,.1,0,'air');voice(1150,300,.24,.07,.13,'air')
 }else if(kind==='charge'){
  voice(130,780,.9,.07,0,'triangle');voice(220,1500,.92,.09,.02,'air');bells([523,659,784,1047],.2,.035,.1)
 }else if(kind==='bossReady'){
  // A low hum that climbs toward the moment to act.
  voice(id===1?98:147,id===1?196:330,.55,.10,0,'triangle');voice(260,900,.5,.045,0,'air')
 }else if(kind==='bossNow'){
  bells([880,1175],.07,.075)
 }else if(kind==='bossWave'){
  voice(id===1?120:240,id===1?38:90,.42,.16,0,'triangle');voice(900,160,.34,.10,0,'air')
 }else if(kind==='bossDizzy'){
  // A wobble that says the way is open.
  voice(660,440,.16,.06,.05);voice(620,410,.16,.05,.22);bells([784,1047],.08,.05,.02)
 }else if(kind==='beacon'){
  // One bell for every beacon lit so far, climbing together.
  bells([523,784,1047,1568].slice(0,id||1),.16,.075,.05);voice(240,1250,.62,.05,0,'air')
 }else if(kind==='hop'){
  voice(330,620,.12,.05,0,'triangle');voice(700,1500,.08,.03,0,'air')
 }else if(kind==='dash'){
  voice(420,1500,.14,.06,0,'air')
 }else if(kind==='beam'){
  voice(240,1250,.62,.075,0,'air');bells([523,784,1047,1568],.075,.05,.06)
 }else if(kind==='special'){
  const [a,b,n]=({shadowpuff:[420,76,2],bonepup:[290,550,3],cogcritter:[680,340,5],
   runturtle:[392,784,2],flufflelgolem:[154,48,3],gemmuncher:[784,1175,4],
   lanternwhisp:[220,932,2],mistkitty:[1320,440,2],puddleimp:[175,523,5],
   slimebun:[130,830,3],cuddlecrown:[587,146,4]})[id]||[440,880,2];
  voice(a*2,b*2,.34,.10,0,'air');
  for(let i=0;i<n;i++)voice(a*(1+i*.15),b,.19,.062,i*.055,id==='cogcritter'?'triangle':'sine');
  if(hit){voice(190,56,.19,.105);voice(1800,350,.15,.15,0,'air')}
 }
}
function relicHint(a){
 const near=relics.find(r=>!lit(r.i)&&!progress.has(r.key)&&distance(r,a)<3.6);
 if(!near){nearbyKey=null;return}
 if(near.key!==nearbyKey&&clock>nextDiscovery&&distance(near,a)>1.2){
  gameSound('near');nextDiscovery=clock+5
 }
 nearbyKey=near.key
}
