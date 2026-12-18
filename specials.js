// Draw in world units on the existing effects layer. A cast remembers its
// origin because Mist Step changes position on the same tick as the hit.
function drawSignature(a,fx,h){
 const neutral=still(),t=neutral?.38:fx.t;
 const target=fx.hit?team[1-a.side]:null;
 const start=project(fx.x,fx.z,fx.y+.52*h),here=project(a.x,a.z,a.y+.52*h);
 const end=target?project(target.x,target.z,target.y+(fx.preview?.74:.84)):project(fx.ex,fx.ez,fx.y+.84);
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
