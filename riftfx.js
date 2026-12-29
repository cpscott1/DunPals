// Rift Rumble's effects, built from one picture sheet of simulated fire and Blender pieces. A hit lands the moment a key is pressed,
// so there is no long gather here: a quick streak, a big landing, and an aftermath that clears before the next move.
// The older flat drawings stay as a stand-in until the sheet has loaded.
const riftOn=()=>fxReady(),riftFade=(u,a,b)=>1-smooth(u,a,b);
const riftChip={shadowpuff:'feather',bonepup:'star',cogcritter:'gear',runturtle:'stone',flufflelgolem:'moss',gemmuncher:'gem',lanternwhisp:'ember',mistkitty:'twinkle',puddleimp:'bubble',slimebun:'jelly',cuddlecrown:'heart'};
const chipCard=(id,at,x,y,z,size,a=1,rot=0)=>{const k=riftChip[id],light=k==='ember'||k==='twinkle';fxCard(k,((at%1)+1)%1,x,y,z,size*(k==='ember'?.6:1),{a,rot,add:light?.9:0,tint:k==='ember'?'#ffb04a':k==='twinkle'?'#e6d8ff':'#ffffff'})};
const few=n=>env.low?Math.ceil(n*.55):n;
// Light and shock waves that lie flat on the ground.
const floorGlow=(x,z,r,tint,a)=>fxCard('glow',0,x,fxFloor+.05,z,r,{tint,a,add:1,face:'floor'});
const floorWave=(x,z,f,r,tint,a=1)=>{if(f>0&&f<1)fxCard('shock',0,x,fxFloor+.06,z,r*(.18+.82*(1-(1-f)**2)),{tint,a:a*(1-f)**1.2,add:.75,face:'floor'})};
// Everything behind the fighters falls into shade, so a big move becomes the light.
function riftShade(k){
 if(!(k>.02))return;const e=[cam.s*cam.up,cam.down,cam.c*cam.up],deep=p=>p.x*e[0]+(p.y+1)*e[1]+p.z*e[2],back=Math.min(...team.filter(p=>p.lives).map(deep)),mid=team[0],n=env.low?3:5;
 for(let i=0;i<n;i++){const far=deep(mid)-back+1.7+i*1.5;fxCard('solid',0,mid.x-e[0]*far,mid.y+1-e[1]*far,mid.z-e[2]*far,60,{tint:'#0a0c26',a:k/n*1.25})}
}
// A column of turning cards: wind, fire or water.
function whirl(kind,x,z,t,on,h,r,n,size,{tint='#ffffff',spin=11,a=.75,add=0,from=0,to=1}={}){
 for(let i=0;i<few(n);i++){const k=i/few(n),g=k*tau*2.4+t*spin*(1-.35*k),q=r*(.40+.85*k);fxCard(kind,from+(to-from)*((t*1.1+i*.137)%1),x+q*C(g),fxFloor+.22+h*k*Math.min(1,t*5),z+q*S(g),size*(.65+.55*k)*on,{tint,a:a*on,rot:g+i,add})}
}
// Pieces that shoot from one Pal to the other in the first instant.
function dash(from,to,t,span,n,each){for(let i=0;i<few(n);i++){const v=(t-i*span*.5/n)/span;if(v<=0||v>=1)continue;const s=1-(1-v)**2;each(i,v,from.x+(to.x-from.x)*s,from.y+(to.y-from.y)*s,from.z+(to.z-from.z)*s)}}
// Pieces burst out of the floor in a ring and sink back.
function sprout(kind,x,z,t,life,n,r,size,lean=.4){const up=smooth(t,0,.11),down=1-smooth(t,life-.28,life);for(let i=0;i<few(n);i++){const g=i*2.4,q=r*Math.sqrt((i+.6)/few(n)),s=size*(1.25-.55*q/r)*(.75+.5*fxRand(i,2)),X=x+q*C(g),Z=z+q*S(g);fxCard(kind,fxRand(i,4),X,fxFloor+s*(1.55*up*down-.85),Z,s*Math.min(1,down*3),{rot:-lean*C(g)*(cam.c>0?1:-1)*q/r})}}

