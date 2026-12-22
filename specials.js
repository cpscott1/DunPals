// Draw in world units on the existing effects layer. A cast remembers its
// origin because Mist Step changes position on the same tick as the hit.
function drawSignature(a,fx,h){
 // Live hits resolve on input. Start at contact and let the trail retract.
 // Keep the full wind-up for previews and missed casts.
 const neutral=still(),t=neutral?.38:fx.hit&&!fx.preview?.18+.82*fx.t:fx.t;
 const rival=team[1-a.side];
 const target=fx.hit&&rival?.lives===fx.targetLives?rival:null;
 const start=project(fx.x,fx.z,fx.y+.52*h),here=project(a.x,a.z,a.y+.52*h);
 const end=target?project(target.x,target.z,target.y+(fx.preview?.74:.84)):project(fx.ex,fx.ez,fx.ey+.84);
 const [x,y,p]=here;
 if(!p||!start[2]||!end[2])return;
 const dx=(end[0]-x)/p,dy=(end[1]-y)/p,originX=(start[0]-x)/p,originY=(start[1]-y)/p;
 const fade=(1-ramp(t,.59,1))*(fx.preview?.84*ramp(t,0,.12):1);
 const burst=fx.preview?ramp(t,0,.48):1-(1-t)**3;
 ctx.save();ctx.translate(x,y);ctx.scale(p,p);
 ctx.lineJoin='round';ctx.lineCap='round';ctx.shadowBlur=0;
 const path=(points,color,w,alpha=1,fill=false)=>{
  ctx.globalAlpha=fade*alpha;ctx.beginPath();
  for(let i=0;i<points.length;i+=2)i?ctx.lineTo(points[i],points[i+1]):ctx.moveTo(points[i],points[i+1]);
  if(fill){ctx.closePath();ctx.fillStyle=color;ctx.fill()}
  else{ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke()}
 };
 const oval=(u,v,r,s,color,alpha=1,w=0,angle=0)=>{
  ctx.globalAlpha=fade*alpha;ctx.beginPath();ctx.ellipse(u,v,r,s,angle,0,tau);
  if(w){ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke()}
  else{ctx.fillStyle=color;ctx.fill()}
 };
 function star(u,v,r,color){
  path([u,v-r,u+r*.24,v-r*.22,u+r*.72,v,u+r*.24,v+r*.22,u,v+r,u-r*.24,v+r*.22,u-r*.72,v,u-r*.24,v-r*.22],color,0,.96,true)
 }
 function polygon(u,v,n,r,angle,color,w,alpha=1){
  const q=[];
  for(let i=0;i<=n;i++)q.push(u+r*C(angle+tau*i/n),v+r*S(angle+tau*i/n));
  path(q,color,w,alpha,!w)
 }
 const dir=Math.atan2(dy,dx);
 switch(a.id){
 case 'shadowpuff':{
  // Launch from the cast point even if Puff moves during recovery.
  const arrival=fx.preview?.35:.18,flight=ramp(t,0,arrival);
  const impact=ramp(t,arrival,.86),size=h/1.7;
  const ax=dx-originX,ay=dy-originY,heading=Math.atan2(ay,ax);
  const arc=Math.min(.32*size,Math.hypot(ax,ay)*.13);
  const point=f=>[originX+ax*f,originY+ay*f-arc*S(Math.PI*f)];
  const [u,v]=point(flight);
  // Two strands converge into a single violet bolt. Retract the tail on arrival.
  if(!neutral&&t<arrival+.29){
   const tail=ramp(t,arrival*.36,arrival+.29);
   for(const side of [-1,1]){
    let previous=point(tail);
    for(let i=1;i<=20;i++){
     const f=tail+(flight-tail)*i/20,[px,py]=point(f);
     const bend=side*.17*size*S(Math.PI*f)*S(tau*f+.8);
     const next=[px-S(heading)*bend,py+C(heading)*bend];
     const segment=[...previous,...next],w=i/20;
     path(segment,'#492187',.22*w*size,.73*w);
     path(segment,side>0?'#cf94ff':'#faeaff',.075*w*size,.94*w);
     previous=next
    }
   }
  }
  if(t<arrival||!target){
   const r=.25*size*(1-impact);
   oval(u,v,r*1.45,r*1.45,'#8133d7',.32);
   oval(u,v,r,r,'#421478',.95);
   star(u,v,r*.89,'#ffeaff')
  }else{
   const r=(.28+.86*impact)*size;
   oval(dx,dy,r,r,'#6525ae',.85,.115*size*(1-impact));
   oval(dx,dy,r*1.09,r*1.09,'#ecc2ff',.91,.034*size);
   for(let i=0;i<8;i++){
    const angle=heading+i*tau/8+.42*impact;
    star(dx+r*C(angle),dy+r*S(angle),(.16-.09*impact)*size,i%2?'#f5d4ff':'#bd80ff')
   }
   star(dx,dy,.43*size*(1-ramp(t,arrival,arrival+.2)),'#fff4c8')
  }
  break;
 }
 case 'bonepup':
  for(let i=0;i<4;i++){
   const f=fx.preview?ramp(t-i*.11,0,.54):(t*1.55+i/4)%1,r=.25+.68*f;
   oval(dx*f,dy*f-.2*(1-f),.12+r*.19,r,i%2?'#ffdf97':'#fffaf0',1-f*.7,.055,dir)
  }
  for(let k of [-1,1])path([-.1,-.64,k*.18,-.94,k*.2,-.74,k*.48,-1.1],'#ffcb63',.06);
  break;
 case 'cogcritter':
  for(let k of [-1,1]){
   const u=k*(fx.preview?1.02:.83),v=k*.39,r=k>0?.45:.34,l=k*t*10;
   const gear=[];
   for(let i=0;i<=32;i++){let b=l+i*tau/32,d=i%4<2?r:r*.76;gear.push(u+C(b)*d,v+S(b)*d)}
   path(gear,'#ffb531',.075);oval(u,v,r*.42,r*.42,'#fff3ac',1,.06);
   path([u,v,u+k*.22,v-.24,u-k*.09,v-.21,u+k*.29,v-.62],'#8ffaff',.052)
  }break;
 case 'runturtle':
  polygon(0,0,6,1.18,-tau/4,'#38e8cf',0,.17);
  polygon(0,0,6,1.18,-tau/4,'#a0fff1',.06);
  polygon(0,0,6,.49,-tau/4,'#ffed9c',.042);
  for(let i=0;i<6;i++){
   const l=i*tau/6-tau/4;
   path([C(l)*.49,S(l)*.49,C(l)*1.18,S(l)*1.18],'#c3fff5',.035);
   star(C(l)*.89,S(l)*.89,.09+.04*S(t*9),'#fff6b2')
  }break;
 case 'flufflelgolem':{
  const u=target?dx:dx*.54,v=target?dy+.82:dy*.54+.95;
  oval(u,v,.15+burst*1.45,.06+burst*.4,'#ffe8a0',.9,.08);
  for(let i=0;i<9;i++){
   const l=i*tau/9,b=C(l)*burst,c=S(l)*burst*.32;
   path([u,v,u+b*.47+.08,v+c*.42,u+b*.7-.06,v+c*.8,u+b*1.48,v+c*1.5],'#633c36',.045);
   const X=u+b*1.22,Y=v+c-4*t*(1-t)*(.52+.19*(i%4));
   polygon(X,Y,5,.1+.05*(i%3),l+t*4,'#815041',0);
   path([X-.09,Y-.05,X,Y-.11,X+.095,Y-.03],'#ffd78f',.046)
  }break}
 case 'gemmuncher':
  for(let i=0;i<7;i++){
   const l=i*tau/7+2*t,r=1.18-.83*t,u=C(l)*r,v=S(l)*r,b=.21-.08*t;
   path([u,v-b,u+b*.65,v,u,v+b,u-b*.65,v],'#9c56ff',0,1,true);
   path([u,v-b,u,v+b,u-b*.65,v],'#aefaff',0,1,true);
   star(u+.08,v-b,.08,'#ffffff')
  }break;
 case 'lanternwhisp':
  for(let i=0;i<20;i++){
   const f=Math.max(0,burst-i*.031),l=f*tau*1.7+t*8,r=.13+.26*f;
   const u=dx*f+C(l)*r,v=dy*f+S(l)*r-.5*t*f,b=.21-i*.007;
   oval(u,v,b,b*1.36,'#ff5623',.8);oval(u,v,b*.56,b*.84,'#ffe76b',.98)
  }break;
 case 'mistkitty':
  if(fx.preview){
   for(let i=1;i<=14;i++){
    const f=i/16,u=originX*(1-f),v=originY*(1-f)+.3*S(f*tau)-.25*t;
    oval(u,v,.12,.072,'#a2f6ff',.52,.026);
    if(i%3===0)star(u,v-.16,.095,'#fffaff')
   }
   break
  }
  for(let i=0;i<5;i++){
   const f=i/4,u=originX*(1-f),v=originY*(1-f)-.31*S(f*Math.PI)-t*.26;
   const c=i%2?'#bcacff':'#a2f6ff';
   oval(u,v,.42,.34,c,.46);
   for(let k of [-1,1])path([u+k*.39,v,u+k*.34,v-.55,u+k*.04,v-.26],c,0,.63,true);
   star(u+.28,v+.28,.11,'#ffffff')
  }break;
 case 'puddleimp':
  for(let j=0;j<3;j++){
   const q=[];
   for(let i=0;i<=32;i++){
    const f=i/32,l=j*tau/3+f*6-t*7,r=1.2*(1-f)+.08;
    q.push(dx*.48+C(l)*r,.74+dy*.35+S(l)*r*.32-f*.26)
   }
   path(q,j?'#28bafa':'#095cae',.14,.77);path(q,'#d6ffff',.04);
   const f=(t+j/3)%1;oval(dx*(1-f),dy*(1-f)-.26*S(Math.PI*f),.1,.14,'#92faff')
  }break;
 case 'slimebun':
  for(let i=0;i<5;i++)oval(0,1-i*(.05+.17*burst),.42-i*.037,.096,'#ff9bcd',.92,.05);
  if(target&&(!fx.preview||t>.38))for(let i=-1;i<=1;i++){
   const u=dx+i*.35,v=dy+.48+Math.abs(i)*.19;
   path([u,v+.63,u,v,u-.11,v+.18,u,v,u+.11,v+.18],'#fff29a',.058)
  }
  star(dx*burst,dy*burst,.31,'#fff7aa');break
 }
 ctx.restore()
}

