// Battle launches. The same knockback reads bigger as damage climbs.
// Low damage flinches, medium tumbles once, high bursts, tumbles and gets back up.
// The motion itself comes from palstyles.js, so no two Pals fly alike.
// Everything here is visual, apart from the short impact freeze and a rival's get-up.
const launchTiers=[null,
 {pause:.05,shake:.012,burst:.5,points:4,show:.14},
 {pause:.09,shake:.022,streak:[.08,.22],bits:.5,life:.45,burst:.95,points:7,show:.2},
 {pause:.16,shake:.045,streak:[.13,.38],bits:.3,life:.8,burst:1.5,points:12,show:.3}];
const launchTier=damage=>damage<40?1:damage<75?2:3;
let hitPause=null,launchBits=[],launchDust=[],launchPaths=[],launchMarks=[];
const inDuel=()=>playing&&!exploring&&!trialState&&!demo;
function clearLaunches(){hitPause=null;launchBits=[];launchDust=[];launchPaths=[];launchMarks=[];gusts=[];victory=charging=null;showZoom=showDist=0;clearKnockouts()}
// Called once a hit has landed and its knockback is set.
function startLaunch(a,b,damage){
 if(!inDuel()||!damage)return;
 const soft=b.guard||b.shell||b.shieldTime>0||boss&&b.side,tier=soft?1:launchTier(b.hp),t=launchTiers[tier];
 const speed=Math.hypot(b.vx,b.vz)||.001,ux=b.vx/speed,uz=b.vz/speed;
 b.launch=soft?null:{tier,ux,uz,side:a.side,time:0,air:Math.max(.25,Math.min(1.25,b.vy/11)),turns:[0,0,0],lay:0,upright:0,landed:null,righting:false,next:0};
 // The match-winning hit holds a little longer.
 const pause=still()?Math.min(.05,t.pause):t.pause+(b.hp>=100&&b.lives===1?.12:0);
 hitPause={a,b,left:pause,total:pause,shake:still()?0:t.shake};
 const away=distance(a,b)||.001,reach=Math.max(0,away-.45)/away;
 launchMarks.push({x:a.x+(b.x-a.x)*reach,z:a.z+(b.z-a.z)*reach,y:b.y+1.1,at:clock,tier:still()?1:tier,by:a.id,strong:!!a.move})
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
 const t=launchTiers[g.tier],style=palStyles[p.id],big=g.tier===3;
 g.time+=dt;
 const floor=marketHeight(p.x,p.z),grounded=g.time>.07&&p.vy===0&&Math.abs(p.y-floor)<.01;
 if(grounded&&g.landed===null){
  g.landed=0;
  if(g.tier>1&&!still())for(let i=0,n=(big?8:4)+(style.heavy?5:0);i<n;i++){
   const a=i*tau/n+.4;
   launchDust.push({x:p.x+.5*C(a),z:p.z+.5*S(a),y:floor+.1,dx:C(a)*1.6,dz:S(a)*1.6,size:(big?.2:.13)*(style.heavy?1.5:1),at:clock})
  }
 }else if(g.landed!==null)g.landed+=dt;
 // The player can act mid-tumble. Any action turns the Pal upright.
 if(!g.righting&&p.hit<=0&&!launchIdle(p))g.righting=true;
 const u=Math.min(1,g.time/g.air),down=g.landed!==null&&g.landed<.42&&big&&!g.righting;
 g.lay+=(Number(down||big&&!g.righting&&g.landed===null&&u>.82)-g.lay)*(1-Math.exp(-dt*16));
 if(g.righting||g.landed!==null){
  const end=big?style.spin(1,true):[0,0,0];
  // Hold the landing pose, then take the shortest way back upright.
  if(!down&&!g.goal)g.goal=g.turns.map(Math.round);
  if(!down)g.upright+=dt;
  const goal=down?end:g.goal,ease=1-Math.exp(-dt*(down?20:13));
  g.turns=g.turns.map((k,i)=>k+(goal[i]-k)*ease);
  if(!down&&g.upright>.34&&g.turns.every((k,i)=>Math.abs(k-goal[i])<.006)){p.launch=null;return}
 }else if(p.y<floor-.3)g.turns[0]+=dt*1.4;
 else g.turns=g.tier===1?style.flinch.map(k=>k*S(Math.PI*u**.6)):style.spin(u,big);
 // Speed streaks follow the flight path. The Pal's own bits shake loose along the way.
 if(t.streak&&g.landed===null&&!g.righting){
  if(!g.path){g.path={points:[],side:g.side,streak:t.streak,id:p.id};launchPaths.push(g.path)}
  g.path.points.push([p.x,p.y+.95,p.z,clock]);
  if(!still()){
   const from=g.last||=[p.x,p.y,p.z],gap=t.bits*(typeof env==='object'&&env.low?1.8:1);
   const dx=p.x-from[0],dy=p.y-from[1],dz=p.z-from[2],far=Math.hypot(dx,dy,dz),steps=Math.floor(far/gap);
   for(let i=1;i<=steps&&launchBits.length<40;i++){
    const k=i*gap/far,n=g.next++,h=Math.abs(S(n*37.7)),w=n*2.4;
    launchBits.push({x:from[0]+dx*k+.3*S(w),y:from[1]+dy*k+.95+.32*C(w),z:from[2]+dz*k+.2*S(n*1.3),dx:(h-.2)*1.1*S(n*4.1),dy:.9*h,dz:.3*C(n*2.9),size:.13+.1*h,life:t.life*(.7+.3*h),at:clock+.06,turn:h*6,rate:7*(h-.5),bit:style.bit,id:p.id})
   }
   if(steps)for(const [a,d] of [dx,dy,dz].entries())from[a]+=d*steps*gap/far
  }
 }
}
// Column-major 4 x 4 product.
function matrixProduct(a,b,out,at=0,from=0){
 for(let c=0;c<4;c++)for(let r=0;r<4;r++)out[at+c*4+r]=a[r]*b[from+c*4]+a[4+r]*b[from+c*4+1]+a[8+r]*b[from+c*4+2]+a[12+r]*b[from+c*4+3];
 return out
}
// Combine the shared pose with this Pal's own launch or strike motion.
function launchPose(p,bones,height=2){
 if(victory?.p===p)return winPose(p,bones,height);
 if(knockout?.p===p)return knockoutPose(p,bones,height);
 if(showing(p))return showPose(p,bones,height);
 const g=p.launch,held=hitPause?.b===p?hitPause:null;
 if(!g&&!held)return strikeMotion(p,windMotion(p,bones),height);
 const style=palStyles[p.id],calm=still();
 let ux=0,uz=1;if(g){ux=g.ux;uz=g.uz}else{const d=distance(held.a,p)||1;ux=(p.x-held.a.x)/d;uz=(p.z-held.a.z)/d}
 const face=duelYaw(p),c=C(face),s=S(face),lx=ux*c-uz*s,lz=ux*s+uz*c;
 if(calm)return bones;
 if(held)return bodyMotion(bones,lx,lz,[0,0,0],{tall:style.hit[0],wide:style.hit[1],pivot:0,shake:held.shake*(held.left/held.total)*S(held.left*180)});
 const u=Math.min(1,g.time/g.air),turns=[...g.turns];
 let q={};
 if(g.landed===null){
  if(g.tier>1){
   const [tall,wide]=style.body?.(g.time,u)||[1,1],fly=g.righting?Math.exp(-g.upright*14):smooth(u,0,.08)*(1-smooth(u,.88,1)*Number(!!style.feet));
   q={tall:1+(tall-1)*fly,wide:1+(wide-1)*fly};applyLimbs(p.id,bones,style.limbs(g.time,u),fly)
  }
 }else if(g.tier>1){
  const down=g.tier===3&&!g.righting&&g.landed<.42;
  if(down||g.tier===2&&!g.upright)q=style.land(g.landed);
  else{q=style.rise(g.upright);const from=g.tier===3?style.land(.42):style.land(0),fade=Math.exp(-g.upright*16);if(q.tall===undefined){q.tall=1+((from.tall??1)-1)*fade;q.wide=1+((from.wide??1)-1)*fade}}
  // Medium hits use a lighter version of the same landing.
  if(g.tier===2){q={...style.land(g.landed)};const k=.45*Math.exp(-g.landed*7);q.tall=1+((q.tall??.9)-1)*k;q.wide=1+((q.wide??1.06)-1)*k;q.spin=null;q.hop=0;q.tuck=0;q.arm=q.leg=q.head=null}
  else applyLimbs(p.id,bones,down?{...style.limbs(g.time,1),...q}:q,down?.8:1)
 }
 if(q.spin)q.spin.forEach((k,i)=>turns[i]+=k);
 return bodyMotion(bones,lx,lz,turns,{...q,hop:(q.hop||0)-style.low*g.lay,pivot:.43-.43*Number(!!style.feet)*g.lay})
}
let trailMesh=null;
const streakTints=[[[.86,1,.97],[.7,.98,.92]],[[1,.9,.92],[1,.72,.77]]];
// Thin tapered streaks and small flat shapes, drawn with depth so they stay behind the Pal.
function drawLaunchTrail(){
 launchBits=launchBits.filter(q=>clock-q.at<q.life);
 launchPaths=launchPaths.filter(t=>t.points.length&&clock-t.points.at(-1)[3]<t.streak[1]);
 if(!inDuel()||riftOn()||!launchBits.length&&!launchPaths.length)return;
 const v=[],tri=(a,b,c,tint)=>{for(const p of [a,b,c])v.push(...p,...tint,.2)};
 for(const {points,side,streak:[width,length]} of launchPaths)
  for(const [offset,scale,reach,tint] of still()?[[0,.7,.7,1]]:[[0,1,1,0],[.52,.54,.74,1],[-.5,.54,.82,1]]){
   const live=points.filter(p=>clock-p[3]<length*reach&&clock-p[3]>.03);
   // Share one smoothed edge direction per point, so the ribbon never breaks on a sharp turn.
   const edges=live.map((p,i)=>{
    const a=live[Math.max(0,i-4)],b=live[Math.min(live.length-1,i+4)],across=(b[0]-a[0])*cam.c-(b[2]-a[2])*cam.s,rise=b[1]-a[1],m=Math.hypot(across,rise)||1;
    return [-1,1].map(s=>{
     // Widest beside the Pal, down to a point at the far end.
     const w=offset+s*width*scale*Math.max(0,1-(clock-p[3])/(length*reach)),nx=-rise/m*w,ny=across/m*w;
     return [p[0]+nx*cam.c-.35*cam.s,p[1]+ny,p[2]-nx*cam.s-.35*cam.c]
    })
   }),color=streakTints[side][tint];
   for(let i=0;i<edges.length-1;i++){const [A,B]=edges[i],[E,D]=edges[i+1];tri(A,B,D,color);tri(A,D,E,color)}
  }
 for(const q of launchBits){
  const age=clock-q.at;if(age<0)continue;
  const f=age/q.life,size=q.size*(1-f*f),n=q.bit.points*2,mid=[q.x+q.dx*age,q.y+q.dy*age-2.4*age*age,q.z+q.dz*age];
  const tip=j=>{const w=j*tau/n+q.turn+age*q.rate,l=j%2?size*q.bit.inner:size;return [mid[0]+l*C(w)*cam.c,mid[1]+l*S(w),mid[2]-l*C(w)*cam.s]};
  for(let j=0;j<n;j++)tri(mid,tip(j),tip(j+1),q.bit.tint)
 }
 if(!v.length)return;
 if(!trailMesh){trailMesh={vao:gl.createVertexArray(),buffer:gl.createBuffer()};gl.bindVertexArray(trailMesh.vao);gl.bindBuffer(gl.ARRAY_BUFFER,trailMesh.buffer);propAttributes()}
 gl.uniform1i(u('land'),1);
 gl.bindVertexArray(trailMesh.vao);gl.bindBuffer(gl.ARRAY_BUFFER,trailMesh.buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.DYNAMIC_DRAW);
 gl.uniform3f(u('base'),-cam.x,0,-cam.z);gl.drawArrays(gl.TRIANGLES,0,v.length/7);
 gl.uniform1i(u('land'),0)
}
// A star at the point of contact, larger as damage climbs. No flash and no camera shake.
function drawLaunchMarks(){
 launchMarks=launchMarks.filter(m=>clock-m.at<launchTiers[m.tier].show);
 launchDust=launchDust.filter(q=>clock-q.at<.42);
 if(!inDuel()||riftOn())return;
 // Soft landing dust that thins out as it spreads.
 for(const q of launchDust){
  const age=clock-q.at,f=age/.42,[x,y,scale]=project(q.x+q.dx*age,q.z+q.dz*age,q.y+.25*f);
  if(!(scale>0))continue;
  const r=scale*q.size*(.7+1.1*f),fade=ctx.createRadialGradient(x,y,0,x,y,r);
  fade.addColorStop(0,'rgba(255,246,226,'+.6*(1-f)+')');fade.addColorStop(1,'rgba(255,246,226,0)');
  ctx.save();ctx.shadowBlur=0;ctx.fillStyle=fade;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();ctx.restore()
 }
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
