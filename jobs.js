// Island jobs light the beacons. Each job has two halves, and each half turns up one of the island's two relics.
// Only the find flags are saved, so older saves, the 0 / 2 count and the building doors all work as before.
const jobAsks={
 0:{go:'Let’s pack',did:'packed every basket',
  all:'The wind blew both beacon petals in with my peaches. Can you and PAL pack four baskets, three in each? The petals will turn up.',
  half:'One petal is home, and two baskets are packed. Fill the last two to find the other.'},
 2:{go:'Let’s load',did:'filled all three carts',
  all:'Every cart holds eight rocks. Can you and PAL top up three carts with the crane? The cogs will turn up.',
  half:'One cog is back, and the first cart is full. Top up the other two to find the last cog.'},
 3:{go:'Let’s stargaze',did:'walked my telescope around the sky',
  all:'My telescope can catch them. Can you and PAL walk it around the sky? It clicks once every quarter turn.',
  half:'One star is home! Walk the telescope on to the Moon, then once all the way around, to catch the other.'},
 4:{go:'Let’s hop',did:'crossed the ice both ways',
  all:'A shard waits on each bank. Can you and PAL hop over and back? Only some floes hold you. Count by 2s going across, then by 3s coming back.',
  half:'One shard is home! Start on the far bank this time, and count by 3s to come back for the other.'}
};
const half=i=>!lit(i)&&found(i)===1;
const starters={Seller:()=>startPacking(),Apprentice:()=>startLoading(),Astronomer:()=>startGazing(),Attendant:()=>startHopping()};
// What a neighbor asks while their beacon is dark. Afterwards they use their own shorter line.
function jobAsk(i){
 if(lit(i)||found(i)===2)return null;
 return jobAsks[i][half(i)?'half':'all'].replace('PAL',adventureName(team[0].id))
}
// Where a finished job sends the player next: to the door while the beacon is dark, back to the neighbor after.
const jobNext=i=>lit(i)?'Tell '+hostName(i):'Take both '+sites[i][3]+' to '+sites[i][0];
// Follow the job when it is running, or the neighbor who offers it.
function jobGoal(i){
 const p=hosts[i],job=activeJob(p);
 if(job&&found(i)<2)return {Seller:packGoal,Apprentice:craneGoal,Astronomer:scopeGoal,Attendant:hopGoal}[p.id]();
 return {...p,i,task:undefined,help:true,label:'Help '+hostName(i),hint:'They need a hand · Press E to talk'}
}
// ---- A relic turns up. It pops out where the work happened, floats over the trainer, then it is theirs.
// The flag is saved at once, so closing the game here loses nothing.
let relicPop=null;
function reveal(i,total,from){
 if(lit(i)||found(i)>=total)return false;
 while(found(i)<total)mark(relics.find(r=>r.i===i&&!progress.has(r.key)).key);
 if(from)relicPop={i,from,at:clock};
 palCue=clock;
 if(found(i)===2){progress.delete('job:'+hosts[i].id);saveProgress();if(pin===hosts[i].id)pin=null}
 return true
}
// This neighbor's job was done before the beacon needed it.
function handOver(p){
 const i=p.i;mark('talk'+i);reveal(i,2,{x:p.x,y:1,z:p.z});
 talk(p.npc,'You already '+jobAsks[i].did+', so these belong to you: both '+sites[i][3]+'! Take them to '+sites[i][0]+' and light our beacon.',[])
}
const popTime=2.5,blend=(a,b,t)=>a+(b-a)*t;
function popSpot(){
 const q=relicPop;if(!q)return null;
 const t=clock-q.at,a=team[0];if(t<0||t>popTime||!exploring||indoors())return relicPop=null;
 // To the right of the head, clear of the E prompt. In the crane's close shot it floats over the rails instead.
 const over=q.from.hold?{x:q.from.x,y:1.18,z:q.from.z}:{x:a.x+.66*cam.c,y:a.y+2.3,z:a.z-.66*cam.s};
 if(still())return {...over,t,yaw:-cam.angle};
 const up=smooth(t,0,.7),home=smooth(t,2.05,popTime);
 return {t,x:blend(blend(q.from.x,over.x,up),a.x,home),z:blend(blend(q.from.z,over.z,up),a.z,home),
  y:blend(blend(q.from.y,over.y,up)+.5*S(Math.PI*up),a.y+1.1,home)+.03*S(t*5),yaw:-cam.angle+(1-up)*5+.5*S(t*2.2)}
}
let relicMeshes=null;
const relicSize=1.55;
function buildRelics(){
 // A solid cut from one outline. Each level is [radius at an angle, depth, color].
 const big=p=>p.map(v=>v*relicSize),cut=make=>turnMesh(({facet})=>make((A,B,D,c,o)=>facet(big(A),big(B),big(D),c,o)));
 const plate=(facet,n,levels)=>{
  const at=([r,z],j)=>{const t=j*tau/n+Math.PI/2,q=typeof r==='function'?r(t-Math.PI/2):r;return [q*C(t),q*S(t),z]};
  for(let k=0;k<levels.length-1;k++)for(let j=0;j<n;j++){
   const A=at(levels[k],j),B=at(levels[k+1],j),D=at(levels[k+1],j+1),E=at(levels[k],j+1);
   const rise=levels[k][1]-levels[k+1][1],out=[A[0]+B[0]+D[0],A[1]+B[1]+D[1],0].map((v,m)=>m===2?0:v*Math.sign(at(levels[k+1],j).slice(0,2).reduce((s,w)=>s+w*w,0)-A[0]**2-A[1]**2||rise||1));
   // Faces that look forward or back follow their own side of the plate.
   const flat=Math.hypot(A[0]-B[0],A[1]-B[1])>Math.abs(rise)*.9;
   const way=flat?[0,0,Math.sign(levels[k][1]+levels[k+1][1])||1]:k<levels.length/2||levels[k][0]!==levels[0][0]?[A[0]+D[0],A[1]+D[1],0]:[-A[0]-D[0],-A[1]-D[1],0];
   facet(A,B,D,levels[k][2],way);facet(A,D,E,levels[k][2],way)
  }
 };
 const gold=[1,.77,.25],deep=[.83,.5,.13],pale=[1,.9,.55];
 const cog=t=>{const w=((t/tau*8)%1+1)%1,e=Math.min(1,Math.max(0,(.34-Math.abs(w-.5))/.1));return .2+.062*e};
 const star=t=>{const w=((t/tau*5)%1+1)%1,d=Math.abs(w-.5)*2,a=.275,b=.118,T=tau/10;const u=(1-d)*T;return a*b*S(T)/(b*S(T-u)+a*S(u))};
 const bloom=t=>.115+.145*Math.pow(Math.abs(C(t*2.5)),.55);
 const scale=(f,k)=>t=>f(t)*k;
 return {
  2:cut(facet=>plate(facet,80,[[.07,.035,deep],[.085,.06,pale],[.135,.06,deep],[.15,.042,gold],[scale(cog,.93),.05,pale],[cog,.032,deep],[cog,-.032,pale],[scale(cog,.93),-.05,gold],[.15,-.042,deep],[.135,-.06,pale],[.085,-.06,deep],[.07,-.035,deep],[.07,.035,deep]])),
  3:cut(facet=>plate(facet,10,[[.0005,.1,[1,.88,.42]],[star,.016,[.95,.66,.2]],[star,-.016,[1,.88,.42]],[.0005,-.1,gold]])),
  0:cut(facet=>plate(facet,60,[[.0005,.062,[1,.84,.3]],[.05,.05,[1,.72,.2]],[.056,.03,[.95,.45,.6]],[scale(bloom,.6),.04,[1,.72,.82]],[bloom,.07,[1,.86,.9]],[scale(bloom,.97),.045,[.93,.5,.64]],[.0005,-.02,gold]])),
  4:cut(facet=>{
   const ice=[[.2,.6,.98],[.5,.84,1],[.12,.45,.9],[.34,.72,1],[.72,.94,1],[.16,.52,.95]];
   for(const [ox,oy,oz,h,r,lean] of [[0,-.06,0,.36,.088,.02],[-.1,-.1,.03,.23,.06,-.42],[.1,-.1,-.02,.25,.062,.4]]){
    const ring=(y,q)=>Array.from({length:6},(_,j)=>{const t=j*tau/6+.3,x=q*C(t),v=y*C(lean)-0*x;return [ox+x*C(lean)+y*S(lean),oy+v-x*S(lean),oz+q*S(t)]});
    const low=ring(-.12*h,r*.55),mid=ring(.16*h,r),high=ring(.62*h,r*.86),tip=ring(h,0)[0],foot=ring(-.22*h,0)[0];
    for(let j=0;j<6;j++){
     const k=(j+1)%6,out=p=>[p[0]-ox-.5*h*S(lean),0,p[2]-oz];
     facet(foot,low[j],low[k],ice[(j+2)%6],[0,-1,0]);
     for(const [a,b] of [[low,mid],[mid,high]]){facet(a[j],b[j],b[k],ice[j],out(b[j]));facet(a[j],b[k],a[k],ice[j],out(b[j]))}
     facet(high[j],tip,high[k],ice[(j+3)%6],[out(high[j])[0],.05,out(high[j])[2]])
    }
   }
  })
 }
}
function drawRelic(){
 const q=popSpot();if(!q)return;
 relicMeshes??=buildRelics();putTurned(relicMeshes[relicPop.i],q.x,q.y,q.z,q.yaw)
}
const relicHue={0:'255,170,200',2:'255,196,96',3:'206,180,255',4:'150,225,255'};
function drawRelicGlow(){
 const q=popSpot();if(!q)return;
 const [x,y,s]=project(q.x,q.z,q.y+.02);if(!(s>0))return;
 const fade=smooth(q.t,0,.3)*(1-smooth(q.t,popTime-.3,popTime)),hue=relicHue[relicPop.i];
 ctx.save();ctx.globalAlpha=fade;
 for(let j=0;j<8;j++){
  const t=j*tau/8+(still()?.3:q.t*.5),r=s*(.56+.05*S(j*2.3+(still()?0:q.t*3))),d=Math.max(1.6,s*.022);
  ctx.beginPath();ctx.fillStyle='rgba('+(j%2?'255,248,214':hue)+',.95)';ctx.arc(x+r*C(t),y+r*S(t),d,0,tau);ctx.fill()
 }
 ctx.restore()
}
// ---- Help. Two misses on the same step, or Show me, points at the right choice. A miss still costs nothing.
const helping=g=>!!g&&(g.help||(g.miss||0)>=2);
function showMe(){
 if(!exploring||paused||!hopping?.held)return;
 hopping.help=true;$('showMe').blur?.()
}
$('showMe').onclick=showMe;
// The crane counts its empty slots out loud, one number at a time.
function countSlots(){
 if(!loading||!helping(loading)||loading.anim||loading.spilled||!conversationFocus)return;
 ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
 for(let n=loading.aboard;n<cartHolds;n++){
  const k=n-loading.aboard,t=still()?1:smooth(clock-(loading.helpAt||0),.25+k*.32,.5+k*.32);if(t<=0)continue;
  const [sx,sy,sz]=slotAt(n),[x,y,s]=project(cartSpot.x+sx,cartSpot.z+sz,.1+sy+.06);
  ctx.globalAlpha=t;ctx.font='900 '+Math.round(s*.25*(1.35-.35*t))+'px Kanit,system-ui';ctx.lineWidth=s*.05;
  ctx.strokeStyle='#10243e';ctx.strokeText(k+1,x,y);ctx.fillStyle='#ffe06b';ctx.fillText(k+1,x,y)
 }
 ctx.restore()
}
function floeGlow(){
 const g=hopping;if(!helping(g)||!g.held||g.move||g.next||g.done)return;
 const f=floes[floeAt(g.trip,g.step,goodRow(g.trip,g.step))],[x,y,s]=project(f.x,f.z,.24),beat=still()?.6:.5+.5*S(clock*3.4);
 ctx.save();ctx.strokeStyle='#ffe06b';ctx.shadowColor='#ffd34d';ctx.shadowBlur=14+10*beat;ctx.lineWidth=Math.max(4,s*.085);
 ctx.beginPath();ctx.ellipse(x,y,s*.52,s*.52*cam.down+s*.05,0,0,tau);ctx.stroke();
 ctx.globalAlpha=.16+.16*beat;ctx.fillStyle='#ffd34d';ctx.fill();ctx.restore()
}
