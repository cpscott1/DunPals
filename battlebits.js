// Solid things for wild encounters: stars, peaches, water and light on the floor. Every piece is a real shape with
// smooth light baked into its corners each frame, so nothing thrown, splashed or puffed up looks like a paper cutout.
const bitLight=[-.4705,.7340,.4893],rgbOf=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),blend3=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const lumps=(x,y,z)=>S(x*3.1+y*1.7)*.5+S(y*4.3-z*2.9+1.3)*.3+S(z*5.2+x*2.3+.7)*.2;
let bitStore=null;const bitShapes=()=>bitStore??=(()=>{
 // Turn a list of triangles into corners with positions, normals and colours. soft=1 rounds it, 0 keeps cut faces.
 const pack=(tris,soft)=>{
  const key=p=>p.map(v=>v.toFixed(3)).join(),sums=new Map(),faces=tris.map(([a,b,c,...k])=>{const u=b.map((v,i)=>v-a[i]),w=c.map((v,i)=>v-a[i]);let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const m=[0,1,2].map(i=>a[i]+b[i]+c[i]);if(!k[3]&&n[0]*m[0]+n[1]*m[1]+n[2]*m[2]<0)n=n.map(v=>-v);for(const p of [a,b,c]){const q=sums.get(key(p))||[0,0,0];sums.set(key(p),q.map((v,i)=>v+n[i]))}return {p:[a,b,c],n:unit3(n),k}}),out=[];
  for(const f of faces)f.p.forEach((p,i)=>{const s=soft?unit3(sums.get(key(p))):f.n;out.push(...p,...s,...f.k[i]||f.k[0])});return new Float32Array(out)};
 const ball=(n,m,shape,paint)=>{const at=(i,j)=>{const a=(i%n)*tau/n,e=-Math.PI/2+j*Math.PI/m,d=[C(e)*C(a),S(e),C(e)*S(a)];if(j===0||j===m)d[0]=d[2]=0;return {p:shape(d),k:paint(d)}},t=[];for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=at(i,j),b=at(i+1,j),c=at(i+1,j+1),d=at(i,j+1);if(j)t.push([a.p,b.p,c.p,a.k,b.k,c.k]);if(j<m-1)t.push([a.p,c.p,d.p,a.k,c.k,d.k])}return t};
 const grow=f=>d=>d.map(v=>v*f(...d)),one=c=>()=>c,W=[1,1,1];
 const prism=(pts,h,front,side)=>{const t=[],n=pts.length;pts.forEach((p,i)=>{const q=pts[(i+1)%n];t.push([[0,0,h],[...p,h],[...q,h],front],[[0,0,-h],[...p,-h],[...q,-h],front],[[...p,h],[...q,h],[...q,-h],side],[[...p,h],[...q,-h],[...p,-h],side])});return t};
 const star=(()=>{const p=Array.from({length:10},(_,i)=>{const r=i%2?.5:1,a=i*tau/10+Math.PI/2;return [r*C(a),r*S(a),0]}),t=[];p.forEach((q,i)=>{const n=p[(i+1)%10],c=i%2?[1,1,1]:[.86,.86,.86];t.push([[0,0,.36],q,n,c],[[0,0,-.36],q,n,c])});return t})();
 return {
  puff:pack(ball(20,14,grow((x,y,z)=>.93+.10*Math.abs(S(x*4.1+1)*S(y*4.7+z*1.3)*S(z*4.4+.5))**.5+.05*lumps(x*2.2,y*2.2,z*2.2)),one(W)),1),
  ball:pack(ball(14,10,grow(()=>1),one(W)),1),
  drop:pack(ball(12,9,([x,y,z])=>{const q=y>0?1-.42*y*y:1;return [x*q,y>0?y*1.22:y,z*q]},one(W)),1),
  peach:pack(ball(16,12,([x,y,z])=>{const f=1-.10*Math.exp(-(z*z)*30)*(x>0?1:0);return [x*f,y*.94-(y>.8?(y-.8)*.7:0),z*f]},d=>blend3([1,.62,.36],[1,.38,.36],Math.max(0,Math.min(1,.5+.6*d[0]+.3*d[1])))),1),
  leaf:pack([[[0,0,0],[.5,.18,.24],[1,.05,0],[.35,.7,.3]],[[0,0,0],[.5,.18,-.24],[1,.05,0],[.28,.58,.25]]],0),
  star:pack(star,0)
 }
})();
let bitData=new Float32Array(7*24000),bitCount=0;
// glow lifts a piece out of shadow, shine adds a wet highlight, rim lights its edge.
function bit(kind,x,y,z,size,{turn=[0,0,0],tint='#ffffff',glow=0,shine=0,rim=.18,wide=1,tall=1}={}){
 const m=bitShapes()[kind],n=m.length/9;if(!(size>.001))return;if((bitCount+n)*7>bitData.length){if(bitCount+n>70000)return;const next=new Float32Array(bitData.length*2);next.set(bitData);bitData=next}
 const [a,b,c]=turn,ca=C(a),sa=S(a),cb=C(b),sb=S(b),cc=C(c),sc=S(c),[R,G,B]=rgbOf(tint),ex=cam.s*cam.up,ey=cam.down,ez=cam.c*cam.up,hx=bitLight[0]+ex,hy=bitLight[1]+ey,hz=bitLight[2]+ez,hl=Math.hypot(hx,hy,hz);
 const spin=(px,py,pz)=>{let y=py*ca-pz*sa,q=py*sa+pz*ca,u=px*cb+q*sb,w=-px*sb+q*cb;return [u*cc-y*sc,u*sc+y*cc,w]};
 for(let i=0,j=bitCount*7;i<m.length;i+=9,j+=7){
  const [px,py,pz]=spin(m[i],m[i+1],m[i+2]);let [nx,ny,nz]=spin(m[i+3],m[i+4],m[i+5]);
  const key=Math.max(0,nx*bitLight[0]+ny*bitLight[1]+nz*bitLight[2]),face=Math.max(0,nx*ex+ny*ey+nz*ez),edge=(1-face)**3*rim,wet=shine?shine*Math.max(0,(nx*hx+ny*hy+nz*hz)/hl)**26:0,L=glow+(1-glow)*(.40+.12*ny+.66*key);
  bitData[j]=x+px*size*wide;bitData[j+1]=y+py*size*tall;bitData[j+2]=z+pz*size*wide;
  bitData[j+3]=Math.min(1.3,m[i+6]*R*L*(1-glow*.0)+edge*.75+wet);bitData[j+4]=Math.min(1.3,m[i+7]*G*L+edge*.9+wet);bitData[j+5]=Math.min(1.3,m[i+8]*B*(L+.05*(1-key))+edge+wet);bitData[j+6]=36
 }
 bitCount+=n
}
function flushBits(){if(crowns.length)drawPlace(liveMesh('crowns',null,crownMesh()),0,0,0,1);if(bitCount)drawPlace(liveMesh('bits',null,bitData.subarray(0,bitCount*7)),0,0,0,1);bitCount=0}
// A round tube with light rolled around it, for cables and hoops.
function roundTube(pts,r,tint,n=12,glow=.35){
 const out=[],col=rgbOf(tint),rows=pts.map((q,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],d=unit3([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),up=Math.abs(d[1])>.92?[1,0,0]:[0,1,0],s=unit3([d[1]*up[2]-d[2]*up[1],d[2]*up[0]-d[0]*up[2],d[0]*up[1]-d[1]*up[0]]),t=[s[1]*d[2]-s[2]*d[1],s[2]*d[0]-s[0]*d[2],s[0]*d[1]-s[1]*d[0]];return Array.from({length:n},(_,j)=>{const g=j*tau/n,m=[0,1,2].map(k=>s[k]*C(g)+t[k]*S(g)),key=Math.max(0,m[0]*bitLight[0]+m[1]*bitLight[1]+m[2]*bitLight[2]),L=glow+(1-glow)*(.36+.14*m[1]+.7*key),w=.5*Math.max(0,m[1]*.86+m[2]*.5)**18;return [...q.map((v,k)=>v+r*m[k]),...col.map(v=>Math.min(1.25,v*L+w)),36]})});
 for(let i=0;i+1<rows.length;i++)for(let j=0;j<n;j++){const k=(j+1)%n;out.push(...rows[i][j],...rows[i][k],...rows[i+1][k],...rows[i][j],...rows[i+1][k],...rows[i+1][j])}
 return new Float32Array(out)
}

