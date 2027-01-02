// Beacon beam knockouts. The hit sends a Pal flying, then beacon light lifts them away.
// Lives, damage and scoring are untouched. loseLife runs once, when the beam is done.
const koArc=.42,koLift=.62;
let knockout=null,arrivals=[];
function clearKnockouts(){knockout=null;arrivals=[]}
// Pick clear ground along the launch for the beam, as far out as the island allows.
function beamSpot(p,ux,uz){
 for(const reach of [3.2,2.4,1.6,.8]){
  const x=p.x+ux*reach,z=p.z+uz*reach;
  if(onCourt(x,z,bodyRadius)&&openLine(p,{x,z},.1))return {x,z}
 }
 return {x:p.x,z:p.z}
}
function knockOut(p,fall){
 if(!inDuel())return loseLife(p,fall);
 if(knockout)return;
 const other=team[1-p.side],d=distance(p,other)||.001,g=p.launch,ux=g?g.ux:(p.x-other.x)/d,uz=g?g.uz:(p.z-other.z)/d;
 const spot=fall||still()?{x:p.x,z:p.z}:beamSpot(p,ux,uz),final=p.lives===1;
 knockout={p,fall,final,ux,uz,from:{x:p.x,z:p.z,y:p.y},spot,time:0,arc:fall||still()||final&&p.side&&boss?0:koArc,bow:!!(final&&p.side&&boss&&!fall),hold:final?.38:.12,lift:0,turns:[0,0,0],size:[1,1],beam:-1};
 hitPause=null;
 for(const q of team)Object.assign(q,{hit:0,windup:0,tell:0,dodge:0,guard:false,vx:0,vz:0,strikeBuffer:0});
 p.launch=null;p.attack=0
}
const koLength=k=>k.arc+koLift+.3+k.hold;
// Returns true while the fight waits for the beam.
function stepKnockout(dt){
 const k=knockout;if(!k)return false;
 if(!inDuel()){knockout=null;return false}
 const {p,arc}=k,other=team[1-p.side],style=palStyles[p.id],calm=still();
 k.time+=dt;
 other.attack=Math.max(0,other.attack-dt);other.motion*=Math.exp(-dt*10);p.motion*=Math.exp(-dt*10);
 other.y=other.y>0?Math.max(marketHeight(other.x,other.z),other.y-6*dt):other.y;
 const u=arc?Math.min(1,k.time/arc):1,r=Math.max(0,Math.min(1,(k.time-arc)/koLift));
 if(arc&&!k.landed){
  // Fly to the beam. Knockback direction carries over from the hit.
  const e=1-(1-u)**2.2;k.landed=u===1;
  p.x=k.from.x+(k.spot.x-k.from.x)*e;p.z=k.from.z+(k.spot.z-k.from.z)*e;
  if(!k.path){k.path={points:[],side:other.side,streak:[.17,.32],id:p.id};launchPaths.push(k.path)}
  k.path.points.push([p.x,p.y+k.lift+.95,p.z,clock])
 }
 // A beaten boss is not sent away. It sits down, and the goodbye follows.
 if(k.bow){k.lift=0;k.turns=[0,0,0];k.size=[1-.14*smooth(k.time,0,.5),1+.05*smooth(k.time,0,.5)];p.y=Math.max(marketHeight(p.x,p.z),p.y-8*dt);if(k.time<1.15)return true;knockout=null;loseLife(p,false);return true}
 const rise=(k.final?7.2:6.2)*r*r;
 k.lift=(arc?3.72*u**.7*(1-.72*u**.7):0)+rise;
 if(calm)k.turns=[0,0,0];
 else k.turns=style.spin(Math.min(1,(arc?u*.8:.3)+r*.5),true).map((v,i)=>v+(i===2?r*2.2:0));
 const fade=1-smooth(r,.35,1)*.98;k.size=[1-(1-fade)*.6,fade];
 if(k.time>=arc&&k.beam<0){
  k.beam=clock;gameSound('beam');
  if(!calm)for(let i=0,n=typeof env==='object'&&env.low?8:k.final?22:16;i<n;i++){
   const h=Math.abs(S(i*12.99+3)*43.7)%1,w=(Math.abs(S(i*78.2+1)*96.3)%1)*tau,v=2.3*(.15+Math.sqrt(h));
   launchBits.push({x:p.x,y:p.y+k.lift+.8,z:p.z,dx:v*C(w),dy:v*S(w)*.9+2.6,dz:.4*C(i*2.9),size:.17+.12*h,life:.7+.4*h,at:clock-.03,turn:h*6,rate:7*(h-.5),bit:style.bit,id:p.id})
  }
 }
 if(k.time<koLength(k))return true;
 knockout=null;
 const {fall}=k;loseLife(p,fall);
 // Mark the return with a slim beam in the Pal's own color.
 if(inDuel()&&p.lives)arrivals.push({p,at:clock});
 return true
}
// The body rises, spins in its own style and thins into the light. Height stays out of
// the simulation, so the battle camera holds steady.
function knockoutPose(p,bones,height){
 const k=knockout,s=S(p.yaw),c=C(p.yaw),lx=k.ux*c-k.uz*s,lz=k.ux*s+k.uz*c;
 if(!still()&&k.time<k.arc)applyLimbs(p.id,bones,palStyles[p.id].limbs(k.time,k.time/k.arc),smooth(k.time,0,.08));
 return bodyMotion(bones,lx,lz,k.turns,{tall:k.size[0],wide:k.size[1],hop:k.lift/height})
}
const beamTints=['131,255,224','255,155,168'];
// A soft column from the ground to the top of the screen, plus rings along the floor.
function drawBeam(x,z,y,side,age,length,width,rings){
 const on=smooth(age,0,.14)*(1-smooth(age,length-.34,length));if(on<=0)return;
 const [bx,by,bs]=project(x,z,y),[tx,ty,ts]=project(x,z,y+7);if(!(bs>0))return;
 // Follow the vertical through perspective until it leaves the screen.
 const reach=ts>0&&by-ty>1?Math.max(1,(by+20)/(by-ty)):1,ex=ts>0?bx+(tx-bx)*reach:bx,ey=ts>0?by+(ty-by)*reach:-20,spread=ts>0?1+(ts/bs-1)*reach:1;
 const grow=smooth(age,0,.14),start=1-grow,shut=1-.7*smooth(age,length-.34,length);
 const sx=ex+(bx-ex)*grow,sy=ey+(by-ey)*grow,half=bs*width*(.35+.65*grow)*shut;
 ctx.save();ctx.shadowBlur=0;
 for(const [scale,alpha,tint] of [[1,.10,0],[.82,.13,0],[.64,.16,0],[.46,.22,0],[.28,.42,1],[.14,.6,1]]){
  const a=half*scale,b=a*Math.max(.4,spread);
  ctx.fillStyle='rgba('+(tint?'250,255,246':beamTints[side])+','+alpha*on+')';ctx.beginPath();
  // The light arrives from above, then stands on the ground.
  const wide=a+(b-a)*start;
  ctx.moveTo(ex-b,ey);ctx.lineTo(ex+b,ey);ctx.lineTo(sx+wide,sy);ctx.lineTo(sx-wide,sy);ctx.closePath();ctx.fill()
 }
 if(!still())for(let i=0;i<rings;i++){
  const f=(age-.05-i*.16)/.45;if(f<0||f>1)continue;
  ctx.strokeStyle='rgba(255,250,214,'+.9*(1-f)+')';ctx.lineWidth=bs*.09*(1-f)+1;ctx.beginPath();ctx.ellipse(bx,by,bs*(.6+1.45*f),bs*(.6+1.45*f)*Math.max(.18,cam.down),0,0,tau);ctx.stroke()
 }
 ctx.restore()
}
function drawKnockouts(){
 arrivals=arrivals.filter(q=>clock-q.at<.5);
 if(!inDuel())return;
 for(const {p,at} of arrivals)drawBeam(p.x,p.z,marketHeight(p.x,p.z),p.side,clock-at,.5,.6,1);
 const k=knockout;
 if(k&&k.beam>=0)drawBeam(k.p.x,k.p.z,k.fall?-4:Math.max(0,marketHeight(k.p.x,k.p.z)),1-k.p.side,clock-k.beam,koLift+.3+(k.final?.2:0),k.final?1.9:1.25,k.final?5:3)
}
