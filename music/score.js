// Local variations on the six-note theme from the DunPals tester.
function motifLoop(ac,id){
 const bpm={bloomfall:104,emberwatch:108,astrarium:90,frostveil:80,boss_moss_warden:128,menu_horizon:96,title_theme:112,overworld_day:112,overworld_night:84,dusk_woods:86,
  classroom:96,battle_mix:120,boss_cuddle_crown:132,clockwork_quarter:124}[id]||112;
 const dark=['emberwatch','astrarium','boss_moss_warden','overworld_night','dusk_woods','boss_cuddle_crown'].includes(id);
 const fast=bpm>=120, rate=22050, step=30/bpm;
 const loop=ac.createBuffer(1,Math.round(rate*step*64),rate),samples=loop.getChannelData(0);
 const scale=dark?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11];
 const root=id==='boss_cuddle_crown'?74:dark?69:72;
 function pluck(degree,at,len,level,octave=0){
  const pitch=root+scale[(degree+14)%7]+12*(Math.floor(degree/7)+octave);
  const inc=2*Math.PI*440*2**((pitch-69)/12)/rate;
  const start=Math.round(at*step*rate),n=Math.floor(len*step*rate);
  for(let j=0;j<n;j++){
   const x=j*inc,t=j/n;
   const wave=Math.sin(x)+.28*Math.sin(x*2.003)+.16*Math.sin(x*(fast?3:4.01))*Math.exp(-7*t);
   samples[(start+j)%samples.length]+=wave*level*Math.min(1,j/110)*Math.exp(-5*t)*(1-t);
  }
 }
 const chords=dark?[0,5,2,4,0,3,5,4]:[0,3,5,4,2,3,4,0];
 const lines=[[0,1,2,4,5,4],[5,4,2,1,0,2],[2,4,5,7,6,4],[4,2,1,0,1,0]];
 for(let bar=0;bar<8;bar++){
  const base=bar*8,c=chords[bar];
  pluck(c,base,7,.29,-2);pluck(c+4,base+4,4,.17,-2);
  [0,4,2,4].forEach((d,i)=>pluck(c+d,base+2*i+.04,4,.13,-1));
  if(fast)for(let i=0;i<8;i++)pluck(c+(i%2?4:0),base+i,.95,.09,-1);
  if(bar%2===0||fast)lines[Math.floor(bar/2)].forEach((d,i)=>
    pluck(d,base+[0,1,2,4,5,6][i],i%3===2?4:2.5,.22));
  else if(id!=='classroom')pluck(c+4,base+4,5,.095);
 }
 return loop
}
function scoreCue(){
 if(lab.active)return 'classroom';
 if(!$('home').hidden)return 'menu_horizon';
 if(trialState)return 'battle_mix';
 if(!exploring)return playing?(boss===2?'boss_cuddle_crown':boss===1?'boss_moss_warden':'battle_mix'):null;
 const {x,z}=team[0],zone=district(x,z);
 const region=['bloomfall',null,'emberwatch','astrarium','frostveil'][zone];
 if(region)return region;
 return climate(clock,zone).day<.35?'overworld_night':'overworld_day'
}
const score=globalThis.DunPalsAudio;
let musicEnabled=false, musicFocus=true, wantedCue=null;
// One switch for music, effects, nature and workshop blips. The choice is remembered.
let soundOff=false;
try{soundOff=localStorage.getItem('dunpals-sound')==='off'}catch{}
function soundLabel(){
 if(score)score.off=soundOff;
 $('soundToggle').textContent=soundOff?'Sound off':'Sound on';
 $('soundMenu').textContent='All sound · '+(soundOff?'Off':'On');
 for(const id of ['soundToggle','soundMenu'])$(id).setAttribute?.('aria-pressed',String(!soundOff))
}
function toggleSound(off=!soundOff){
 soundOff=off;soundLabel();
 try{localStorage.setItem('dunpals-sound',off?'off':'on')}catch{}
 updateScore();soundLevel();
 if(fxBus)fxBus.out.gain.setTargetAtTime(off?0:score.prefs.sfx,fxBus.ac.currentTime,.02)
}
$('soundToggle').onclick=$('soundMenu').onclick=()=>toggleSound();
soundLabel();
// Audio time keeps the phrase length independent of rendering speed.
const fieldScore={zone:null,candidate:null,until:0,ready:0,event:0,theme:null};
function fieldMoment(kind){
 if(!musicEnabled||score.prefs.fieldMusic!==1||!exploring||lab.active||trialState||!$('home').hidden)return;
 const f=fieldScore,t=score.ctx.currentTime;
 if(kind==='quest')f.event=14;
 else if((kind==='item'||kind==='chest')&&t>=f.ready)f.event=Math.max(f.event,8)
}
function fieldTheme(){
 const f=fieldScore,t=score.ctx.currentTime,zone=district(team[0].x,team[0].z);
 if(zone!==f.candidate){f.candidate=zone;f.since=t}
 // Wait for a committed crossing so pacing on the boundary stays quiet.
 const arrival=zone!==f.zone&&(f.zone===null||t-f.since>=1.5);
 if(arrival||f.event){
  const length=arrival?18:f.event;
  if(arrival||t>=f.until){
   f.start=t;f.theme=scoreCue();f.until=t+length;
  }else f.until=Math.min(f.start+24,Math.max(f.until,t+length));
  f.zone=zone;f.ready=f.until+12;f.event=0
 }
 return t<f.until?f.theme:null
}
function updateScore(){
 if(!musicEnabled)return;
 const field=exploring&&!lab.active&&!trialState&&$('home').hidden;
 const mode=field?score.prefs.fieldMusic:0;
 const adaptive=mode===1;
 if(!adaptive)Object.assign(fieldScore,{zone:null,candidate:null,event:0,until:0,ready:0});
 const cue=mode===2?scoreCue():adaptive?fieldTheme():field?null:scoreCue();
 const quiet=!!score.off||!musicFocus||(paused&&playing&&!speaking);
 const dialogue=!!speaking;
 if(score.quiet!==quiet||score.dialogue!==dialogue){
  score.quiet=quiet;score.dialogue=dialogue;score.applyVolumes()
 }
 if(cue===wantedCue)return;
 wantedCue=cue;
 if(cue)score.playMusic(cue,exploring&&!lab.active?1.8:.85);else score.stopMusic(adaptive?3:1.4)
}
if(score){
 const slider=$('musicVol'),toggle=$('musicToggle');
 slider.value=Math.round(score.prefs.music*100);
 slider.oninput=()=>score.setVolume('music',slider.value/100);
 toggle.onclick=async()=>{
  try{
   score.initAudioContext();
   await score.ctx.resume();
   musicEnabled=!musicEnabled;
   score.setMuted(!musicEnabled);
   toggle.textContent=musicEnabled?'♫ Music on':'♫ Music off';
   toggle.setAttribute('aria-pressed',String(musicEnabled));
   if(musicEnabled&&soundOff)toggleSound(false);
   if(musicEnabled)updateScore();
   else {fieldScore.zone=null;fieldScore.event=0;wantedCue=null;score.stopMusic(.12)}
  }catch{toggle.textContent='Music unavailable'}
 };
 window.addEventListener('blur',()=>{musicFocus=false;updateScore()});
 window.addEventListener('focus',()=>{musicFocus=true;updateScore()});
}
