// Mr. Cam's Workshop, inside. One small room, one steady view and one job at a time.
// A runner leads from the door to the portal. Every machine has its own colour and picture, and waits under a
// dust sheet until Mr. Cam needs it. Shelves fill with thank-you gifts as neighbors come back online.
const shopRoom={w:4.75,back:-2.35,front:3.45,h:2.95};
const shopInk={plaster:'#ecd9b0',low:'#d8bd8c',oak:'#8f5535',deep:'#5b3425',brass:'#dda047',rim:'#ffe09a',teal:'#23797c',cream:'#fff1cf',night:'#1d2a4a'};
const stationLook={hatch:['#e8833a','gear','Cog’s Hatch'],shield:['#4a7ff0','shield','Shield Bench'],desk:['#f2b632','bell','Help Desk'],vault:['#2fc7b4','swirl','Portal']};
const inShop=()=>indoors()&&!inVault();

// ---- Which machine matters now
const nextSeal=()=>seals().find(s=>!s[2])?.[0];
const stationOpen=k=>k==='vault'||vaultCleared()||!!seals().find(s=>s[0]===k)?.[2]||signalOff()&&nextSeal()===k;
const sheetUp={hatch:null,shield:null,desk:null};let greet=null;
function resetShop(){for(const k in sheetUp)sheetUp[k]=stationOpen(k)?1:0;greet=null}