// t is seconds since the hit. o is where it landed, p the Pal that did it, to where the rival is now.
function riftMove(id,big,t,p,o,to,hit){
 const kind=fxKind[id],hue=fxHue[kind],life=big?1.35:.95,s=(big?1.75:1.12)*(boss?1.12:1),y=o.y,ux=o.ux,uz=o.uz,T=still()?.4:clock,on=held(t,.06,life*.5,life*.92),me={x:p.x+ux*.7,y:p.y+1.05,z:p.z+uz*.7},late=big?.10:.05,f=(t-late)/(life-late),calm=still();
 floorGlow(o.x,o.z,s*2.6,hue,.55*riftFade(t,late,life*.8)*smooth(t,0,.08));
 if(!hit){
  // A miss still shows the move. It fizzles where it ran out.
  dash(me,o,t,.34,9,(i,v,x,Y,z)=>chipCard(id,v+i*.3,x+.18*S(i*2.4),Y+.18*C(i*3.1),z,.20*S(Math.PI*v),1,i));smokeAt(o.x,y-.2,o.z,(t-.2)/.5,.55,hue,.45);return
 }
 if(calm){hitFx(kind,o.x,y,o.z,Math.min(.7,Math.max(.05,f)),s*.9);return}
 hitFx(kind,o.x,y,o.z,f,s);floorWave(o.x,o.z,f*1.6,s*2.3,hue,.9);if(big)floorWave(o.x,o.z,f*1.6-.22,s*2.8,'#ffffff',.6);
 if(kind==='night'){
  dash(me,o,t,.16,8,(i,v,x,Y,z)=>chipCard(id,v+i*.2,x,Y+.3*S(i*2.4)*S(Math.PI*v),z,.3,1,i));
  whirl('smoke',to.x,to.z,t,on,big?3.0:2.1,big?1.05:.72,big?22:14,big?.72:.5,{tint:'#6f5ad0',from:.3,to:.8,a:.7});
  for(let i=0;i<few(big?16:9);i++){const k=i/few(big?16:9),g=k*tau*2+t*9,q=(big?1.5:1.0)*(.6+.6*k);chipCard(id,T*1.2+i*.2,to.x+q*C(g),fxFloor+.3+(big?3:2)*k,to.z+q*S(g),(big?.36:.27)*on,on,g)}
  // A dark moon hangs behind the hit for a moment.
  if(big){const k=held(t,.12,.75,1.2);fxCard('glow',0,o.x,y+1.1,o.z,2.5*k,{tint:'#7a4dff',a:.7*k,add:1,near:-1.0});fxCard('ember',0,o.x,y+1.1,o.z,2.3*k,{tint:'#0d0620',a:k,near:-.8});fxCard('ring',0,o.x,y+1.1,o.z,1.25*k,{tint:'#d8c2ff',a:k,add:.9,near:-.7})}
 }else if(kind==='fire'){
  dash(me,o,t,big?.16:.26,big?10:14,(i,v,x,Y,z)=>fxCard('blast',.22+.35*v,x,Y+.10*S(i*2.4+t*20),z,.24+.30*v,{a:1-v*.5,add:.35,rot:i*1.7}));
  if(big){for(let j=0;j<3;j++)for(let i=0;i<few(8);i++){const g=i*tau/few(8)+t*(8-j*1.6)+j,q=(.75+.55*smooth(t,0,.6)+.28*j);flameAt(i+j*5,o.x+q*C(g),fxFloor+j*.55*on,o.z+q*S(g),(.46-.07*j)*on,on)}whirl('blast',to.x,to.z,t,on,3.2,.65,14,.62,{from:.3,to:.62,add:.3,a:.85});embersAt(o.x,fxFloor+.2,o.z,f,few(30),2.6,'#ffa53a',3.6)}
  else for(let i=0;i<few(7);i++){const g=i*tau/few(7)+t*5;flameAt(i,to.x+.62*C(g),Math.max(fxFloor,to.y),to.z+.5*S(g),.30*on,on)}
 }else if(kind==='sound'){
  if(!big){for(let i=0;i<5;i++){const v=(t-i*.075)/.42;if(v>0&&v<1){const d=.5+3.4*v;for(let j=0;j<2;j++)fxCard('ring',0,p.x+ux*(d-j*.12),p.y+1.15,p.z+uz*(d-j*.12),(.35+1.15*v)*(1-.09*j),{tint:j?'#ffd486':'#fffbe8',a:(1-v*v)*(.95-.35*j),add:.45,face:[ux,uz]})}}
   for(let i=0;i<5;i++){const g=t*6+i*tau/5;fxCard('star',0,to.x+.85*C(g),to.y+2.35+.1*S(t*9+i),to.z+.85*S(g),.19*on,{rot:.3*S(t*7+i),a:on})}}
  else{const v=smooth(t,0,.12),X=o.x-ux*4.2*(1-v),Y=y+5.4*(1-v),Z=o.z-uz*4.2*(1-v);if(t<.34)for(let i=0;i<few(14);i++){const k=i*.075*riftFade(t,.12,.34);fxCard('blast',.16+.03*i,X-ux*4.2*k,Y+5.4*k,Z-uz*4.2*k,(1.15-.06*i)*riftFade(t,.14,.36),{add:.25,a:1-i/16,rot:i})}
   chipsAt('stone',o.x,y,o.z,f,0,1,1);for(let i=0;i<few(12);i++){const g=i*2.4,q=3.0*(1-(1-Math.min(1,f*1.3))**2)*(.4+.6*fxRand(i));fxCard('star',0,o.x+q*C(g),Math.max(fxFloor+.2,y+2.6*f-4.6*f*f+1.1*fxRand(i,2)),o.z+q*S(g),.27*(1-f),{rot:f*7+i})}dustAt(o.x,o.z,f,2.4,'#e7dcc6')}
 }else if(kind==='brass'){
  if(!big)for(let i=0;i<5;i++){const v=(t-.02-i*.10)/.30;if(v<=0||v>=1)continue;const X=o.x-uz*.0+(fxRand(i)-.5)*.9,Y=y+(fxRand(i,2)-.5)*.9;hitFx('brass',X,Y,o.z+(fxRand(i,3)-.5)*.5,v,.52)}
  else{const v=smooth(t,0,.12),go=smooth(t,.12,.75);fxCard('gear',(t*1.6)%1,p.x+(o.x-p.x)*v+ux*2.6*go,y+.35+1.0*S(Math.PI*go),p.z+(o.z-p.z)*v+uz*2.6*go,1.25*riftFade(t,.7,1.05),{rot:-t*15,near:.35});
   for(let i=0;i<few(12);i++){const g=i*2.4,h=1-(1-Math.min(1,f*1.2))**2,q=3.3*h*(.45+.55*fxRand(i));fxCard('gear',(f*2+i*.3)%1,o.x+q*C(g),Math.max(fxFloor+.25,y+(1.4+2*fxRand(i,2))*f*2-6*f*f),o.z+q*S(g),.30*(1-f*f),{rot:f*12+i})}dustAt(o.x,o.z,f,1.9,'#dccfb8')}
 }else if(kind==='tide'){
  if(!big)for(let i=0;i<6;i++){const g=i*tau/6+t*1.8,k=held(t,.10,.6,.92);fxCard('plate',0,p.x+1.35*k*C(g),p.y+1.05+.12*S(t*5+i),p.z+1.35*k*S(g),.50*k,{a:.95*k,face:[C(g),S(g)]});fxCard('glow',0,p.x+1.35*k*C(g),p.y+1.05,p.z+1.35*k*S(g),.62*k,{tint:'#4ff0dc',a:.28*k,add:1})}
  else{// A wall of water runs through the rival.
   for(let i=0;i<few(11);i++){const v=(t-.02-Math.floor(i/3)*.07)/.62;if(v<=0||v>=1)continue;const side=((i%3)-1)*1.15,d=-1.5+Math.floor(i/3)*1.0;liquidAt(o.x+ux*d+uz*side,fxFloor+1.15+.25*(i%2),o.z+uz*d-ux*side,v,1.55,i%2?'#7ff0e2':'#c6fff8')}
   for(let i=0;i<few(12);i++){const v=(t-.02*i)/.6;if(v>0&&v<1){const d=-1.6+4.2*v,side=(fxRand(i)-.5)*3;fxCard('smoke',.25+.6*v,o.x+ux*d+uz*side,fxFloor+.45+.9*S(Math.PI*v),o.z+uz*d-ux*side,.75,{tint:'#d5fffa',a:.55*(1-v)})}}
   for(let i=0;i<3;i++)if(t<.16){const v=smooth(t,0,.12);fxCard('stone',t*3,p.x+(o.x-p.x)*v,y+.5*(i-1),p.z+(o.z-p.z)*v,.42)}}
 }else if(kind==='rock'){
  sprout('moss',o.x,o.z,t-.02,life,big?15:8,big?2.5:1.25,big?.62:.40);dustAt(o.x,o.z,f,big?2.9:1.8,'#d3c5a2');if(big){dustAt(o.x,o.z,f*1.25-.2,3.8,'#c4b795');chipsAt('moss',o.x,y,o.z,f,few(12),3.4,.24)}
 }else if(kind==='gem'){
  sprout('gem',o.x,o.z,t-.02,life,big?17:9,big?2.3:1.15,big?1.05:.62,.55);twinkles(o.x,y,o.z,f,few(big?22:10),big?2.8:1.6,'#ffd0f2',big?.34:.24);dustAt(o.x,o.z,f,big?2.2:1.3,'#e6cfe8');
  // Crystal Surge sends its charge back to Gem Muncher.
  if(!big)for(let i=0;i<few(9);i++){const v=(t-.18-i*.035)/.42;if(v>0&&v<1){const w=smooth(v,0,1);fxCard('twinkle',0,o.x+(p.x-o.x)*w,y+1.4*S(Math.PI*w)*(.5+fxRand(i)),o.z+(p.z-o.z)*w,.30*S(Math.PI*v),{tint:'#ff9ae0',add:1,rot:v*4})}}
 }else if(kind==='claw'){
  const from=p.show?.contact||o;smokeAt(p.show?from.x:me.x,(from.y||0)+.8,p.show?from.z:me.z,t/.6,big?.9:.75,'#cfc2ff',.8);
  for(let i=0;i<(big?5:2);i++){const v=(t-.02-i*(big?.085:.12))/.30;if(v>0&&v<1)fxCard('claw',v,to.x+(fxRand(i)-.5)*(big?.7:.2),to.y+1.1+(fxRand(i,2)-.5)*(big?.6:.1),to.z,(big?i===4?2.4:1.7:1.25),{wide:i%2?-1:1,rot:[.1,-.2,.6,-.7,.2][i],add:.45,near:.6})}
  if(big){const k=held(t,.10,.7,1.15);fxCard('glow',0,o.x,y+1.5,o.z,2.7*k,{tint:'#8f9cff',a:.55*k,add:1,near:-1.2});fxCard('crescent',0,o.x+.2,y+1.6,o.z,1.55*k,{tint:'#f1f2ff',a:k,add:.35,rot:.5,near:-1.1})}
  twinkles(o.x,y,o.z,f,few(big?20:9),big?2.7:1.4,'#ffeeb8',big?.32:.22)
 }else if(kind==='water'){
  if(!big){// A whirlpool between the two drags the rival in.
   const X=(p.x+to.x)/2,Z=(p.z+to.z)/2,k=held(t,.08,.5,.88);for(let i=0;i<few(18);i++){const q=i/few(18),g=-t*10+q*tau*2.3,R=(1.9-1.5*q)*k;fxCard('smoke',.35+.4*((t*1.5+i*.2)%1),X+R*C(g),fxFloor+.12+.18*q,Z+R*S(g),.42*(1.15-.5*q)*k,{tint:i%3?'#4fb4ff':'#e4f6ff',a:.75*k})}
   floorGlow(X,Z,2.6*k,'#2f9dff',.7*k);floorWave(X,Z,(t*1.8)%1,2.2*k,'#bfe6ff',.7*k);liquidAt(X,fxFloor+.7,Z,(t-.10)/.7,.95,'#8ad0ff')}
  else{whirl('smoke',to.x,to.z,t,on,3.6,.85,24,.66,{tint:'#58b8ff',from:.3,to:.75,a:.75,spin:13});whirl('smoke',to.x,to.z,t+.3,on,3.4,1.15,10,.42,{tint:'#eefaff',from:.4,to:.8,a:.7,spin:13});
   for(let i=0;i<5;i++){const g=i*tau/5+.4;liquidAt(o.x+1.6*C(g),fxFloor+.85,o.z+1.6*S(g),(t-.05-i*.05)/.7,1.05,'#7cc8ff')}for(let i=0;i<few(12);i++){const k=(t*.9+i/12)%1,g=i*2.4+t*4;fxCard('bubble',0,to.x+(1+.5*k)*C(g),fxFloor+.2+3.6*k,to.z+(1+.5*k)*S(g),.20*S(Math.PI*k)*on,{add:.25})}}
 }else if(kind==='jelly'){
  liquidAt(o.x,fxFloor+(big?1.3:.85),o.z,(t-.02)/(life*.75),big?1.9:1.25,'#8ee23c');
  if(!big){for(let i=0;i<few(6);i++){const v=(t-.03*i)/.5;if(v>0&&v<1)fxCard('jelly',v,to.x+(fxRand(i)-.5)*.9,Math.max(fxFloor+.15,to.y-.1-.5*i*.4),to.z+(fxRand(i,2)-.5)*.6,.22*(1-v*.6),{tall:1.25,wide:.85})}floorWave(o.x,o.z,(t-.12)/.5,1.9,'#d7ff9a',.9)}
  else{// Petals open in two rings around the splash.
   const k=smooth(t,.03,.22),gone=1-smooth(t,.80,1.2);for(const [n,q,size,row] of [[9,1.25,.95,0],[7,.72,.70,1]])for(let i=0;i<n;i++){const g=i*tau/n+row*.4+t*.5;fxCard('petal',0,o.x+cam.c*q*k*C(g),y+.25+q*k*S(g),o.z-cam.s*q*k*C(g),size*k*Math.min(1,gone*2),{rot:g-Math.PI/2,a:gone,tint:row?'#ffd6ea':'#ffffff',near:.35+.1*row})}
   fxCard('jelly',(t*.6)%1,o.x,y+.25,o.z,.55*k*gone,{near:.7});chipsAt('petal',o.x,y,o.z,f,few(10),3,.26);chipsAt('jelly',o.x,y,o.z,f,few(8),2.6,.22)}
 }else{// Royal Drain and Royal Radiance: hearts of light come home to the crown.
  const n=few(big?20:12);for(let i=0;i<n;i++){const v=(t-.04-i*(big?.035:.04))/.52;if(v<=0||v>=1)continue;const w=smooth(v,0,1),g=i*2.4;fxCard('heart',0,o.x+(p.x-o.x)*w+.35*C(g)*(1-w),y+(p.y+2.2-y)*w+1.0*S(Math.PI*w)*(.4+.8*fxRand(i)),o.z+(p.z-o.z)*w+.35*S(g)*(1-w),(big?.30:.24)*S(Math.PI*Math.min(1,v*1.05)),{rot:.3*S(v*9+i),add:.1})}
  for(let i=0;i<3;i++){const v=(t*1.7+i/3)%1;fxCard('ring',0,p.x,p.y+2.2,p.z,(1.25-.95*v),{tint:'#ffc0dd',a:v*on*.9,add:.8})}
  if(big){const k=held(t,.08,.7,1.15);for(let i=0;i<few(14);i++){const g=i*tau/few(14)+t*.6;fxCard('streak',0,o.x+cam.c*1.7*C(g),y+.4+1.7*S(g),o.z-cam.s*1.7*C(g),1.25*k,{tint:i%2?'#ffe08a':'#ffb3d8',a:.8*k,add:1,rot:g,tall:.8,near:-.6})}fxCard('glow',0,o.x,y+.4,o.z,2.6*k,{tint:'#ffb0d4',a:.7*k,add:1,near:-.7});for(let i=0;i<few(9);i++){const g=i*tau/few(9)-t*1.6;fxCard('star',0,o.x+1.9*k*C(g),y+.5+.5*S(g*2+t*3),o.z+1.9*k*S(g),.26*k,{rot:t*2+i})}twinkles(o.x,y,o.z,f,few(16),2.8,'#ffe9a8',.3)}
 }
}
// While U charges, the Pal's own element streams in from all around.
function riftCharge(){
 const {a:p,time:t}=charging,kind=fxKind[p.id],hue=fxHue[kind],k=smooth(t,.02,.35),rise=still()?0:2.2*(chargeMoves[p.id](t).hop||0),y=p.y+1.05+rise;
 fxCard('glow',0,p.x,y,p.z,2.3+.5*t,{tint:hue,a:.60*k,add:1,near:-.9});floorGlow(p.x,p.z,3.2,hue,.75*k);if(still())return;
 for(let i=0;i<2;i++){const v=(t*1.7+i/2)%1;fxCard('shock',0,p.x,fxFloor+.06,p.z,3.0*(1-v)+.5,{tint:hue,a:v*k*.8,add:.8,face:'floor'})}
 for(let i=0;i<few(20);i++){const v=(t*1.35+fxRand(i))%1,g=i*2.4+v*1.6,q=3.0*(1-v)**1.3+.55;fxCard('streak',0,p.x+q*C(g),y+(fxRand(i,2)-.5)*2.6*(1-v),p.z+q*S(g),.34*S(Math.PI*v),{tint:i%3?hue:'#ffffff',a:.85*k,add:1,rot:Math.atan2((.5-fxRand(i,2))*2.6,(cam.c*-C(g)+cam.s*S(g))*3),tall:.6})}
 if(kind==='fire'){for(let i=0;i<few(10);i++){const g=i*tau/few(10)+t*6;flameAt(i,p.x+1.35*C(g),fxFloor,p.z+1.35*S(g),.26+.26*k,k)}embersAt(p.x,fxFloor+.1,p.z,Math.min(.95,t),few(18),1.6,'#ffb347',3)}
 else for(let i=0;i<few(10);i++){const g=i*tau/few(10)+t*5.5,q=2.0-.65*k;chipCard(p.id,t*1.4+i*.27,p.x+q*C(g),p.y+.35+rise*.6+1.5*((i*.37+t*.55)%1),p.z+q*S(g),.34*k,k,riftChip[p.id]==='gear'?t*9+i:.3*S(t*5+i))}
 if(kind==='rock'||kind==='sound')dustAt(p.x,p.z,(t-.34)/.55,1.9,'#d3c5a2');if(kind==='water'||kind==='tide'||kind==='jelly')for(let i=0;i<4;i++){const g=i*tau/4+.5;liquidAt(p.x+1.5*C(g),fxFloor+.55,p.z+1.5*S(g),(t-.05-i*.09)/.55,.75,kind==='jelly'?'#8ee23c':kind==='tide'?'#7ff0e2':'#7cc8ff')}
}
// J strikes: a sweep for kicks, claw marks for claws, speed streaks for punches.
function riftStrike(a){
 const c=a.contact;if(!c||a.move!==0||!Number.isFinite(c.at))return;const t=clock-c.at,m=strikeMove(a);if(t<0||t>.30||m.fx==='gust')return;
 const f=still()?.45:t/.30,hue=swooshTint[a.id],d=Math.hypot(c.ex-c.x,c.ez-c.z)||1,ux=(c.ex-c.x)/d,uz=(c.ez-c.z)/d,y=c.ey+(boss&&a.side?3.15:2.2)*m.at,flip=(a.combo||0)%2?-1:1,k=boss&&a.side?1.35:1,x=c.x+ux*d*.80,z=c.z+uz*d*.80,facing=(ux*cam.c-uz*cam.s)<0?-1:1;
 if(m.fx==='claw')fxCard('claw',f*.95,x,y+.1,z,1.15*k,{wide:flip,rot:.1*flip,add:.2,near:.6});
 else if(m.fx==='arc'){const g=(1.1-2.3*smooth(f,0,.7))*flip*facing;for(let i=0;i<3;i++)fxCard('crescent',0,x-ux*.35,y,z-uz*.35,(.98-.05*i)*k,{tint:i?hue:'#ffffff',a:Math.min(1,(1-f)*1.8)*(1-.34*i),add:.15,rot:(facing<0?Math.PI:0)+g+.30*i*flip*facing,near:.5})}
 else for(let i=0;i<5;i++){const s=(i-2)*.24,L=(.5+.45*smooth(f,0,.35))*d*.8,rot=facing<0?Math.PI:0;fxCard('streak',0,c.x+ux*L-uz*s*.3,y+s,c.z+uz*L+ux*s*.3,(.62-.10*Math.abs(i-2))*k*(1-f*.5),{tint:i%2?'#ffffff':hue,a:Math.min(1,(1-f)*1.8),add:.35,rot,tall:.85,near:.4})}
}
function riftGusts(){for(const g of gusts){const f=still()?.45:(clock-g.at)/.46;if(f<=0||f>=1)continue;const s=g.big?1.3:1,go=1-(1-f)**2,far=g.far||2.4;for(let i=0;i<few(8);i++){const l=(i%4-1.5)*.45,d=.6+far*Math.max(0,go-.035*i),x=g.a.x+g.ux*d-g.uz*l,z=g.a.z+g.uz*d+g.ux*l,y=g.a.y+1.05+(fxRand(i)-.5)*1.1*s,a=Math.sin(Math.PI*f);
  if(i%2)fxCard('wind',0,x,y,z,.62*s*(.7+.5*f),{tint:'#efeaff',a:a*.95,add:.3,rot:-f*2.5+i,wide:(g.ux*cam.c-g.uz*cam.s)<0?-1:1});else fxCard('smoke',.35+.5*f,x,y,z,.55*s,{tint:'#cfc4f4',a:a*.6,rot:i});if(i%4===0)fxCard('feather',f,x,y+.2,z,.24*s,{rot:f*6+i,a})}}}
