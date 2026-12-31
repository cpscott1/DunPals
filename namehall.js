// The Hall of Names. A website name points to an IP address, and that is called DNS. In the story, map.sky points to the
// computer that sells hats. The player finds the computer with the star map and points the name at it.
const nameSites=[{x:-4.05,z:-1.0},{x:-3.8,z:1.95},{x:3.6,z:1.35}],nameStand={x:0,z:.35},siteNumber={map:15,mail:26,hat:48},nameNet='10.0.3.';
const siteWord={map:'the star map',mail:'the mail',hat:'the hat shop'};
const storyNames=()=>{const sites=deskShuffle(['map','mail','hat']);return {kind:'name',sites,answer:sites.indexOf('map'),aim:sites.indexOf('hat'),from:sites.indexOf('hat'),swung:-99}};
const isPointer=r=>r?.fault==='name'&&!!r.puzzle.sites,siteAddress=(q,i)=>nameNet+siteNumber[q.sites[i]];
const siteTurn=i=>Math.atan2(nameSites[i].x-nameStand.x,nameSites[i].z-nameStand.z);
// Where the arrow points right now. It swings the short way round.
function nameTurn(q){const u=still()?1:Math.min(1,(clock-q.swung)/.7),f=u<1?1-Math.pow(1-u,3)*Math.cos(u*5):1,a=siteTurn(q.from),b=siteTurn(q.aim);return a+Math.atan2(S(b-a),C(b-a))*f}
function pointName(i){
 const r=call,q=r.puzzle;if(r.stage!=='fix'||i===q.aim||clock-q.swung<.7&&!still())return;
 q.from=q.aim;q.aim=i;q.swung=clock;gameSound('dash');
 if(i===q.answer){r.stage='test';r.fixedAt=clock;r.auto=clock+(still()?1.4:3.6);gameSound('right',4);gameSound('charge');say('map.sky points to '+siteAddress(q,i)+' now. The stars are back!',4);watchName(r);return drawCase()}
 r.miss++;gameSound('wrong');say('Now map.sky opens '+siteWord[q.sites[i]]+'. Look for the star map!',5)
}
function watchName(r){
 if(still())return;const a=team[0],home={x:a.x,z:a.z,focus:1.12,dist:8.9},wide={...vaultSpot({x:.4,z:-.9},r.k),focus:1.5,dist:8.2};
 pan={at:clock,time:3.4,rate:.8,stops:[home,wide,wide,home]};keys.clear()
}
// ---- Shapes. Each website wears a solid sign, so nobody has to read to tell them apart.
const siteIcon=kind=>raw=>{
 const {box,quad,tri,material,lathe}=vaultParts(raw);material(15);
 if(kind==='map'){for(let i=0;i<5;i++){const at=(k,q,d)=>{const t=Math.PI/2+k*tau/10;return [q*C(t),.30+q*S(t),d]};for(const s of [-1,1]){const j=2*i+s;for(const d of [-1,1])tri([0,.30,.11*d],at(2*i,.33,0),at(j,.145,0),d>0?s>0?'#ffe27a':'#ffd12b':'#d8953f')}}}
 else if(kind==='mail'){box(0,.08,0,.60,.42,.09,'#d9c79a');quad([-.28,.10,.048],[.28,.10,.048],[.28,.48,.048],[-.28,.48,.048],'#fffaf0');tri([-.28,.48,.052],[.28,.48,.052],[0,.25,.052],'#e4d2a2');tri([-.24,.475,.056],[.24,.475,.056],[0,.285,.056],'#fff6df');for(let i=0;i<8;i++){const a=i*tau/8,b=a+tau/8;tri([0,.27,.075],[.055*C(a),.27+.055*S(a),.06],[.055*C(b),.27+.055*S(b),.06],i%2?'#e2574a':'#f0705f')}}
 else{lathe(0,.10,0,[[.0,0],[.36,.0],[.38,.03],[.34,.055],[.21,.06]],['#5a4794','#7a66b8','#8d79cc','#6b57a6'],20);lathe(0,.155,0,[[.215,0],[.20,.10]],'#ffd12b',20);lathe(0,.255,0,[[.20,0],[.19,.16],[.225,.23],[.21,.25],[0,.235]],['#6b57a6','#7a66b8','#8d79cc','#5a4794'],20)}
 material(0)
};
const signOf=kind=>placeMesh('icon'+kind,kitOr({map:'iconMap',mail:'iconMail'}[kind]||'iconHat',siteIcon(kind)));
// The picture frame on the neighbor's computer shows whatever page the name opens.
const pageFrame=bad=>raw=>{const {box,material}=vaultParts(raw);for(const s of [-1,1])box(s*.33,1.44,-.10,.10,.12,.09,'#c98f45');box(0,1.54,-.12,.98,.72,.075,'#8a5238');box(0,1.58,-.095,.90,.64,.05,'#ffe9bd');material(15);box(0,1.61,-.085,.84,.58,.045,bad?'#7a2f3a':'#173a6b');material(0)};
const nameArrow=raw=>{const {box,quad,tri,lathe,material}=vaultParts(raw),y=.98,t=.055;material(0);box(0,y-t,-.42,.13,2*t,.62,'#c98f45');
 // The head, a tail and a bright edge. It points south until it is turned.
 for(const s of [-1,1]){tri([-.30,y+s*t,.42],[.30,y+s*t,.42],[0,y+s*t,.98],s>0?'#ffd24a':'#a8733a');quad([s*.30,y-t,.42],[s*.30,y+t,.42],[0,y+t,.98],[0,y-t,.98],'#d8953f');quad([s*.065,y-t,-.11],[s*.065,y+t,-.11],[s*.065,y+t,.42],[s*.065,y-t,.42],'#c98f45');quad([s*.065,y+s*0+t,-.7],[s*.24,y+t,-.92],[s*.24,y+t,-.66],[s*.065,y+t,-.46],'#ffd24a');quad([s*.065,y-t,-.7],[s*.24,y-t,-.92],[s*.24,y+t,-.92],[s*.065,y+t,-.7],'#d8953f')}
 quad([-.30,y-t,.42],[.30,y-t,.42],[.30,y+t,.42],[-.30,y+t,.42],'#a8733a');quad([-.065,y+t,-.2],[.065,y+t,-.2],[.065,y+t,.42],[-.065,y+t,.42],'#ffd24a');lathe(0,y-.08,0,[[.14,0],[.16,.05],[.16,.13],[.10,.19],[0,.21]],['#d8953f','#ffdb8c','#1f757c','#2f96a0'],16)};