// ---- The room
const shopWalls=raw=>{
 const parts=vaultParts(raw),{box,quad,lathe,material,gear,halo}=parts,k=shopInk,{w:W,back:Z,front:F,h:H}=shopRoom;
 material(34);quad([-W,.001,Z],[W,.001,Z],[W,.001,F],[-W,.001,F],'#ffffff');material(0);
 // Back wall: warm plaster above, oak panels below, one brass rail between them.
 quad([-W,.9,Z],[W,.9,Z],[W,H,Z],[-W,H,Z],k.plaster);box(0,0,Z+.05,W*2,.92,.1,k.oak);box(0,.9,Z+.08,W*2,.07,.18,k.brass);box(0,0,Z+.12,W*2,.14,.1,k.deep);
 for(let i=0;i<11;i++){const x=-W+.43+i*(W*2-.86)/10;box(x,.2,Z+.115,.66,.58,.035,'#a5673f');box(x,.26,Z+.14,.54,.46,.02,'#935838')}
 for(const x of [-W+.12,-1.86,1.86,W-.12])box(x,.95,Z+.07,.2,H-.95,.16,k.oak);
 box(0,H-.02,Z+.02,W*2+.5,.2,.42,k.deep);box(0,H-.08,Z+.12,W*2,.07,.3,k.brass);
 // Side walls with two round-topped windows each.
 for(const s of [-1,1]){
  const x=s*W,face=x-s*.001,L=F-Z;quad([face,.9,s>0?Z:F],[face,.9,s>0?F:Z],[face,H,s>0?F:Z],[face,H,s>0?Z:F],k.low);
  box(x+s*.12,0,(Z+F)/2,.24,H,L,k.deep);box(x-s*.05,0,(Z+F)/2,.1,.92,L,k.oak);box(x-s*.08,.9,(Z+F)/2,.18,.07,L,k.brass);box(x+s*.06,H-.02,(Z+F)/2,.42,.2,L+.3,k.deep);
  for(const z of [-.95,1.75]){
   box(x-s*.05,1.14,z,.12,1.12,1.16,k.oak);material(15);box(x-s*.115,1.22,z,.02,.96,.98,'#ffdf9c');material(0);
   box(x-s*.13,1.21,z,.04,.98,.055,k.oak);box(x-s*.13,1.68,z,.04,.055,1.0,k.oak);box(x-s*.14,1.08,z,.2,.07,1.3,k.brass)
  }
 }
 // The front edge of the room, with a gap where the door is.
 for(const s of [-1,1]){box(s*(W/2+.47),0,F+.08,W-.7,.2,.2,k.deep);box(s*(W/2+.47),.2,F+.08,W-.7,.04,.24,k.brass)}
 // A runner carries the eye from the door to the portal. Its arrows point the way.
 box(0,.002,2.25,1.32,.012,2.3,'#1f6b6e');for(const s of [-1,1])box(s*.6,.004,2.25,.07,.014,2.3,k.rim);
 for(let i=0;i<4;i++){const z=1.42+i*.5;for(const s of [-1,1])quad([0,.02,z],[s*.3,.02,z+.22],[s*.3,.02,z+.36],[0,.02,z+.14],k.cream)}
 box(0,0,F-.22,1.55,.03,.44,'#7c3b32');box(0,.005,F-.22,1.4,.031,.3,'#d08c45');
 // One shelf of jars. Enough to feel lived in, not enough to look busy.
 box(4.0,1.92,Z+.2,.92,.05,.3,k.oak);for(const [x,c,h] of [[-.32,'#e8833a',.2],[-.08,'#4a7ff0',.26],[.16,'#5bbf7a',.18],[.36,'#f2b632',.24]])lathe(4.0+x,1.97,Z+.2,[[.085,0],[.095,h*.75],[.06,h*.88],[.065,h],[0,h+.01]],[c,c,k.cream,k.brass],10);
 // A plant by the door.
 lathe(-4.18,0,2.95,[[.2,0],[.27,.34],[.3,.36],[.28,.4],[0,.38]],['#c4603f','#e08a5a','#c4603f','#4a2f24'],14);
 for(let i=0;i<9;i++){const a=i*2.4,r=.18+.035*i,y=.62+.05*((i*4)%7);quad([-4.18,.38,2.95],[-4.18+r*C(a-.35),y,2.95+r*S(a-.35)],[-4.18+(r+.17)*C(a),y+.2,2.95+(r+.17)*S(a)],[-4.18+r*C(a+.35),y,2.95+r*S(a+.35)],i%2?'#3f9b5c':'#62b96b')}
 // The thank-you shelf along the right wall.
 box(4.28,0,1.35,.62,.1,2.5,k.deep);box(4.28,.1,1.35,.54,.46,2.4,k.teal);box(4.28,.56,1.35,.68,.07,2.56,k.oak);box(3.95,.57,1.35,.04,.05,2.56,k.brass);
 for(let i=0;i<4;i++){const z=.42+i*.62;box(4.0,.17,z,.03,.32,.46,'#2f9390');lathe(4.26,.63,z,[[.19,0],[.19,.03],[.16,.05],[0,.051]],[k.brass,k.rim,k.cream],16)}
};
// The portal, its steps and lamps.
const shopExtras=raw=>{
 const parts=vaultParts(raw),{quad,ring,lathe,line}=parts,k=vaultInk,p=shopSpots.portal;
 lathe(p.x,0,p.z+.42,[[2.0,0],[2.0,.035],[1.94,.05],[0,.051]],[k.brass,k.brass,k.low],44);
 ring(p.x,.056,p.z+.42,1.84,.06,k.brass,48);for(let i=0;i<20;i++){const a=i*tau/20,at=(q,t)=>[p.x+q*C(t),.057,p.z+.42+q*S(t)];quad(at(1.78,a+.03),at(1.78,a+.26),at(1.5,a+.26),at(1.5,a+.03),i%2?k.stone:k.cap)}
 portalFrame(parts,p.x,p.z,1.08);
 line([[p.x-1.2,.062,p.z+.95],[p.x-.75,.062,p.z+1.4],[p.x+.75,.062,p.z+1.4],[p.x+1.2,.062,p.z+.95]],0,1,.05);
 for(const s of [-1,1])lampPost(parts,p.x+s*1.72,p.z+.12,1.45)
};
// Each machine stands on its own coloured mat with a big picture sign behind it.
const stationMat=key=>raw=>{
 const {box,lathe}=vaultParts(raw),[col]=stationLook[key],k=shopInk;
 if(key==='hatch'){lathe(0,0,0,[[1.18,0],[1.18,.012],[1.08,.014],[0,.015]],[col,k.cream,'#40506e'],40);return}
 box(0,.002,.78,1.9,.012,1.0,col);box(0,.004,.78,1.72,.013,.82,key==='desk'?'#fff0c4':'#dbe7ff');box(0,.006,.78,1.6,.014,.7,col)
};
const helpDesk=raw=>{
 const {box,lathe}=vaultParts(raw),k=shopInk;
 // A chunky counter with a striped front, like a market stand.
 box(0,0,0,1.98,.1,.62,k.deep);box(0,.1,0,1.9,.72,.54,'#d9912f');for(let i=0;i<7;i++)box(-.81+i*.27,.12,.275,.135,.68,.02,i%2?'#fff0c4':'#f2b632');
 box(0,.82,.02,2.1,.09,.76,k.oak);box(0,.83,.4,2.1,.05,.03,k.brass);
 lathe(-.62,.91,.12,[[.17,0],[.17,.03],[.155,.06],[.12,.15],[.03,.2],[.03,.23],[0,.245]],[k.night,k.rim,k.brass,k.rim],16);
 for(let i=0;i<4;i++)box(-.12+.012*(i%2),.91+i*.013,.12,.34,.011,.24,i%2?k.cream:'#f3d49a')
};
const wallSign=key=>raw=>{
 const {box,lathe,gear,quad,material}=vaultParts(raw),[col,icon]=stationLook[key],k=shopInk,z=.0;
 const disc=(r,d,c)=>{const n=28;for(let i=0;i<n;i++){const a=i*tau/n,b=(i+1)*tau/n;raw.tri([0,0,d],[r*C(a),r*S(a),d],[r*C(b),r*S(b),d],c);quad([r*C(a),r*S(a),d],[r*C(b),r*S(b),d],[r*C(b),r*S(b),0],[r*C(a),r*S(a),0],k.deep)}};
 disc(.44,.06,k.rim);disc(.39,.08,col);
 const poly=(pts,d,c)=>{const m=pts.reduce((q,p)=>[q[0]+p[0]/pts.length,q[1]+p[1]/pts.length],[0,0]);pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length];raw.tri([...m,d],[...p,d],[...q,d],c)})};
 if(icon==='gear'){gear(0,0,.06,.27,8,k.cream,k.cream)}
 if(icon==='shield'){poly([[-.21,.2],[0,.26],[.21,.2],[.2,-.03],[.12,-.17],[0,-.27],[-.12,-.17],[-.2,-.03]],.1,k.cream);poly([[-.12,.12],[0,.16],[0,-.16],[-.08,-.1],[-.12,-.01]],.115,'#8fb1ff')}
 if(icon==='bell'){poly([[-.24,-.12],[-.18,-.05],[-.15,.1],[-.06,.2],[.06,.2],[.15,.1],[.18,-.05],[.24,-.12]],.1,k.cream);poly(Array.from({length:10},(_,i)=>[.065*C(i*tau/10),-.18+.06*S(i*tau/10)]),.1,k.cream);poly(Array.from({length:10},(_,i)=>[.045*C(i*tau/10),.23+.045*S(i*tau/10)]),.1,k.cream)}
};
// A soft cotton sheet with a wavy hem.
const dustSheet=(w,d,h,round)=>raw=>{
 const n=72,rows=round?[[0,1,0],[.35,.97,0],[.7,.86,0],[.9,.62,.01],[.99,.2,.025],[1.05,.04,.04]]:[[.0,1,0],[.46,.99,0],[.72,.94,0],[.84,.84,.01],[.93,.45,.03],[1.06,.03,.055]],at=(r,i)=>{const [q,y,wave]=rows[r],a=i*tau/n,e=round?1:.6,c=Math.sign(C(a))*Math.abs(C(a))**e,s=Math.sign(S(a))*Math.abs(S(a))**e,f=1+wave*S(a*9+r);return [q*f*w/2*c,h*y+(r<3?.025*S(a*3+r):0),q*f*d/2*s]};
 for(let r=0;r+1<rows.length;r++)for(let i=0;i<n;i++){const fold=.5+.5*S(i*tau/n*9+r*.6),v=r<2?250:Math.round(222+26*fold-(r===4?10:0));raw.quad(at(r+1,i),at(r+1,(i+1)%n),at(r,(i+1)%n),at(r,i),'#'+[v,v-7,v-24].map(q=>Math.max(0,q).toString(16).padStart(2,'0')).join(''))}
};
const sheetSize={hatch:[2.06,2.06,.42],shield:[2.05,1.15,2.02],desk:[2.3,1.05,1.42]};
// Thank-you gifts: the stray plug, a house number, a name stone and the little antenna.
const giftMesh=i=>raw=>{
 const {box,lathe,tube}=vaultParts(raw),k=shopInk;
 if(i===0){box(0,.0,0,.34,.24,.24,k.cream);box(.2,.04,0,.1,.16,.17,'#e8833a');for(const s of [-1,1])box(-.22,.09,s*.06,.14,.05,.035,k.brass);box(-.02,.06,.122,.16,.12,.008,'#9a5fe0')}
 if(i===1){box(0,0,0,.09,.34,.09,k.oak);box(0,.22,.03,.44,.26,.06,k.brass);box(0,.25,.065,.37,.2,.02,k.night);for(const x of [-.09,.0,.1])box(x,.29,.08,.045,.12,.01,k.cream)}
 if(i===2){box(0,0,0,.36,.08,.2,k.night);box(0,.08,0,.3,.4,.13,'#93a4cc');box(0,.2,.07,.2,.05,.01,k.night);box(0,.3,.07,.2,.05,.01,k.night)}
 if(i===3){box(0,0,0,.34,.16,.24,'#6b57a6');box(0,.05,.122,.2,.06,.008,k.rim);tube([[0,.16,0],[0,.5,0]],.018,k.brass);for(const [y,r] of [[.32,.16],[.42,.11]])tube([[-r,y,0],[r,y,0]],.014,k.brass);lathe(0,.5,0,[[.001,0],[.045,.03],[.045,.07],[0,.09]],'#ff7be5',10)}
};
function drawShopRoom(){
 const at=[shopAt.x,0,shopAt.z],put=(mesh,p,y=0,z=0)=>drawPlace(mesh,at[0]+p.x,y,at[2]+p.z+z);
 drawPlace(placeMesh('shop',shopWalls),...at);drawPlace(placeMesh('shopExtras',shopExtras),...at,1);
 drawPlace(placeMesh('shopBench',raw=>{const s=shopSize,dz=2.16,m=q=>[q[0]*s,q[1]*s,(q[2]+dz)*s];lab.build.shield({...raw,box:(x,y,z,w,h,d,...r)=>raw.box(x*s,y*s,(z+dz)*s,w*s,h*s,d*s,...r),drum:(x,y,z,a,b,h,...r)=>raw.drum(x*s,y*s,(z+dz)*s,a*s,b*s,h*s,...r),ring:(x,y,z,r,w,...o)=>raw.ring(x*s,y*s,(z+dz)*s,r*s,w*s,...o),halo:(x,y,z,r,...o)=>raw.halo(x*s,y*s,(z+dz)*s,r*s,...o),pool:(x,z,r,...o)=>raw.pool(x*s,(z+dz)*s,r*s,...o),tri:(a,b,c,...o)=>raw.tri(m(a),m(b),m(c),...o),quad:(a,b,c,d,...o)=>raw.quad(m(a),m(b),m(c),m(d),...o)})}),at[0]+shopSpots.shield.x,0,at[2]+shopSpots.shield.z);
 put(placeMesh('helpDesk',helpDesk),shopSpots.desk);
 for(const key of ['hatch','shield','desk']){
  const p=shopSpots[key],up=sheetUp[key]??1,[w,d,h]=sheetSize[key];
  put(placeMesh('mat-'+key,stationMat(key)),p);if(key!=='hatch')put(placeMesh('sign-'+key,wallSign(key)),{x:p.x,z:shopRoom.back+.02},2.36);
  if(up<1)put(placeMesh('sheet-'+key,dustSheet(w,d,h,key==='hatch')),p,3.6*up*up,key==='hatch'?0:.02)
 }
 const gifts=callDone();for(let i=0;i<gifts;i++)drawPlace(placeMesh('gift'+i,giftMesh(i),1.3),at[0]+4.26,.68,at[2]+.42+i*.62);
 const shut=closing?Math.min(1,(clock-closing.at)/(still()?.3:2.3)):vaultCleared()?1:0;
 drawPlace(placeMesh('shopGlass',portalGlass(0,1.42,shopSpots.portal.z+.02,1.05,0)),...at,0,Math.max(.05,1-shut*shut));
 seals().forEach(([,,on],i)=>{const a=(152-i*41.3)*Math.PI/180;drawPlace(placeMesh('seal'+(on?1:0),sealMesh(on)),at[0]+1.27*C(a),1.42+1.27*S(a),at[2]+shopSpots.portal.z+.2)})
}

