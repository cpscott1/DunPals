// Real strikes. Each Pal hits with what its body has: fists, feet, paws, a tail,
// a flame or wings. Three moves play in turn when hits come quickly.
// Damage, reach, cooldown and the moment of contact are unchanged.
// A limb swells a little on impact. How much of that each Pal keeps, so hands and feet hold their shape.
const limbGrowth={cogcritter:.68,puddleimp:.38,slimebun:.35,flufflelgolem:.5,mistkitty:.38,runturtle:.4};
function swingLimb(id,bones,i,rx,ry,rz,size=1){
 if(size>1)size=1+(size-1)*(i>2&&id==='cogcritter'?.2:limbGrowth[id]??1);
 const j=limbJoint(id,i),m=rotation(...j,rx,ry,rz),out=[];
 for(let c=0;c<3;c++)for(let r=0;r<3;r++)m[c*4+r]*=size;
 for(let r=0;r<3;r++)m[12+r]=j[r]-m[r]*j[0]-m[4+r]*j[1]-m[8+r]*j[2];
 matrixProduct(bones.slice(i*16,i*16+16),m,out);bones.set(out,i*16)
}
// s is 0 or 1 for left or right. w runs 0 to 1 to 0. k is time through the strike.
const lead=s=>s?-1:1;
const punch=(s,size=1.7,body={})=>({fx:'jab',at:.5,move:w=>({limbs:[[1+s,-1.5*w,lead(s)*.22*w,0,1+(size-1)*w],[2-s,.75*w,0,0,1]],spin:[.035*w,0,lead(s)*.085*w],...Object.fromEntries(Object.entries(body).map(([n,v])=>[n,v*w]))})});
// Puddle Imp's arms point out to his sides, so his punch swings around to the front.
const jab=(s,size,hop=0)=>({fx:'jab',at:.5,move:w=>({limbs:[[1+s,-.2*w,lead(s)*1.35*w,0,1+(size-1)*w],[2-s,.2*w,lead(s)*.35*w,0,1]],spin:[-.018*w,0,lead(s)*.06*w],hop:hop*w})});
const kick=(s,size=1.75,back=.075)=>({fx:'arc',at:.34,move:w=>({limbs:[[3+s,-1.35*w,0,0,1+(size-1)*w],[4-s,.22*w,0,0,1],[1,.6*w,0,-.5*w,1],[2,.6*w,0,.5*w,1]],spin:[-back*w,0,lead(s)*.05*w],hop:.05*w})});
// A swipe sweeps sideways: the paw lifts out wide, crosses in front, and the body turns with it.
// sweep runs from 1 (out wide) to -1 (across the front).
const sweep=k=>1-2*smooth(k,.10,.40);
const swipe=(s,size=1.6)=>({fx:'claw',at:.45,move:(w,k)=>{
 const q=sweep(k);
 return {limbs:[[1+s,-1.2*w,-lead(s)*(.12+.62*q)*w,0,1+(size-1)*w],[5,.10*w,lead(s)*.12*q*w,0,1]],spin:[-.022*w,0,-lead(s)*.045*q*w],hop:.04*w,pivot:0,shift:.03*w}
}});
// Mist Kitty rears up and bats with the front paw nearest the camera. The tail stays back and low.
// Lean the tail away from the rival, within the plane of its curl.
const tailBack=(p,w)=>[5,0,0,-.4*S(p?.tailTurn||0)*w,1];
const pawSwipe=(size=1.8)=>({fx:'claw',at:.42,move:(w,k,p)=>{
 // Crouch and wind the shoulders out to one side, then throw head, shoulders and paw across while the back end stays down.
 const s=p&&S(cam.angle-p.yaw)<0?0:1,q=sweep(k),coil=S(Math.PI*Math.min(1,k/.2)),reach=smooth(k,.08,.32)*w;
 return {limbs:[[1+s,-.16*w,-lead(s)*(.08+.62*q)*w,0,1+(size-1)*w],tailBack(p,w)],waist:[-.20*reach,-lead(s)*.62*q*w,lead(s)*.16*q*w],
  spin:[-.022*reach,0,lead(s)*.022*q*w],hop:.03*reach,tall:1-.09*coil+.05*reach,wide:1+.05*coil-.03*reach,shift:-.07*coil*(1-reach)+.10*reach}
}});
const flap=sides=>({fx:'gust',at:.5,move:(w,k)=>{
 // Pull back for an instant, then clap the wings forward.
 const go=w-.35*S(Math.PI*ramp(k,0,.16))*(1-w);
 return {limbs:sides.map(s=>[1+s,.25*go,lead(s)*1.35*go,0,1+.55*w]),spin:[-.03*w,0,sides.length>1?0:lead(sides[0])*.07*w],hop:.08*w,near:.1,wide:1+.05*w}
}});
const strikeMoves={
 cogcritter:[punch(1),punch(0),kick(1)],
 puddleimp:[jab(1,1.9),jab(0,1.9),jab(1,2.15,.13)],
 flufflelgolem:[punch(1,1.5),punch(0,1.5),{fx:'slam',at:.5,move:w=>({limbs:[[1,-1.4*w,0,0,1+.6*w],[2,-1.4*w,0,0,1+.6*w]],spin:[.10*w,0,0],hop:.05*w})}],
 slimebun:[punch(1,2.1,{shift:.03}),{fx:'slam',at:.38,move:w=>({limbs:[[1,.5*w,0,-.2*w,1],[2,.5*w,0,.2*w,1]],spin:[.045*w,0,.03*w],tall:1-.2*w,wide:1+.2*w,hop:.13*w})},{fx:'jab',at:.42,move:w=>({limbs:[[1,.9*w,0,-.4*w,1],[2,.9*w,0,.4*w,1]],spin:[.12*w,0,0],tall:1+.3*w,wide:1-.1*w,hop:.08*w})}],
 cuddlecrown:[
  {fx:'arc',at:.34,bend:[.1,.35],move:w=>({limbs:[[1,1.05*w,0,.12*w,1+.2*w],[2,-.4*w,0,.3*w,1],[3,.25*w,0,0,1],[4,-.42*w,0,0,1]],spin:[.025*w,0,.03*w],pivot:0})},
  {fx:'jab',at:.55,bend:[.35,.1],move:w=>({limbs:[[2,-1.6*w,-.2*w,0,1+.22*w],[1,.3*w,0,0,1],[3,-.42*w,0,0,1],[4,.25*w,0,0,1]],spin:[.02*w,0,-.06*w],pivot:0})},
  {fx:'arc',at:.34,kick:0,bend:[0,.12],move:w=>({limbs:[[3,-1.42*w,0,0,1+.14*w],[1,.25*w,0,-.3*w,1],[2,.5*w,0,.45*w,1]],spin:[-.035*w,0,-.03*w],pivot:0})}],
 bonepup:[{fx:'jab',at:.55,move:w=>({limbs:[[5,.45*w,0,0,1+.2*w]],spin:[.05*w,0,0],hop:.07*w})},{fx:'claw',at:.5,move:w=>({limbs:[[1,-.3*w,0,0,1],[2,-.3*w,0,0,1],[5,-.3*w,0,0,1+.2*w]],spin:[-.10*w,0,-.05*w],hop:.2*w})},{fx:'arc',at:.55,move:w=>({limbs:[[5,.2*w,-.9*w,.3*w,1+.2*w]],spin:[.02*w,.03*w,.08*w],hop:.09*w})}],
 runturtle:[swipe(1),swipe(0),{fx:'arc',at:.4,move:(w,k)=>({tuck:.3*w,tall:1-.12*w,spin:[0,0,2*smooth(k,0,.8)],hop:.06*w})}],
 // Her second move is a pounce: up with both paws apart, then down on the rival.
 mistkitty:[pawSwipe(),{fx:'claw',at:.5,move:(w,k,p)=>{
  const down=smooth(k,.12,.36),up=w*(1-down),arc=S(Math.PI*Math.min(1,k/.62));
  return {limbs:[[1,-.2*up,-.42*up+.05*down*w,0,1+.8*w],[2,-.2*up,.42*up-.05*down*w,0,1+.8*w],tailBack(p,w)],waist:[-.34*up+.26*down*w,0,0],spin:[-.05*up+.012*down*w,0,0],hop:.05*up+.145*down*w+.09*arc,tall:1+.08*up-.07*down*w,wide:1-.03*up+.05*down*w,shift:.09*w}
 }}],
 gemmuncher:[{fx:'jab',at:.55,move:w=>({limbs:[[1,.3*w,0,0,1]],spin:[.13*w,0,-.06*w],hop:.08*w})},{fx:'arc',at:.4,move:(w,k)=>({spin:[-.03*w,0,.5*smooth(k,0,.24)+.5*smooth(k,.55,1)],hop:.06*w})},{fx:'slam',at:.45,move:w=>({spin:[.10*w,0,0],hop:.24*w,tall:1-.1*w,wide:1+.1*w})}],
 lanternwhisp:[{fx:'arc',at:.3,flame:true,move:w=>({limbs:[[5,-1.15*w,0,0,1+.8*w]],spin:[-.13*w,0,0],hop:.1*w})},{fx:'arc',at:.5,flame:true,move:(w,k)=>({limbs:[[5,-.8*w,0,0,1+.7*w]],spin:[.09*w,0,smooth(k,0,.6)],hop:.08*w})}],
 shadowpuff:[flap([1]),flap([0]),flap([0,1])]
};
// How far each Pal's body reaches in front of its middle, in world units. Fighters keep
// this much room, and a hit stops at the rival's surface instead of passing through it.
const bodyFront={shadowpuff:.78,bonepup:.88,cogcritter:.45,cuddlecrown:.62,runturtle:.88,flufflelgolem:.72,gemmuncher:.9,lanternwhisp:.5,mistkitty:.78,puddleimp:.52,slimebun:.48};
const frontOf=p=>trialState&&p.side&&!trialState.spar?.45:bodyFront[p.id]*(boss&&p.side?1.4:1);
// Always less than the distance where a rival stops walking and attacks.
const bodyGap=(a,b)=>Math.min(1.8,frontOf(a)+frontOf(b)+.14);
// Ease overlapping fighters apart. The player gives way more than the rival, and nobody is
// pushed off an edge or into a wall. On a narrow bridge they can still slip past.
function keepApart(dt){
 if(!inDuel()||team.length<2)return;
 const [a,b]=team;if(!a.lives||!b.lives||Math.abs(a.y-b.y)>1.9)return;
 let dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);const need=bodyGap(a,b)-d;if(need<=0)return;
 if(d<.01){dx=S(a.yaw);dz=C(a.yaw);d=1}
 const push=need*(1-Math.exp(-dt*48));
 const move=(p,share)=>{
  const pad=boss&&p.side?.52:bodyRadius,way=p.side?1:-1,x=p.x+dx/d*push*share*way,z=p.z+dz/d*push*share*way;
  if(!onCourt(x,z,pad)||!openLine(p,{x,z},.1))return false;
  p.x=x;p.z=z;return true
 };
 // With its back to a wall or a closed bridge, one fighter stays put and the other gives all the room.
 const rival=move(b,.35),player=move(a,rival?.65:1);
 if(rival&&!player)move(b,.65)
}
// Body shift, in model heights, that brings the far end of a move to the rival's surface.
function contactShift(p,height,reach,most){
 const c=p.contact,b=team[1-p.side];let d=c?Math.hypot(c.ex-c.x,c.ez-c.z):1.8;
 if(c?.connected&&b?.lives===c.lives)d=Math.min(d,distance(p,b));
 return Math.max(-.34,Math.min(most,(d-(b?frontOf(b):.5)*.9)/height-reach))
}
// Measured from the posed models: how far each move reaches forward, in model heights.
const moveReach={
 strike:{shadowpuff:[0.49,0.52,0.49],bonepup:[0.7,0.51,0.65],cogcritter:[0.57,0.57,0.41],cuddlecrown:[0.55,0.48,0.25],runturtle:[0.47,0.47,0.52],flufflelgolem:[0.47,0.47,0.48],gemmuncher:[0.53,0.51,0.52],lanternwhisp:[0.49,0.53],mistkitty:[0.48,0.44],puddleimp:[0.41,0.41,0.43],slimebun:[0.45,0.26,0.35]},
 special:{shadowpuff:0.66,bonepup:0.51,cogcritter:0.56,cuddlecrown:0.46,runturtle:0.52,flufflelgolem:0.52,gemmuncher:0.53,lanternwhisp:0.45,mistkitty:0.54,puddleimp:0.23,slimebun:0.24},
 finish:{shadowpuff:0.52,bonepup:0.72,cogcritter:0.75,cuddlecrown:0.45,runturtle:0.52,flufflelgolem:0.41,gemmuncher:0.56,lanternwhisp:0.6,mistkitty:0.56,puddleimp:0.23,slimebun:0.29}
};
// Mist Kitty's curled tail is flat, so from the side it looks like a stick. In a duel,
// turn the curl toward the camera. This moves the model only.
function turnTail(p,bones){
 if(p.id!=='mistkitty'||!inDuel()&&!trialState||victory)return bones;
 // Either face of the curl will do. From the side, take the one that trails away from the rival.
 const angle=cam.angle-duelYaw(p),lean=1.3*S(angle),face=angle+Math.PI*Math.round((lean-angle)/Math.PI);
 const goal=Math.max(-1.7,Math.min(1.7,face)),was=p.tailTurn;
 p.tailTurn=was===undefined?goal:was+(goal-was)*(1-Math.exp(-Math.max(0,clock-p.tailAt)*14));p.tailAt=clock;
 swingLimb(p.id,bones,5,0,.86*p.tailTurn,0);
 return bones
}
let gusts=[];
const strikeMove=p=>strikeMoves[p.id][(p.combo||0)%strikeMoves[p.id].length];
// Called when a J strike begins. A pause between strikes starts the set again.
function startSwing(a){
 a.combo=a.swungAt!==undefined&&clock>=a.swungAt&&clock-a.swungAt<1.1?a.combo+1:0;a.swungAt=clock;
 const gust=strikeMove(a).fx==='gust';
 gameSound(gust?'gust':'swing',a.id);
 if(gust){const {x,z,ex,ez}=a.contact,d=Math.hypot(ex-x,ez-z);gusts.push({a,ux:d>.05?(ex-x)/d:S(a.yaw),uz:d>.05?(ez-z)/d:C(a.yaw),far:Math.max(2,d+.7),at:clock,big:(a.combo%3)===2})}
}
const striking=p=>p.attack>0&&p.move===0&&!p.cast&&!still();
// The shared arm swing is skipped while a Pal uses its own strike or wind-up.
const posedAlone=p=>striking(p)?{...p,attack:0,tell:0,windPose:0}:windFree(p);
function strikeMotion(p,bones,height=2.2){
 if(!striking(p))return bones;
 // Reach full stretch at contact, hold it through the impact freeze, then recover.
 const k=1-Math.min(1,p.attack/.23),w=smooth(k,0,.24)*(1-smooth(k,.52,1)),m=strikeMove(p),q=m.move(w,k,p);
 for(const [i,rx,ry,rz,size] of q.limbs||[])swingLimb(p.id,bones,i,rx,ry,rz,size);
 if(q.tuck)for(let i=1;i<6;i++)swingLimb(p.id,bones,i,0,0,0,1-q.tuck);
 // Step in far enough for the hit to reach the rival.
 const step=contactShift(p,height,moveReach.strike[p.id][(p.combo||0)%strikeMoves[p.id].length],q.near??.42);
 return bodyMotion(bones,0,1,q.spin||[0,0,0],{...q,shift:(q.shift||0)+step*w})
}
// Mist Kitty's waist, also worked out last. Head and shoulders turn as one, and the front paws go with them.
function bendWaist(p,bones){
 const T=bones.slice(0,16),k=1-Math.min(1,p.attack/.23),turn=striking(p)&&strikeMove(p).move(smooth(k,0,.24)*(1-smooth(k,.52,1)),k,p).waist;
 bones.set(T,96);if(!turn)return bones;
 const front=[];matrixProduct(T,rotation(0,.17,-.08,...turn),front);bones.set(front,96);
 // Undo the body for each paw, then place it again from the turned shoulders.
 const [a,b,c,,d,e,f,,g,h,i]=T,A=e*i-f*h,B=f*g-d*i,D=d*h-e*g,n=1/(a*A+b*B+c*D);
 const v=[A*n,(c*h-b*i)*n,(b*f-c*e)*n,0,B*n,(a*i-c*g)*n,(c*d-a*f)*n,0,D*n,(b*g-a*h)*n,(a*e-b*d)*n,0,0,0,0,1];
 for(let r=0;r<3;r++)v[12+r]=-(v[r]*T[12]+v[4+r]*T[13]+v[8+r]*T[14]);
 const change=[];matrixProduct(front,v,change);
 for(const s of [1,2]){const paw=[];matrixProduct(change,bones.slice(s*16,s*16+16),paw);bones.set(paw,s*16)}
 return bones
}
// The Crown Regent's knees and ankles, worked out last so they follow whatever the hips are doing.
// A knee folds as its foot swings forward. An ankle keeps the sole level, or points the toes in a kick.
const crownKnee=[[-.115,.122,-.005],[.08,.122,-.005]],crownAnkle=[[-.115,.046,-.03],[.08,.046,-.03]];
function bendLegs(p,bones){
 if(p.id==='mistkitty')return bendWaist(p,bones);
 if(p.id!=='cuddlecrown')return bones;
 const glide=C(p.phase||0)*(p.motion||0),up=p.launch||p.y>.12&&!p.onFoot?1:0,swing=striking(p)?strikeMove(p):null;
 const k=swing?1-Math.min(1,p.attack/.23):0,w=swing?smooth(k,0,.24)*(1-smooth(k,.52,1)):0;
 const chain=(i,from,at,rx)=>{const out=[];matrixProduct(bones.slice(from*16,from*16+16),rotation(...at,rx,0,0),out);bones.set(out,i*16)};
 for(const s of [0,1]){
  const kick=swing?.kick===s,knee=kick?1.15*S(Math.PI*w)*.8+.12*w:.85*Math.max(0,(s?1:-1)*glide)+.55*up+(swing?.bend?.[s]||0)*w;
  chain(6+s,3+s,crownKnee[s],knee);
  const tilt=Math.atan2(bones[(6+s)*16+6],bones[(6+s)*16+5]),level=Math.max(-.75,Math.min(.75,-tilt));
  chain(8+s,6+s,crownAnkle[s],kick?level*(1-w)+.62*w:up?.35:level)
 }
 return bones
}
// Tapered shape along a list of [x, y, half width] points.
function taper(points,fill,edge){
 const side=s=>points.map(([x,y,r],i)=>{
  const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy)||1;
  return [x-s*dy/n*r,y+s*dx/n*r]
 });
 ctx.beginPath();for(const [x,y] of [...side(1),...side(-1).reverse()])ctx.lineTo(x,y);ctx.closePath();
 if(edge){ctx.strokeStyle=edge;ctx.lineWidth=3;ctx.lineJoin='round';ctx.stroke()}
 ctx.fillStyle=fill;ctx.fill()
}
const swooshTint={cogcritter:'#ffc46b',puddleimp:'#7cc7ff',flufflelgolem:'#b9e07c',slimebun:'#b8f26a',cuddlecrown:'#ffa9d2',bonepup:'#fff3cf',runturtle:'#79f0dd',mistkitty:'#d6bcff',gemmuncher:'#ff9fdc',lanternwhisp:'#ff9a3d',shadowpuff:'#cdbdff'};
// Motion shapes behind a fist, foot, paw or tail.
function drawSwoosh(a){
 const hit=a.contact;
 if(!hit||a.move!==0||!a.attack||hit.lives!==team[1-a.side]?.lives)return;
 const m=strikeMove(a);if(m.fx==='gust')return;
 const k=1-Math.min(1,a.attack/.23),calm=still(),on=calm?.6:1-smooth(k,.4,.85);if(on<=0)return;
 const high=(boss&&a.side?3.15:2.2)*m.at,[x,y,p]=project(hit.x,hit.z,hit.y+high),[ex,ey,q]=project(hit.ex,hit.ez,hit.ey+high);
 if(!(p>0)||!(q>0))return;
 const dx=ex-x,dy=ey-y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,tint=swooshTint[a.id],grow=calm?1:smooth(k,0,.22);
 ctx.save();ctx.shadowBlur=0;ctx.globalAlpha=on;
 if(m.fx==='claw'){
  // Three claw marks that rake down across the target.
  const down=(a.combo||0)%2?-1:1,size=p*.62;
  for(const i of [-1,0,1]){
   const bx=x+ux*d*.86+i*p*.24,by=y-p*.1+Math.abs(i)*p*.07,pts=[];
   for(let j=0;j<=10;j++){const f=j/10*grow,v=f-.5;pts.push([bx+down*(v*size*.7+.16*size*(1-4*v*v)),by+v*size*1.7,p*.075*S(Math.PI*j/10)])}
   taper(pts,'#ffffff',tint)
  }
 }else if(m.fx==='arc'){
  // A crescent that sweeps up through the target.
  const flip=(a.combo||0)%2?-1:1,r=p*(boss&&a.side?1.35:1),cx=x+ux*d*.42,cy=y+uy*d*.42,base=Math.atan2(uy,ux),n=14,pts=[],inner=[];
  for(let i=0;i<=n;i++){
   const f=i/n,w=base+flip*(1.25-2.1*f*grow)*(ux<0?-1:1),v=r*.2*S(Math.PI*Math.min(1,f*1.08))*(.35+.65*f);
   pts.push([cx+C(w)*r,cy+S(w)*r*.82,v]);inner.push([cx+C(w)*r*1.03,cy+S(w)*r*.85,v*.45])
  }
  taper(pts,tint,'#ffffffcc');taper(inner,'#ffffff')
 }else{
  // Slim speed lines beside the arm, and a round shock ring at the knuckles.
  const wide=m.fx==='slam'?.34:.24,reach=.95;
  for(const [off,from,size] of [[-1,.5,1],[1,.54,.85],[-1.9,.6,.6],[1.9,.62,.55]]){
   const end=from+(reach-from)*grow,ox=-uy*off*wide*p,oy=ux*off*wide*p,pts=[];
   for(let i=0;i<=8;i++){const f=i/8;pts.push([x+dx*(from+(end-from)*f)+ox,y+dy*(from+(end-from)*f)+oy,p*.045*size*S(Math.PI*f**1.6)])}
   taper(pts,'#ffffff',tint)
  }
  if(grow>.6){
   const f=calm?.5:smooth(k,.15,.8);ctx.strokeStyle='#ffffff';ctx.lineWidth=p*.045*(1-f)+1;
   ctx.beginPath();ctx.ellipse(x+dx*reach,y+dy*reach,p*(.1+.2*f)*(m.fx==='slam'?1.5:1),p*(.24+.42*f)*(m.fx==='slam'?1.5:1),Math.atan2(uy,ux),0,tau);ctx.stroke()
  }
 }
 ctx.restore()
}
// Curling wind that starts at the wings, even mid-step, and blows past the rival.
function drawGusts(){
 gusts=gusts.filter(g=>clock>=g.at&&clock-g.at<.46);
 if(!inDuel()&&!trialState){gusts=[];return}
 for(const g of gusts){
  const calm=still(),f=calm?.45:(clock-g.at)/.46,[x,y,p]=project(g.a.x+g.ux*.75,g.a.z+g.uz*.75,g.a.y+1.05),[ex,ey,q]=project(g.a.x+g.ux*(.75+g.far),g.a.z+g.uz*(.75+g.far),g.a.y+1.05);
  if(!(p>0)||!(q>0))continue;
  const dx=ex-x,dy=ey-y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,turn=ux<0?-1:1,fade=(calm?.8:smooth(f,0,.1)*(1-smooth(f,.62,1)));
  ctx.save();ctx.shadowBlur=0;ctx.lineCap='round';
  for(const [row,late,long,size] of g.big?[[-.62,.03,1,.95],[-.2,0,1.25,1.25],[.24,.05,1.15,1.1],[.64,.1,.85,.8]]:[[-.42,.05,.9,.85],[0,0,1.15,1.1],[.42,.08,.95,.85]]){
   const go=Math.max(0,f-late),head=.12+.88*(1-(1-Math.min(1,go*1.5))**2),len=Math.min(p*1.3*long,d*head+p*.15),curl=p*.24*size,n=30,pts=[];
   const hx=x+dx*head-uy*row*p*1.15*turn,hy=y+dy*head+ux*row*p*1.15*turn;
   for(let i=0;i<=n;i++){
    // A long wavy tail, then a spiral at the front.
    const t=i/n;let along,up;
    if(t<.55){const s=t/.55;along=-len*(1-s);up=.07*p*S(s*Math.PI*2+row*4+f*7)*(1-s)}
    else{const s=(t-.55)/.45,w=s*5.2,r=curl*(1-.72*s);along=r*S(w);up=-(curl-r*C(w))}
    pts.push([hx+ux*along-uy*up*turn,hy+uy*along+ux*up*turn,p*.062*size*1.25*Math.min(1,t*3.2)*(1-.55*Math.max(0,(t-.55)/.45))])
   }
   ctx.globalAlpha=fade;taper(pts,'#ffffff','#8f7fd8')
  }
  ctx.restore()
 }
}
// In a duel, a Pal that is standing still looks at its rival. This turns the model only.
function duelYaw(p){
 if(victory?.p===p)return winYaw(p);
 if(!inDuel()||team.length<2||!team[1-p.side]||p.guest)return p.yaw;
 const b=team[1-p.side],free=p.motion>.12||p.attack||p.hit||p.dodge||p.launch||p.cast||knockout;
 const goal=free||distance(p,b)<.05?p.yaw:Math.atan2(b.x-p.x,b.z-p.z);
 if(p.look===undefined||clock<p.lookAt)p.look=goal;
 const turn=Math.atan2(S(goal-p.look),C(goal-p.look));
 p.look+=turn*(free&&(p.attack||p.launch||p.hit)?1:1-Math.exp(-Math.min(.1,clock-(p.lookAt??clock))*12));p.lookAt=clock;
 return p.look
}