// Ultimate effects share the combat clock, with a separate shape and palette per Pal.
const finishers={
 shadowpuff:['Midnight Eclipse','#462071','#d395ff',8],
 bonepup:['Howling Comet','#934323','#ffcf84',5],
 cogcritter:['Overdrive','#994019','#ffae42',12],
 runturtle:['Tidal Fortress','#086877','#53f6e7',6],
 flufflelgolem:['Summit Breaker','#493a76','#b2caff',4],
 gemmuncher:['Prism Cascade','#932263','#ff91d3',7],
 lanternwhisp:['Solar Flare','#a94b12','#ffec79',10],
 mistkitty:['Moonlit Claws','#513895','#a9e6ff',3],
 puddleimp:['Maelstrom','#164999','#79ceff',9],
 slimebun:['Bloom Burst','#296944','#acff88',5],
 cuddlecrown:['Royal Radiance','#923764','#ffafd4',6]
};
function drawUltimate(a,fx,h){
 const [name,shade,light,count]=finishers[a.id];
 const t=fx.hit?.19+.81*fx.t:fx.t,quiet=still(),gold='#ffdb76';
 // Track knockback, but never drag a hit across the arena to a respawn.
 const b=team[1-a.side];
 const target=fx.hit&&b&&b.lives===fx.targetLives?b:null;
 const [sx,sy,p]=project(fx.x,fx.z,fx.y+h*.5);
 const [x,y,q]=target?project(b.x,b.z,b.y+(boss&&b.side?1.45:.93)):project(fx.ex,fx.ez,fx.ey+.93);
 if(!p||!q||p<0||q<0)return;
 const size=Math.min(q,height*.12),flight=ramp(t,0,.19),fade=1-ramp(t,.59,1);
 const dx=x-sx,dy=y-sy,length=Math.hypot(dx,dy)||1;
 ctx.save();ctx.lineJoin=ctx.lineCap='round';
 // Braided trails converge at the point of impact.
 if(!quiet&&t<.52){
  ctx.globalAlpha=1-ramp(t,.17,.52);
  const arc=({bonepup:.82,cogcritter:0,runturtle:-.32,flufflelgolem:-.58,gemmuncher:1.6,lanternwhisp:1,mistkitty:.1,puddleimp:.08,slimebun:.75})[a.id]??.35;
  for(const side of [-1,0,1]){
   ctx.beginPath();
   for(let j=0;j<=22;j++){
    const u=(ramp(t,.19,.52)+(1-ramp(t,.19,.52))*j/22)*flight;
    const bend=size*side*.59*S(Math.PI*u)*C(tau*u-6*t);
    const px=sx+dx*u-dy/length*bend,py=sy+dy*u+dx/length*bend-size*arc*S(Math.PI*u);
    if(j)ctx.lineTo(px,py);else ctx.moveTo(px,py)
   }
   ctx.strokeStyle=shade;ctx.lineWidth=size*(side?.09:.23);ctx.stroke();
   ctx.strokeStyle=side?light:'#fff5bb';ctx.lineWidth=size*(side?.042:.10);ctx.stroke()
  }
 }
 if(t>.11&&fx.hit){
  const wave=ramp(t,.11,.87),r=size*(.58+wave*1.22);
  ctx.translate(x,y);ctx.globalAlpha=fade;
  ctx.shadowColor=light;ctx.shadowBlur=quiet?0:9;
  if(a.id!=='shadowpuff'&&a.id!=='cuddlecrown')ultimateImpact(a.id,size,wave,shade,light);
  else {
  ellipse(0,0,r,r,shade+'25',light);
  ellipse(0,0,r*.9,r*.9,'transparent',gold);
  for(let i=0;i<count;i++){
   ctx.save();ctx.rotate(i*tau/count+wave*.84);
   const w=size*.10,tip=r+size*(i%2?.22:.46);
   ctx.beginPath();ctx.moveTo(r*.82,0);
   ctx.lineTo(r,w);ctx.lineTo(tip,0);ctx.lineTo(r,-w);ctx.closePath();
   ctx.fillStyle=i%2?light:gold;ctx.fill();ctx.restore()
  }
  if(a.id==='shadowpuff'){
   // Two arcs form a crescent, leaving the opponent visible in the middle.
   ctx.rotate(-.55);ctx.beginPath();ctx.arc(0,0,r*.84,.5,tau-.5);
   ctx.bezierCurveTo(-r*.91,-r*.97,-r*.91,r*.97,r*.84*C(.5),r*.84*S(.5));
   ctx.fillStyle=shade;ctx.fill();ctx.strokeStyle='#f0d6ff';ctx.lineWidth=2;ctx.stroke()
  }
  }
  ctx.restore();ctx.save()
 }
 ctx.globalAlpha=fade;ctx.shadowBlur=0;ctx.textAlign='center';ctx.font='bold 13px system-ui';
 const caption=fx.hit?'✦ '+name+' ✦':'Ultimate missed';
 const widthPx=(ctx.measureText(caption)?.width||142)+24;
 const tx=Math.max(widthPx/2+5,Math.min(width-widthPx/2-5,sx));
 const ty=Math.max(42,Math.min(height-102,sy+p*(h*.5+.54)));
 ctx.fillStyle='#101730f5';ctx.fillRect(tx-widthPx/2,ty-16,widthPx,24);
 ctx.fillStyle=fx.hit?gold:'#ffe6da';ctx.fillText(caption,tx,ty);
 ctx.restore()
}