// ---- What fills the air in a fight
let crowns=[];
const crownMesh=()=>{const v=[],n=env.low?36:60;for(const [x,z,f,size] of crowns){const h=size*.50*S(Math.PI*Math.min(1,f*1.02))**.8,r=size*(.20+.20*f),p=(i,q)=>{const a=i*tau/n,lobe=C(a*6+x)*.6+C(a*11+z)*.4,top=q**.8*(1+.17*lobe*q*q),out=r*(1-.14*S(Math.PI*q))+size*.20*q*q*q*(1+.6*f)*(1+.10*lobe);return [x+out*C(a),.02+h*top,z+out*S(a),.25+.7*q,.3,1,35]};const m=9;for(let j=0;j<m;j++)for(let i=0;i<n;i++)v.push(...p(i,j/m),...p(i,(j+1)/m),...p(i+1,(j+1)/m),...p(i,j/m),...p(i+1,(j+1)/m),...p(i+1,j/m))}crowns=[];return new Float32Array(v)};
const splashAt=(x,z,f,size=1)=>{if(!(f>0&&f<1))return;const n=env.low?9:15;for(let i=0;i<n;i++){const g=i*2.4,q=.55+.45*((i*7)%5)/4,r=(.14+.62*q*f)*size,up=size*(2.7*q*f*(1-f)*1.25+.04),v=1-2*f;bit('drop',x+C(g)*r,up,z+S(g)*r*.9,(.062+.03*(i%3))*size*(1-f*.55),{tint:'#66bcff',glow:.32,shine:.9,rim:.5,turn:[0,0,v<0?Math.PI:0],tall:1.1})}
 // A thin crown of water stands up around the splash and falls back in.
 if(f<.62)crowns.push([x,z,f/.62,size])};
