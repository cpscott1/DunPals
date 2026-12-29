// Wind-ups. Each Pal gets ready to attack in its own way, with a gold or pink flash.
// Gold means guard and pink means dodge. Timing, reach and damage are unchanged.
// w is how far the Pal has wound up, from 0 to 1.
const windStyles={
 cogcritter:w=>{const k=Math.floor(w*4+.001)/4;return {spin:[-.072*k,0,-.144*k],shift:-.3*k,arm:[1.8*k,.15*k],head:[-.15*k,0]}},
 shadowpuff:w=>({tall:1-.24*w,wide:1+.16*w,shift:-.27*w,arm:[0,.6*w]}),
 bonepup:(w,t)=>({tall:1-.16*w,shift:-.42*w,spin:[-.064*w,.02*S(t*50)*w,0],head:[.5*w,0]}),
 mistkitty:(w,t)=>({tall:1-.26*w,wide:1+.1*w,shift:-.3*w,spin:[.032*w,.05*S(t*34)*w,0]}),
 slimebun:w=>({tall:1-.42*w,wide:1+.3*w}),
 flufflelgolem:w=>({spin:[-.125*w,0,0],arm:[-1.35*w,.3*w],leg:[-.5*w,.1*w],tall:1+.12*w,shift:-.2*w,hop:.1*w}),
 gemmuncher:w=>({spin:[-.12*w,0,0],head:[-.7*w,0],shift:-.18*w,arm:[.8*w,.3*w]}),
 runturtle:w=>({spin:[0,0,-.25*w],tuck:1-.5*w,shift:-.15*w}),
 lanternwhisp:w=>({hop:.28*w,tall:1+.14*w,wide:1-.12*w,spin:[-.08*w,0,0]}),
 puddleimp:w=>({tall:1+.28*w,wide:1-.15*w,arm:[-1.3*w,.3*w],shift:-.15*w}),
 cuddlecrown:w=>({spin:[-.02*w,0,-.05*w],arm:[-.55*w,.3*w],tall:1-.05*w})
};
const windLength=p=>p.practiceStrike?1.1:p.queuedMove?.55:.45;
const windProgress=p=>Math.max(0,Math.min(1,1-p.windup/windLength(p)));
const mustDodge=p=>!p.practiceStrike&&!!(p.queuedMove||team[0].exhausted);
// The shared raise is skipped while a Pal uses its own wind-up. Reduced motion keeps it.
const windFree=p=>inDuel()&&!still()&&(p.windup>0||p.windPose&&p.attack)?{...p,tell:0,windPose:0}:p;
function windMotion(p,bones){
 if(!inDuel()||still())return bones;
 let w=0;
 if(p.windup>0){w=Math.min(1,1.25*Math.sqrt(windProgress(p)));p.wound={w,at:clock}}
 // Ease out into the strike, or back to standing if the attack is called off.
 else if(p.wound){w=p.wound.w*(1-Math.max(0,clock-p.wound.at)/.09);if(w<=0)p.wound=null}
 if(!(w>.001))return bones;
 const q=windStyles[p.id](w,clock);
 applyLimbs(p.id,bones,q);
 return bodyMotion(bones,0,1,q.spin||[0,0,0],q)
}
function drawWindFlash(){
 if(!inDuel()||knockout||riftOn())return;
 for(const p of team){
  if(!(p.windup>0))continue;
  const tall=boss&&p.side?3.2:2.25,dodge=mustDodge(p),calm=still(),f=windProgress(p);
  const [x,y,scale]=project(p.x+.55*cam.c,p.z-.55*cam.s,p.y+tall);
  if(!(scale>0))continue;
  // Pop to full size right away, so there is as much time to react as possible.
  const size=scale*(dodge?.68:.54)*(calm?.85:smooth(f,-.08,.14)*(1-.3*f)),turn=calm?0:f*.9;
  ctx.save();ctx.shadowBlur=0;ctx.lineJoin='round';ctx.fillStyle=dodge?'#ff8fd0':'#ffd94f';ctx.strokeStyle='#fffdf0';ctx.lineWidth=2;ctx.beginPath();
  // Pink has more points than gold, so color is not the only clue.
  for(let i=0,n=dodge?12:8;i<n;i++){const a=i*tau/n+turn-Math.PI/2,r=i%2?size*(dodge?.4:.2):size;ctx.lineTo(x+r*C(a),y+r*S(a))}
  ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()
 }
}
// Battle hints: ground rings and one short key label. On for the first battles, then
// off unless the player turns them on. Only this browser remembers the choice.
const hintBattles=3;
let hintChoice=null,battlesDone=0;
if(!demoMode)try{
 const kept=localStorage.getItem('dunpals-hints');if(kept==='on'||kept==='off')hintChoice=kept;
 battlesDone=Math.max(0,Math.floor(Number(localStorage.getItem('dunpals-battles'))||0))
}catch{}
const hintsOn=()=>hintChoice?hintChoice==='on':battlesDone<hintBattles;
function hintLabel(){setLabel('battleHints','Battle hints · '+(hintsOn()?'On':'Off'))}
hintLabel();
$('battleHints').onclick=()=>{
 hintChoice=hintsOn()?'off':'on';hintLabel();
 if(!demoMode)try{localStorage.setItem('dunpals-hints',hintChoice)}catch{}
};
function countBattle(){
 if(battlesDone>hintBattles)return;
 battlesDone++;hintLabel();
 if(!demoMode)try{localStorage.setItem('dunpals-battles',String(battlesDone))}catch{}
}
// A new player gets the first battle hints again.
function resetHints(){
 hintChoice=null;battlesDone=0;hintLabel();
 if(!demoMode)try{localStorage.removeItem('dunpals-hints');localStorage.removeItem('dunpals-battles')}catch{}
}
const battleIntro=()=>!hintChoice&&battlesDone===hintBattles?
 'Gold flash: guard with L · Pink flash: dodge with Shift. Battle hints are now off. Settings can turn them back on.':
 '100 damage or a ring-out costs a life. Last fighter standing wins.';
