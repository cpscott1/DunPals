// Number Hall. Every computer here shows its IP address, and the post box in the middle sends letters to those addresses.
// Two computers show the same one, so a letter flies back and forth between them. The player gives the neighbor's
// computer an address nobody else has.
const hallDoors=[{x:-1,z:1.6},{x:-1,z:-2.15},{x:1,z:-2.15},{x:1,z:1.6}],postBox={x:0,z:.25},hallOthers=[0,1,3],hallNet='10.0.2.';
const deskAt=i=>({x:hallDoors[i].x*4.34,z:hallDoors[i].z+1.12}),signAt=i=>({...(i===2?roomSpots.comp:deskAt(i)),y:1.83});
// Free addresses hang on the stall. Daily visits add a fourth.
const tagSpots=()=>run?.daily?[-4.50,-3.66,-2.82,-1.98].map(x=>({x,z:-3.62})):[-4.35,-3.25,-2.15].map(x=>({x,z:-3.62}));
const hanging=r=>r.bad&&clock-r.bad.at<2.6,mailed=r=>r.stage==='test'||r.stage==='done';
// What the neighbor's computer shows now, and which other computer shows the same.
const mainAddress=r=>{const q=r.puzzle;return mailed(r)?q.tags[q.answer][0]:hanging(r)?q.tags[r.bad.i][0]:q.start};
const sameAs=r=>mailed(r)?-1:hallOthers.find(i=>hallNet+r.puzzle.at[i]===mainAddress(r))??-1;
const lastPart=t=>t.split('.')[3];

// ---- Numbers with real strokes, so they sit on their signs from any side
const digitArc=(x,y,rx,ry,a,b,n=9)=>Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return [x+rx*Math.cos(t),y+ry*Math.sin(t)]}),halfTurn=Math.PI;
const digitLines={
 0:[digitArc(.3,.5,.3,.5,0,2*halfTurn,18)],1:[[[.10,.80],[.34,1],[.34,0]]],2:[[...digitArc(.3,.70,.29,.30,halfTurn*.95,-.45,10),[.02,0],[.60,0]]],
 3:[[...digitArc(.28,.74,.27,.26,halfTurn*.86,-halfTurn*.5,9),...digitArc(.28,.26,.31,.26,halfTurn*.5,-halfTurn*.86,9)]],4:[[[.44,0],[.44,1],[.0,.30],[.62,.30]]],
 5:[[[.55,1],[.10,1],[.06,.56],...digitArc(.27,.32,.31,.32,halfTurn*.62,-halfTurn*.84,11)]],6:[[[.46,1],[.10,.52],...digitArc(.3,.30,.28,.30,halfTurn*.86,-halfTurn*1.14,16)]],
 7:[[[.02,1],[.58,1],[.20,0]]],8:[digitArc(.3,.75,.24,.25,0,2*halfTurn,14),digitArc(.3,.26,.29,.26,0,2*halfTurn,16)],9:[[[.14,0],[.50,.48],...digitArc(.3,.70,.28,.30,-halfTurn*.14,halfTurn*1.86,16)]]
};
const digitWide=c=>c==='.'?.32:.80;
function digits(raw,text,x,y,z,h,col='#ffffff',thick=.17){
 const n=[...text],w=n.reduce((s,c)=>s+digitWide(c),0)*h-.2*h;let u=x-w/2;
 for(const c of n){
  const at=p=>[u+p[0]*h,y+(p[1]-.5)*h,z],t=thick*h/2,dot=p=>{const [a,b]=at(p);for(let i=0;i<8;i++){const q=i*tau/8,s=q+tau/8;raw.tri([a,b,z],[a+t*C(q),b+t*S(q),z],[a+t*C(s),b+t*S(s),z],col)}};
  if(c==='.')dot([.06,.07]);else for(const line of digitLines[c]||[])for(let i=0;i<line.length;i++){dot(line[i]);if(!i)continue;const [a,b]=at(line[i-1]),[c,d]=at(line[i]),l=Math.hypot(c-a,d-b)||1,k=-(d-b)/l*t,m=(c-a)/l*t;raw.quad([a+k,b+m,z],[c+k,d+m,z],[c-k,d-m,z],[a-k,b-m,z],col)}
  u+=digitWide(c)*h
 }
}
// An address board. The part every computer here shares is small, and this computer's own number is big. Red means trouble.
const addressBoard=(n,bad,w=.84,docked=false)=>raw=>{
 const {box,material}=vaultParts(raw),k=n.split('.'),big=k.pop(),net=k.join('.')+'.',h=.60,tint=bad?'#d2453a':'#2f7fe0',m=w/.84;
 if(docked)for(const s of [-1,1])box(s*.33,-h/2-.06,0,.10,.09,.09,'#c98f45');else for(const s of [-1,1])box(s*.26,h/2-.01,0,.03,.13,.03,'#ffdb8c');
 box(0,-h/2,0,w,h,.075,'#8a5238');for(const f of [-1,1]){box(0,-h/2+.045,f*.026,w-.09,h-.09,.05,'#ffe9bd');material(15);box(0,-h/2+.075,f*.034,w-.15,h-.15,.05,tint);material(0);for(const s of [-1,1])for(const t of [-1,1])box(s*(w/2-.045),t*(h/2-.045)-.018,f*.03,.036,.036,.04,'#ffdb8c')}
 material(15);digits(raw,net,0,.172,.062,(net.length>9?.088:.118)*Math.min(1.1,m));digits(raw,big,0,-.092,.062,.235,'#ffe27a');material(0)
};
const boardMesh=(n,bad=false)=>placeMesh('board'+n+bad,addressBoard(n,bad));
// The board on a computer is part of it: as wide as the screen, centered on it, and leaned the same way. Computers in this
// room face straight ahead, so the two always line up.
const screenLean=.13,screenAt={y:1.12,z:-.04,top:.715};
function screenBoard(n,bad){
 const key='desk'+n+bad;if(placeMeshes.has(key))return placeMesh(key);
 const v=makeLand(addressBoard(n,bad,.98,true)),c=C(screenLean),s=S(screenLean);
 for(let i=0;i<v.length;i+=7){const y=v[i+1]+screenAt.top,z=v[i+2];v[i+1]=screenAt.y+y*c+z*s;v[i+2]=screenAt.z+z*c-y*s}
 return placeMesh(key,v)
}