// Warning over a rival that is winding up: gold means guard, pink with a ring means dodge.
function riftWarnings(){if(!inDuel()||knockout)return;for(const p of team){if(!(p.windup>0))continue;const tall=boss&&p.side?3.2:2.25,dodge=mustDodge(p),f=still()?.4:windProgress(p),k=still()?.9:smooth(f,-.08,.14)*(1-.25*f),x=p.x+.55*cam.c,y=p.y+tall,z=p.z-.55*cam.s,hue=dodge?'#ff3fae':'#ffb400';
  fxCard('ember',0,x,y,z,1.05*k,{tint:hue,a:.95,near:.6});for(const r of dodge?[0,.785]:[0])for(const [g,c] of [[1.75,hue],[1.15,'#ffffff']])fxCard('twinkle',0,x,y,z,g*k,{tint:c,rot:r+f*.7,near:.7});if(dodge)for(const g of [.62,.92])fxCard('ring',0,x,y,z,g*k,{tint:hue,near:.65})}}
// Trails behind a Pal that has been knocked away, and the hit that sent it.
function riftFlights(){
 for(const {points,streak:[,length],id} of launchPaths){const kind=fxKind[id];points.forEach(([x,y,z,at],i)=>{const v=(clock-at-.03)/(length*1.5);if(i%2||v<=0||v>=1)return;fxCard('smoke',.25+.65*v,x+.12*S(i),y+.12*C(i*2),z,.34+.30*v,{tint:'#eef1ff',a:.42*(1-v),rot:i})})}
 for(const q of launchBits){const t=clock-q.at;if(t<0||t>=q.life)continue;const v=t/q.life;chipCard(q.id,t*2+q.turn,q.x+q.dx*t,q.y+q.dy*t-2.4*t*t,q.z+q.dz*t,q.size*1.15*(1-v*v),1,q.turn+t*q.rate)}
 for(const q of launchDust){const v=(clock-q.at)/.42;smokeAt(q.x+q.dx*v*.42,q.y,q.z+q.dz*v*.42,v,q.size*2.6,'#e9e2d2',.7)}
 // Strong moves bring their own landing.
 for(const m of launchMarks)if(m.by&&!m.strong)hitFx(fxKind[m.by],m.x,m.y,m.z,Math.min(.99,Math.max(.01,(clock-m.at)/(launchTiers[m.tier].show*2.6))),[0,.66,.86,1.2][m.tier])
}
function riftWin(){if(!victory||still())return;const t=victoryTime(),p=victory.p,pop=victory.team?1.42:winBurst[p.id];if(!pop||t<pop||t>pop+.95)return;const f=(t-pop)/.95,[x,z,y]=victory.team?burstSpot():[p.x,p.z,p.y+1.2],s=victory.team?.75:1;
 fxCard('glow',0,x,y,z,1.8*s,{tint:fxHue[fxKind[p.id]],a:.55*(1-f),add:1,near:-.5});twinkles(x,y,z,f,few(14),1.9*s,'#ffe9a8',.24);for(let i=0;i<few(16);i++){const g=i*2.4,q=1.9*s*(1-(1-f)**2)*(.4+.6*fxRand(i));chipCard(p.id,f*2+i*.3,x+q*C(g),y+1.5*f*(.3+fxRand(i,2))-1.6*f*f,z+q*S(g)*.7,.26*s*(1-f*f),1,f*6+i)}}
