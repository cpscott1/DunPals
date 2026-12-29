// K specials and U ultimates. The Pal's own body does the work and the effect comes out of it.
// U pauses the fight for about a second while the Pal charges, then lands the hit that was
// already in reach when U was pressed. Damage, reach and bonus effects are unchanged.
// Reduced motion and the menu demo keep the calmer drawings in specials.js.
let charging=null,rockMesh=null,showZoom=0,showDist=0;
const chargeLength=()=>still()?.45:.95;
const showAge=p=>clock-p.show.at;
// Short ways to say how far a pose has come in and gone out again.
const held=(t,rise,from,to)=>smooth(t,0,rise)*(1-smooth(t,from,to));
const specialMoves={
 cogcritter:t=>{const n=Math.min(4,Math.floor(t/.1)),f=(t-n*.1)/.1,w=t<.5?S(Math.PI*Math.min(1,f*.9+.12)):0,s=n%2,o=1-smooth(t,.5,.75);
  return {limbs:[[1+s,-1.65*w,lead(s)*.2*w,0,1+.6*w],[2-s,-.5*o,0,0,1]],spin:[.05*o,0,lead(s)*.09*w],hop:.03*S(t*60)*o,step:o}},
 flufflelgolem:t=>{const w=smooth(t,0,.055),o=1-smooth(t,.45,.75),up=1-w,b=w*Math.exp(-t*7);
  return {limbs:[1,2].map(i=>[i,(-1.35*up-.75*w)*o,0,0,1+.45*o]),spin:[(-.05*up+.15*w)*o,0,0],hop:.35*up,tall:1-.18*b,wide:1+.1*b,step:o}},
 shadowpuff:t=>{const w=held(t,.06,.42,.8),u=smooth(t,0,.5);
  return {limbs:[[1,.2*w,1.35*w,0,1+.6*w],[2,.2*w,-1.35*w,0,1+.6*w]],spin:[0,0,u],hop:.1*w+.1*S(Math.PI*u),step:0}},
 bonepup:t=>{const w=held(t,.06,.5,.8);return {limbs:[[5,-.36*w+.05*S(t*38)*w,0,0,1+.12*w]],spin:[-.075*w,0,0],hop:.05*w,tall:1+.05*S(t*38)*w,step:.2*w}},
 runturtle:t=>{const w=held(t,.06,.4,.75);return {tuck:.3*w,tall:1-.14*w,wide:1+.06*w,spin:[0,0,2*smooth(t,0,.6)],hop:.05*w,step:w}},
 gemmuncher:t=>{const d=smooth(t,0,.055),b=d*Math.exp(-t*6);return {hop:.34*(1-d),tall:1-.2*b,wide:1+.13*b,spin:[.08*held(t,.05,.4,.7),0,0],step:.4*held(t,.05,.4,.7)}},
 lanternwhisp:t=>{const w=held(t,.06,.5,.85);return {limbs:[[5,-1*w,0,0,1+.6*w]],spin:[-.09*w,0,smooth(t,0,.65)],hop:.16*w,step:.4*w}},
 mistkitty:t=>{const w=held(t,.05,.35,.65);return {spin:[-.09*w,.02*w,-.05*w],hop:.18*w,tall:1+.1*w,wide:1-.04*w,step:w}},
 puddleimp:t=>{const w=held(t,.06,.45,.8);return {limbs:[1,2].map(i=>[i,-1.3*w,0,0,1+.2*w]),spin:[-.05*w,0,0],tall:1-.1*w,wide:1+.05*w,step:.1}},
 slimebun:t=>{const w=held(t,.05,.35,.7),b=Math.exp(-t*5)*S(t*26);return {limbs:[3,4].map(i=>[i,-.4*w,0,0,1+.15*w]),spin:[-.02*w,0,0],hop:.26*w,tall:1+.12*w+.08*b,wide:1-.05*w-.04*b,step:w}},
 cuddlecrown:t=>{const w=held(t,.06,.45,.8);return {limbs:[[1,-.4*w,0,-.12*w,1],[2,-1.4*w,0,.2*w,1+.35*w]],spin:[-.03*w,0,-.06*w],hop:.08*w,step:.5*w}}
};
// t is seconds since U was pressed.
const chargeMoves={
 cogcritter:t=>{const k=Math.floor(smooth(t,.05,.7)*6)/6;return {limbs:[[2,1.6*k,0,.3*k,1+1.1*k],[1,-1.1*k,0,0,1]],spin:[-.06*k,0,.13*k],shift:-.18*k,hop:.012*S(t*70)*k}},
 flufflelgolem:t=>{const d=smooth(t,0,.25)*(1-smooth(t,.3,.4)),u=smooth(t,.32,.75);return {tall:1-.26*d+.4*u*(1-u),wide:1+.14*d,hop:1.15*u,limbs:[[1,-.6*u,0,-.35*u,1+.15*u],[2,-.6*u,0,.35*u,1+.15*u]]}},
 shadowpuff:t=>{const u=smooth(t,.05,.6);return {hop:.55*u+.02*S(t*20),spin:[-.05*u,0,0],limbs:[[1,0,-.35*u,-.35*u,1+.9*u],[2,0,.35*u,.35*u,1+.9*u]],tall:1+.05*u}},
 bonepup:t=>{const d=smooth(t,0,.2),u=smooth(t,.2,.5);return {tall:1-.14*d*(1-u),spin:[.03*d*(1-u)-.09*u,0,0],hop:.3*u,limbs:[[5,-.42*u+.05*S(t*44)*u,0,0,1+.15*u]]}},
 runturtle:t=>{const u=smooth(t,0,.25);return {tuck:.3*u,tall:1-.16*u,wide:1+.07*u,spin:[0,0,Math.round(7*.9)*(t/.95)**2],hop:.06*u}},
 gemmuncher:t=>{const u=smooth(t,.05,.55);return {hop:.55*u+.02*S(t*16),spin:[-.05*u,0,smooth(t,.1,.85)]}},
 lanternwhisp:t=>{const u=smooth(t,.05,.6);return {hop:.55*u+.02*S(t*22),spin:[0,0,2*smooth(t,.1,.95)],limbs:[[5,.1*S(t*18),0,0,1+.8*u]]}},
 mistkitty:t=>{const u=smooth(t,.05,.35);return {tall:1-.27*u,wide:1+.1*u,shift:-.18*u,spin:[.03*u,.05*S(t*34)*u,0],limbs:[[5,0,.3*S(t*20)*u,0,1+.2*u]]}},
 puddleimp:t=>{const u=smooth(t,.05,.55);return {tall:1-.55*u+.03*S(t*24)*u,wide:1+.36*u,spin:[0,0,smooth(t,.1,.95)]}},
 slimebun:t=>{const u=smooth(t,.05,.6);return {tall:1-.5*u+.04*S(t*50)*u,wide:1+.32*u}},
 cuddlecrown:t=>{const u=smooth(t,.05,.5);return {hop:.25*u,limbs:[[2,-.4*u,0,1.1*u,1.2]]}}
};
// t is seconds since the ultimate landed.
const finishMoves={
 cogcritter:t=>{const w=held(t,.05,.6,.95);return {limbs:[[2,-1.5*w,-.25*w,0,1+1.7*w],[1,.9*w,0,0,1]],spin:[.07*w,0,-.10*w],step:w*1.15,hop:.03*w}},
 flufflelgolem:t=>{const d=smooth(t,0,.06),b=d*Math.exp(-Math.max(0,t-.05)*7);return {hop:1.15*(1-d),tall:1-.3*b,wide:1+.2*b,limbs:[[1,-.6*(1-d),0,-.35*(1-d),1.15],[2,-.6*(1-d),0,.35*(1-d),1.15]],step:.2}},
 shadowpuff:t=>{const w=held(t,.06,.6,.95);return {limbs:[[1,.25*w,1.45*w,0,1+1.1*w],[2,.25*w,-1.45*w,0,1+1.1*w]],spin:[.05*w,0,0],hop:.55*(1-smooth(t,.3,.9)),step:0}},
 bonepup:t=>{const w=held(t,.05,.55,.9);return {limbs:[[5,.35*w,0,0,1+.2*w]],spin:[.07*w,0,0],hop:.3*(1-smooth(t,0,.12)),step:w}},
 runturtle:t=>{const w=held(t,.05,.55,.9);return {tuck:.3*w,tall:1-.16*w,wide:1+.07*w,spin:[0,0,3*smooth(t,0,.85)],hop:.08*w,step:w*1.1}},
 gemmuncher:t=>{const d=smooth(t,0,.06),b=d*Math.exp(-Math.max(0,t-.05)*6);return {hop:.55*(1-d),tall:1-.25*b,wide:1+.16*b,spin:[.06*held(t,.05,.5,.8),0,0],step:.3}},
 lanternwhisp:t=>{const w=held(t,.05,.65,1);return {limbs:[[5,-.9*w,0,0,1+1.1*w]],spin:[-.07*w,0,2*smooth(t,0,.9)],hop:.55*(1-smooth(t,.35,.9)),step:.2*w}},
 mistkitty:t=>{const w=held(t,.05,.45,.8);return {spin:[-.10*w,.03*S(t*30)*w,-.05*w],hop:.34*w,tall:1+.14*w,wide:1-.05*w,step:w*1.2}},
 puddleimp:t=>{const w=held(t,.07,.6,.95),b=Math.exp(-t*4)*S(t*20);return {tall:1+.24*w+.08*b,wide:1-.08*w-.05*b,hop:.3*w,limbs:[[1,-.6*w,0,-.7*w,1.1],[2,-.6*w,0,.7*w,1.1]],step:0}},
 slimebun:t=>{const j=hopAt(t,0,.42,.62),land=t>.42?Math.exp(-(t-.42)*6)*C((t-.42)*19):0;return {hop:j,tall:1+.3*Math.min(1,j*2)-.34*land,wide:1-.14*Math.min(1,j*2)+.22*land,spin:[0,0,smooth(t,.02,.42)],step:held(t,.1,.5,.85)}},
 cuddlecrown:t=>{const w=held(t,.06,.5,.9);return {limbs:[[1,-.4*w,0,-.12*w,1],[2,-1.4*w,0,0,1+.5*w]],hop:.25*(1-smooth(t,.2,.7)),step:.4*w}}
};
// Pals that work from a distance do not step in.
const specialStep={shadowpuff:0,mistkitty:.1,bonepup:.15,lanternwhisp:.3,puddleimp:0,cuddlecrown:.4};
const showing=p=>!still()&&(charging?.a===p||p.show&&!p.hit&&!p.launch&&showAge(p)<(p.show.big?1.05:.9));
const showFree=p=>showing(p)?{...p,attack:0,cast:null,tell:0,windPose:0,motion:0}:posedAlone(p);
function showPose(p,bones,height){
 const q=charging?.a===p?chargeMoves[p.id](charging.time):(p.show.big?finishMoves:specialMoves)[p.id](showAge(p));
 for(const [i,rx,ry,rz,size=1] of q.limbs||[])swingLimb(p.id,bones,i,rx,ry,rz,size);
 if(q.tuck)for(let i=1;i<6;i++)swingLimb(p.id,bones,i,0,0,0,1-q.tuck);
 const t=p.show?showAge(p):0,on=p.show&&!charging?smooth(t,0,.05)*(1-smooth(t,.45,.85)):0;
 const step=on?contactShift(p,height,moveReach[p.show.big?'finish':'special'][p.id],.42*Math.min(1,p.show.big?1:(specialStep[p.id]??1)))*on:0;
 return bodyMotion(bones,0,1,q.spin||[0,0,0],{...q,shift:(q.shift||0)+step})
}
// Remember the hit for drawing. Mist Step has already moved the Pal by now.
function startShow(a,b,type){
 a.show=null;if(still()||!inDuel()&&!trialState)return;
 a.show={big:type===2,at:clock,contact:a.contact,b,lives:b.lives};
 if(hitPause&&a.contact.connected){const more=type===2?.2:a.id==='cogcritter'?.36:.08;hitPause.left+=more;hitPause.total+=more}
}
function beginCharge(a,b){
 if(!inDuel()){strike(a,b,2);return}
 a.yaw=Math.atan2(b.x-a.x,b.z-a.z);a.show=null;keys.delete('KeyJ');keys.delete('KeyK');
 // The name of the move takes the spot where tips appear.
 msg.textContent='';until=0;charging={a,b,time:0};gameSound('charge',a.id)
}
// The whole fight holds still, so nothing about the hit can change while the Pal charges.
function stepCharge(dt){
 if(!charging)return false;
 const {a,b}=charging;charging.time+=dt;
 if(charging.time>=chargeLength()){charging=null;strike(a,b,2)}
 return true
}
function showView(focal,dt){
 const c=charging,last=team.find(p=>p.show?.big&&showAge(p)<.5),want=still()?0:c?1:last?.55:0;
 showZoom+=(want-showZoom)*(1-Math.exp(-dt*(want>showZoom?14:5)));
 if(showZoom<.004||cam.classic||!cam.dist){showZoom=want?showZoom:0;return}
 const p=c?.a||last||team[0],e=showZoom,mix=(a,b)=>a+(b-a)*e,narrow=Math.max(1,1.15/(width/height));
 showDist=cam.dist;
 if(c){
  const rise=2.2*(chargeMoves[p.id](c.time).hop||0)*.75,pitch=mix(Math.asin(Math.max(-1,Math.min(1,cam.down))),.24);
  cam.x=mix(cam.x,p.x+.35*cam.c);cam.z=mix(cam.z,p.z-.35*cam.s);cam.focus=mix(cam.focus,1.15+rise+p.y);cam.up=C(pitch);cam.down=S(pitch);cam.dist=mix(cam.dist,(boss?6.4:5.2)*narrow)
 }else{cam.focus=mix(cam.focus,1.3);cam.dist=mix(cam.dist,(boss?8.6:6.6)*narrow)}
 unit=focal/cam.dist
}
// Solid rocks and crystals, drawn with depth.
const spikeColors={flufflelgolem:[[.63,.65,.68],[.5,.66,.3]],gemmuncher:[[.95,.55,.88],[.62,.86,.98],[.72,.55,.96]]};
function drawSpikes(){
 if(still()||riftOn())return;
 const v=[],sun=[-.45,.75,.5],spare=env.low?.6:1;
 const tri=(a,b,c,tint)=>{
  const u=b.map((x,i)=>x-a[i]),w=c.map((x,i)=>x-a[i]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],k=.55+.6*Math.abs(n[0]*sun[0]+n[1]*sun[1]+n[2]*sun[2])/(Math.hypot(...n)||1);
  for(const p of [a,b,c])v.push(...p,...tint.map(x=>Math.min(1,x*k)),.2)
 };
 for(const p of team){
  const colors=spikeColors[p.id];if(!colors||!p.show||!p.show.contact.connected)continue;
  const t=showAge(p),big=p.show.big,c=p.show.contact,gem=p.id==='gemmuncher',life=big?1.35:.85,floor=marketHeight(c.ex,c.ez);
  if(t<.04||t>life||!ground(c.ex,c.ez))continue;
  const n=Math.round((big?13:7)*spare),rise=smooth(t,.04,.13)*(1-smooth(t,life-.35,life));
  for(let i=0;i<n;i++){
   const h=Math.abs(S(i*12.99)*43.7)%1,a=i*2.4,f=Math.sqrt(i/n),r=big?.25+1.35*f:.35+.75*f,x=c.ex+r*C(a),z=c.ez+r*S(a);if(!ground(x,z))continue;
   const tall=(big?2.3-1.1*f:.95-.35*h)*(.75+.4*h)*(gem?1.1:1)*rise,w=(big?.36:.25)*(.8+.4*h)*(gem?.72:1),tint=colors[(gem?i:Number(i%3===0))%colors.length];
   const tip=[x+.35*(x-c.ex),floor+tall,z+.35*(z-c.ez)],sides=gem?6:5,neck=gem?.72:0,ring=(j,up)=>{const g=j*tau/sides+h*6;return [x+w*C(g)+.35*(x-c.ex)*up,floor-.05+tall*up,z+w*S(g)+.35*(z-c.ez)*up]};
   for(let j=0;j<sides;j++){
    const A=ring(j,0),B=ring(j+1,0);
    if(neck){const D=ring(j,neck),E=ring(j+1,neck);tri(A,B,E,tint);tri(A,E,D,tint);tri(D,E,tip,tint)}else tri(A,B,tip,tint)
   }
  }
  // Loose pieces fly out and drop.
  const m=Math.round((big?20:12)*spare);
  for(let i=0;i<m;i++){
   const h=Math.abs(S(i*7.13+2)*91.7)%1,g=Math.abs(S(i*3.7+9)*57.1)%1,a=i*tau/m+h,T=t-.05,speed=(big?4.6:3.2)*(.5+h)*.8,x=c.ex+C(a)*speed*T,z=c.ez+S(a)*speed*T,y=floor+.1+(4+5*g)*T-11*T*T;if(y<floor-.1)continue;
   const s=(big?.2:.14)*(.6+.8*h),w=T*9*(h-.3)+i,e=[[s,0,0],[-s,0,0],[0,s*.8,0],[0,-s*.8,0],[0,0,s],[0,0,-s]].map(([X,Y,Z])=>[x+X*C(w)-Y*S(w),y+X*S(w)+Y*C(w),z+Z]);
   for(const A of [0,1])for(const B of [2,3])for(const D of [4,5])tri(e[A],e[B],e[D],colors[i%colors.length])
  }
 }
 if(!v.length)return;
 if(!rockMesh){rockMesh={vao:gl.createVertexArray(),buffer:gl.createBuffer()};gl.bindVertexArray(rockMesh.vao);gl.bindBuffer(gl.ARRAY_BUFFER,rockMesh.buffer);propAttributes()}
 gl.uniform1i(u('land'),1);gl.bindVertexArray(rockMesh.vao);gl.bindBuffer(gl.ARRAY_BUFFER,rockMesh.buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.DYNAMIC_DRAW);
 gl.uniform3f(u('base'),-cam.x,0,-cam.z);gl.drawArrays(gl.TRIANGLES,0,v.length/7);gl.uniform1i(u('land'),0)
}
const chance=(i,k=12.9898)=>Math.abs(S(i*k+1.7)*43758.5)%1;
// Turning bands stacked into a funnel. Used for wind, water and fire.
function drawFunnel(x,z,y,t,life,size,colors){
 const on=smooth(t,0,.08)*(1-smooth(t,life-.25,life)),rows=env.low?6:9;if(on<=0)return;
 for(const back of [1,0])for(let k=0;k<rows;k++){
  const g=k/(rows-1),[px,py,s]=project(x+.12*S(t*9+k*.7),z,y+.1+g*2.5*size*Math.min(1,t*6)),r=s*size*(.4+.95*g),ph=t*(15-5*g)+k*1.1,pts=[];if(!(s>0))continue;
  for(let i=0;i<=22;i++){const a=(back?Math.PI:0)+Math.PI*i/22;pts.push([px+r*C(a),py+r*S(a)*.26,s*size*(.05+.10*Math.abs(S(a*1.5+ph)))*S(Math.PI*i/22)])}
  ctx.globalAlpha=on*(back?.5:.92);taper(pts,colors[k%colors.length],back?null:'#1b1f4544')
 }
 ctx.globalAlpha=1
}
function drawStar(x,y,r,n,fill,edge,inner=.45,turn=0){
 ctx.beginPath();for(let i=0;i<n*2;i++){const a=i*Math.PI/n+turn,q=i%2?r*inner:r;ctx.lineTo(x+q*C(a),y+q*S(a))}ctx.closePath();ctx.fillStyle=fill;ctx.fill();
 if(edge){ctx.strokeStyle=edge;ctx.lineWidth=Math.max(1.5,Math.min(4,r*.1));ctx.lineJoin='round';ctx.stroke()}
}
function drawPuffs(x,y,s,t,life,n,spread,tint='255,255,255'){
 const f=t/life;if(!(s>0)||f<0||f>=1)return;
 for(let i=0;i<n;i++){
  const h=chance(i),a=i*tau/n+h,d=s*spread*(1-(1-f)**2)*(.6+.5*h),r=s*(.2+.35*f)*(.7+.6*h),X=x+d*C(a),Y=y+d*S(a)*.32-s*.35*f,g=ctx.createRadialGradient(X,Y,0,X,Y,r);
  g.addColorStop(0,'rgba('+tint+','+.75*(1-f)+')');g.addColorStop(1,'rgba('+tint+',0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(X,Y,r,0,tau);ctx.fill()
 }
}
function drawGear(x,y,r,turn,fill){
 ctx.beginPath();for(let i=0;i<48;i++){const q=i%4<2?r:r*.8,a=turn+i*tau/48;ctx.lineTo(x+q*C(a),y+q*S(a))}
 ctx.closePath();ctx.moveTo(x+r*.42,y);ctx.arc(x,y,r*.42,0,tau,true);ctx.fillStyle=fill;ctx.fill('evenodd');ctx.strokeStyle='#7c3d16';ctx.lineWidth=Math.max(1.5,r*.05);ctx.stroke()
}
// A licking flame, tip along the given direction.
function drawFlame(x,y,r,turn,t){
 for(const [k,tint] of [[1,'#ff5a1f'],[.7,'#ffa52e'],[.4,'#fff0a0']]){
  const pts=[];for(let i=0;i<=12;i++){const f=i/12,w=.32*S(f*5+t*17)*f*r*k;pts.push([x+(f*1.9*C(turn))*r*k-w*S(turn),y+(f*1.9*S(turn))*r*k+w*C(turn),r*k*.62*S(Math.PI*Math.min(1,(f+.2)/1.2))])}
  taper(pts,tint)
 }
}
function drawDrops(x,y,s,t,n,speed,colors,point=0){
 for(let i=0;i<n;i++){
  const h=chance(i),g=chance(i,78.233),a=-Math.PI*(.08+.84*(i+.5)/n),v=s*speed*(.55+.6*h),X=x+v*C(a)*t,Y=y+v*S(a)*t*1.15+s*4.6*t*t,r=s*(.07+.08*g)*smooth(t,.03,.12)*(1-smooth(t,.5,.95));if(r<=0)continue;
  ctx.fillStyle=colors[i%colors.length];ctx.strokeStyle='#1b1f4544';ctx.lineWidth=1.5;ctx.beginPath();
  if(point)for(let j=0;j<8;j++){const w=j*Math.PI/4+t*6+i,q=j%2?r*.5:r*1.5;ctx.lineTo(X+q*C(w),Y+q*S(w))}else ctx.arc(X,Y,r,0,tau);
  ctx.closePath();ctx.fill();ctx.stroke()
 }
}
// Three or more curved scratches across a point.
function drawSlashes(x,y,s,t,flip,size,n,tint){
 const grow=smooth(t,0,.1),on=1-smooth(t,.22,.42);if(t<0||on<=0)return;ctx.globalAlpha=on;
 for(let i=0;i<n;i++){
  const off=(i-(n-1)/2)*s*size*.36,pts=[];
  for(let j=0;j<=14;j++){const f=j/14*grow,v=f-.5;pts.push([x+off+flip*(v*s*size*1.1+.22*s*size*(1-4*v*v)),y+v*s*size*2-Math.abs(i-(n-1)/2)*s*.05,s*size*.105*S(Math.PI*j/14)])}
  taper(pts,'#ffffff',tint)
 }
 ctx.globalAlpha=1
}
function drawShowTitle(text,t,tint){
 if(t<0)return;
 const slam=Math.max(0,1-t/.12),k=still()?1:1+.9*slam,size=Math.min(74,width*.062);
 ctx.save();ctx.translate(width*.5-(still()?0:200*slam),height*(width<height||height<480?.80:.885));ctx.scale(k,k);ctx.rotate(-.035);ctx.globalAlpha=Math.min(1,t/.06);
 ctx.textAlign='center';ctx.lineJoin='round';ctx.font='italic 900 '+size.toFixed(1)+'px system-ui';ctx.lineWidth=size*.22;ctx.strokeStyle='#1b1f45';ctx.strokeText(text.toUpperCase(),0,0);ctx.fillStyle=tint;ctx.fillText(text.toUpperCase(),0,0);ctx.restore()
}
// Bits that stream in toward the charging Pal.
function drawGather(x,y,s,t,tint,n,shape){
 for(let i=0;i<n;i++){const h=chance(i),f=(t*1.5+h)%1,a=i*2.4,r=s*(2.7*(1-f)**1.4+.35),z=s*(.06+.10*h)*S(Math.PI*f);if(z<=.3)continue;
  if(shape==='drop'){ctx.fillStyle=i%2?tint:'#ffffff';ctx.beginPath();ctx.arc(x+r*C(a),y+r*S(a)*.8,z,0,tau);ctx.fill()}else drawStar(x+r*C(a),y+r*S(a)*.8,z*1.6,shape==='gem'?2:4,i%2?tint:'#ffffff',null,shape==='gem'?.6:.35,a)}
}
function drawCharge(){
 const {a:p,time:t}=charging,tint=swooshTint[p.id],title=finishers[p.id][0];
 if(still()){drawShowTitle(title,t,tint);return}
 const e=smooth(t,0,.2),rise=2.2*(chargeMoves[p.id](t).hop||0),[x,y,s]=project(p.x,p.z,p.y+(p.id==='mistkitty'?.75:1.05)+rise),[gx,gy,gs]=project(p.x,p.z,p.y+.06),u=smooth(t,.05,.6);if(!(s>0))return;
 const g=ctx.createRadialGradient(x,y,s*1.3,x,y,s*3.6);g.addColorStop(0,'rgba(12,14,46,0)');g.addColorStop(1,'rgba(12,14,46,'+(riftOn()?.62:.82)*e+')');ctx.fillStyle=g;ctx.fillRect(0,0,width,height);
 if(riftOn()){drawShowTitle(title,t-.18,tint);return}
 // Speed lines around the edge. They change slowly enough not to flicker.
 const lines=env.low?16:30;
 for(let i=0;i<lines;i++){
  const h=chance(i+Math.floor(t*9)*31),a=i*tau/lines+h*.2,near=s*(2.1+1.1*h),far=width;ctx.globalAlpha=.45*e;
  taper([[x+far*C(a),y+far*S(a),9+12*h],[x+(near+far)*.5*C(a),y+(near+far)*.5*S(a),5+4*h],[x+near*C(a),y+near*S(a),0]],i%3?tint:'#ffffff')
 }
 ctx.globalAlpha=1;
 const crescent=(fill,edge,r,w)=>{const pts=[];for(let i=0;i<=30;i++){const a=-.9+t*1.5+i/30*4.6;pts.push([x+s*r*C(a),y+s*r*S(a),s*w*S(Math.PI*i/30)*u])}taper(pts,fill,edge)};
 const rings=(n,r,flat,colors)=>{for(let k=0;k<n;k++){const pts=[],w0=t*13+k*tau/n;for(let i=0;i<=22;i++){const w=w0-i*.085;pts.push([gx+C(w)*gs*r,gy+S(w)*gs*r*flat,gs*.1*S(Math.PI*i/22)*u])}taper(pts,colors[k%colors.length],'#1b1f4544')}};
 switch(p.id){
 case 'shadowpuff':crescent('#6b3fc4','#e9d8ff',1.75,.26);break;
 case 'mistkitty':crescent('#8f9cf0','#f4f6ff',1.7,.2);drawGather(x,y,s,t,tint,12,'star');break;
 case 'cogcritter':{const [hx,hy]=project(p.x-S(p.yaw),p.z-C(p.yaw),p.y+1.35);for(let k=0;k<3;k++){const f=(t*2+k/3)%1;ctx.globalAlpha=.9*e;ctx.strokeStyle='#ffd98a';ctx.lineWidth=5*f;ctx.beginPath();ctx.arc(hx,hy,s*(1.2*(1-f)+.1),0,tau);ctx.stroke()}ctx.globalAlpha=1;for(let k=0;k<3;k++)drawGear(x+s*1.7*C(t*2.4+k*tau/3),y+s*1.2*S(t*2.4+k*tau/3),s*.26*u,t*9,'#ffb347');break}
 case 'flufflelgolem':if(t>.34)drawPuffs(gx,gy,gs,t-.34,.5,10,1.6,'255,244,220');drawGather(gx,gy,gs,t,tint,10,'gem');break;
 case 'bonepup':drawGather(x,y-s*.5,s,t,tint,18,'star');for(let k=0;k<3;k++){const f=(t*1.6+k/3)%1;ctx.globalAlpha=.8*(1-f)*e;ctx.strokeStyle='#fff3cf';ctx.lineWidth=s*.09*(1-f)+1;ctx.beginPath();ctx.arc(x,y-s*.55,s*(.5+1.5*f),0,tau);ctx.stroke()}ctx.globalAlpha=1;break;
 case 'runturtle':rings(3,1.5,.36,['#ffffff','#53f6e7','#2f9c94']);rings(3,2.05,.36,['#53f6e7','#ffffff','#1f7f9c']);break;
 case 'gemmuncher':for(let k=0;k<6;k++){const a=t*3.4+k*tau/6,X=x+s*1.7*C(a),Y=y+s*.95*S(a),r=s*.24*u;for(const [d,fill] of [[1,['#ff91d3','#9fe2ff','#c49bff'][k%3]],[.45,'#ffffff']]){ctx.beginPath();ctx.moveTo(X,Y-r*1.5*d);ctx.lineTo(X+r*d*.8,Y);ctx.lineTo(X,Y+r*1.5*d);ctx.lineTo(X-r*d*.8,Y);ctx.closePath();ctx.fillStyle=fill;ctx.fill()}}break;
 case 'lanternwhisp':for(let k=0;k<10;k++){const a=k*tau/10+t*2.2;drawFlame(x+s*1.45*C(a),y+s*1.45*S(a),s*.34*u,a+.5,t+k)}break;
 case 'puddleimp':rings(4,1.6,.34,['#28bafa','#ffffff','#1a5fc0','#9fe0ff']);rings(3,2.3,.34,['#ffffff','#28bafa','#1a5fc0']);drawGather(x,y,s,t,'#7cc7ff',14,'drop');break;
 case 'slimebun':drawGather(gx,gy,gs,t,tint,18,'drop');for(let k=0;k<2;k++){const f=(t*1.7+k/2)%1;ctx.globalAlpha=(1-f)*e;ctx.strokeStyle='#d9ff9c';ctx.lineWidth=gs*.1*(1-f)+1;ctx.beginPath();ctx.ellipse(gx,gy,gs*(1.9-1.3*f),gs*(1.9-1.3*f)*.3,0,0,tau);ctx.stroke()}ctx.globalAlpha=1;break;
 default:drawGather(x,y,s,t,tint,16,'star')
 }
 drawShowTitle(title,t-.18,tint)
}
function drawShow(p){
 const {big,contact:c,b,lives}=p.show,t=showAge(p),tint=swooshTint[p.id],few=env.low?.55:1,live=c.connected&&b.lives===lives;
 if(big&&t<.4)drawShowTitle(finishers[p.id][0],t+1,tint);
 if(riftOn())return;
 // Follow the rival while it is hit. After a miss or a lost life, stay at the point of contact.
 const at=live?{x:b.x,z:b.z,y:b.y}:{x:c.ex,z:c.ez,y:Math.max(0,c.ey)},floor=marketHeight(at.x,at.z),base=Math.max(Number.isFinite(floor)&&floor>-1?floor:0,0);
 const [tx,ty,ts]=project(at.x,at.z,at.y+1.05),[cx,cy,cs]=project(c.ex,c.ez,c.ey+1.05),[px,py,ps]=project(p.x,p.z,p.y+1),[gx,gy,gs]=project(c.ex,c.ez,(Number.isFinite(marketHeight(c.ex,c.ez))?Math.max(-.2,marketHeight(c.ex,c.ez)):0)+.05);
 if(!(ts>0)||!(cs>0)||!(ps>0)||!(gs>0))return;
 const f=t/(big?.42:.2);
 if(c.connected&&f<1&&(big||p.id!=='cogcritter')){
  ctx.globalAlpha=.9*(1-f*f);if(f<.55)drawStar(cx,cy,cs*(big?1.5:.85)*(.5+.5*Math.sqrt(f)),big?14:10,'#fff8dc',tint,.42,.2);
  ctx.strokeStyle='#ffffff';ctx.lineWidth=cs*.12*(1-f)+1;ctx.beginPath();ctx.arc(cx,cy,cs*(.6+(big?3.4:1.8)*f),0,tau);ctx.stroke();ctx.globalAlpha=1
 }
 const dir=Math.atan2(cy-py,cx-px),ux=C(dir),uy=S(dir),away=Math.hypot(cx-px,cy-py)||1;
 const ripple=(span,reach,tone='#fff3cf')=>{const w=t/span;if(w<1){ctx.globalAlpha=1-w;ctx.strokeStyle=tone;ctx.lineWidth=gs*.16*(1-w)+2;ctx.beginPath();ctx.ellipse(gx,gy,gs*(.6+reach*w),gs*(.6+reach*w)*Math.max(.2,cam.down),0,0,tau);ctx.stroke();ctx.globalAlpha=1}};
 switch(p.id){
 case 'shadowpuff':
  drawFunnel(at.x,at.z,Math.max(base,at.y),t,big?1.25:.8,big?1.35:.85,['#ffffff','#cdbdff','#7a5bd6']);
  if(!big){const on=smooth(t,.05,.2)*(1-smooth(t,.5,.75));for(let k=0;k<3;k++){const pts=[];for(let i=0;i<=18;i++){const a=t*7+k*tau/3+i*.09;pts.push([px+ps*1.2*C(a),py+ps*1.05*S(a),ps*.09*S(Math.PI*i/18)])}ctx.globalAlpha=.75*on;taper(pts,'#7a5bd6','#e9d8ff')}}
  break;
 case 'cogcritter':
  if(!big){
   for(let i=0;i<5;i++){const a=t-i*.1-.02;if(a<0||a>.16)continue;const h=chance(i),g=a/.16,X=cx+(h-.5)*cs*.9,Y=cy+S(i*5.3)*cs*.45;ctx.globalAlpha=1-g*g;drawStar(X,Y,cs*(.42+.35*g),8,'#fff6d8','#ffb35c',.45,i);drawGear(X+cs*1.5*g*C(i*2.2),Y+cs*1.5*g*S(i*2.2),cs*.2,a*20,'#ffc46b')}
   ctx.globalAlpha=1;const [hx,hy,hs]=project(p.x-.35*S(p.yaw),p.z-.35*C(p.yaw),p.y+2);for(const k of [0,1,2]){const a=t-k*.12;if(a>0)drawPuffs(hx,hy-hs*.5*a,hs*.6,a,.45,3,.7)}
  }else{
   const on=1-smooth(t,.45,.8),fly=smooth(t,.1,.65);ctx.globalAlpha=.95*on;
   for(let i=0;i<9;i++){if(Math.abs(i-4)<2)continue;const h=chance(i),o=(i-4)*cs*.24,L=cs*(.9+.8*h),X=px+ux*away*.62-uy*o,Y=py+uy*away*.62+ux*o;taper([[X-ux*L,Y-uy*L,0],[X-ux*L*.35,Y-uy*L*.35,cs*.045],[X+ux*cs*.4,Y+uy*cs*.4,0]],i%2?'#ffffff':'#ffc46b')}
   if(t>.12)drawGear(cx+ux*cs*(.5+1.6*fly),cy+uy*cs*(.5+1.6*fly)-cs*.4*fly,cs*(.95+.35*fly),t*13,'#ffb347');
   for(let i=0,n=Math.round(8*few);i<n;i++){const a=i*tau/n+.3,d=cs*3.2*fly*(.6+.4*chance(i));drawGear(cx+d*C(a),cy+d*S(a)*.8+cs*2*t*t,cs*.24,t*18+i,i%2?'#ffd98a':'#ff9d4d')}
  }break;
 case 'flufflelgolem':drawPuffs(gx,gy,gs,t,.7,Math.round((big?18:12)*few),big?3.2:2,'255,240,212');ripple(.5,big?3.6:2.2);break;
 case 'gemmuncher':
  ripple(.45,big?3.4:2.1,'#ffc4ec');drawDrops(cx,cy,cs,t,Math.round((big?20:9)*few),big?4.2:3,['#ff91d3','#9fe2ff','#ffffff'],1);
  // Crystal Surge sends its charge back to Gem Muncher.
  if(!big&&c.connected)for(let i=0;i<9;i++){const a=(t-.18-i*.035)/.4;if(a<=0||a>=1)continue;const w=smooth(a),X=cx+(px-cx)*w,Y=cy+(py-cy)*w-cs*1.5*S(Math.PI*w)*(.5+chance(i));drawStar(X,Y,cs*.2*S(Math.PI*a)+2,4,i%2?'#ff91d3':'#ffffff','#9c4bd6',.4,a*5)}
  break;
 case 'bonepup':
  if(!big){
   // Howl waves roll out from the mouth and grow.
   for(let k=0;k<5;k++){const a=(t-k*.075)/.45;if(a<=0||a>=1)continue;const d=away*.25+a*cs*3.1,r=cs*(.35+1.15*a),pts=[];for(let i=0;i<=16;i++){const w=dir-.95+1.9*i/16;pts.push([px+ux*(d-r)+r*C(w),py+uy*(d-r)-ps*.95*(1-a)+r*S(w),cs*.13*(1-a*.5)*S(Math.PI*i/16)])}ctx.globalAlpha=1-a*a;taper(pts,k%2?'#ffdf97':'#ffffff','#b9823a')}
   ctx.globalAlpha=1;
   if(live&&t<1)for(let i=0;i<4;i++){const a=t*7+i*tau/4;ctx.globalAlpha=S(a)>-.2?1:.45;drawStar(tx+ts*.62*C(a),ty-ts*1.15+ts*.18*S(a),ts*.17,5,'#ffe06b','#a8641a',.45,t*4)}
  }else{
   // A comet drops in from above and bursts.
   const fall=smooth(t,0,.09),X=cx-ux*cs*3.4*(1-fall)-cs*.2,Y=cy-cs*5*(1-fall),on=1-smooth(t,.12,.42),pts=[];ctx.globalAlpha=on;
   for(const [w,tone] of [[.95,'#ff9d4d'],[.6,'#ffe09a'],[.28,'#ffffff']]){pts.length=0;for(let i=0;i<=14;i++){const g=i/14;pts.push([X-ux*cs*3.6*(1-g),Y-cs*5.2*(1-g),cs*w*g**1.3])}taper(pts,tone)}
   drawStar(X,Y,cs*1.15,9,'#fff3cf','#c8712a',.62,t*9);ctx.globalAlpha=1;drawDrops(cx,cy,cs,t,Math.round(22*few),4.6,['#ffcf84','#ffffff','#ff9d4d'],1);drawPuffs(gx,gy,gs,t,.7,Math.round(14*few),3,'255,232,196');ripple(.5,3.6,'#ffe9b8')
  }break;
 case 'runturtle':
  if(!big){
   // Rune plates snap into a wall around the shell.
   const on=held(t,.1,.6,.9),grow=smooth(t,0,.14);
   for(let i=0;i<6;i++){const a=i*tau/6+t*1.6,X=px+ps*1.28*grow*C(a),Y=py+ps*1.12*grow*S(a),r=ps*.42;ctx.globalAlpha=.9*on;ctx.beginPath();for(let j=0;j<6;j++)ctx.lineTo(X+r*C(j*tau/6+a),Y+r*S(j*tau/6+a));ctx.closePath();ctx.fillStyle='#38e8cf55';ctx.fill();ctx.strokeStyle='#eafffb';ctx.lineWidth=4;ctx.stroke();drawStar(X,Y,r*.42,3,'#ffffff',null,.4,a)}
   ctx.globalAlpha=1
  }else{
   // A wall of water breaks over the rival.
   for(let k=0;k<4;k++){const a=(t-k*.06)/.95;if(a<=0||a>=1)continue;const d=away*.35+cs*2.7*smooth(a,0,.7),h=cs*(3.3-.45*k)*S(Math.PI*Math.min(1,a*1.15)),pts=[];for(let i=0;i<=20;i++){const g=i/20,curl=g>.55?(g-.55)/.45:0;pts.push([gx-ux*away+ux*d+ux*cs*(.55*curl*curl*2-.5*(1-g)),gy-h*g+h*.42*curl*curl,cs*(.62-.4*g)*S(Math.PI*Math.min(1,g+.14))])}ctx.globalAlpha=1-a*a;taper(pts,['#1f7f9c','#53f6e7','#ffffff','#2fb6c9'][k],'#0c4e6644')}
   ctx.globalAlpha=1;drawDrops(gx,gy,gs,t,Math.round(26*few),5,['#53f6e7','#ffffff','#2fb6c9']);ripple(.55,3.8,'#c9fffa')
  }break;
 case 'lanternwhisp':
  if(!big){
   // Fire rolls from the lantern to the rival, then clings to it.
   const n=Math.round(11*(env.low?.7:1));for(let i=0;i<n;i++){const a=(t-i*.022)/.42;if(a<=0||a>=1)continue;const g=smooth(a,0,.8)*(.35+.65*(1-i/n))+.05,X=px+(tx-px)*g,Y=py+(ty-py)*g-cs*.35*S(Math.PI*g)+cs*.18*S(i*2.4+t*20);ctx.globalAlpha=1-a**3;drawFlame(X,Y,cs*(.22+.3*g),dir-.5+.5*S(i*3+t*9),t+i)}
   ctx.globalAlpha=1;if(live)for(let i=0;i<4;i++){const on=smooth(t,.12,.25)*(1-smooth(t,.7,1));if(on>0)drawFlame(tx+ts*(i-1.5)*.33,ty+ts*(.55-.2*(i%2)),ts*.26*on,-Math.PI/2+.2*S(t*9+i),t+i)}
  }else{
   drawFunnel(at.x,at.z,Math.max(base,at.y-.2),t,1.2,1.3,['#fff0a0','#ffa52e','#ff5a1f']);
   for(let i=0,n=Math.round(12*few);i<n;i++){const a=i*tau/n+t*2.6,r=gs*(.8+2.1*smooth(t,0,.5)),on=1-smooth(t,.55,1);ctx.globalAlpha=on;if(on>0)drawFlame(gx+r*C(a),gy+r*S(a)*.34,gs*.42*on,-Math.PI/2+.25*C(a),t+i)}
   ctx.globalAlpha=1;ripple(.5,3.6,'#ffd98a')
  }break;
 case 'mistkitty':{
  const [ox,oy,os]=project(c.x,c.z,c.y+.7);
  if(!big){
   // Vanish in one place, strike from the other side.
   drawPuffs(ox,oy,os,t,.6,Math.round(10*few),1.2,'205,190,255');for(let i=0;i<5;i++){const a=t/.5;if(a<1){ctx.globalAlpha=1-a;drawStar(ox+os*(.4+1.1*a)*C(i*2.4),oy+os*(.3+.8*a)*S(i*2.4),os*.16,4,'#ffffff','#8f7fd8',.35,a*3)}}
   ctx.globalAlpha=1;if(c.connected){drawSlashes(tx,ty,ts,t-.02,1,.8,3,'#8f7fd8');drawSlashes(tx,ty,ts,t-.14,-1,.8,3,'#8f7fd8')}
  }else{
   drawPuffs(ox,oy,os,t,.55,Math.round(8*few),1.2,'205,215,255');for(let k=0;k<5;k++)drawSlashes(tx+S(k*4)*cs*.25,ty+C(k*3)*cs*.2,cs,t-.02-k*.09,k%2?-1:1,k===4?1.75:1.15,k===4?5:3,k%2?'#7a86e8':'#8f7fd8');
   drawDrops(cx,cy,cs,t,Math.round(16*few),4,['#d6e2ff','#ffffff','#c9b5ff'],1)
  }break}
 case 'puddleimp':
  if(!big){
   // A whirlpool on the ground drags the rival in.
   const [wx,wy,ws]=project((p.x+at.x)/2,(p.z+at.z)/2,base+.06),on=held(t,.08,.5,.85);
   for(let k=0;k<5;k++){const pts=[];for(let i=0;i<=26;i++){const g=i/26,a=-t*11+k*tau/5+g*3.2,r=ws*(1.75-1.35*g);pts.push([wx+r*C(a),wy+r*S(a)*.36,ws*.12*S(Math.PI*g)])}ctx.globalAlpha=.92*on;taper(pts,['#28bafa','#ffffff','#1a5fc0','#7cd4ff','#2f86e8'][k],'#0c3f7a44')}
   ctx.globalAlpha=1;drawDrops(wx,wy,ws,t,Math.round(12*few),3.2,['#7cd4ff','#ffffff','#28bafa'])
  }else{
   drawFunnel(at.x,at.z,Math.max(base,at.y-.3),t,1.25,1.4,['#ffffff','#28bafa','#1a5fc0','#9fe0ff']);drawDrops(gx,gy,gs,t,Math.round(26*few),5,['#7cd4ff','#ffffff','#28bafa']);ripple(.55,3.8,'#cdf0ff')
  }break;
 case 'slimebun':
  if(!big){
   // A goo splat springs the rival into the air.
   const on=1-smooth(t,.45,.8),r=gs*(1.25*smooth(t,0,.1)+.12*S(t*22)*Math.exp(-t*5));ctx.globalAlpha=.92*on;ctx.beginPath();for(let i=0;i<=44;i++){const a=i*tau/44,q=r*(1+.2*S(a*7+1)+.08*S(a*3));ctx.lineTo(gx+q*C(a),gy+q*S(a)*.34)}ctx.closePath();ctx.fillStyle='#9be04a';ctx.fill();ctx.strokeStyle='#3f7d23';ctx.lineWidth=3;ctx.stroke();ctx.beginPath();ctx.ellipse(gx-r*.3,gy-r*.1,r*.24,r*.07,-.2,0,tau);ctx.fillStyle='#e9ffc9';ctx.fill();
   for(let i=0;i<5;i++){const h=chance(i),X=gx+(i-2)*gs*.34,rise=smooth(t,.02,.35),top=gy-gs*(1.2+2.4*rise+h*.5),low=gy-gs*(.2+2*smooth(t,.12,.5));ctx.globalAlpha=.9*(1-smooth(t,.35,.6));taper([[X,low,0],[X,(low+top)/2,gs*.055],[X,top,0]],i%2?'#ffffff':'#d9ff9c','#3f7d23')}
   ctx.globalAlpha=1;drawDrops(gx,gy,gs,t,Math.round(12*few),3.6,['#b8f26a','#ffffff','#9be04a'])
  }else{
   // Goo blossoms open in rings on the rival's side. A cut-out keeps Slime Bun in front.
   const bx=(live?tx:cx)+ux*cs*.35,by=live?ty:cy;
   ctx.save();ctx.beginPath();ctx.rect(0,0,width,height);ctx.ellipse(px,py,ps*.8,ps*1.35,0,0,tau);ctx.clip('evenodd');
   for(const [n,delay,size,tone] of [[8,.04,1.35,'#ff9bcd'],[8,.1,.98,'#ffd0e6'],[6,.16,.62,'#b8f26a']]){const g=smooth(t,delay,delay+.16),on=1-smooth(t,.6,1);if(g<=0||on<=0)continue;ctx.globalAlpha=on;for(let i=0;i<n;i++){const a=i*tau/n+delay*9+t*.5,L=cs*size*g,pts=[];for(let j=0;j<=10;j++){const k=j/10;pts.push([bx+L*k*C(a),by+L*k*S(a),L*.24*S(Math.PI*k**.8)])}taper(pts,tone,'#a33d74')}}
   const g=smooth(t,.05,.2),on=1-smooth(t,.6,1);ctx.globalAlpha=on;drawStar(bx,by,cs*.38*g,10,'#ffe06b','#c98a1f',.75,t*2);ctx.restore();ctx.globalAlpha=1;drawDrops(cx,cy,cs,t,Math.round(26*few),4.8,['#b8f26a','#ff9bcd','#ffffff']);ripple(.5,3.4,'#d9ff9c')
  }break;
 case 'cuddlecrown':
  // Hearts of light drain from the rival to the crown.
  for(let i=0,n=Math.round((big?16:11)*few);i<n;i++){const a=(t-i*.035)/.5;if(a<=0||a>=1)continue;const w=smooth(a),X=cx+(px-cx)*w,Y=cy+(py-cs*.8-cy)*w-cs*.8*S(Math.PI*w)*(chance(i)-.2),r=cs*.2*S(Math.PI*a)+1;ctx.beginPath();ctx.moveTo(X,Y+r);ctx.bezierCurveTo(X-r*1.9,Y-r*.2,X-r*.8,Y-r*1.5,X,Y-r*.5);ctx.bezierCurveTo(X+r*.8,Y-r*1.5,X+r*1.9,Y-r*.2,X,Y+r);ctx.fillStyle=i%2?'#ff7fb8':'#ffd1e6';ctx.fill();ctx.strokeStyle='#a33d74';ctx.lineWidth=2;ctx.stroke()}
  for(let k=0;k<3;k++){const f=(t*2.2+k/3)%1,on=1-smooth(t,.45,.75);ctx.globalAlpha=(1-f)*on;ctx.strokeStyle='#ffc4e0';ctx.lineWidth=ps*.08;ctx.beginPath();ctx.arc(px,py-ps*.8,ps*(1.1-.8*f),0,tau);ctx.stroke()}ctx.globalAlpha=1
 }
}
function drawShowstoppers(){
 if(charging||team.some(p=>p.show)){
  ctx.save();ctx.shadowBlur=0;ctx.lineCap='round';
  if(charging)drawCharge();
  for(const p of team)if(p.show){if(still()||clock<p.show.at||showAge(p)>1.4)p.show=null;else drawShow(p)}
  ctx.restore()
 }
}