// ---- Letters
const letterMesh=(text,flap,lean)=>raw=>{
 const put=(x,y,z)=>[x*C(lean)-y*S(lean),x*S(lean)+y*C(lean),z],q=(a,b,c,d,col)=>raw.quad(put(...a),put(...b),put(...c),put(...d),col),t=(a,b,c,col)=>raw.tri(put(...a),put(...b),put(...c),col),w=.27,h=.18;
 raw.material(0);q([-w,-h,-.03],[w,-h,-.03],[w,h,-.03],[-w,h,-.03],'#d9c79a');for(const [a,b] of [[[-w,-h],[w,-h]],[[w,-h],[w,h]],[[w,h],[-w,h]],[[-w,h],[-w,-h]]])q([...a,-.03],[...b,-.03],[...b,.03],[...a,.03],'#e9d9ae');
 raw.material(15);q([-w,-h,.03],[w,-h,.03],[w,h,.03],[-w,h,.03],'#fffaf0');t([-w,h,.034],[w,h,.034],[0,.015,.034],'#ecdcb2');t([-w+.03,h-.008,.037],[w-.03,h-.008,.037],[0,.042,.037],'#fffdf6');
 if(text){q([-.13,-h+.02,.040],[.13,-h+.02,.040],[.13,.035,.040],[-.13,.035,.040],'#2f7fe0');const flat=(a,b,c,d)=>raw.quad(put(...a),put(...b),put(...c),put(...d),'#ffffff');digits({quad:(a,b,c,d)=>flat(a,b,c,d),tri:(a,b,c)=>t(a,b,c,'#ffffff')},text,0,-.062,.045,.135)}
 else for(let i=0;i<5;i++){const a=i*tau/5,b=a+tau/5;t([0,.005,.045],[.045*C(a),.005+.045*S(a),.045],[.045*C(b),.005+.045*S(b),.045],'#e2574a')}
 // Soft wings: four round feathers a side, the front ones brightest.
 for(const s of [-1,1])for(let i=3;i>=0;i--){const a=.42+flap*.75-i*.34,l=.40-.055*i,wide=.062,x=s*(w-.03),y=.055-i*.034,z=-.006-i*.007,c=C(a),d=S(a),at=(u,v)=>[x+s*(u*c-v*d),y+u*d+v*c,z-.05*u],edge=[[0,wide*.55],[l*.35,wide],[l*.72,wide*1.05],[l*.93,wide*.62],[l,0],[l*.93,-wide*.62],[l*.72,-wide*.95],[l*.35,-wide*.8],[0,-wide*.5]],col=['#ffffff','#f1f7ff','#dfeafb','#cbdaf3'][i];
  for(let j=0;j+1<edge.length;j++)t(at(l*.4,0),at(...edge[j]),at(...edge[j+1]),j<4?col:['#e6effc','#d9e6f8','#c6d6ef','#b3c6e6'][i])}
 raw.material(0)
};
let hallMail=[];
const mainFront={x:2.62,y:1.22,z:-2.35},mainSlot={x:3.1,y:1.12,z:-2.85};
// Where each letter is right now. One with two matching addresses flies back and forth and cannot land.
function mailNow(r){
 const q=r.puzzle,top={x:postBox.x,y:1.75,z:postBox.z},list=[],go=(a,b,u,h=1.0)=>{const f=u*u*(3-2*u);return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f+h*S(Math.PI*u),z:a.z+(b.z-a.z)*f}};
 const front=i=>i===2?mainFront:{x:hallDoors[i].x*3.72,y:1.22,z:hallDoors[i].z+1.75},slot=i=>i===2?mainSlot:{x:deskAt(i).x,y:1.12,z:deskAt(i).z+.2},twin=sameAs(r),number=i=>i===2?lastPart(mainAddress(r)):String(q.at[i]);
 if(!still())for(let j=0;j<4;j++){const i=(j+1)%4,t=(clock*.9+j*1.55)%6.2;if(i===twin||i===2&&!(mailed(r)&&clock-r.fixedAt>4)||t>1.9)continue;const u=t/1.9,p=u<.75?go(top,front(i),u/.75):go(front(i),slot(i),(u-.75)/.25,0);list.push({...p,text:number(i),lean:-hallDoors[i].x*.2*S(Math.PI*u)})}
 const t0=mailed(r)?r.fixedAt:hanging(r)?r.bad.at:null,t=t0===null?clock%7:clock-t0,text=twin>=0||mailed(r)?number(2):'';let p=mainFront,mood='',lean=0;
 if(mailed(r)){if(t>1.9)return list;p=still()?mainSlot:t<1?go(top,mainFront,t):go(mainFront,mainSlot,Math.min(1,(t-1)/.5),0)}
 else if(still())mood='?';
 else if(twin>=0){const o=front(twin),end=hanging(r)?9:6.1;if(t<.9)p=go(top,mainFront,t/.9);else if(t<end){const g=(t-.9)*1.9,u=.5-.5*C(g);p={x:mainFront.x+(o.x-mainFront.x)*u,y:1.22+.75*S(Math.PI*u),z:mainFront.z+(o.z-mainFront.z)*u};mood='?';lean=.22*S(g*2)}else p=go({...mainFront},{x:1,y:3.7,z:-1.4},Math.min(1,(t-end)/.9),.2)}
 else{const u=t/(hanging(r)?2.6:7);p=u<.32?go(top,mainFront,u/.32):u<.66?{...mainFront,x:mainFront.x+.05*S(t*20),y:mainFront.y+.05*S(t*5)}:go(mainFront,{x:1,y:3.7,z:-1.4},(u-.66)/.34,.2);mood=u>.32&&u<.9?'?':'';lean=mood?.16*S(t*13):0;if(u>.98)return list}
 if(!speaking)list.push({...p,text,mood,lean});return list
}
function drawHall(r,z,low){
 const twin=sameAs(r),n=mainAddress(r),lost=!mailed(r);
 for(let i=0;i<4;i++){
  const h=hallDoors[i];drawPlace(placeMesh('house'+i,fromKit([['hall'+i,0,0,h.z,0,h.x<0?1:0]])),0,0,z);if(i===2)continue;
  const p=deskAt(i);drawPlace(screenBoard(hallNet+r.puzzle.at[i],i===twin),p.x,.02-deskSink(),z+p.z)
 }
 if(low<2.6)drawPlace(placeMesh('hallThings',fromKit([['mailpost',postBox.x,0,postBox.z],['signstall']],roomHue.number)),0,-low,z);
 hallMail=[];if(low>.1)return;
 const pop=!still()&&(hanging(r)||mailed(r))?Math.max(0,1-(clock-(mailed(r)?r.fixedAt:r.bad.at))/.35):0;
 drawPlace(screenBoard(n,lost),roomSpots.comp.x,.02+.4*pop*pop,z+roomSpots.comp.z);
 if(!mailed(r))tagSpots().forEach((p,i)=>{if(i!==r.held&&!(r.bad?.i===i&&hanging(r)))drawPlace(boardMesh(r.puzzle.tags[i][0]),p.x,1.46,z-3.86)});
 hallMail=mailNow(r);hallMail.forEach((m,i)=>{const flap=still()?.35:S(clock*17+i*2);drawPlace(liveMesh('letter'+i,letterMesh(m.text,flap,m.lean)),m.x,m.y,z+m.z)})
}
function drawHallMarks(r,z){
 for(const m of hallMail){
  if(!m.mood)continue;const [x,y,s]=project(m.x,z+m.z,m.y+.42);if(!(s>0))continue;ctx.save();ctx.font='900 '+Math.round(Math.max(20,.36*s))+'px Kanit,system-ui';ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=6;ctx.strokeStyle='#14304d';ctx.fillStyle='#ffd12b';ctx.strokeText(m.mood,x,y);ctx.fillText(m.mood,x,y);ctx.restore()
 }
 for(let i=0;i<4;i++){const h=hallDoors[i];glowAt(h.x*4.6,z+h.z,1.0,1.5,'255,205,120',.22)}
 if(mailed(r)&&clock-r.fixedAt<2.8&&!still()){const t=clock-r.fixedAt-1.3;if(t>0)glowAt(mainSlot.x,z+mainSlot.z,1.2,2.2,'140,255,225',.9*(1-t/1.5))}
 if(mailed(r)||wildHere(r))return;
 const twin=sameAs(r),main=signAt(2),c=vaultSpot(roomSpots.comp,r.k),by=distance(team[0],c)<1.9;
 if(twin>=0){const p=signAt(twin);vaultSign(['Same IP address!'],p.x,z+p.z,p.y+.70,{size:14,back:'#b2342b',tint:'#ffffff'});if(!by)vaultSign(['Same IP address!'],main.x,z+main.z,main.y+.70,{size:14,back:'#b2342b',tint:'#ffffff'})}
 if(r.stage==='fix'&&!hanging(r)){if(!by&&!pan)vaultSign([npcName(r.who).split(' ').pop()+'’s computer'],c.x,z+roomSpots.comp.z+.75,.16,{size:12,back:'#14304de6',tint:'#ffe27a'});if(!run.daily&&!tagSpots().some(p=>distance(team[0],vaultSpot(p,r.k))<1.25))vaultSign(['IP addresses'],-3.25,z-3.7,2.42,{size:14,back:'#14304de6',tint:'#ffe27a'})}
}
// The paving runs in rings around the post box, with a stone walk along the houses.
const hallFloor=raw=>{
 const {quad,box}=vaultParts(raw),tone=['#6f83ab','#7a8eb6','#6579a2','#8397bd'],P=postBox;
 quad([-4.12,.008,-4.45],[4.12,.008,-4.45],[4.12,.008,4.8],[-4.12,.008,4.8],'#46567f');
 const inside=p=>Math.abs(p[0])<4.10&&p[2]>-4.42&&p[2]<4.79,clip=p=>[Math.max(-4.10,Math.min(4.10,p[0])),p[1],Math.max(-4.42,Math.min(4.79,p[2]))];
 for(let j=0,r=.72;r<7.2;j++,r+=.52){const n=Math.max(8,Math.round(tau*r/.80));for(let i=0;i<n;i++){const g=.022/r,a=(i+(j%2)*.5)*tau/n+g,b=(i+1+(j%2)*.5)*tau/n-g,at=(q,t)=>[P.x+q*C(t),.013,P.z+q*S(t)],c=[at(r,a),at(r,b),at(r+.485,b),at(r+.485,a)];if(!c.some(inside))continue;const col=j===0?['#d8953f','#c98f45'][i%2]:j===3?['#2f6fb8','#3a7fcb'][i%2]:tone[(i*7+j*3)%4];quad(...c.map(clip),col)}}
};
// The camera shows the two computers that matter, and the player steps aside.
function watchMail(r){
 if(still())return;const a=team[0],twin=sameAs(r),home={x:a.x,z:a.z,focus:1.12,dist:8.9},side=vaultSpot({x:1.35,z:-1.55},r.k),m=roomSpots.comp;
 const o=twin>=0?deskAt(twin):null,close=o?{...vaultSpot({x:Math.min(1.3,(m.x+o.x)/2),z:(m.z+o.z)/2+.3},r.k),focus:1.2,dist:5.4+.62*Math.hypot(m.x-o.x,m.z-o.z)}:{...vaultSpot({x:m.x-.7,z:m.z+.6},r.k),focus:1.35,dist:5.2};
 pan={at:clock,time:2.7,rate:.75,aside:side,face:2.45,stops:[home,close,close,{...home,x:side.x,z:side.z}]};keys.clear()
}