function battleBits(){
 const w=wild,n=wildNow;if(!w||!n)return;const p=w.phase,u=wildU(),{a,b}=w.st,tall=wildTall(w),t=still()?0:clock,mine=w.you.id==='puddleimp',theirs=w.foe.id==='puddleimp';
 // Landings and take-offs kick up dust, or water when it is raining.
 const land=(x,z,f,s,c)=>wildRain()&&rainPower()>.5?splashAt(x,z,f,s*.8):dustAt(x,z,f,s,c);
 if(p==='appear')land(b.x,b.z,(u-.41)/.2,w.big?1.5:1);if(p==='send')land(a.x,a.z,(u-.72)/.2,1);
 if(p==='stomp')(theirs?splashAt:land)(b.x,b.z,(u-.37)/.3,w.big?1.9:1.35);
 if(p==='cast')castFx(w,u,n);if(p==='act')quickFx(w,u);
 // A quick hit bursts in the attacker's own colours. Strong moves bring their own finish.
 if(w.pop){const f=(clock-w.pop.at)/.75;if(f<1&&p!=='cast'){const foe=w.pop.foe,q=foe?n.it:n.me,h=(foe?tall:1.06)*.5;hitFx(fxKind[foe?w.you.id:w.foe.id],q.x,Math.max(.3,q.y+h),q.z,Math.max(.001,f),(foe&&w.big?1.25:.95)*(w.pop.bonus?1.2:1))}}
 if(p==='dizzy'||p==='menu'&&w.open)for(let i=0;i<4;i++){const g=t*3.4+i*tau/4;bit('star',n.it.x+.40*tall*C(g),n.it.y+tall*1.04+.05*S(t*5+i),n.it.z+.40*tall*S(g),.11,{tint:'#ffd12b',glow:.3,shine:.5,turn:[.2,-g*2,0]})}
 if(p==='win'){
  if(u<.42)for(let i=0;i<14;i++){const f=u/.42,g=i*2.4,r=(.3+1.5*(1-(1-f)**2))*(.6+.4*((i*3)%5)/4)*(w.big?1.35:1);bit(i%3?'star':'ball',n.it.x+r*C(g),n.it.y+tall*.55+1.5*f*S(i*1.9)-1.0*f*f+.4*f,n.it.z+r*S(g)*.7,(i%3?.13:.08)*(1-f*f),{tint:['#ffd12b','#ff9cf0','#8ef0d2'][i%3],glow:.4,shine:.5,turn:[t*5+i,t*6+i,i]})}
  if(u>.5)for(let i=0;i<4;i++){const f=(u*2.1+i*.25)%1;bit('ball',n.it.x+.3*S(f*5+i*2),n.it.y+tall*1.0+f*.8,n.it.z,.06*S(Math.PI*f),{tint:['#ffe27a','#8ef0d2','#ffb0cf','#a9d8ff'][i],glow:.35,shine:1,rim:.6})}
 }
 if(p==='snack'){const y=n.me.y+1.22+.08*S(u*9),s=.15*back(u,.62,.8);bit('peach',n.me.x+.05,y,n.me.z+.1,s,{glow:.12,shine:.35,turn:[0,t*1.6,.1]});bit('leaf',n.me.x+.05,y+s*.92,n.me.z+.1,s*.9,{glow:.1,turn:[0,t*1.6,.5]});for(let i=0;i<6;i++){const f=(u*1.5+i/6)%1,g=i*2.4+f*2;bit('ball',n.me.x+.5*C(g),n.me.y+.15+f*1.2,n.me.z+.4*S(g),.05*S(Math.PI*f),{tint:'#8ef0a8',glow:.6,shine:.8})}}
 // Rain play
 if(wildRain()){const hit=wildContact.charge;
  if(theirs&&w.plan==='charge'){if(p==='tell')splashAt(b.x,b.z,(u-.80)/.2);if(p==='charge'){splashAt(b.x,b.z,(u+.05)/.22);const q=rainPuddles(w)[1];splashAt(q.x,q.z,(u-hit+.07)/.36,1.35)}}
  if(mine&&p==='act'){splashAt(a.x,a.z,(u-.18)/.2);splashAt(b.x,b.z,(u-.5)/.28,1.35)}
  const under=theirs&&n.it.y<-.7?n.it:mine&&n.me.y<-.7?n.me:null;if(under&&!still())for(let i=0;i<7;i++){const f=(clock*2.6+i/7)%1;bit('ball',under.x+.24*S(i*2.6),.03+.30*f,under.z+.17*C(i*4),.05*(1-f)+.012,{tint:'#bfe6ff',glow:.4,shine:1,rim:.6})}}
}
// A wave of light rolls over the floor from a stomp, and a turning ring marks the Pal to watch.
function floorLight(){
 const w=wild,n=wildNow,set=(k,...v)=>gl.uniform4f(u(k),...v),hue=(k,h)=>gl.uniform3f(u(k),...rgbOf(h));let shock=[0,0,0,0],aim=[0,0,0,0],c='#ff9cf0',d='#ffd12b';
 if(w&&n){const p=w.phase,v=wildU(),wet=w.foe.id==='puddleimp';
  if(p==='stomp'&&v>.37){const f=(v-.37)/(wildContact.stomp-.37);if(f<1.6)shock=[w.st.b.x,w.st.b.z,w.st.d*f,Math.max(0,1.35-f*.8)];if(wet)c='#7fd0ff'}
  if(p==='tell'||(p==='charge'||p==='stomp')&&!w.fx){aim=[n.it.x,n.it.z,wildTall(w)*.52,1];if(p!=='tell')d='#ff7a5c'}
  if(p==='win'&&v<.4)shock=[n.it.x,n.it.z,3.4*v/.4,1-v/.4],c='#ffd98a'}
 if(!w&&call?.stage==='hunt'&&!call.found&&!still()&&inVault()){const p=vaultSpot(roomSpots.crates[call.box],3),f=clock*.42%1;shock=[p.x,p.z,.4+7.4*f,(.30+.13*(call.heat||0))*S(Math.PI*Math.min(1,f*1.1))];c='#ff6fd8'}
 set('shock',...shock);set('aim',...aim);hue('shockHue',c);hue('aimHue',d)
}