// ---- Mr. Cam walks over to say hello, and goes back to his spot afterward.
function stepShop(dt){
 for(const key in sheetUp){
  const goal=stationOpen(key)?1:0;if(sheetUp[key]===null||still()&&!speaking)sheetUp[key]=goal;
  else if(goal&&sheetUp[key]<1&&!speaking){if(!sheetUp[key])gameSound('gust');sheetUp[key]=Math.min(1,sheetUp[key]+dt/.75);if(sheetUp[key]===1)gameSound('chest')}
 }
 const a=team[0],c=camGuide,home=shopSpot(shopSpots.cam),walk=(x,z,speed)=>{const dx=x-c.x,dz=z-c.z,d=Math.hypot(dx,dz);if(d<.04){c.walk=(c.walk||0)*.7;return true}const go=Math.min(d,speed*dt);c.x+=dx/d*go;c.z+=dz/d*go;c.yaw+=Math.atan2(S(Math.atan2(dx,dz)-c.yaw),C(Math.atan2(dx,dz)-c.yaw))*(1-Math.exp(-dt*12));c.stride=(c.stride||0)+go*3.4;c.walk=(c.walk||0)+(1-(c.walk||0))*(1-Math.exp(-dt*9));return false};
 if(greet){
  keys.clear();const t=clock-greet.at;a.yaw+=Math.atan2(S(Math.atan2(c.x-a.x,c.z-a.z)-a.yaw),C(Math.atan2(c.x-a.x,c.z-a.z)-a.yaw))*(1-Math.exp(-dt*8));
  if(t<(still()?.3:.7))return;
  if(still()||walk(a.x+.42,a.z-1.02,2.3)||t>3.2){c.walk=0;c.yaw=Math.atan2(a.x-c.x,a.z-c.z);greet=null;tellVault()}
  return
 }
 if(speaking||closing)return;
 if(distance(c,home)>.05){if(distance(a,c)>.7)walk(home.x,home.z,1.5)}else{c.walk=0;const y=distance(a,c)<3?Math.atan2(a.x-c.x,a.z-c.z):-.35;c.yaw+=Math.atan2(S(y-c.yaw),C(y-c.yaw))*(1-Math.exp(-dt*5))}
}

