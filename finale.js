// Two story moments: the close shot after a boss win, and the ending after the Crown Regent.
// The Stride trainers were modeled with their arms held away from the body, so they can
// raise an arm cleanly. The standing scans cannot.
const unitVec=v=>{const l=Math.hypot(...v)||1;return v.map(k=>k/l)};
function quatArc(a,b){
 const [x,y,z]=a,[u,v,w]=b,d=x*u+y*v+z*w;
 if(d<-.9999)return [0,0,1,0];
 const q=[y*w-z*v,z*u-x*w,x*v-y*u,1+d],l=Math.hypot(...q);return q.map(k=>k/l)
}
const quatTimes=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
const quatTurn=(q,v)=>{const [x,y,z]=quatTimes(quatTimes(q,[...v,0]),[-q[0],-q[1],-q[2],q[3]]);return [x,y,z]};
const quatMix=(a,b,w)=>{const s=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3]<0?-1:1,q=a.map((k,i)=>k+(s*b[i]-k)*w),l=Math.hypot(...q);return q.map(k=>k/l)};
// g.arms holds [near arm, far arm]. Each is {up:[x,y,z] upper arm, fore:[x,y,z], w:0..1}.
function armPose(m,t,g){
 const n=m.pivots.length,out=new Float32Array(n*16),local=new Float32Array(16),Idle=m.clips?.Idle;
 const idle=(t/3%1+1)%1*48,a=Math.floor(idle),f=idle-a,take=i=>Idle?Idle[a][i]+(Idle[(a+1)%48][i]-Idle[a][i])*f:0;
 const turned={};
 for(let k=0;k<n;k++){
  let q=Idle?[0,1,2,3].map(j=>take(k*4+j)):restQuat(m,k,t);
  for(const s of [0,1]){
   const arm=g.arms[s],b=4+s*6;if(!arm||!arm.w||k<b||k>b+2)continue;
   const p=m.pivots,rest=(i,j)=>unitVec([0,1,2].map(c=>p[j][c]-p[i][c]));
   let goal=[0,0,0,1];
   if(k===b)goal=turned[s]=quatArc(rest(b,b+1),unitVec(arm.up));
   if(k===b+1){const u=turned[s],inv=[-u[0],-u[1],-u[2],u[3]];goal=quatArc(rest(b+1,b+2),quatTurn(inv,unitVec(arm.fore)))}
   q=quatMix(q,goal,arm.w)
  }
  const tip=k===3?[g.nod||0,g.look||0,g.tilt||0]:k===1?[g.bend||0,0,g.lean||0]:null;
  if(tip)for(const [axis,v] of tip.entries())if(v){const e=[0,0,0,C(v/2)];e[axis]=S(v/2);q=quatTimes(e,q)}
  const [x,y,z,w]=q,s=2/(x*x+y*y+z*z+w*w);
  local.set([1-s*(y*y+z*z),s*(x*y+z*w),s*(x*z-y*w),0,s*(x*y-z*w),1-s*(x*x+z*z),s*(y*z+x*w),0,s*(x*z+y*w),s*(y*z-x*w),1-s*(x*x+y*y),0,0,0,0,1]);
  const p=m.pivots[k];
  for(let i=0;i<3;i++)local[12+i]=p[i]-local[i]*p[0]-local[i+4]*p[1]-local[i+8]*p[2]+(k===0?take(n*4+i):0);
  if(k===0)out.set(local);else matrixProduct(out.slice(m.parents[k]*16,m.parents[k]*16+16),local,out,k*16)
 }
 return out
}

