// What wild battle moves look like. Each strong move gathers around its Pal, travels, lands big, and leaves something behind.
// ---- Strong moves. u runs through the whole move; it always lands at .66.
const castHit=.66,span01=(u,a,b)=>Math.max(0,Math.min(1,(u-a)/(b-a)));
function castFx(w,u,n){
 const kind=fxKind[w.you.id],{a,b,ux,uz}=w.st,tall=wildTall(w),mid=tall*.5,big=w.big?1.45:1.12,hue=fxHue[kind],after=span01(u,castHit,1),me={x:n.me.x,y:n.me.y,z:n.me.z},t=fxTime(),N=k=>env.low?Math.ceil(k*.6):k;
 const on=(s,side,y)=>[a.x+(b.x-a.x)*s+uz*side,y,a.z+(b.z-a.z)*s-ux*side];
 const g=ease(u,.03,.24)*back(u,.32,.42);
 // Everybody's move begins with light pooling around them.
 if(g>0)fxCard('glow',0,me.x,me.y+.5,me.z,1.0+.25*g,{tint:hue,a:.5*g,add:1,near:-.35});
 if(kind==='fire'){
  for(let i=0;i<N(9);i++){const k=i*tau/N(9)+u*13,r=1.15-.50*g;flameAt(i,me.x+r*C(k),Math.max(0,me.y-.15),me.z+r*S(k),(.16+.13*g)*Math.min(1,g*2),Math.min(1,g*1.6))}
  embersAt(me.x,.1,me.z,span01(u,.05,.42),14,1.1);
  // A ribbon of fire winds across the room.
  const head=ease(u,.30,.62),fade=back(u,.62,.76);if(u>.30&&fade>0){for(let i=0;i<N(30);i++){const s=head-i*.027*(30/N(30));if(s<0)break;const q=s*8.5+1,c=S(Math.PI*Math.min(1,s*1.02)),[x,y,z]=on(s,.52*S(q)*c,.62+.42*C(q)*c+(mid-.62)*s),k=1-i/N(30);
    fxCard('blast',.18+.42*(1-k)+.04*(i%3),x,y,z,(.15+.24*k)*(1+.18*S(t*17+i*2)),{a:Math.min(1,k*2)*fade,add:.45,rot:i*1.7+t*3});if(i%3===0)flameAt(i,x,y-.10,z,.12+.12*k,k*fade)}}
  // It wraps the target in a whirl of flame, then climbs away as embers.
  const e=ease(u,.60,.70)*back(u,.84,.98);if(e>0)for(let j=0;j<3;j++)for(let i=0;i<N(7);i++){const k=i*tau/N(7)+u*(24-j*5)+j,r=(.62+.20*j)*big*(1-.15*after);flameAt(i+j*5,b.x+r*C(k),.02+j*.36*e*tall,b.z+r*S(k),(.30-.05*j)*big*e,e,.18*S(k*2))}
  hitFx('fire',b.x,mid,b.z,after*1.15,big*1.15);embersAt(b.x,.2,b.z,span01(u,.68,1),N(30),1.3,'#ffa53a',2.6)
 }
 if(kind==='night'||kind==='crown'){
  const piece=kind==='night'?'feather':'gem',M=N(16);for(let i=0;i<M;i++){
   const o=span01(u,.28+.012*i,.60+.004*i),s=ease(o,0,1);let x,y,z,k=i*tau/M*2+u*15;
   if(o<=0){const r=1.05-.25*g;x=me.x+r*C(k);z=me.z+r*S(k);y=me.y+.15+1.0*((i/M+u*1.3)%1)}else{const r=.62*(1-s)**.6+.10;[x,y,z]=on(s,r*S(k),.75+(mid-.75)*s+r*C(k)*.8)}
   const q=o>=1?0:Math.min(1,g*2+o*4);if(q>0){fxCard(piece,(t*1.1+i*.23)%1,x,y,z,.27*q,{rot:k+1,add:.12});fxCard('glow',0,x,y,z,.24*q,{tint:hue,a:.30,add:1});if(o>0&&i%2)fxCard('smoke',.35+.4*o,x-ux*.18,y,z-uz*.18,.24,{tint:kind==='night'?'#6a54c8':'#ffe6a6',a:.38})}
  }
  hitFx(kind,b.x,mid,b.z,after*1.1,big*1.2);if(after>0)for(let i=0;i<N(12);i++){const f=after,k=i*2.4,r=(.3+1.0*fxRand(i))*(1-(1-f)**2);fxCard(piece,(f*1.4+i*.3)%1,b.x+r*C(k)+.12*S(f*7+i),Math.max(.1,mid+.9*fxRand(i,2)*Math.min(1,f*3)+.4-1.25*f*(.6+.4*fxRand(i,3))),b.z+r*S(k)*.8,.20*back(f,.7,1),{rot:S(f*6+i)*1.2+i})}
 }
 if(kind==='sound'){
  for(let i=0;i<3;i++){const f=(u*7+i/3)%1;if(g>0)fxCard('ring',0,me.x,me.y+.62,me.z,1.15*(1-f)+.12,{tint:hue,a:g*f,add:.8,near:.1})}
  for(let i=0;i<6;i++){const v=span01(u,.29+.045*i,.45+.045*i);if(v<=0||v>=1)continue;const [x,y,z]=on(.10+.90*v,0,.66+(mid-.66)*v),k=(.24+.78*v)*big;
   for(let j=0;j<3;j++)fxCard('ring',0,x-ux*.09*j,y,z-uz*.09*j,k*(1-.10*j),{tint:j?'#ffd486':'#fffbe8',a:(.95-.28*j)*S(Math.PI*Math.min(1,.18+v*.85)),add:.45,face:[ux,uz]});
   smokeAt(x,.10,z,.25+.5*v,.32,'#cfd4e8',.30)}
  hitFx('sound',b.x,mid,b.z,after*1.1,big*1.25);dustAt(b.x,b.z,span01(u,.66,.94),1.5)
 }
 if(kind==='brass'||kind==='gem'){
  const p=kind,brass=p==='brass',piece=brass?'gear':'gem',M=N(9);
  for(let i=0;i<N(7);i++){const k=i*tau/N(7)+u*9,r=.95-.1*g;if(g>0)fxCard(piece,(t+i*.2)%1,me.x+r*C(k),me.y+.35+.9*g+.12*S(k*2),me.z+r*S(k),.21*g,{rot:brass?k*2:.25*S(k)});}
  // They shoot up out of sight, then come down one after another.
  for(let i=0;i<N(7);i++){const v=span01(u,.29+.008*i,.42+.008*i);if(v>0&&v<1){const k=i*tau/N(7);fxCard(piece,(t+i*.2)%1,me.x+.85*C(k),me.y+1.2+3.2*v*v,me.z+.85*S(k),.21,{rot:k});fxCard('streak',0,me.x+.85*C(k),me.y+.95+3.2*v*v,me.z+.85*S(k),.28,{tint:hue,a:.7,add:.9,rot:Math.PI/2,tall:.5})}}
  for(let i=0;i<M;i++){const v0=.42+.21*i/M,v=(u-v0)/.085;if(v<0)continue;const k=i*2.4,r=(.45+.55*fxRand(i))*big,x=b.x+r*C(k),z=b.z+r*S(k)*.85,s=.30+.10*fxRand(i,2);
   if(v<1){const y=.2+3.3*(1-v*v);fxCard(piece,(t*1.3+i*.2)%1,x,y,z,s,{rot:brass?t*6+i:.2*S(i)});fxCard('streak',0,x,y+.42,z,.36,{tint:hue,a:.65,add:.9,rot:-Math.PI/2,tall:.55})}
   else{const f=(u-v0-.085)/.26;if(brass){if(f<1){const h=1-f;fxCard(piece,(f*2+i*.3)%1,x+C(k)*.8*f,.22+1.6*f*h*(1-.3*f),z+S(k)*.7*f,s*Math.min(1,h*4),{rot:t*8+i})}}else{const q=Math.min(1,f*6)*back(u,.90,.98);fxCard(piece,.1+.12*(i%6),x,.02+s*.62*q,z,s*1.25,{a:q>0?1:0,rot:.35*S(i*2.1)})}
    if(f<1){smokeAt(x,.12,z,f,.30,brass?'#d9cfc0':'#e6cfe6',.6,i%2*2);twinkles(x,.25,z,f,4,.45,hue,.15)}}}
  // The biggest one lands last.
  const v=span01(u,.52,castHit);if(v>0&&v<1){const y=mid+.2+3.4*(1-v*v);if(brass)fxCard('gear',(t*1.4)%1,b.x,y,b.z,.62*big,{rot:t*7,near:.3});fxCard('glow',0,b.x,y,b.z,.9,{tint:hue,a:.5,add:1})}
  if(brass&&after>0&&after<.75){const f=after/.75;fxCard('gear',(f*2)%1,b.x-ux*1.1*f+uz*.5*f,mid+.5+1.9*f-3.1*f*f,b.z-uz*1.1*f-ux*.5*f,.62*big*back(f,.8,1),{rot:-f*9,near:.3})}
  // Crystals burst up out of the floor in a ring.
  if(!brass&&u>castHit-.02){const q=ease(u,castHit-.02,.71),sink=back(u,.90,.985);for(let i=0;i<N(9);i++){const k=i*tau/N(9)+.3,r=(.68+.16*(i%2))*big,s=(.42+.16*(i%3))*big*(.4+.6*q);fxCard('gem',.06*(i%16),b.x+r*C(k),s*(.62*q-.35*(1-q))*sink,b.z+r*S(k)*.85,s*sink,{rot:-.42*C(k)*(cam.c>0?1:-1)});}}
  hitFx(kind,b.x,mid,b.z,after*1.1,big*1.2);dustAt(b.x,b.z,span01(u,.66,.92),1.4,brass?'#d2c8b8':'#dcc8e4')
 }
 if(kind==='tide'||kind==='rock'||kind==='jelly'||kind==='water'){
  const look={tide:['stone',4,.36],rock:['moss',4,.40],jelly:['jelly',5,.36],water:['bubble',N(9),.30]}[kind],[piece,M,size]=look,bounce=kind==='rock'||kind==='jelly',wet=kind!=='rock',spray={tide:'#7ff0e2',jelly:'#8ee23c',water:'#8ad0ff'}[kind];
  // They rise out of the ground around the Pal.
  if(g>0){for(let i=0;i<M;i++){const k=i*tau/M+u*6,r=1.0,rise=ease(u,.05+.015*i,.22+.015*i);fxCard(piece,(t*.7+i*.27)%1,me.x+r*C(k),-.3+1.15*rise+.06*S(t*5+i),me.z+r*S(k),size*.75*rise*back(u,.34,.40),{rot:bounce?.2*S(k):0,add:kind==='water'?.25:0});const f=span01(u,.06+.015*i,.24+.015*i);if(wet)liquidAt(me.x+r*C(k),.24,me.z+r*S(k),f,.36,spray);else smokeAt(me.x+r*C(k),.10,me.z+r*S(k),f,.34,'#cbbd9c',.7)}}
  for(let i=0;i<M;i++){
   const last=i===M-1,t0=.29+.20*i/M,t1=last?castHit:t0+.20,v=(u-t0)/(t1-t0),s=size*(last&&kind!=='water'?1.55:.95+.25*fxRand(i))*big*.95,lane=(fxRand(i,3)-.5)*(last?.1:kind==='water'?1.5:.9);if(v<0)continue;
   if(v<1){let [x,y,z]=on(.08+.92*v,lane*S(Math.PI*v),0);
    if(bounce){const h=Math.abs(C(v*Math.PI*2.5));y=s*.8+(1.05-.45*v)*h+(mid-s*.8)*ease(v,.86,1);for(let j=0;j<2;j++){const at=.2+.4*j,f=(v-at)/.34,[p,,q]=on(.08+.92*at,lane*S(Math.PI*at),0);if(kind==='rock')smokeAt(p,.14,q,f,.42*big,'#cbbd9c',.8,j*2);else liquidAt(p,.26,q,f,.42*big,spray)}}
    else y=.7+(mid-.7)*v+(kind==='water'?.55+.3*S(i*3):1.15)*S(Math.PI*v);
    const sq=bounce?1-.22*(1-Math.min(1,Math.abs(C(v*Math.PI*2.5))*3)):1;
    fxCard(piece,(v*(kind==='jelly'?.8:1.9)+i*.3)%1,x,y,z,s,{wide:kind==='water'?1+.10*S(t*11+i):2-sq,tall:kind==='water'?1-.10*S(t*11+i):sq,rot:bounce&&kind==='rock'?-v*9:0,add:kind==='water'?.25:0});
    if(kind==='tide')for(let j=1;j<6;j++){const p=v-j*.045;if(p>0){const [q,,r]=on(.08+.92*p,lane*S(Math.PI*p),0);fxCard('bubble',0,q,.7+(mid-.7)*p+1.15*S(Math.PI*p)+.05*S(j*4+t*9),r,.15*(1-j/7),{tint:'#a8fff0',a:.85,add:.3})}fxCard('glow',0,x,y,z,s*1.2,{tint:hue,a:.12,add:1})}}
   else if(!last){const f=(u-t1)/.20,x=b.x+(fxRand(i,5)-.5)*.6*big,y=mid+(fxRand(i,6)-.4)*.6;if(wet)liquidAt(x,y,b.z,f,.62*big,spray);else{smokeAt(x,y,b.z,f,.5*big,'#d6c6a4',.8);chipsAt('moss',x,y,b.z,f,3,.8,.12)}}
  }
  hitFx(kind,b.x,mid,b.z,after*1.1,big*1.3);if(kind==='rock')dustAt(b.x,b.z,span01(u,.66,.96),1.7,'#cbbd9c');if(kind==='water')splashAt(b.x,b.z,span01(u,.66,.92),1.5)
 }
 if(kind==='claw'){
  if(g>0){for(let i=0;i<N(12);i++){const f=(u*4.2+i/N(12))%1,k=i*2.4,r=1.35*(1-f);fxCard('twinkle',0,me.x+r*C(k),me.y+.35+.9*fxRand(i)*(1-f)+.2,me.z+r*S(k),.20*S(Math.PI*f)*g,{tint:i%2?'#e9dcff':'#ffe9a8',add:.9,rot:f*3})}}
  // A shooting star crosses the room and opens into three great sweeps.
  const v=span01(u,.30,.55);if(v>0&&v<1)for(let j=0;j<N(12);j++){const p=ease(v,0,1)-j*.03;if(p<0)break;const [x,y,z]=on(p,.35*S(p*6),.65+(mid-.65)*p+.5*S(Math.PI*p)),k=1-j/N(12);fxCard(j?'glow':'twinkle',0,x,y,z,(j?.22:.55)*(.3+.7*k),{tint:j?'#a98bff':'#ffffff',a:k,add:1,rot:u*20});if(j%3===2)fxCard('twinkle',0,x,y-.1,z,.16*k,{tint:'#ffe9a8',add:.9,rot:j})}
  for(let i=0;i<3;i++){const f=(u-(.49+.075*i))/.20;if(f>0&&f<1)fxCard('claw',f,b.x,mid+.05,b.z,big*(1.02+.10*i),{wide:i%2?-1:1,rot:[.1,-.1,.5][i],add:.55,near:.45})}
  hitFx('claw',b.x,mid,b.z,after*1.1,big*1.25);twinkles(b.x,mid,b.z,span01(u,.66,1),N(16),1.5,'#ffe9a8',.22,1.2)
 }
}
// Quick moves leave a trail of what the Pal is made of.
function quickFx(w,u){
 const q=wildQuick[w.you.id],kind=fxKind[w.you.id],{a,ux,uz,d}=w.st,far=d-(w.big?1.05:.82),from=.10,n=env.low?7:13;if(still()||u<from)return;
 for(let j=1;j<=n;j++){const v=u-j*.011;if(v<from)break;const m=q.at(v),m0=q.at(Math.max(0,v-.012)),speed=Math.hypot((m.go||0)-(m0.go||0),((m.y||0)-(m0.y||0))/far,((m.side||0)-(m0.side||0))/far)/.012;if(speed<1.1||(m.y||0)<-.4)continue;
  const x=a.x+ux*(m.go||0)*far+uz*(m.side||0),z=a.z+uz*(m.go||0)*far-ux*(m.side||0),y=Math.max(0,m.y||0)+.42,k=1-j/(n+1),r=fxRand(Math.round(v*300)),jx=(r-.5)*.3;
  if(kind==='fire'){flameAt(j,x+jx*.4,y-.28,z,.16+.16*k,k);if(j%2)fxCard('ember',0,x+jx,y+.2*r,z,.06*k,{tint:'#ffc25a',add:1})}
  else if(kind==='night'){fxCard('smoke',.3+.5*(1-k),x,y,z,.34*k+.12,{tint:'#5b47ad',a:.45*k});if(j%4===1)fxCard('feather',(v*9)%1,x+jx,y+.2-.3*(1-k),z,.15*k+.04,{rot:j})}
  else if(kind==='water'||kind==='tide')fxCard('bubble',0,x+jx,y+jx,z,.11*k+.03,{tint:fxHue[kind],a:.9,add:.3});
  else if(kind==='jelly')fxCard('jelly',(v*7)%1,x+jx,Math.max(.08,y-.5*(1-k)),z,.09*k+.02);
  else if(kind==='rock'||kind==='sound'){if(y<.75)smokeAt(x+jx,.12,z,1-k*.9,.26,'#c9c3b4',.6*k)}
  else if(kind==='brass'){fxCard('ember',0,x+jx,.12+.25*r,z,.05*k,{tint:'#ffcf5a',add:1});if(j%3===0)fxCard('streak',0,x,y,z,.24*k,{tint:'#ffcf5a',a:.7*k,add:.9,rot:v*50,tall:.6})}
  else fxCard('twinkle',0,x+jx,y+jx,z,.17*k+.03,{tint:kind==='gem'?'#ffc0ee':'#e6d8ff',a:k,add:.9,rot:j})}
}
// The room dims for a strong move, and the move itself lights it.
const castDark=()=>wild?.phase==='cast'?ease(wildU(),.04,.20)*back(wildU(),.84,1):0;
function castLamp(){
 const w=wild,k=castDark();if(!(k>0)||!wildNow)return null;const u=wildU(),s=ease(u,.32,.62),{a,b}=w.st,c=rgbOf(fxHue[fxKind[w.you.id]]),pop=1+1.2*back(u,castHit,.84)*(u>castHit?1:0),p=k*pop*(fxKind[w.you.id]==='fire'&&!still()?1+.10*S(clock*19)+.06*S(clock*31):1);
 return [a.x+(b.x-a.x)*s,a.z+(b.z-a.z)*s,4.6,1.25*p,...c]
}
