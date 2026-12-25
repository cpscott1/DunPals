// Victory. The winning Pal shows off its own move. After a boss, the trainer runs in
// for a high five. Rewards are saved before any of this plays, and Enter skips it.
let victory=null;
const victoryTime=()=>victory?Math.max(0,clock-victory.at):null;
const hopAt=(t,start,length,high)=>t>start&&t<start+length?high*S(Math.PI*(t-start)/length):0;
const both=(rx,rz,size=1)=>[[1,rx,0,-rz,size],[2,rx,0,rz,size]];
const winTitle=1.75;
// Each move takes about two seconds, then settles into a happy idle.
const winMoves={
 // A loop in the air.
 shadowpuff:t=>{const u=smooth(t,.35,1.75),f=S(Math.PI*u),land=smooth(t,1.7,2),beat=S(t*22)*(1-land);
  return {spin:[-u,0,0],hop:1.05*f+.05*land+.03*S(t*4)*land,limbs:[[1,0,.3*beat,-.55*beat-.35*land,1+.25*f+.2*land],[2,0,-.3*beat,.55*beat+.35*land,1+.25*f+.2*land]],tall:1-.16*Math.exp(-Math.max(0,t-1.75)*9)*Number(t>1.75)}},
 // Spins in the shell, then pops up smiling.
 runturtle:t=>{const inn=smooth(t,.25,.5)*(1-smooth(t,1.75,1.95)),u=smooth(t,.35,1.85),out=smooth(t,1.8,2.05);
  return {tuck:.3*inn,tall:1-.16*inn,wide:1+.06*inn,spin:[-.09*out,0,5*u],hop:.42*S(Math.PI*smooth(t,1.45,2))+.05*out,limbs:[[1,-1.35*out,0,-.35*out,1+.25*out],[2,-1.35*out+.35*S(t*9)*out,0,.35*out,1+.25*out],[5,-.25*out,0,.1*S(t*5)*out,1]]}},
 // Ticks around like a clock hand, then rings the alarm.
 cogcritter:t=>{const on=Number(t>.3),n=Math.min(8,Math.floor(Math.max(0,t-.3)*7)),q=smooth(Math.max(0,t-.3)*7%1,0,.4)*on,up=smooth(t,1.5,1.7),bent=-.5*(1-up)*on-.2*up;
  return {spin:[0,0,t<1.45?(n+q)/8:1],hop:hopAt(t,1.5,.5,.38),limbs:[[1,bent,0,-1.75*up,1+.25*up],[2,bent,0,(1.75+.3*S(t*11))*up,1+.25*up]]}},
 // Chases its tail, then lifts its head for a happy howl.
 bonepup:t=>{const run=smooth(t,.3,.5)*(1-smooth(t,1.35,1.5)),up=smooth(t,1.6,1.85);
  return {spin:[-.07*up,.03*run,3*smooth(t,.3,1.5)],hop:.09*Math.abs(S(t*13))*run+hopAt(t,1.5,.35,.2),limbs:[[1,.5*S(t*26)*run,0,0,1],[2,-.5*S(t*26)*run,0,0,1],[5,-.26*up+.06*S(t*14)*up,0,.12*S(t*7)*up,1]]}},
 // Two light hops from side to side, a twirl with the tail out, then a proud swish.
 mistkitty:t=>{const a=hopAt(t,.3,.32,.17)+hopAt(t,.66,.32,.17),side=S(Math.PI*smooth(t,.3,.98)*2),turn=smooth(t,1.05,1.6),leap=hopAt(t,1.05,.55,.34),land=t>1.6?Math.exp(-(t-1.6)*8)*C((t-1.6)*16):0,up=smooth(t,1.65,1.95);
  return {spin:[-.03*up,.05*side,turn+.05*side],hop:a+leap,tall:1-.16*land+.05*S(t*3.2)*up,wide:1+.1*land,limbs:[[5,-.5*S(Math.PI*turn),.5*S(t*4)*up,.25*S(t*4)*up,1+.15*up+.2*S(Math.PI*turn)]]}},
 // Three bounces, each one bigger, and the gems sparkle.
 gemmuncher:t=>{const h=hopAt(t,.3,.35,.16)+hopAt(t,.65,.42,.3)+hopAt(t,1.07,.55,.52),sq=[.3,.65,1.07,1.62].reduce((v,a)=>v+(t>a?Math.exp(-(t-a)*16):0),0),up=smooth(t,1.65,1.9);
  return {spin:[-.05*up,0,smooth(t,1.07,1.62)],hop:h+.03*Math.abs(S(t*6))*up,tall:1-.2*Math.min(1,sq),wide:1+.12*Math.min(1,sq),limbs:[[3,.5*S(t*20)*Number(h>.05),0,0,1],[4,-.5*S(t*20)*Number(h>.05),0,0,1]]}},
 // Curls down small, then flares bright and twirls.
 lanternwhisp:t=>{const low=smooth(t,.2,.6)*(1-smooth(t,.65,.85)),up=smooth(t,.7,1);
  return {spin:[0,.05*S(t*3)*up,3*smooth(t,.7,1.75)],hop:-.03*low+.5*S(Math.PI*smooth(t,.7,1.75))+.1*up+.03*S(t*3.4)*up,tall:1-.2*low+.05*up,limbs:[[5,.12*S(t*9)*up,.2*S(t*6)*up,0,1-.45*low+.4*up]]}},
 // Melts into a puddle and leaps out with a splash.
 puddleimp:t=>{const flat=smooth(t,.25,.65)*(1-smooth(t,.95,1.08)),up=smooth(t,1,1.2),end=smooth(t,1.55,1.75);
  return {spin:[0,0,smooth(t,1,1.6)],hop:hopAt(t,1,.6,.56)+.08*Math.abs(S((t-1.75)*7))*Number(t>1.75),tall:1-.68*flat+.12*up*(1-end),wide:1+.5*flat-.06*up*(1-end),limbs:both(-.25*up,(.85+.3*S(t*13))*up,1+.1*up)}},
 // One giant stomp, then a proud flex.
 flufflelgolem:t=>{const u=smooth(t,1.15,1.4),b=S(Math.max(0,t-1.4)*8),land=t>1?Math.exp(-(t-1)*9):0,hop=hopAt(t,.4,.6,.55);
  return {spin:[-.035*u,.012*b*u,0],hop,tall:1-.16*land,wide:1+.1*land,limbs:[[1,-1.5*u-.35*b*u,0,.35*u-.5*Number(hop>0),1+.25*u],[2,-1.5*u+.35*b*u,0,-.35*u+.5*Number(hop>0),1+.25*u]]}},
 // Pure jelly: two bounces, a deep squash, a springy twist, a splat, then a wiggle dance.
 // Its arms stay low, because they stretch out of shape when raised sideways.
 slimebun:t=>{
  const land=(a,k)=>t>a?Math.exp(-(t-a)*k)*C((t-a)*19):0,flat=smooth(t,.88,1.06)*(1-smooth(t,1.1,1.18)),up=smooth(t,1.1,1.2)*(1-smooth(t,1.45,1.72)),dance=smooth(t,2.15,2.4),beat=S((t-2.1)*7.5);
  const squash=.24*Math.max(0,1-Math.abs(t-.3)/.09)+.2*land(.58,14)*Number(t<.9)+.46*flat+.5*land(1.78,5.5),tall=1-squash+.34*up+.09*S((t-2.1)*15)*dance,bump=Math.abs(beat)*.09*dance;
  return {spin:[0,.045*beat*dance,smooth(t,1.12,1.72)+.05*beat*dance],hop:hopAt(t,.3,.28,.16)+hopAt(t,.6,.28,.24)+hopAt(t,1.1,.68,.58)+bump,tall,wide:1+(1-tall)*.62,
   limbs:[[1,-.55*up-(.45+.4*beat)*dance,0,-.25*flat,1],[2,-.55*up-(.45-.4*beat)*dance,0,.25*flat,1],[5,.10*S(t*15)*dance,0,-.10*beat*dance,1]]}},
 cuddlecrown:t=>{const bow=smooth(t,1.55,1.85);return {spin:[.05*bow,0,2*smooth(t,.3,1.5)],hop:hopAt(t,.3,1.1,.2),limbs:[[2,-.2,0,1.2*smooth(t,.3,.6),1.1]]}}
};
// High five at 1.4 seconds, then a cheer together.
function teamMove(id,t){
 const five=smooth(t,1.25,1.45)*(1-smooth(t,1.62,1.8)),ch=smooth(t,1.85,2.05),hop=hopAt(t,1.25,.45,.34)+(t>1.95?Math.max(0,S((t-1.95)*8.5))*.16:0),kind=rigs[id][0];
 if(kind==='wing'){const b=S(t*24)*smooth(t,1.2,1.5);return {hop:hop+.08,limbs:[[1,0,.2*b,-.35*b,1.25],[2,0,-.2*b,.35*b,1.25]]}}
 if(id==='slimebun'){const b=S(t*8.5)*ch;return {hop,tall:1+.16*S(t*17)*ch,wide:1-.09*S(t*17)*ch,spin:[0,.04*b,0],limbs:[[1,-1.45*five-.4*ch,0,0,1+.3*five],[2,-1.45*five-.4*ch,0,0,1+.3*five]]}}
 if(kind==='walk'){
  // How high each Pal can raise its arms before the shoulders stretch.
  const [reach,high,size]={cogcritter:[2.2,1.75,.25],puddleimp:[1.55,.85,.12],flufflelgolem:[1.5,.5,.15]}[id]||[1.6,.9,.15];
  return {hop,limbs:[1,2].map(i=>[i,-reach*five-.3*ch,0,(i===1?-1:1)*(high+.25*S(t*17))*ch,1+size*Math.max(five,ch)])}
 }
 // Pals without hands nudge the trainer's palm with a nose, tail or flame.
 return {hop:hop*1.15,spin:[-.07*five-.04*ch,.03*S(t*8.5)*ch,0],limbs:[[5,-.2*five,0,.15*S(t*9)*ch,1+.1*five]]}
}
function winPose(p,bones,height){
 const t=victoryTime(),calm=still();
 const q=calm?{limbs:rigs[p.id][0]==='walk'&&p.id!=='slimebun'?both(-.3,.6):[]}:victory.team?teamMove(p.id,t):winMoves[p.id](t);
 for(const [i,rx,ry,rz,size=1] of q.limbs||[])swingLimb(p.id,bones,i,rx,ry,rz,size);
 if(q.tuck)for(let i=1;i<6;i++)swingLimb(p.id,bones,i,0,0,0,1-q.tuck);
 return bodyMotion(bones,0,1,q.spin||[0,0,0],q)
}
// Begins the celebration for the player. leave runs once at the end of a boss win.
function startVictory(leave=null){
 const p=team[0];if(!p||!p.lives||!ground(p.x,p.z))return false;
 Object.assign(p,{attack:0,hit:0,guard:false,dodge:0,tell:0,windPose:0,windup:0,motion:0,cast:null,launch:null,wound:null,shieldTime:0,absorb:0,veil:0,shell:0,vx:0,vz:0,vy:0,jumps:0,y:Math.max(0,marketHeight(p.x,p.z))});
 victory={p,at:clock,leave,team:!!leave&&!!trainer,from:{x:cam.x,z:cam.z,dist:cam.dist,focus:cam.focus,pitch:Math.asin(Math.max(-1,Math.min(1,cam.down)))},turn:duelYaw(p)};
 // Clear battle messages. A boss win also puts away the control bar until reset() brings it back.
 warning=9;pulse=0;msg.textContent='';if(leave)$('hints').hidden=true;return true
}
function endVictory(){const leave=victory?.leave;victory=null;leave?.()}
function stepVictory(){
 if(!victory)return false;
 if(victory.leave&&clock-victory.at>(still()?2.6:4.4))endVictory();
 return true
}
function winBanner(){
 const p=victory.p,who=victory.team?trainerName(trainer)+' and '+names[p.id]+' win':names[p.id]+' wins';
 return '<b class="'+(still()?'win calm':'win')+'">Victory!</b><small class="'+(still()?'win calm':'win')+'">'+who+' · Enter to '+(victory.leave?'continue':'play again')+'</small>'
}
// Glide in on the winner from wherever the battle camera was. Reduced motion stays put.
function victoryView(focal){
 if(!victory||still()||cam.classic||!cam.dist)return;
 const v=victory,t=victoryTime(),e=smooth(t,0,.75),mix=(a,b)=>a+(b-a)*e,narrow=Math.max(1,1.15/(width/height)),side=v.team?-.8:0;
 const pitch=mix(v.from.pitch,.2);cam.up=C(pitch);cam.down=S(pitch);
 cam.x=mix(v.from.x,v.p.x+side*cam.c);cam.z=mix(v.from.z,v.p.z-side*cam.s);
 cam.dist=mix(v.from.dist||8,(v.team?5.6:6)*narrow);cam.focus=mix(v.from.focus,(v.team?1.6:1.75)+v.p.y);
 unit=focal/cam.dist
}
function winYaw(p){
 const v=victory,t=victoryTime(),e=still()?1:smooth(t,0,.35),face=cam.angle+.12,near=v.team&&!still()?-Math.PI/2*smooth(t,.4,.7)*(1-smooth(t,1.62,1.9)):0;
 return v.turn+Math.atan2(S(face-v.turn),C(face-v.turn))*e+near
}
function drawWinTrainer(){
 const v=victory,t=still()?9:victoryTime(),p=v.p,run=Math.max(0,Math.min(1,(t-.1)/1.05)),room=Math.max(1.45,bodyFront[p.id]+.65),off=-4.6+(4.6-room)*(1-(1-run)**1.4);
 const x=p.x+off*cam.c+.12*cam.s,z=p.z-off*cam.s+.12*cam.c,y=ground(x,z)?marketHeight(x,z):p.y,face=cam.angle;
 if(run<1&&readyModel(studioAssets[trainer+'Stride']))return lab.showHuman(trainer+'Stride',x,z,1.9,clock,face+Math.PI/2,y,t*11,1,1);
 const calm=still(),turn=smooth(t,1.65,1.95),cheer=!calm&&t>1.95?Math.max(0,S((t-1.95)*8.5))*.3:0;
 lab.showHuman(trainer,x,z,1.9,clock,face+(calm?.18:Math.PI/2*(1-turn)+.18*turn),y+(calm?0:hopAt(t,1.25,.45,.42)+cheer),0,0,0,
  {id:trainer,age:.58*smooth(t,1.15,1.4),beat:calm?.8:t<1.7?smooth(t,1.15,1.4):.75+.25*S(t*8.5),tilt:calm?0:.4*S(t*8.5)})
}
const winBurst={cogcritter:1.52,bonepup:1.62,mistkitty:1.6,gemmuncher:1.62,lanternwhisp:.8,puddleimp:1.02,flufflelgolem:1,slimebun:1.78,cuddlecrown:1.5};
function drawVictory(){
 if(!victory||still())return;
 const t=victoryTime(),p=victory.p,tint=swooshTint[p.id],low=typeof env==='object'&&env.low,solo=!victory.team;
 ctx.save();ctx.shadowBlur=0;
 if(solo&&p.id==='shadowpuff'&&t>.35&&t<2){
  // A ribbon of wind traces the loop.
  const [x,y,s]=project(p.x,p.z,p.y+1.9),pts=[],u=smooth(t,.35,1.75);
  for(let i=0;i<=34;i++){const w=tau*(u*1.02-.55*i/34);pts.push([x+S(w)*s*1.25,y+C(w)*s*.95,s*.07*S(Math.PI*i/34)])}
  ctx.globalAlpha=1-smooth(t,1.6,2);taper(pts,'#ffffff','#8f7fd8')
 }
 if(solo&&p.id==='runturtle'&&t>.35&&t<1.95){
  const [x,y,s]=project(p.x,p.z,p.y+.12);ctx.globalAlpha=1-smooth(t,1.6,1.95);
  for(let k=0;k<3;k++){const pts=[];for(let i=0;i<=20;i++){const w=t*15+k*tau/3-i*.085;pts.push([x+C(w)*s*1.35,y+S(w)*s*.42,s*.075*S(Math.PI*i/20)])}taper(pts,'#ffffff','#2f9c94')}
 }
 const pop=victory.team?1.42:winBurst[p.id];
 if(pop&&t>pop&&t<pop+.75){
  // The Pal's own bits burst out: gems, droplets, cogs, dust or sparks.
  const [x,y,s]=project(p.x-(victory.team?.75*cam.c:0),p.z+(victory.team?.75*cam.s:0),p.y+(victory.team?2.1:p.id==='flufflelgolem'||p.id==='slimebun'?.2:1.2)),a=t-pop,f=a/.75,{points,inner}=palStyles[p.id].bit,n=points*2;
  if(s>0)for(let i=0,m=low?9:18;i<m;i++){
   const h=Math.abs(S(i*12.99+3)*43.7)%1,low=p.id==='flufflelgolem'||p.id==='slimebun',w=p.id==='mistkitty'&&!victory.team?Math.PI*(1+(i+.5)/m):i*tau/m+h*.4,d=s*((victory.team?0:.95)+(.55+1.3*h)*(1-(1-f)**2)),r=s*(.09+.09*h)*(1-f*f),cx=x+d*C(w),cy=y+d*S(w)*(low&&!victory.team?.28:.8)+s*1.5*a*a;
   ctx.globalAlpha=1-f*f;ctx.fillStyle=i%3?tint:'#ffffff';ctx.strokeStyle='#1b1f4555';ctx.lineWidth=1.5;ctx.beginPath();
   for(let j=0;j<n;j++){const g=j*tau/n+h*6+a*5*(h-.5),l=j%2?r*inner:r;ctx.lineTo(cx+l*C(g),cy+l*S(g))}
   ctx.closePath();ctx.fill();ctx.stroke()
  }
 }
 // One shower of confetti in the Pal's color.
 const tints=[tint,'#ffe06b','#ffffff'],begin=victory.team?1.45:winTitle;ctx.globalAlpha=1;
 for(let i=0,m=low?28:70;i<m;i++){
  const h=Math.abs(S(i*12.9898)*43758.5)%1,g=Math.abs(S(i*78.233)*12543.1)%1,a=t-begin-g*.35;if(a<0)continue;
  const y=-30+a*(170+150*g)+a*a*20,size=6+7*g;if(y>height+20)continue;
  ctx.save();ctx.translate(width*h+S(a*2+i)*26,y);ctx.rotate(i+a*(3+4*h));ctx.scale(1,Math.abs(C(a*(4+3*g)+i))*.85+.15);
  ctx.fillStyle=tints[i%3];ctx.fillRect(-size/2,-size/3,size,size*.66);ctx.restore()
 }
 ctx.restore()
}