const windCue=p=>!(p.windup>0)?'':p.practiceStrike?'Practice · Hold L':!hintsOn()?'':mustDodge(p)?'Shift · Dodge':'L · Guard';
let hintMesh=null;
// One buffer serves every frame: three rings, 64 parts each, six corners, seven numbers.
const hintPoints=new Float32Array(3*64*6*7);
// Rings lie on the ground and use depth, so they stay behind a Pal's feet.
function drawHintRings(){
 if(!inDuel()||!hintsOn()||knockout||paused)return;
 const [a,b]=team;if(!a?.lives||!b?.lives)return;
 const v=hintPoints;let count=0;
 const put=(p,q)=>{v[count++]=p[0];v[count++]=p[1];v[count++]=p[2];v[count++]=q[0];v[count++]=q[1];v[count++]=q[2];v[count++]=.2};
 const ring=(p,r,width,tint,part=1)=>{
  const n=64,mid=marketHeight(p.x,p.z);if(!Number.isFinite(mid)||!ground(p.x,p.z))return;
  const at=(i,q)=>{
   const w=i/n*tau-Math.PI/2,x=p.x+q*C(w),z=p.z+q*S(w),y=marketHeight(x,z);
   return [x,(Number.isFinite(y)?Math.max(mid-.6,Math.min(mid+.6,y)):mid)+.07,z]
  };
  let last=-1,outerEnd,innerEnd;
  for(let i=0;i<Math.floor(n*part);i++){
   if(!ground(p.x+r*C((i+.5)/n*tau-Math.PI/2),p.z+r*S((i+.5)/n*tau-Math.PI/2)))continue;
   // Neighbors share an edge, so carry it over.
   const A=last===i-1&&outerEnd||at(i,r),D=last===i-1&&innerEnd||at(i,r-width),B=at(i+1,r),E=at(i+1,r-width);
   last=i;outerEnd=B;innerEnd=E;
   put(A,tint);put(B,tint);put(E,tint);put(A,tint);put(E,tint);put(D,tint)
  }
 };
 const reach=a.charge>=100?ultimateReach:abilities[a.id][1],ready=!a.cd&&!a.hit&&!a.guard&&!a.dodge&&!strikeMiss(a,b,reach);
 ring(b,boss?1.25:.92,.1,ready?[.35,1,.86]:[1,.86,.42]);
 if(b.windup>0&&!b.practiceStrike){
  const far=b.queuedMove?abilities[b.id][1]:strikeReach;
  ring(b,far,.05,[1,.72,.78]);ring(b,far,.17,[1,.36,.52],still()?1:windProgress(b))
 }
 if(!count)return;
 if(!hintMesh){hintMesh={vao:gl.createVertexArray(),buffer:gl.createBuffer()};gl.bindVertexArray(hintMesh.vao);gl.bindBuffer(gl.ARRAY_BUFFER,hintMesh.buffer);propAttributes()}
 gl.uniform1i(u('land'),1);
 gl.bindVertexArray(hintMesh.vao);gl.bindBuffer(gl.ARRAY_BUFFER,hintMesh.buffer);gl.bufferData(gl.ARRAY_BUFFER,v.subarray(0,count),gl.DYNAMIC_DRAW);
 gl.uniform3f(u('base'),-cam.x,0,-cam.z);gl.drawArrays(gl.TRIANGLES,0,count/7);
 gl.uniform1i(u('land'),0)
}