function drawRift(){
 if(exploring&&!trialState||ending||typeof wild!=='undefined'&&wild||!riftOn())return;
 const at=team[1]?.lives?team[1]:team[0],ground=at?marketHeight(at.x,at.z):0;fxFloor=Number.isFinite(ground)&&ground>-1?ground:0;
 let shade=0;if(charging)shade=.62*smooth(charging.time,0,.25);
 for(const a of team){
  const b=team[1-a.side],s=a.show;
  if(s){const c=s.contact,t=showAge(a),d=Math.hypot(c.ex-c.x,c.ez-c.z)||1,live=c.connected&&s.b.lives===s.lives,o={x:c.ex,y:c.ey+1.05,z:c.ez,ux:(c.ex-c.x)/d,uz:(c.ez-c.z)/d};if(t>=0&&t<1.4)riftMove(a.id,s.big,t,a,o,live?{x:s.b.x,y:s.b.y,z:s.b.z}:{x:c.ex,y:Math.max(0,c.ey),z:c.ez},c.connected);shade=Math.max(shade,(s.big?.62:.34)*held(t,.05,s.big?.7:.4,s.big?1.2:.8))}
  else{const plain=!a.cast&&a.move===1&&a.contact&&!a.contact.connected&&clock-a.contact.at<.78,t=plain?(clock-a.contact.at)/.78:signatureTime(a),c=plain?{...a.contact,duration:.78}:a.cast;if(t!==null){const d=Math.hypot(c.ex-c.x,c.ez-c.z)||1,o={x:c.ex,y:c.ey+1.05,z:c.ez,ux:(c.ex-c.x)/d,uz:(c.ez-c.z)/d};riftMove(a.id,!!c.ultimate,still()?.32:t*c.duration,a,o,{x:c.ex,y:c.ey,z:c.ez},!!c.hit);shade=Math.max(shade,c.hit?.25:0)}else if(a.attack||a.contact)riftStrike(a)}
 }
 if(charging)riftCharge();if(inDuel()||trialState)riftGusts();if(inDuel())riftFlights();riftWarnings();riftWin();if(inDuel())riftShade(shade);flushFx();fxFloor=0
}