// Boss win: the trainer runs in, one cut moves the camera close, and the pair nuzzle and hop.
// How far apart the pair stands so cheeks meet. Measured once on each posed Pal.
const cheekRoom={shadowpuff:1.1,bonepup:1.06,cogcritter:.63,cuddlecrown:1.12,runturtle:1.17,flufflelgolem:1.03,gemmuncher:1.28,lanternwhisp:.77,mistkitty:1.25,puddleimp:.94,slimebun:.7};
const nuzzleTurn=.62;
function nuzzlePose(id,t){
 const lean=smooth(t,1.15,1.45)*(1-smooth(t,2.15,2.4)),rub=S((t-1.2)*9)*lean,ch=smooth(t,2.4,2.55),beat=S(t*8.5);
 const hop=t>2.4?Math.abs(S((t-2.4)*6.2))*.055*(1-.35*smooth(t,3.4,4.2)):0,land=t>2.4?Math.max(0,1-hop/.04)*.06:0;
 return {hop:hop+(rigs[id][0]==='wing'||rigs[id][0]==='flame'?.03:0),spin:[0,-.03*lean-.008*rub+.012*beat*ch,.012*rub],tall:1-.03*lean-land,wide:1+.02*lean+land*.6,limbs:[[5,0,.06*rub,0,1]]}
}
function closePose(p,bones){
 const q=nuzzlePose(p.id,victoryTime());
 for(const [i,rx,ry,rz,size=1] of q.limbs)swingLimb(p.id,bones,i,rx,ry,rz,size);
 return bodyMotion(bones,0,1,q.spin,q)
}
function closeTrainer(){
 const t=victoryTime(),p=victory.p,run=Math.max(0,Math.min(1,(t-.1)/1.02)),off=-4.6+(4.6-cheekRoom[p.id])*(1-(1-run)**1.4);
 const x=p.x+off*cam.c+.06*cam.s,z=p.z-off*cam.s+.06*cam.c,y=ground(x,z)?marketHeight(x,z):p.y,face=cam.angle;
 if(run<1&&readyModel(studioAssets[trainer+'Stride']))return lab.showHuman(trainer+'Stride',x,z,1.9,clock,face+Math.PI/2,y,t*11,1,1);
 // Turn from the run to stand beside the Pal, tip the head to meet it, then hop together.
 const q=nuzzlePose(p.id,t),turn=smooth(t,1.1,1.35),lean=smooth(t,1.2,1.5)*(1-smooth(t,2.15,2.4)),beat=S(t*8.5),ch=smooth(t,2.4,2.55);
 lab.showHuman(trainer+'Stride',x,z,1.9,clock,face+Math.PI/2*(1-turn)+(.16+.34*lean)*turn,y+(t>2.4?q.hop*1.9:0),0,0,0,{arms:[null,null],tilt:-.2*lean+.05*beat*ch,lean:-.045*lean,nod:.06*lean})
}
// The burst starts between their heads.
function burstSpot(){const p=victory.p,off=cheekRoom[p.id]*.62;return [p.x-off*cam.c,p.z+off*cam.s,p.y+2.35]}
// Low Pals need a lower, wider frame or their faces drop out of the shot. The camera then holds still.
const closeAim={cogcritter:[1.84,2.7],slimebun:[1.78,2.6],lanternwhisp:[1.8,2.7],bonepup:[1.75,2.6],mistkitty:[1.27,3.35],shadowpuff:[1.32,2.45],gemmuncher:[1.52,2.75],flufflelgolem:[1.72,2.75]};
function closeCut(focal,narrow){
 const v=victory,t=victoryTime();
 if(t<1.12){cam.dist=v.from.dist+(5.6*narrow-v.from.dist)*smooth(t,0,.75);unit=focal/cam.dist;return}
 const mid=cheekRoom[v.p.id]*.5;cam.up=C(.1);cam.down=S(.1);
 cam.x=v.p.x-mid*cam.c;cam.z=v.p.z+mid*cam.s;const [aim,far]=closeAim[v.p.id]||[1.66,2.45];cam.focus=aim+v.p.y;cam.dist=far*narrow;unit=focal/cam.dist
}