// ---- Soft light drawn over the scene
function softRing(x,y,r,width,rgb,alpha){ctx.save();ctx.lineCap='round';for(const [k,a] of [[3.4,.12],[1.9,.28],[1,1]]){ctx.lineWidth=width*k;ctx.strokeStyle='rgba('+rgb+','+a*alpha+')';ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.stroke()}ctx.restore()}
function flash(x,y,r,f,rgb='255,240,190'){if(f>=1)return;const R=r*(.7+.9*f),g=ctx.createRadialGradient?.(x,y,0,x,y,R);if(!g)return;const k=(1-f)**1.5;g.addColorStop(0,'rgba(255,255,255,'+k+')');g.addColorStop(.32,'rgba('+rgb+','+.75*k+')');g.addColorStop(1,'rgba('+rgb+',0)');ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=g;ctx.fillRect(x-R,y-R,2*R,2*R);ctx.restore()}
// Static hugs the body in smooth glowing arcs that crawl and fork.
function sparkArcs(X,Y,rx,ry,count){
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 for(let i=0;i<count;i++){
  const beat=Math.floor(clock*7+i*2.7),life=(clock*7+i*2.7)%1,q=k=>{const v=S(beat*12.9+i*78.2+k*37.7)*43758.5;return v-Math.floor(v)};if(q(9)<.25)continue;
  const from=q(1)*tau,span=(.55+.75*q(2))*(q(3)<.5?-1:1),pts=[];for(let j=0;j<=7;j++){const g=from+span*j/7,k=1+.17*(q(10+j)-.5)*(j&&j<7?1:.2);pts.push([X+rx*k*C(g),Y+ry*k*S(g)])}
  const trace=()=>{ctx.beginPath();ctx.moveTo(...pts[0]);for(let j=1;j<7;j++)ctx.quadraticCurveTo?.(...pts[j],(pts[j][0]+pts[j+1][0])/2,(pts[j][1]+pts[j+1][1])/2);ctx.stroke()},fade=S(Math.PI*Math.min(1,.2+life));
  for(const [wide,col,al] of [[11,'255,90,225',.13],[5.5,'255,130,240',.32],[2,'255,236,255',.95]]){ctx.lineWidth=wide;ctx.strokeStyle='rgba('+col+','+al*fade+')';trace()}
 }ctx.restore()
}
// ---- The storm. No cloud sits over anybody's head: the whole ceiling clouds over, the light drops, and mist and rain
// fill the room. The cloud was sculpted and lit in Blender (art/storm). Here it is a real shape that hangs into the room
// and turns slowly around its eye, wearing that light.
const stormArt={light:'/*STORM_LIGHT*/',hang:'/*STORM_HANG*/',size:144,half:7,deep:1.45};
let stormSkin=null;
function stormReady(){
 if(stormSkin||!stormArt.light)return !!stormSkin?.map;
 stormSkin={map:null};const mine=stormSkin;
 Promise.all([picture(stormArt.light),stormArt.hang.endsWith('.bin')?fetch(stormArt.hang).then(r=>{if(!r.ok)throw Error('storm');return r.arrayBuffer()}).then(b=>new Uint8Array(b)):packBytes(stormArt.hang)]).then(([image,hang])=>{if(env.low){const c=document.createElement('canvas');c.width=c.height=1024;c.getContext('2d').drawImage(image,0,0,1024,1024);image=c}
  gl.activeTexture(gl.TEXTURE0);mine.map=paintTexture(image);placeMesh('storm',stormShape(hang))}).catch(()=>{stormSkin=null});
 return false
}
// Rings around the eye, fine near the middle. Past the sculpt's edge the picture folds back on itself.
function stormShape(H){
 const n=stormArt.size,rings=env.low?46:84,arc=env.low?120:216,far=9.3;
 const hang=(x,y)=>{const X=Math.max(0,Math.min(n-1.001,x*n-.5)),Y=Math.max(0,Math.min(n-1.001,y*n-.5)),i=X|0,j=Y|0,a=X-i,b=Y-j,q=(k,l)=>H[l*n+k]/255;return (q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b};
 const high=(x,z)=>{const r=Math.hypot(x,z)||1e-6,s=r/.70,f=(s>6.75?13.5-s:s)/r/(2*stormArt.half);return -hang(.5+x*f,.5+z*f)*stormArt.deep};
 // Each point also carries which way the cloud leans there, for smooth shading and soft edges.
 const at=(i,j)=>{const r=far*(i/rings)**1.18,t=(j+(i%2)*.5)*tau/arc,x=r*C(t),z=r*S(t),e=.09;return [x,high(x,z),z,(high(x+e,z)-high(x-e,z))/(2*e),0,(high(x,z+e)-high(x,z-e))/(2*e),38]};
 const grid=[];for(let i=0;i<=rings;i++)grid.push(Array.from({length:arc},(_,j)=>at(i,j)));
 const out=new Float32Array(rings*arc*42);let k=0;const put=p=>{out.set(p,k);k+=7};
 for(let i=0;i<rings;i++)for(let j=0;j<arc;j++){const n=(j+1)%arc,a=grid[i][j],b=grid[i][n],c=grid[i+1][j],d=grid[i+1][n];for(const p of i%2?[a,b,d,a,d,c]:[a,b,c,b,d,c])put(p)}
 return out
}
const stormEye=w=>w.eye??={x:w.st[w.foe.id==='puddleimp'?'b':'a'].x*.55,z:roomZ(w.r.k)*.45+w.st[w.foe.id==='puddleimp'?'b':'a'].z*.55};
function drawStorm(){
 const w=wild;if(!wildRain()||!stormReady())return;const g=stormCover();if(g<=.01)return;stormEye(w);
 // The eye forms near whoever called it, but never tucked away in a corner.
 const turn=still()?0:clock;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,stormSkin.map);
 gl.uniform3f(u('stormAt'),cam.x+cam.dist*cam.up*cam.s,cam.focus+cam.dist*cam.down,cam.z+cam.dist*cam.up*cam.c);
 gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 const m=placeMeshes.get('storm');
 // A darker layer high up shows through wherever the edge of a billow thins out.
 gl.uniform4f(u('stormMove'),2.3-turn*.03,g*12.4,3.06,.26);gl.depthMask(false);drawPlace(m,w.eye.x,0,w.eye.z);gl.depthMask(true);
 gl.uniform4f(u('stormMove'),.6-turn*.055,g*11.8,2.93,.40);drawPlace(m,w.eye.x,0,w.eye.z);gl.disable(gl.BLEND)
}
// Cloud first, then dim light, then the rain itself.
const stormCover=()=>{const p=wild.phase,u=wildU();return p==='rain'?ease(u,.16,.60):p==='win'?back(u,.05,.6):['swipe','appear','send'].includes(p)?0:1};
const stormDark=()=>wild&&wildRain()?wild.phase==='rain'?ease(wildU(),.12,.55):stormCover():0;
// Mist is wound up from the floor by whoever called the rain.
function mistSwirl(q,u,tall){
 const k=ease(u,.02,.12)*back(u,.30,.42);if(k<=0)return;ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 for(let r=0;r<3;r++){const pts=[];for(let j=0;j<=26;j++){const f=j/26,h=f*(tall+1.5)*ease(u,.02+.03*r,.34),g=f*7.5+r*2.1+(still()?0:clock*4.2),rad=(.42+.62*f)*(1-.25*S(f*5)),[X,Y,s]=project(q.x+rad*C(g),q.z+rad*S(g),q.y+.08+h);if(s>0)pts.push([X,Y,s,f])}
  if(pts.length<4)continue;const top=pts.at(-1)[1],foot=pts[0][1],m=pts[13]?.[2]||pts[1][2];
  // One smooth stroke for each layer of softness, fading out at both ends.
  for(const [wide,al] of [[.46,.045],[.32,.06],[.20,.09],[.10,.14],[.035,.34]]){const g=ctx.createLinearGradient?.(0,foot,0,top);if(!g)break;for(const [at,q] of [[0,0],[.18,1],[.62,.8],[1,0]])g.addColorStop(at,'rgba(204,228,255,'+al*k*q+')');ctx.strokeStyle=g;ctx.lineWidth=m*wide;ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(let j=1;j<pts.length-1;j++)ctx.quadraticCurveTo?.(pts[j][0],pts[j][1],(pts[j][0]+pts[j+1][0])/2,(pts[j][1]+pts[j+1][1])/2);ctx.stroke()}}
 ctx.restore()
}
// Pale mist washes over the view as the rain arrives, and a thin veil stays while it lasts.
function mistWash(){
 const p=wild.phase,u=wildU(),a=p==='rain'?.34*bump(u,.56,.92)+.07*ease(u,.6,.95):.07*rainPower();if(a<=0)return;const g=ctx.createLinearGradient?.(0,0,0,height);if(!g)return;
 g.addColorStop(0,'rgba(120,150,205,'+a*.55+')');g.addColorStop(.55,'rgba(168,196,236,'+a+')');g.addColorStop(1,'rgba(150,182,228,'+a*.7+')');ctx.save();ctx.fillStyle=g;ctx.fillRect(0,0,width,height);ctx.restore()
}
// Long thin drops at every depth. A few near ones are bright, and each one that lands leaves a small crown.
function rainFall(g){
 // Drops and rings that fall behind somebody stay behind them.
 const n0=wildNow,bodies=n0?[[n0.it,wildTall(wild),.46],[n0.me,1.06,.52],[team[0],1.25,.26]].map(([q,tall,wide])=>{const [X,Y,s]=project(q.x,q.z,(q.y||0)+tall*.5);return [X,Y,s,s*tall*wide,s*tall*.54]}):[],hidden=(X,Y,s)=>bodies.some(b=>b[2]>0&&s<b[2]&&((X-b[0])/b[3])**2+((Y-b[1])/b[4])**2<1);
 const w=wild,mid={x:(w.st.a.x+w.st.b.x)/2,z:(w.st.a.z+w.st.b.z)/2},n=Math.round((env.low?80:210)*g),up=wild.phase==='rain'&&cam.down<0;ctx.save();ctx.lineCap='round';
 for(let i=0;i<n;i++){const q=k=>{const v=S(i*12.9898+k*78.233)*43758.5453;return v-Math.floor(v)},x=mid.x+(q(1)-.5)*8.6,z=mid.z+(q(2)-.5)*8.2,f=(clock*(1.25+.5*q(3))+q(4))%1,y=3.3*(1-f),len=(.34+.40*q(5))*(up?1.5:1),[X,Y,s]=project(x,z,y),[X2,Y2,s2]=project(x+.05,z+.02,y+len);if(!(s>26&&s2>26)||hidden(X,Y,s)||hidden(X2,Y2,s)||hidden((X+X2)/2,(Y+Y2)/2,s))continue;
  const near=Math.min(1,s/240),hot=q(6)>.86?1.9:1,g1=ctx.createLinearGradient?.(X2,Y2,X,Y);if(!g1)continue;g1.addColorStop(0,'rgba(200,228,255,0)');g1.addColorStop(1,'rgba(226,242,255,'+Math.min(.85,(.14+.30*near)*hot)+')');ctx.lineWidth=.8+1.7*near;ctx.strokeStyle=g1;ctx.beginPath();ctx.moveTo(X2,Y2);ctx.lineTo(X,Y);ctx.stroke()}
 if(!up)for(let i=0;i<(env.low?7:18);i++){const t=clock*2.3+i*.37,f=t%1,seed=Math.floor(t)*3.7+i*5.1,x=mid.x+3.6*S(seed),z=mid.z+3.2*S(seed*1.7+1),[X,Y,s]=project(x,z,.03);if(!(s>0)||hidden(X,Y,s)||hidden(X-s*.15*f,Y,s)||hidden(X+s*.15*f,Y,s))continue;const a=(1-f)*g;ctx.lineWidth=1.5;ctx.strokeStyle='rgba(214,238,255,'+.55*a+')';ctx.beginPath();ctx.ellipse(X,Y,s*.15*f,s*.065*f,0,0,tau);ctx.stroke();
  if(f<.6){const h=f/.6;ctx.fillStyle='rgba(232,246,255,'+.85*(1-h)+')';for(let j=0;j<3;j++){const c=(j-1)+.35*S(seed*3+j),k=.7+.5*Math.abs(C(seed+j*2));ctx.beginPath();ctx.arc(X+c*s*.075*(.3+h),Y-s*.105*k*4*h*(1-h),Math.max(.7,s*.0095*k),0,tau);ctx.fill()}}}
 ctx.restore()
}