// Local coordinates are measured in projected arena units at the target.
function ultimateImpact(id,size,u,dark,light){
 ctx.save();
 const scale=size*(.68+.55*Math.sin(u*2.2));
 ctx.scale(scale,scale);ctx.shadowBlur*=.5;
 const white='#fff9dd';
 function paint(fill,edge=light,w=.055){
  ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=edge;ctx.lineWidth=w;ctx.stroke()
 }
 function poly(points,...style){
  ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();paint(...style)
 }
 function oval(x,y,w,h,angle,...style){
  ctx.beginPath();ctx.ellipse(x,y,w,h,angle,0,tau);paint(...style)
 }
 function radial(n,fn){
  for(let i=0;i<n;i++){ctx.save();ctx.rotate(tau*i/n);fn(i);ctx.restore()}
 }
 switch(id){
 case 'bonepup':
  ctx.rotate(-.42+.32*u);
  for(const i of [-1,0,1])poly([[-.55,i*.35-.1],[-2+u,i*.48-.52],[-.55,i*.35+.13]],light,white,.03);
  for(const i of [-1.5,-.5,.5,1.5])oval(i*.51,-.85+i*i*.18,.2,.31,i*.28,light,dark,.08);
  ctx.beginPath();ctx.moveTo(0,.65);ctx.bezierCurveTo(-1.55,1.3,-.52,-.28,0,-.28);
  ctx.bezierCurveTo(.52,-.28,1.55,1.3,0,.65);paint(dark+'58',light,.1);break;
 case 'cogcritter':{
  ctx.rotate(u*3);
  const teeth=Array.from({length:48},(_,i)=>{
   const r=i%4<2?1.28:1,a=i*tau/48;return [r*C(a),r*S(a)]
  });
  poly(teeth,dark+'99',light,.1);
  oval(0,0,.82,.82,0,'transparent',white);
  radial(6,()=>poly([[.38,-.05],[.8,-.1],[.8,.1],[.38,.05]],light));
  oval(0,0,.36,.36,0,'transparent',light,.09);break
 }
 case 'runturtle':{
  const hex=r=>Array.from({length:6},(_,i)=>[r*S(i*tau/6),r*C(i*tau/6)]);
  poly(hex(1.3),dark+'40',light,.11);
  radial(6,()=>poly([[0,.58],[-.48,.29],[-1.09,.63],[0,1.26]],dark+'22',white,.035));
  poly(hex(.52+.06*C(14*u)),light+'35',light,.08);break
 }
 case 'flufflelgolem':
  for(const i of [0,-1,1]){
   const x=i*.79,y=.8-((i?2.35:1.35)-Math.abs(i)*.58)*Math.min(1,u*5);
   poly([[x-.56,.84],[x+i*.28,y],[x+.56,.84]],dark+'60');
   poly([[x,.84],[x+i*.28,y],[x+.56,.84]],light+'72',white,.03)
  }
  radial(8,i=>{const x=1+u*(i%2?.9:1.2);poly([[x,0],[x+.13,-.11],[x+.24,.06],[x,.16]],dark)});break;
 case 'gemmuncher':
  for(const i of [-2,2,-1,1,0]){
   ctx.save();ctx.translate(i*.57,((u*1.6+i*.29+1.5)%1-.5)*2.35);
   const s=i?.68:1.12;ctx.scale(s,s);
   poly([[0,-.83],[.47,-.18],[0,.83],[-.47,-.18]],dark+'ca',white);
   poly([[0,-.83],[.47,-.18],[0,.83],[.07,-.18],[-.47,-.18]],light,white,.03);ctx.restore()
  }break;
 case 'lanternwhisp':
  ctx.rotate(-u*2.6);
  radial(10,i=>{
   ctx.beginPath();ctx.moveTo(.64,-.2);
   ctx.quadraticCurveTo(1,-.34,1.46+.18*S(i+17*u),.31);
   ctx.quadraticCurveTo(1,.03,.64,.2);paint('#ff751b',light)
  });
  oval(0,0,.65,.65,0,dark+'66',white,.1);break;
 case 'mistkitty':
  ctx.rotate(.72);
  for(const i of [-1,0,1]){
   const x=i*.5,y=Math.min(1.52,-1.3+Math.max(0,u-.08*(i+1))*14);
   ctx.beginPath();ctx.moveTo(x,-1.54);ctx.quadraticCurveTo(x+.08,0,x,y);
   ctx.quadraticCurveTo(x+.68,0,x,-1.54);paint(light,dark,.09);
   ctx.strokeStyle=white;ctx.lineWidth=.035;ctx.stroke()
  }break;
 case 'puddleimp':
  for(let i=0;i<5;i++){
   const y=.94-i*.45,r=.54+i*.22;
   oval(0,y,r,.26,-.13,dark+'70',light,.075);
   oval(r*C(u*10+i),y+.26*S(u*10+i),.14,.1,0,white,dark,.03)
  }break;
 case 'slimebun':
  ctx.rotate(.38*u);
  radial(5,()=>{
   oval(.88,0,.55,.37,0,dark+'bb',light,.08);
   oval(.96,0,.26,.12,0,light,white,.025);
   oval(1.25+.6*u,.63,.084,.084,0,'#ffcd44',white,.03)
  });
  oval(0,0,.45,.45,0,'#ffad2466','#ffea71',.09);break
 }
 ctx.restore()
}