const nameBoard=raw=>{const {box,material,lathe}=vaultParts(raw);for(const s of [-1,1])lathe(s*.62,1.42,0,[[.0,0],[.045,.01],[.045,.14],[0,.15]],'#ffdb8c',8);box(0,1.52,0,1.62,.86,.09,'#8a5238');for(const f of [-1,1]){box(0,1.57,f*.03,1.52,.76,.05,'#ffe9bd');material(15);box(0,1.60,f*.04,1.46,.70,.05,'#173a6b');material(0)}box(0,2.36,0,1.74,.08,.16,'#a36d46')};
function turned(key,build,t){const base=placeMeshes.get(key+'Base')||(()=>{const m={v:makeLand(build)};placeMeshes.set(key+'Base',m);return m})(),v=base.v,o=base.o||=new Float32Array(v.length),c=C(t),s=S(t);for(let i=0;i<v.length;i+=7){o[i]=v[i]*c+v[i+2]*s;o[i+1]=v[i+1];o[i+2]=v[i+2]*c-v[i]*s;for(let j=3;j<7;j++)o[i+j]=v[i+j]}return liveMesh(key,null,o)}
function drawNames(r,z,low){
 const q=r.puzzle,ok=r.stage==='test'||r.stage==='done',bob=still()?0:.04*S(clock*1.8);
 nameSites.forEach((p,i)=>{drawPlace(screenBoard(siteAddress(q,i),false),p.x,.02-deskSink(),z+p.z);drawPlace(signOf(q.sites[i]),p.x,2.20-deskSink()*1.2+bob*(i%2?1:-1),z+p.z-.08)});
 const c=roomSpots.comp,open=q.sites[q.aim];drawPlace(placeMesh('page'+!ok,pageFrame(!ok)),c.x,.02,z+c.z);drawPlace(signOf(open),c.x,1.62,z+c.z+.10);
 if(low<2.6){drawPlace(placeMesh('nameStand',fromKit([['nameStand',nameStand.x,0,nameStand.z]],roomHue.name)),0,-low,z);const set=r.turned===q.aim&&clock-q.swung>1&&placeMeshes.get('nameArrow');if(clock-q.swung>1)r.turned=q.aim;drawPlace(set||(kitBox?.head?liveMesh('nameArrow',null,fromKit([['arrow',0,0,0,nameTurn(q)]])):turned('nameArrow',nameArrow,nameTurn(q))),nameStand.x,-low,z+nameStand.z);drawPlace(placeMesh('nameBoard',nameBoard),nameStand.x,-low,z+nameStand.z)}
}
// Light runs from the arrow to the computer it points at, the way a name leads to an address.
function drawNameMarks(r,z){
 const q=r.puzzle,ok=r.stage==='test'||r.stage==='done',t=nameTurn(q),N=nameStand,p=nameSites[q.aim],near=distance(team[0],vaultSpot(N,r.k));
 vaultSign(['map.sky','→ '+siteAddress(q,q.aim)],N.x,z+N.z+.07,1.95,{fit:.62,back:''});
 if(wildHere(r))return;
 if(clock-q.swung>.6||still())for(let i=0;i<7;i++){const u=still()?(i+.5)/7:(clock*.45+i/7)%1,d=Math.hypot(p.x-N.x,p.z-N.z)-1.35,x=N.x+S(t)*(1.0+d*u),Z=N.z+C(t)*(1.0+d*u);{const f=1-Math.abs(u-.5);glowAt(x,z+Z,.95,.42,ok?'140,255,225':'255,214,120',1.3*f);const [X,Y,s]=project(x,z+Z,.95);if(s>0){ctx.save();ctx.globalAlpha=f;ctx.fillStyle=ok?'#d9fff4':'#fff0b8';ctx.beginPath();ctx.arc(X,Y,Math.max(2,.05*s),0,tau);ctx.fill();ctx.restore()}}}
 if(ok&&clock-r.fixedAt<4.2){const age=still()?1.5:clock-r.fixedAt,s=nameSites[q.answer];ctx.save();ctx.fillStyle='#ffe27a';for(let i=0;i<34;i++){const g=i*2.4,u=Math.min(1,Math.max(0,(age-.55-(i%7)*.09)/1.2)),f=1-(1-u)**3;if(u<=0)continue;const [x,y,k]=project(s.x+(4.4*C(g)*((i%6)+2)/7-s.x)*f,z+s.z+(3.6*S(g)*((i%5)+1)/6-1-s.z)*f,2.4+(1.0+(i%4)*.34)*f);if(!(k>0))continue;const R=k*(.05+.035*(i%3))*(still()?1:.8+.3*S(clock*5+i));ctx.globalAlpha=Math.min(1,(4.2-age)*1.4);ctx.beginPath();for(let j=0;j<8;j++){const a=j*tau/8-Math.PI/2,w=j%2?R*.36:R;ctx.lineTo(x+w*C(a),y+w*S(a))}ctx.closePath();ctx.fill()}ctx.restore()}
 if(r.stage==='fix'&&!pan){const c=vaultSpot(roomSpots.comp,r.k);if(distance(team[0],c)>1.7)vaultSign([npcName(r.who).split(' ').pop()+'’s computer'],c.x,z+roomSpots.comp.z+.75,.16,{size:12,back:'#14304de6',tint:'#ffe27a'})}
}