// Ending: four beacons rise over Sunspire Court and every friend cheers.
// The camera never moves. Enter, Space, Esc or a click skips. The win is saved before this plays.
let ending=null;
const endingLength=10,beaconTints=[['#ff9dc4',0],['#ffb25e',2],['#b79bff',3],['#7fdcff',4]];
const endingTime=()=>still()?6:Math.max(0,clock-ending.at);
function startEnding(){
 const partner=savedPal()||team[0].id,k=-Math.PI*.75;
 ending={at:clock,partner,angle:k,x:0,z:0,cast:[],pals:[]};
 msg.textContent='';until=0;keys.clear();
 // r is steps to the right of the center, b is steps away from the camera.
 const c=C(k),s=S(k),at=(r,b)=>({x:ending.x+r*c-b*s,z:ending.z-r*s-b*c}),toLens=r=>k-r*.10;
 const pal=(id,r,b,tall=1.05,turn=0)=>{const q=at(r,b);ending.pals.push({...fighter(id,0),...q,y:marketHeight(q.x,q.z),yaw:toLens(r)+turn,guest:true,tall,beat:r*1.7,pose:endingPose,r,b})};
 const human=(id,r,b,h,turn=0)=>{const q=at(r,b);ending.cast.push({id,...q,y:marketHeight(q.x,q.z),h,yaw:toLens(r)+turn,r,b})};
 const L=at(-.46,0);ending.lead={...L,y:marketHeight(L.x,L.z),h:1.62,yaw:toLens(-.4),r:-.46};
 pal(partner,.62,-.05,1.18);ending.pals[0].partner=true;
 // Named Pals stand by the trainer, neighbors fill the second row.
 const helpers=[...new Set([...sites.map(q=>q[2]),'cogcritter','mistkitty','bonepup','runturtle'])].filter(id=>id!==partner).slice(0,6);
 [[-1.75,.35],[1.85,.4],[-2.9,.75],[3.0,.8],[-3.95,1.5],[4.05,1.5]].forEach(([r,b],i)=>helpers[i]&&pal(helpers[i],r,b,.98));
 // Both guardians came too. They stand at the back, because they are tall.
 for(const [id,r,b,tall] of [['cuddlecrown',2.55,2.9,2.45],['flufflelgolem',-2.6,3,2.35]])pal(id,r,b,tall);
 const folk=[['mentor',1.66],...people.map(q=>[q.id,q.h*1.04])].slice(0,9);
 [[-.95,1.35],[1.0,1.35],[-2.25,1.6],[2.3,1.6],[-3.35,2.35],[3.4,2.35],[0,2.35],[-1.6,2.75],[1.7,2.75]].forEach(([r,b],i)=>folk[i]&&human(folk[i][0],r,b,folk[i][1]))
 const card=$('endingCard');card.hidden=false;card.innerHTML=endingMarkup();paintEndingCard();return true
}
function endEnding(){
 if(!ending)return;
 ending=null;$('endingCard').hidden=true;
 centerView();cam.dist=0;keys.clear();
 say('Every light is home • Visit your neighbors. They have a lot to say!',6)
}
// Reduced motion keeps the finished picture up for the same time.
function stepEnding(){if(!ending)return false;if(clock-ending.at>endingLength)endEnding();else paintEndingCard();return true}
const endingPhase=()=>.20+.09*smooth(endingTime(),0,1.4);
function endingView(){
 const narrow=Math.max(1,1.45/(width/height)),dist=8.4*narrow;
 Object.assign(cam,{c:C(ending.angle),s:S(ending.angle),angle:ending.angle,up:C(.2),down:S(.2),dist,focus:1.75,x:ending.x,z:ending.z});
 unit=height*1.11/dist
}
// Scenery between the lens and the cast is left out. The view never moves, so nothing pops.
function endingHides(m,x,y,z,h){
 const dx=x-ending.x,dz=z-ending.z,front=dx*cam.s+dz*cam.c,side=dx*cam.c-dz*cam.s;
 return front>1.1&&h>.5&&Math.abs(side)<9
}
const endingPals=()=>ending.pals;
// Everyone cheers in turn as their own light appears.
function endingHop(q){
 if(still())return 0;
 const t=endingTime(),start=1+(q.r+4)*.16,u=t-start;
 return u>0?Math.max(0,S(u*6.4+(q.r||0)))*.13*(t<8.4?1:Math.max(0,1-(t-8.4)*2)):0
}
function endingPose(p,bones){
 const hop=endingHop(p)/p.tall,t=endingTime(),on=still()?.6:smooth(t,1.2,1.8),beat=still()?0:S(clock*6+p.r);
 if(rigs[p.id][0]==='walk'&&p.id!=='slimebun')for(const i of [1,2])swingLimb(p.id,bones,i,-.35*on,0,(i===1?-1:1)*(p.id==='cogcritter'?1.3:.5)*on,1);
 return bodyMotion(bones,0,1,[-.02*on,.012*beat*on,0],{hop,tall:1-.05*Number(hop<.01)*on})
}
// Columns of light. Real geometry, so friends stand in front of the far pair.
// Two stand behind the crowd and two frame it, one per island, so all four fit in one still shot.
let beamQuad=null;
const beamSpots=[[-3.15,-1.9],[3.15,-1.9],[-4.7,3.6],[4.7,3.6]];
function drawBeams(){
 if(!beamQuad){
  beamQuad=gl.createVertexArray();gl.bindVertexArray(beamQuad);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-.5,0,0,.5,0,0,.5,1,0,-.5,0,0,.5,1,0,-.5,1,0]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0)
 }
 const t=endingTime();gl.bindVertexArray(beamQuad);gl.enable(gl.BLEND);gl.depthMask(false);gl.blendFuncSeparate(gl.CONSTANT_ALPHA,gl.ONE,gl.CONSTANT_ALPHA,gl.ONE);
 gl.vertexAttrib4f(3,0,0,0,0);gl.vertexAttrib4f(4,1,0,0,0);gl.uniform3f(u('origin'),0,0,0);gl.uniform1f(u('modelHeight'),1);gl.uniform1f(u('yaw'),cam.angle);
 beamSpots.forEach(([r,b],n)=>{
  const on=still()?1:smooth(t,.9+n*.5,1.4+n*.5);if(!on)return;
  const x=ending.x+r*cam.c-b*cam.s,z=ending.z-r*cam.s-b*cam.c,tall=11*on,hex=beaconTints[n][0],rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
  gl.uniform3f(u('base'),x-cam.x,.04,z-cam.z);gl.uniform1f(u('scale'),tall);
  for(const [wide,a,white] of [[.8,.05,0],[.62,.06,0],[.46,.08,0],[.32,.12,.05],[.2,.18,.2],[.09,.34,.6]]){
   const one=Float32Array.from(identityBones);one[0]=wide/tall;gl.uniformMatrix4fv(u('bones[0]'),false,one);
   gl.uniform4f(u('outline'),...rgb.map(c=>c+(1-c)*white),1);gl.blendColor(0,0,0,a*(still()?1:.94+.06*S(clock*4+n*2)));gl.drawArrays(gl.TRIANGLES,0,6)
  }
 });
 gl.uniform4f(u('outline'),0,0,0,0);gl.disable(gl.BLEND);gl.depthMask(true)
}
function drawEndingCast(){
 const {lead,cast}=ending,t=endingTime(),calm=still(),beat=calm?0:S(clock*5.6),up=smooth(t,1,1.5);
 const arm=k=>({up:[k*.62,.74,.16],fore:[k*(.24+.1*beat),.95,.1],w:up});
 lab.showHuman(trainer+'Stride',lead.x,lead.z,lead.h,clock,lead.yaw,lead.y+endingHop(lead),0,0,0,{arms:[arm(-1),arm(1)],nod:-.12*up});
 for(const q of cast){
  // The residents' own greeting wave, one after another.
  const w=t-1.1-(q.r+4)*.17,wave=calm?.6:w>0?w%2.6:-1;
  lab.showHuman(q.id,q.x,q.z,q.h,clock+q.r,q.yaw,q.y+.03+endingHop(q)*.6,0,0,0,{wave,id:'',beat:0,tilt:0,age:clock})
 }
}
const endingLine='<small class="skip">Enter to continue</small>';
function endingMarkup(){
 return '<header><small>The Four Beacons</small><h2>Every light is home</h2></header><footer><p><b>Mr. Cam</b> You brought them back, '+trainerName(trainer)+'. All four.</p><div>'+outer.map((i,n)=>'<span data-n="'+n+'" style="--t:'+beaconTints[n][0]+'">◆ '+districts[i]+'</span>').join('')+'</div>'+endingLine+'</footer>';
}
// Driven by the game clock, so a paused game pauses the card too.
function paintEndingCard(){
 const card=$('endingCard'),t=endingTime();if(!card.querySelector)return;
 const fade=(el,from,rise=10)=>{if(!el)return;const a=still()?1:smooth(t,from,from+.45);el.style.opacity=a;el.style.transform=still()?'none':'translateY('+((1-a)*rise).toFixed(1)+'px)'};
 fade(card.querySelector('header'),2.9,-14);fade(card.querySelector('footer p'),3.4);card.querySelectorAll('[data-n]').forEach(e=>fade(e,1.1+.5*e.dataset.n));
 fade(card.querySelector('.skip'),1)
}