// ---- The rest of the room. While exploring, the roof is lifted off so the player can see in; in a fight it is all there.
// The end walls carry on up to meet the vault.
const roofEnd=({quad,material},z)=>{material(33);for(let i=0;i<16;i++){const p=j=>{const a=Math.PI*j/16;return [-5.55*C(a),3.0+1.55*S(a),z]},a=p(i),b=p(i+1);quad([a[0],2.9,z],[b[0],2.9,z],b,a,vaultInk.stone)}material(0)};
const battleRoof=theme=>raw=>{
 const {quad,box,material,lathe,gear}=vaultParts(raw),k=vaultInk,D=roomPitch/2,W=5.55,n=16,y0=3.0,rise=1.55,at=(i,z,o=0)=>{const a=Math.PI*i/n;return [-(W+o)*C(a),y0+(rise+o)*S(a),z]},hue={plug:k.brass,number:k.red,name:k.violet,hunt:k.teal}[theme];
 // A stone barrel vault, with shaped ribs carrying it.
 for(let j=0;j<10;j++)for(let i=0;i<n;i++){const z=-D+j*.96,c=hexOf(...rgbOf(['#5c6b95','#54628b','#62719d','#576691'][(i*3+j*5+((i+j)%3))%4]).map((v,m)=>v*roomHue[theme][m]));quad(at(i,z+.02),at(i+1,z+.02),at(i+1,z+.94),at(i,z+.94),c);quad(at(i,z-.02,.03),at(i+1,z-.02,.03),at(i+1,z+.02,.03),at(i,z+.02,.03),k.dark)}
 for(const z of [-D+.35,-2.35,0,2.35,D-.35])for(let i=0;i<n;i++){const w=.2;quad(at(i,z-w,-.20),at(i+1,z-w,-.20),at(i+1,z+w,-.20),at(i,z+w,-.20),i%2?k.cap:'#8696bf');for(const s of [-1,1]){quad(at(i,z+s*w,-.20),at(i+1,z+s*w,-.20),at(i+1,z+s*w,0),at(i,z+s*w,0),k.stone);quad(at(i,z+s*w*.62,-.225),at(i+1,z+s*w*.62,-.225),at(i+1,z+s*w*.4,-.225),at(i,z+s*w*.4,-.225),k.brass)}}
 roofEnd(raw,-D+.02);
 // One lamp hangs from the middle rib.
 box(0,3.62,0,.035,.9,.035,k.brass);lathe(0,3.12,0,[[.02,0],[.20,.05],[.26,.14],[.24,.34],[.10,.46],[.03,.52]],[k.brass,k.rim,k.brass,k.teal,k.brass],16);material(15);lathe(0,3.0,0,[[0,0],[.10,.02],[.15,.10],[.13,.2]],'#ffe9b0',14);material(0);
 for(const s of [-1,1])box(s*(W-.22),2.96,0,.3,.16,2*D,k.cap)
};
const battleDoorWall=theme=>raw=>{
 const parts=vaultParts(raw),{box,quad,material,gear,tube,lathe}=parts,k=vaultInk,z=roomPitch/2-.1,W=5.4,H=3.12,g=1.2,hue=theme==='plug'?k.brass:theme==='name'?k.violet:theme==='number'?k.red:k.teal;
 for(const s of [-1,1]){const w=W-g,x=s*(g+w/2);material(33);box(x,0,z+.1,w,H,.5,k.stone);material(0);box(x,0,z-.02,w,.34,.56,k.low);}
 {material(33);box(0,2.2,z+.1,2.5,H-2.2,.5,k.stone);material(0);const n=14,y0=1.55,at=(a,q,d)=>[q*C(a),y0+q*S(a)*.82,z+d];for(let i=0;i<n;i++){const a=i*Math.PI/n+.01,b=(i+1)*Math.PI/n-.01;quad(at(a,1.18,-.3),at(b,1.18,-.3),at(b,1.6,-.3),at(a,1.6,-.3),i%2?k.stone:k.cap);quad(at(a,1.18,-.3),at(b,1.18,-.3),at(b,1.18,.2),at(a,1.18,.2),k.low);quad(at(a,1.6,-.3),at(b,1.6,-.3),at(b,1.6,.2),at(a,1.6,.2),k.cap)}for(const s of [-1,1])box(s*1.4,0,z-.06,.44,1.6,.5,k.cap)}
 roofEnd(raw,roomPitch/2-.12);
 // Long banners in the room's colour.
 for(const s of [-1,1]){const x=s*3.1,f=z-.2;box(x,2.72,f-.03,1.1,.07,.07,k.brass);const rows=8;for(let i=0;i<rows;i++){const y=2.7-i*.2,b=y-.2,o=.03*S(i*1.3),p=.03*S((i+1)*1.3),e=i===rows-1;quad([x-.46,y,f+o],[x+.46,y,f+o],[x+.46,b+(e?.14:0),f+p],[x-.46,b+(e?.14:0),f+p],hue);if(e)raw.tri([x-.46,b+.14,f+p],[x+.46,b+.14,f+p],[x,b-.12,f+p],hue)}box(x-.42,1.16,f-.02,.05,1.5,.02,k.rim);box(x+.42,1.16,f-.02,.05,1.5,.02,k.rim)}
 // Floor beyond the doorway, so a low camera never sees an edge.
 material(32);quad([-7,.004,roomPitch/2-.2],[7,.004,roomPitch/2-.2],[7,.004,roomPitch/2+7],[-7,.004,roomPitch/2+7],'#7f90b8');material(0)
};
// Where the camera's eye really is, and whether that spot is inside the room.
const eyeInRoom=(s,k)=>{const r=s.dist*C(s.pitch),x=s.x+r*S(s.angle),z=s.z+r*C(s.angle)-roomZ(k);return Math.abs(x)<4.75&&z>-3.9&&z<8};
function keepInside(s,k){
 if(eyeInRoom(s,k))return s;
 for(const near of [1,.9,.8])for(let i=1;i<=9;i++)for(const d of [1,-1]){const q={...s,angle:s.angle+d*i*.12,dist:s.dist*near};if(eyeInRoom(q,k))return {...q,turned:d*i*.12,near}}
 return {...s,angle:.2,turned:.2-s.angle,near:.8,dist:s.dist*.8}
}