// ---- Pictures instead of words
function stationIcon(kind,x,y,r,tint='#fff1cf'){
 ctx.save();ctx.translate?.(x,y);ctx.fillStyle=tint;ctx.strokeStyle=tint;ctx.beginPath();
 if(kind==='gear'){for(let i=0;i<32;i++){const a=i*tau/32,q=i%4<2?r:r*.74;ctx.lineTo(q*C(a),q*S(a))}ctx.closePath();ctx.arc(0,0,r*.32,0,tau,true);ctx.fill()}
 else if(kind==='shield'){ctx.moveTo(-.8*r,-.75*r);ctx.lineTo(0,-r);ctx.lineTo(.8*r,-.75*r);ctx.quadraticCurveTo?.(.85*r,.45*r,0,r);ctx.quadraticCurveTo?.(-.85*r,.45*r,-.8*r,-.75*r);ctx.fill()}
 else if(kind==='bell'){ctx.moveTo(-.95*r,.5*r);ctx.quadraticCurveTo?.(-.55*r,.3*r,-.6*r,-.2*r);ctx.quadraticCurveTo?.(-.5*r,-.85*r,0,-.85*r);ctx.quadraticCurveTo?.(.5*r,-.85*r,.6*r,-.2*r);ctx.quadraticCurveTo?.(.55*r,.3*r,.95*r,.5*r);ctx.closePath();ctx.fill();ctx.beginPath();ctx.arc(0,.72*r,.24*r,0,tau);ctx.fill()}
 else{ctx.lineWidth=r*.28;ctx.lineCap='round';for(let i=0;i<=26;i++){const a=i*.42,q=r*(.08+.034*i);ctx.lineTo(q*C(a),q*S(a))}ctx.stroke()}
 ctx.restore()
}
function drawShopMarks(){
 const a=team[0],t=still()?0:clock,s=k=>shopSpot(shopSpots[k]),p=s('portal'),live=closing?Math.max(0,1-(clock-closing.at)/2.3):vaultCleared()?0:1;
 glowAt(p.x,p.z,1.42,2.1,'120,255,235',(.5+.1*S(t*1.7))*live);
 seals().forEach(([,,on],i)=>{if(on){const g=(152-i*41.3)*Math.PI/180;glowAt(p.x+1.27*C(g),p.z+.2,1.42+1.27*S(g),.5,'255,214,90',.8)}});for(const e of [-1,1])glowAt(p.x+e*1.72,p.z+.12,1.6,.8,'255,205,120',.6);
 for(const key in sheetUp){const f=sheetUp[key];if(f>0&&f<1&&!still()){const q=s(key);for(let i=0;i<12;i++){const g=i*tau/12,[x,y,u]=project(q.x+C(g)*(.5+f),q.z+S(g)*(.4+.6*f),.15+f*.5);if(u>0)ellipse(x,y,u*.13*(1-f*.5),u*.1*(1-f*.5),'rgba(255,246,222,'+.7*(1-f)+')')}}}
 // An alert bubble says who wants to talk before any words appear.
 if(greet){const f=Math.min(1,(clock-greet.at)/.16),[x,y,u]=project(camGuide.x,camGuide.z,2.05+(still()?0:.12*Math.abs(S((clock-greet.at)*7))*Math.exp(-(clock-greet.at)*2)));if(u>0){const r=Math.min(30,u*.26)*f;ctx.save();ctx.fillStyle='#fff';ctx.strokeStyle='#14304d';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();ctx.stroke();ctx.fillStyle='#e2574a';ctx.font='900 '+Math.round(r*1.45)+'px Kanit,system-ui';ctx.textAlign='center';ctx.fillText('!',x,y+r*.52);ctx.restore()}}
}
// The panel answers one question at a time: who still needs help, then what still needs light.
function neighborPanel(){const n=callDone();return '<h3>Neighbors to help</h3><div class="faces">'+['Seller','Apprentice','Astronomer'].map((id,i)=>'<figure class="'+(n>i?'on':'')+'">'+deskFace(id)+'<figcaption>'+(n>i?'All fixed!':'Needs help')+'</figcaption></figure>').join('')+'</div>'}
function shopPanel(){
 if(!progress.has('vault-told')||vaultCleared())return '';
 if(!signalOff())return neighborPanel();
 return '<h3>Light all four</h3><div class="lights">'+seals().map(([k,name,on])=>'<i class="'+(on?'on':k===nextSeal()?'next':'')+'" style="--c:'+stationLook[k][0]+'" title="'+name+'">'+shopSvg[stationLook[k][1]]+'</i>').join('')+'</div>'
}
const shopSvg={
 gear:'<svg viewBox="-12 -12 24 24"><path d="'+Array.from({length:32},(_,i)=>{const a=i*Math.PI/16,q=i%4<2?10:7.4;return (i?'L':'M')+(q*Math.cos(a)).toFixed(1)+' '+(q*Math.sin(a)).toFixed(1)}).join('')+'Z"/><circle r="3.2" class="hole"/></svg>',
 shield:'<svg viewBox="-12 -12 24 24"><path d="M-8-7.500 0-10 8-7.500Q8.500 5 0 10-8.500 5-8-7.500Z"/></svg>',
 bell:'<svg viewBox="-12 -12 24 24"><path d="M-9.500 5Q-5.500 3-6-2-5-8.500 0-8.500 5-8.500 6-2 5.500 3 9.500 5Z"/><circle cy="7.300" r="2.400"/></svg>',
 swirl:'<svg viewBox="-12 -12 24 24"><path fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" d="M0 0Q3-1 2-3.500 0-6-3.500-4-7-1-4.500 4 0 9 6 5.500 11 1 8-5"/></svg>'
};
