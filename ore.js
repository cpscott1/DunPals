// Ore carts in Emberwatch. Each cart holds eight rocks and arrives partly full.
// Players choose how many the crane lowers, then see it fit, fall short or spill.
// The job lives in memory. Only the existing metApprentice flag is saved.
const cartHolds=8,cartPlan=[5,2,6];
const cartSpot={x:20.25,z:1.41},craneFoot={x:18.51,z:3.78},craneStand={x:22.1,z:1.75},craneLever={x:21.55,z:2.35},orePile={x:23.3,z:2.9};
const craneHook=1.8,craneReach=distance(craneFoot,cartSpot)-craneHook,loadYaw=Math.atan2(craneFoot.z-cartSpot.z,cartSpot.x-craneFoot.x);
const crane={yaw:0,reach:0};
let loading=null;
const smooth=(t,a=0,b=1)=>{const k=Math.max(0,Math.min(1,(t-a)/(b-a)));return k*k*(3-2*k)};
const apprentice=()=>people.find(p=>p.id==='Apprentice');
function startLoading(){
 closeTalk();
 // With one cog home, the first cart is already full.
 const round=half(2)?1:0;
 loading={round,aboard:cartPlan[round],base:cartPlan[round],spilled:0,anim:null,miss:0,help:false};
 pin='Apprentice';mark('job:Apprentice');say('Head to the crane lever beside the ore cart.',4)
}
function craneGoal(){return {...craneStand,i:2,label:'Work the crane'}}
function craneNear(a){return loading&&distance(a,craneStand)<1.15?{i:2,crane:true,verb:'Work the crane'}:null}
function oreStatus(a){
 return loading&&district(a.x,a.z)===2?'Cart '+(loading.round+1)+' of '+cartPlan.length+' · '+loading.aboard+' of '+cartHolds+' rocks aboard':null
}
const oreTitle='Crane loader',countWords=['One','Two','Three','Four','Five','Six','Seven'];
// Key N always lowers N rocks.
function cranePanel(note=''){
 talk(oreTitle,(note?note+'\n\n':'')+'Cart '+(loading.round+1)+' of '+cartPlan.length+' holds '+cartHolds+' rocks. '+loading.aboard+' are aboard.\nHow many more will fit?',
  [...countWords.map((word,i)=>[word,()=>lowerRocks(i+1)]),...(helping(loading)?[]:[['Show me',()=>{loading.help=true;loading.helpAt=clock;cranePanel('Count the empty slots with me.')}]])],'numbers');
 if(helping(loading))$('talk').querySelector?.('[data-answer="'+(cartHolds-loading.aboard-1)+'"]')?.classList?.add('glow'),$('talk').querySelector?.('.glow')?.focus?.({preventScroll:true})
}
function lowerRocks(n){
 loading.base=loading.aboard;
 loading.anim={type:'load',n,need:cartHolds-loading.aboard,at:clock,heard:0};
 talk(oreTitle,'Lowering '+countWords[n-1].toLowerCase()+' rock'+(n>1?'s':'')+'…',[])
}
const loadTimes=n=>({drop:.95,each:.15,fly:.34,end:.95+n*.15+.55});
const shipEnd=3.9;
function nextCart(){loading.round++;loading.aboard=loading.base=cartPlan[loading.round];loading.anim=null;loading.miss=0;loading.help=false}
// Two misses on one cart bring the count out.
function craneMiss(){loading.miss++;if(helping(loading))loading.helpAt=clock}
function stepLoading(){
 const a=loading?.anim;if(!a)return;
 const t=clock-a.at;
 if(a.type==='ship'){
  if(t<shipEnd&&!still())return;
  nextCart();cranePanel('Cart '+(loading.round+1)+' is in place.');return
 }
 const times=loadTimes(a.n),landed=Math.max(0,Math.min(a.n,Math.floor((t-times.drop-times.fly)/times.each)+1));
 if(landed>a.heard){a.heard=landed;gameSound(landed>a.need?'impact':'item')}
 if(t<times.end&&!still())return;
 const from=loading.base,n=a.n,gap=a.need-n;loading.anim=null;
 if(gap>0){
  loading.aboard=from+n;craneMiss();gameSound('near');
  return cranePanel('Not full yet. Look for the empty slots.')
 }
 loading.aboard=cartHolds;
 if(gap<0){
  loading.spilled=-gap;craneMiss();
  return talk(oreTitle,'Too many! '+(gap===-1?'One rolled':countWords[-gap-1]+' rolled')+' off the side.\nThis cart had '+from+' aboard before that. Count the empty slots and try again.',[['Try again',()=>{resetCart();if(helping(loading))loading.helpAt=clock;cranePanel()}]])
 }
 gameSound('quest');
 const cog={x:cartSpot.x,y:.9,z:cartSpot.z,hold:true};
 if(loading.round<cartPlan.length-1){
  const won=loading.round===0&&reveal(2,1,cog);
  loading.anim={type:'ship',at:clock};
  return talk(oreTitle,'Full! '+from+' + '+n+' = '+cartHolds+'.\n'+(won?'And look, a beacon cog was in the ore! ':'')+'Here comes the next cart.',[])
 }
 reveal(2,2,cog);finishLoading(from,n)
}
function resetCart(){loading.aboard=loading.base;loading.spilled=0}
// Leaving mid-move settles the cart without skipping the player's answer.
function settleLoading(){
 if(!loading)return;
 const a=loading.anim;
 if(loading.spilled)resetCart();
 if(!a)return;
 if(a.type==='ship'||a.n===a.need&&loading.round<cartPlan.length-1)nextCart();
 else{loading.aboard=a.n<a.need?loading.base+a.n:loading.base;loading.anim=null}
}
function finishLoading(from,n){
 const p=apprentice();
 bondShown={id:p.id,level:bondLevel(p.id)};
 mark('metApprentice');if(pin===p.id)pin=null;
 loading=null;speaker=p;
 talk(p.npc,from+' + '+n+' = '+cartHolds+'. That’s three full carts! '+residentHint(p),[])
}
function meetApprentice(p){
 const again=progress.has('met'+p.id);
 if(loading)talk(p.npc,'Cart '+(loading.round+1)+' is waiting by the crane. Pull the lever when you’re ready.',[['Track the crane',()=>follow(p.id)],['Start over',startLoading]]);
 else if(again)talk(p.npc,'Welcome back! '+residentHint(p),[['Load again',startLoading]]);
 else talk(p.npc,jobAsk(2)||'Every cart holds eight rocks, and these three came in part full. Can you and '+adventureName(team[0].id)+' run the crane and top them up?',[['Let’s load',startLoading]])
}
function stepCrane(dt){
 const a=loading?.anim;
 if(a?.type==='ship'){
  const t=clock-a.at;
  // Swing the full cart out past the dock, then bring the next one back.
  crane.yaw=loadYaw+(Math.PI-.1-loadYaw)*(smooth(t,.7,1.95)-smooth(t,1.95,3.2));crane.reach=1;return
 }
 const idle=idleCart();
 if(idle!==null){
  const t=idle-1.4;crane.reach=smooth(idle,0,1.3)*(1-smooth(t,shipEnd,shipEnd+1));
  crane.yaw=t<0?loadYaw*smooth(idle,0,1.3):t<shipEnd?loadYaw+(Math.PI-.1-loadYaw)*(smooth(t,.7,1.95)-smooth(t,1.95,3.2)):loadYaw*(1-smooth(t,shipEnd,shipEnd+1));return
 }
 const goal=loading?1:0,k=still()?1:1-Math.exp(-dt*3.2);
 for(const [key,to] of [['yaw',loadYaw*goal],['reach',goal]]){crane[key]+=(to-crane[key])*k;if(Math.abs(to-crane[key])<.002)crane[key]=to}
}
const hookHeight=()=>1.96+.42*crane.reach;
function hookSpot(){const r=craneHook+craneReach*crane.reach;return {x:craneFoot.x+r*C(crane.yaw),z:craneFoot.z-r*S(crane.yaw)}}
const slotAt=i=>[-.2+.4*(i%2),.42,-.6+.4*Math.floor(i/2)];
let oreParts=null,craneMesh=null,ropeMesh=null;
function buildOre(){
 const iron=[.2,.18,.22],wood=[.36,.23,.15],plank=[.5,.33,.2],brass=[.93,.68,.25],sun=propSun;
 // Flat-shaded triangle and box writers for parts without curves.
 const facet=(v,A,B,D,color,out)=>{
  let n=unit3([(B[1]-A[1])*(D[2]-A[2])-(B[2]-A[2])*(D[1]-A[1]),(B[2]-A[2])*(D[0]-A[0])-(B[0]-A[0])*(D[2]-A[2]),(B[0]-A[0])*(D[1]-A[1])-(B[1]-A[1])*(D[0]-A[0])]);
  if(n[0]*out[0]+n[1]*out[1]+n[2]*out[2]<0)n=n.map(k=>-k);
  const light=.62+.5*Math.max(0,n[0]*sun[0]+n[1]*sun[1]+n[2]*sun[2]);
  for(const p of [A,B,D])v.push(...p,...color.map(k=>Math.min(1,k*light)),.2)
 };
 const box=(v,x,y,z,w,h,d,color)=>{
  for(let axis=0;axis<3;axis++)for(const side of [-1,1]){
   const n=[0,0,0];n[axis]=side;const u=(axis+1)%3,t=(axis+2)%3,half=[w/2,h/2,d/2],mid=[x,y+h/2,z];
   const at=(a,b)=>{const p=[...mid];p[axis]+=side*half[axis];p[u]+=a*half[u];p[t]+=b*half[t];return p};
   facet(v,at(-1,-1),at(1,-1),at(1,1),color,n);facet(v,at(-1,-1),at(1,1),at(-1,1),color,n)
  }
 };
 const parts={};
 parts.cart=propMesh((surface,v)=>{
  box(v,0,.14,0,.92,.07,1.72,iron);box(v,0,.21,0,.86,.05,1.66,wood);
  for(const s of [-1,1]){
   box(v,s*.43,.21,0,.07,.29,1.72,wood);box(v,0,.21,s*.83,.92,.29,.07,wood);
   box(v,s*.45,.45,0,.07,.06,1.78,brass);box(v,0,.45,s*.86,.97,.06,.07,brass);
   for(const e of [-1,1]){
    box(v,s*.45,.18,e*.85,.1,.33,.1,brass);
    for(const [out,inner,color,wide] of [[.17,.1,iron,.05],[.09,.001,brass,.065]])
     for(const face of [-1,1])surface((a,b)=>{const q=out+(inner-out)*b;return [s*.4+face*wide,.08+q*C(a*tau),face*q*S(a*tau)+e*.55]},14,1,color);
    surface((a,b)=>[s*.4+(b*2-1)*.05,.08+.17*C(a*tau),-.17*S(a*tau)+e*.55],14,1,iron)
   }
  }
  for(let i=0;i<4;i++)box(v,0,.26,-.6+i*.4,.8,.02,.03,plank)
 });
 parts.slot=propMesh(surface=>surface((a,b)=>{const r=.155-.04*b;return [r*C(a*tau),.012*S(b*Math.PI),-r*S(a*tau)]},20,3,[1,.82,.36]));
 // Slate lumps with a few bright ore facets.
 parts.rocks=[0,1,2,3].map(k=>propMesh((surface,v)=>{
  const hash=(i,j)=>{const t=Math.sin(i*12.9+j*78.2+k*37.7)*43758.5;return t-Math.floor(t)},n=7,m=4,r=.15;
  const at=(i,j)=>{
   i=(i+n)%n;const lat=(j/m-.5)*Math.PI,a=(i+(j%2)*.5)/n*tau,q=r*(j===0||j===m?.8:.82+.36*hash(i,j));
   return [q*C(lat)*C(a),q*S(lat)*.85,-q*C(lat)*S(a)]
  };
  const tone=h=>h>.84?[1,.6,.16]:h>.78?[1,.78,.34]:[.37,.33,.38];
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const a=at(i,j),b=at(i+1,j),c=at(i+1,j+1),d=at(i,j+1),out=[a[0]+c[0],a[1]+c[1],a[2]+c[2]];
   if(j)facet(v,a,b,c,tone(hash(i+5,j+9)),out);if(j<m-1)facet(v,a,c,d,tone(hash(i+3,j+2)),out)
  }
 }));
 parts.pan=propMesh(surface=>{
  const bowl=[[.001,0],[.24,.03],[.34,.15],[.36,.19]],turn=pts=>(a,b)=>{const s=Math.min(pts.length-1.0001,b*(pts.length-1)),i=Math.floor(s),t=s-i,q=pts[i][0]+(pts[i+1][0]-pts[i][0])*t;return [q*C(a*tau),pts[i][1]+(pts[i+1][1]-pts[i][1])*t,-q*S(a*tau)]};
  surface(turn(bowl),20,3,[.58,.42,.24]);surface(turn(bowl.map(([q,y])=>[Math.max(.001,q-.015),y+.02])),20,3,[.32,.22,.14],true)
 });
 parts.lever=propMesh((surface,v)=>{
  box(v,0,0,0,.34,.1,.34,iron);box(v,0,.1,0,.2,.46,.2,wood);box(v,0,.54,0,.26,.08,.26,brass);
  surface((a,b)=>[.022*C(a*tau)+.16*b,.6+.34*b,-.022*S(a*tau)],8,1,brass);
  surface((a,b)=>{const lat=(b-.5)*Math.PI;return [.16+.06*C(lat)*C(a*tau),.97+.06*S(lat),-.06*C(lat)*S(a*tau)]},12,6,[.08,.62,.6])
 });
 parts.mark=propMesh(surface=>surface((a,b)=>{const r=.5-.07*b;return [r*C(a*tau),.012*S(b*Math.PI),-r*S(a*tau)]},30,3,[1,.8,.3]));
 return parts
}
// The painted crane mesh turns at its foot and telescopes between the lantern and hook.
function drawCrane(){
 if(!craneMesh){
  const [points,paint,indices]=sceneryData.Davit.map(unpack);
  const p=new Float32Array(points.buffer),idx=new Uint16Array(indices.buffer);
  craneMesh={p,paint,idx,out:new Float32Array(idx.length*7),vao:gl.createVertexArray(),buffer:gl.createBuffer(),key:null};
  gl.bindVertexArray(craneMesh.vao);gl.bindBuffer(gl.ARRAY_BUFFER,craneMesh.buffer);propAttributes()
 }
 const m=craneMesh,key=crane.yaw.toFixed(4)+'/'+crane.reach.toFixed(4);
 gl.bindVertexArray(m.vao);
 if(key!==m.key){
  m.key=key;
  const c=C(crane.yaw),s=S(crane.yaw),extra=craneReach*crane.reach,rise=.42*crane.reach;
  m.idx.forEach((k,j)=>{
   const px=m.p[3*k],x=px+extra*Math.max(0,Math.min(1,(px-1.25)/.35)),y=m.p[3*k+1],z=m.p[3*k+2];
   m.out.set([craneFoot.x+x*c+z*s,.32+y+rise*Math.max(0,Math.min(1,(y-.5)/.5)),craneFoot.z+z*c-x*s,m.paint[4*k]/255,m.paint[4*k+1]/255,m.paint[4*k+2]/255,0],j*7)
  });
  gl.bindBuffer(gl.ARRAY_BUFFER,m.buffer);gl.bufferData(gl.ARRAY_BUFFER,m.out,gl.DYNAMIC_DRAW)
 }
 gl.uniform3f(u('base'),-cam.x,0,-cam.z);gl.drawArrays(gl.TRIANGLES,0,m.idx.length)
}
function drawRopes(lines){
 if(!lines.length)return;
 if(!ropeMesh){ropeMesh={vao:gl.createVertexArray(),buffer:gl.createBuffer()};gl.bindVertexArray(ropeMesh.vao);gl.bindBuffer(gl.ARRAY_BUFFER,ropeMesh.buffer);propAttributes()}
 const v=[];
 for(const [a,b] of lines)for(const [dx,dz] of [[.013,0],[0,.013]]){
  const q=(p,s)=>[p[0]+s*dx,p[1],p[2]+s*dz,.27,.2,.17,.2];
  v.push(...q(a,-1),...q(a,1),...q(b,1),...q(a,-1),...q(b,1),...q(b,-1))
 }
 gl.bindVertexArray(ropeMesh.vao);gl.bindBuffer(gl.ARRAY_BUFFER,ropeMesh.buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.DYNAMIC_DRAW);
 gl.uniform3f(u('base'),-cam.x,0,-cam.z);gl.drawArrays(gl.TRIANGLES,0,v.length/7)
}
function drawOre(){
 drawCrane();
 if(!exploring||distance(team[0],cartSpot)>20)return;
 oreParts??=buildOre();
 const idle=idleCart(),trip=idle!==null&&idle>1.4&&idle<1.4+shipEnd,a=loading?.anim||(trip?{type:'ship',at:clock-idle+1.4}:null),t=a?clock-a.at:0,ropes=[],hook=hookSpot(),top=hookHeight();
 let x=cartSpot.x,z=cartSpot.z,y=.1,aboard=loading?loading.aboard:progress.has('metApprentice')?cartHolds:cartPlan[0];
 if(a?.type==='ship'){
  y+=.62*(smooth(t,0,.7)-smooth(t,3.2,shipEnd));x=hook.x;z=hook.z;
  if(t>1.95&&loading)aboard=cartPlan[loading.round+1];
  const apex=[x,y+1.25,z];ropes.push([[x,top,z],apex]);
  for(const u of [-1,1])for(const w of [-1,1])ropes.push([apex,[x+u*.45,y+.5,z+w*.85]])
 }
 const rock=(k,px,py,pz)=>putProp(oreParts.rocks[k%4],px,py,pz);
 putProp(oreParts.cart,x,y,z);
 for(let i=0;i<cartHolds;i++){
  const [sx,sy,sz]=slotAt(i);
  if(i<aboard)rock(i,x+sx,y+sy,z+sz);else putProp(oreParts.slot,x+sx,y+.285,z+sz)
 }
 const ground=e=>[21.05+.3*(e%2),.13,.75+.34*e];
 if(a?.type==='load'){
  const times=loadTimes(a.n),down=smooth(t,0,.85)-smooth(t,times.end-.45,times.end),py=top-.62-(top-.62-.98)*down;
  putProp(oreParts.pan,x,py,z);
  const apex=[x,py+.5,z];ropes.push([[x,top,z],apex]);
  for(let j=0;j<3;j++)ropes.push([apex,[x+.35*C(j*2.1),py+.18,z+.35*S(j*2.1)]]);
  for(let i=0;i<a.n;i++){
   const w=i*2.4,q=.19*Math.sqrt((i+.35)/7),from=[x+q*C(w),py+.13+(i>3?.13:0),z+q*S(w)];
   const slot=slotAt(loading.base+i),to=i<a.need?[x+slot[0],y+slot[1],z+slot[2]]:ground(i-a.need);
   const f=smooth(t,times.drop+i*times.each,times.drop+i*times.each+times.fly);
   rock(loading.base+i,...from.map((k,n)=>k+(to[n]-k)*f+(n===1?.3*S(Math.PI*f):0)))
  }
 }
 if(loading?.spilled)for(let e=0;e<loading.spilled;e++)rock(cartHolds+e,...ground(e));
 drawRopes(ropes);
 putProp(oreParts.lever,craneLever.x,.01,craneLever.z);
 if(loading&&!conversationFocus)putProp(oreParts.mark,craneStand.x,.03,craneStand.z);
 for(let i=0;i<6;i++){const w=i*2.4,q=.34*Math.sqrt((i+.4)/6);rock(i,orePile.x+q*C(w),i===5?.33:.12,orePile.z+q*S(w))}
}
