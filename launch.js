// Battle launches. The same knockback reads bigger as damage climbs.
// Low damage flinches, medium flips once, high bursts, tumbles and gets back up.
// Everything here is visual, apart from the short impact freeze and a rival's get-up.
const launchTiers=[null,
 {pause:.05,shake:.012,turns:0,puff:0,life:0,burst:.5,points:4,show:.14},
 {pause:.09,shake:.022,turns:1,puff:.17,life:.42,burst:.95,points:7,show:.2},
 {pause:.16,shake:.045,turns:2,puff:.29,life:.85,burst:1.5,points:12,show:.3}];
const launchTier=damage=>damage<40?1:damage<75?2:3;
let hitPause=null,launchPuffs=[],launchMarks=[];
const inDuel=()=>playing&&!exploring&&!trialState&&!demo;
function clearLaunches(){hitPause=null;launchPuffs=[];launchMarks=[]}
// Called once a hit has landed and its knockback is set.
function startLaunch(a,b,damage){
 if(!inDuel()||!damage)return;
 const soft=b.guard||b.shell||b.shieldTime>0||boss&&b.side,tier=soft?1:launchTier(b.hp),t=launchTiers[tier];
 const speed=Math.hypot(b.vx,b.vz)||.001,ux=b.vx/speed,uz=b.vz/speed;
 b.launch=soft?null:{tier,ux,uz,side:a.side,time:0,air:Math.max(.25,Math.min(1.25,b.vy/11)),angle:0,lay:0,landed:null,righting:false,next:0};
 hitPause={a,b,left:still()?Math.min(.05,t.pause):t.pause,total:t.pause,shake:still()?0:t.shake};
 const away=distance(a,b)||.001,reach=Math.max(0,away-.75)/away;
 launchMarks.push({x:a.x+(b.x-a.x)*reach,z:a.z+(b.z-a.z)*reach,y:b.y+1.1,at:clock,tier:still()?1:tier})
}
// Hold both fighters on the frame that connected. Returns true while time is stopped.
function holdHit(dt){
 const h=hitPause;if(!h)return false;
 if(!inDuel()||(h.left-=dt)<=0){hitPause=null;return false}
 // Let the attack reach full stretch, then hold it there.
 if(h.a.attack>.17)h.a.attack=Math.max(.17,h.a.attack-dt);
 return true
}
const launchIdle=p=>!p.attack&&!p.dodge&&!p.guard&&!p.jumps&&!p.windup&&(p.side||!down('KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight'));
// A rival stays down for a moment after a high-damage landing.
const gettingUp=p=>p.side&&p.launch?.tier===3&&p.launch.landed!==null&&p.launch.landed<.42;
function stepLaunch(p,dt){
 const g=p.launch;if(!g)return;
 if(!inDuel()){p.launch=null;return}
 const t=launchTiers[g.tier],full=t.turns*tau;
 g.time+=dt;
 const floor=marketHeight(p.x,p.z),grounded=g.time>.07&&p.vy===0&&Math.abs(p.y-floor)<.01;
 if(grounded&&g.landed===null){
  g.landed=0;
  if(g.tier>1&&!still())for(let i=0;i<(g.tier===3?8:4);i++){
   const a=i*tau/(g.tier===3?8:4)+.4;
   launchPuffs.push({x:p.x+.5*C(a),z:p.z+.5*S(a),y:floor+.1,dx:C(a)*1.6,dz:S(a)*1.6,size:g.tier===3?.19:.12,life:.42,at:clock,side:2})
  }
 }else if(g.landed!==null)g.landed+=dt;
 // The player can act mid-tumble. Any action turns the Pal upright.
 if(!g.righting&&p.hit<=0&&!launchIdle(p))g.righting=true;
 const u=Math.min(1,g.time/g.air),lying=g.tier===3&&!g.righting&&(g.landed===null?u>.82:g.landed<.42);
 g.lay+=(Number(lying)-g.lay)*(1-Math.exp(-dt*14));
 if(g.righting||g.landed!==null){
  const goal=lying?full+tau/4:g.landed!==null?full:Math.round(g.angle/tau)*tau;
  g.angle+=(goal-g.angle)*(1-Math.exp(-dt*(lying?20:13)));
  if(Math.abs(goal-g.angle)<.03&&!lying&&(g.righting||g.landed>.45)){p.launch=null;return}
 }else if(p.y<floor-.3)g.angle+=dt*9;
 else g.angle=g.tier===1?.42*S(Math.PI*u**.6):g.tier===2?full*smooth(u,.02,.96):(full+tau/4)*(1-(1-u)**1.35);
 // The trail follows a beat behind the Pal and hangs in the air after it.
 // Puffs are spaced by distance, so a fast launch leaves a full cloud instead of beads.
 if(t.puff&&g.landed===null&&!g.righting){
  const from=g.last||=[p.x,p.y,p.z],gap=(typeof env==='object'&&env.low||still()?1.6:1)*t.puff*.52;
  const dx=p.x-from[0],dy=p.y-from[1],dz=p.z-from[2],far=Math.hypot(dx,dy,dz),steps=Math.floor(far/gap);
  for(let i=1;i<=steps&&launchPuffs.length<110;i++){
   const k=i*gap/far,n=g.next++,x=from[0]+dx*k,y=from[1]+dy*k+.95,z=from[2]+dz*k,wide=t.puff*.75;
   launchPuffs.push({x:x+wide*S(n*2.4),z:z+wide*S(n*1.3),y:y+wide*C(n*2.4),dx:0,dz:0,size:t.puff*(.72+.5*Math.abs(S(n*37))),life:t.life*(.8+.2*Math.abs(S(n*11))),at:clock+.07,side:g.side});
   if(n%5===2&&!still())launchPuffs.push({x:x+.5*S(n*3),z,y:y+.5*C(n*5),dx:0,dz:0,size:.13,life:t.life*.9,at:clock+.07,side:3})
  }
  if(steps)for(const [a,d] of [dx,dy,dz].entries())from[a]+=d*steps*gap/far
 }
}
// Column-major 4 x 4 product.
function matrixProduct(a,b,out,at=0,from=0){
 for(let c=0;c<4;c++)for(let r=0;r<4;r++)out[at+c*4+r]=a[r]*b[from+c*4]+a[4+r]*b[from+c*4+1]+a[8+r]*b[from+c*4+2]+a[12+r]*b[from+c*4+3];
 return out
}
// Tip the whole Pal along its launch, about its middle, in model space.
function launchPose(p,bones){
 const g=p.launch,held=hitPause?.b===p?hitPause:null;
 if(!g&&!held)return bones;
 const c=C(p.yaw),s=S(p.yaw);
 let ux=0,uz=1;if(g){ux=g.ux;uz=g.uz}else{const d=distance(held.a,p)||1;ux=(p.x-held.a.x)/d;uz=(p.z-held.a.z)/d}
 const lx=ux*c-uz*s,lz=ux*s+uz*c,angle=g&&!still()?g.angle:0;
 // Rotation about the level axis that carries the head in the launch direction.
 const ax=lz,az=-lx,C1=C(angle),S1=S(angle),k=1-C1;
 let tall=1,wide=1;
 if(g&&g.landed!==null&&g.tier>1&&g.lay<.5&&!still()){const q=.17*Math.exp(-g.landed*14)*C(g.landed*20);tall=1-q;wide=1+q*.6}
 if(held&&!still()){tall=1.03;wide=.96}
 const r=[C1+ax*ax*k,az*S1,ax*az*k,0, -az*S1,C1,ax*S1,0, ax*az*k,-ax*S1,C1+az*az*k,0, 0,0,0,1];
 const pivot=tall===1?.43:0,shake=held?held.shake*(held.left/held.total)*S(held.left*180):0;
 r[12]=-pivot*r[4]+lx*shake;r[13]=pivot-pivot*r[5]-.24*(g&&!still()?g.lay:0);r[14]=-pivot*r[6]+lz*shake;
 for(let j=0;j<3;j++){r[j]*=wide;r[4+j]*=tall;r[8+j]*=wide}
 const out=new Float32Array(bones.length);
 for(let i=0;i<bones.length;i+=16)matrixProduct(r,bones,out,i,i);
 return out
}
let puffMesh=null;
// Solid little puffs shrink away, so the Pal always reads in front of its trail.
function drawLaunchTrail(){
 launchPuffs=launchPuffs.filter(q=>clock-q.at<q.life);
 if(!inDuel()||!launchPuffs.length)return;
 if(!puffMesh){
  const ball=[],n=9,m=5,at=(i,j)=>{const b=(j/m-.5)*Math.PI,a=i*tau/n;return [C(b)*C(a),S(b),-C(b)*S(a)]};
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=at(i,j),b=at(i+1,j),c=at(i+1,j+1),d=at(i,j+1);if(j)ball.push(a,b,c);if(j<m-1)ball.push(a,c,d)}
  puffMesh={ball,vao:gl.createVertexArray(),buffer:gl.createBuffer()};
  gl.bindVertexArray(puffMesh.vao);gl.bindBuffer(gl.ARRAY_BUFFER,puffMesh.buffer);propAttributes()
 }
 const v=[],tints=[[.50,.95,.84],[1,.62,.66],[1,.95,.84],[1,.83,.32]];
 for(const q of launchPuffs){
  const age=clock-q.at;if(age<0)continue;
  const f=age/q.life,size=q.size*(.6+.4*smooth(f,0,.15))*(1-f*f),x=q.x+q.dx*age*(1-f*.5),z=q.z+q.dz*age*(1-f*.5),y=q.y+.14*f,pale=q.side===3?0:.22+.5*f,tint=tints[q.side].map(k=>k+(1-k)*pale);
  if(q.side===3){
   // A flat four-point star turned toward the camera.
   const tip=j=>{const w=j*tau/8+age*3,l=j%2?size*.36:size,a=l*C(w);return [x+a*cam.c,y+l*S(w),z-a*cam.s,...tint,.2]};
   for(let j=0;j<8;j++)v.push(x,y,z,...tint,.2,...tip(j),...tip(j+1));continue
  }
  for(const p of puffMesh.ball){
   const light=.74+.34*Math.max(0,p[0]*propSun[0]+p[1]*propSun[1]+p[2]*propSun[2]);
   v.push(x+p[0]*size,y+p[1]*size,z+p[2]*size,Math.min(1,tint[0]*light),Math.min(1,tint[1]*light),Math.min(1,tint[2]*light),.2)
  }
 }
 if(!v.length)return;
 gl.uniform1i(u('land'),1);
 gl.bindVertexArray(puffMesh.vao);gl.bindBuffer(gl.ARRAY_BUFFER,puffMesh.buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.DYNAMIC_DRAW);
 gl.uniform3f(u('base'),-cam.x,0,-cam.z);gl.drawArrays(gl.TRIANGLES,0,v.length/7);
 gl.uniform1i(u('land'),0)
}
// A star at the point of contact, larger as damage climbs. No flash and no camera shake.
function drawLaunchMarks(){
 launchMarks=launchMarks.filter(m=>clock-m.at<launchTiers[m.tier].show);
 if(!inDuel())return;
 for(const m of launchMarks){
  const t=launchTiers[m.tier],f=(clock-m.at)/t.show,[x,y,scale]=project(m.x,m.z,m.y);
  if(!(scale>0))continue;
  const size=scale*t.burst*(.45+.55*Math.sqrt(f));
  ctx.save();ctx.shadowBlur=0;ctx.globalAlpha=1-f*f;ctx.lineJoin='round';
  ctx.fillStyle='#fff6d8';ctx.strokeStyle='#ffb35c';ctx.lineWidth=3;ctx.beginPath();
  for(let i=0;i<t.points*2;i++){const a=i*Math.PI/t.points+.25,r=i%2?size*.26:i%4?size*.8:size;ctx.lineTo(x+r*C(a),y+r*S(a))}
  ctx.closePath();ctx.fill();ctx.stroke();
  if(m.tier===3){ctx.strokeStyle='#ffffff';ctx.lineWidth=scale*.09*(1-f)+1;ctx.beginPath();ctx.arc(x,y,scale*(.5+1.9*f),0,tau);ctx.stroke()}
  ctx.restore()
 }
}
