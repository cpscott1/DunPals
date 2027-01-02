// What the workshop and the Signal Vault look like. Rooms are built once from the same kit as the workshop floor.
// Material numbers: 30 portal, 31 signal line, 32 stone floor, 33 stone blocks, 34 oak boards, 15 crystal.
const placeMeshes=new Map(),lampsNow=[];
const hexOf=(r,g=0,b=0)=>'#'+[r,g,b].map(v=>Math.max(0,Math.min(255,Math.round(v*255))).toString(16).padStart(2,'0')).join('');
// Shapes built here in the game get what the Blender pieces have: rounded shading where faces meet gently, and stone, wood,
// brass or paint by their color.
const dressKinds=new Map([...['#7485ae','#4c5a80','#93a4cc','#8294bd','#5f6f98'].map(c=>[c,1]),...['#8a5238','#6e4129','#a36d46'].map(c=>[c,4]),...['#d8953f','#ffdb8c','#c98f45','#a8733a','#ffcf57'].map(c=>[c,5]),...['#1f757c','#6b57a6','#b04f3e','#2f96a0'].map(c=>[c,10])].map(([c,k])=>[parseInt(c.slice(1),16),k]));
function dressStone(v){
 if(!inVault())return v;
 const n=v.length/21,N=new Float32Array(n*3),at=new Map(),out=new Float32Array(v),key=o=>Math.round(v[o]*512)+','+Math.round(v[o+1]*512)+','+Math.round(v[o+2]*512);
 for(let i=0;i<n;i++){const o=i*21;if(v[o+6]!==0&&v[o+6]!==33)continue;const a=[7,8,9].map(j=>v[o+j]-v[o+j-7]),b=[14,15,16].map(j=>v[o+j]-v[o+j-14]);N[i*3]=a[1]*b[2]-a[2]*b[1];N[i*3+1]=a[2]*b[0]-a[0]*b[2];N[i*3+2]=a[0]*b[1]-a[1]*b[0];for(let j=0;j<3;j++){const k=key(o+j*7),l=at.get(k);l?l.push(i):at.set(k,[i])}}
 for(let i=0;i<n;i++){
  const o=i*21;if(v[o+6]!==0&&v[o+6]!==33)continue;const L=Math.hypot(N[i*3],N[i*3+1],N[i*3+2]);if(L<1e-9)continue;
  const flat=v[o+1]<.03&&Math.abs(N[i*3+1])>.98*L,kind=v[o+6]===33||flat?1:dressKinds.get(Math.round(v[o+3]*255)*65536+Math.round(v[o+4]*255)*256+Math.round(v[o+5]*255))||0;
  for(let j=0;j<3;j++){
   let x=0,y=0,z=0;for(const t of at.get(key(o+j*7))){const a=N[t*3],b=N[t*3+1],c=N[t*3+2],l=Math.hypot(a,b,c)||1,d=(a*N[i*3]+b*N[i*3+1]+c*N[i*3+2])/(l*L);if(Math.abs(d)>.70){const s=d<0?-1:1;x+=s*a;y+=s*b;z+=s*c}}
   out[o+j*7+6]=50+kind+facing(x,y,z)
  }
 }
 return out
}
function placeMesh(key,build,size=1){
 if(!placeMeshes.has(key)){
  const v=typeof build==='function'?dressStone(makeLand(build)):build;if(size!==1)for(let i=0;i<v.length;i+=7)for(let j=0;j<3;j++)v[i+j]*=size;
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);propAttributes();
  placeMeshes.set(key,{vao,count:v.length/7})
 }
 return placeMeshes.get(key)
}
const vaultInk={stone:'#7485ae',low:'#4c5a80',dark:'#232c47',cap:'#93a4cc',brass:'#d8953f',rim:'#ffdb8c',teal:'#1f757c',pale:'#ffe9bd',oak:'#8a5238',violet:'#6b57a6',red:'#b04f3e'};
// Round and turned shapes shared by the rooms.
function vaultParts(p){
 const {quad,tri,box,material}=p;
 const lathe=(x,y,z,prof,col,n=18)=>{for(let j=0;j+1<prof.length;j++)for(let i=0;i<n;i++){const a=i*tau/n,b=(i+1)*tau/n,at=(q,t)=>[x+q[0]*C(t),y+q[1],z+q[0]*S(t)];quad(at(prof[j],a),at(prof[j],b),at(prof[j+1],b),at(prof[j+1],a),Array.isArray(col)?col[j%col.length]:col)}};
 // A standing gear that faces south, with real teeth and a raised hub.
 const gear=(x,y,z,r,teeth,col,rim,turn=0)=>{
  const at=(a,q,d)=>[x+q*C(a),y+q*S(a),z+d];
  for(let i=0;i<teeth;i++)for(const [f,g,q,w] of [[0,.5,r,r],[.5,1,r*.84,r*.84]]){
   const a=(i+f)*tau/teeth+turn,b=(i+g)*tau/teeth+turn;
   quad(at(a,q,.1),at(b,w,.1),at(b,r*.55,.1),at(a,r*.55,.1),col);quad(at(a,q,0),at(b,w,0),at(b,w,.1),at(a,q,.1),rim)
  }
  for(let i=0;i<teeth;i++){const a=i*tau/teeth+turn,b=(i+1)*tau/teeth+turn;quad(at(a,r*.62,.13),at(b,r*.62,.13),at(b,r*.5,.13),at(a,r*.5,.13),rim)}
  for(let i=0;i<5;i++){const a=i*tau/5+turn;quad(at(a-.13,r*.56,.09),at(a+.13,r*.56,.09),at(a+.4,r*.18,.09),at(a-.4,r*.18,.09),rim)}
  for(let i=0;i<16;i++){const a=i*tau/16,b=(i+1)*tau/16;quad(at(a,r*.22,.15),at(b,r*.22,.15),at(b,r*.22,0),at(a,r*.22,0),rim);tri([x,y,z+.17],at(a,r*.22,.15),at(b,r*.22,.15),rim)}
 };
 // A bent tube, for cables and pipes.
 const tube=(path,r,col,n=8)=>{
  let last=null;
  path.forEach((q,i)=>{
   const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],d=unit3([b[0]-a[0],b[1]-a[1],b[2]-a[2]]);
   const up=Math.abs(d[1])>.9?[1,0,0]:[0,1,0],s=unit3([d[1]*up[2]-d[2]*up[1],d[2]*up[0]-d[0]*up[2],d[0]*up[1]-d[1]*up[0]]),t=[s[1]*d[2]-s[2]*d[1],s[2]*d[0]-s[0]*d[2],s[0]*d[1]-s[1]*d[0]];
   const row=Array.from({length:n},(_,j)=>{const g=j*tau/n;return q.map((v,m)=>v+r*(s[m]*C(g)+t[m]*S(g)))});
   if(last)for(let j=0;j<n;j++){const k=(j+1)%n;quad(last[j],last[k],row[k],row[j],col)}
   last=row
  })
 };
 // A line of light set into brass. The colour channel carries how far along the signal has come.
 const line=(pts,from,to,w=.085)=>{
  const len=pts.slice(1).map((q,i)=>Math.hypot(q[0]-pts[i][0],q[1]-pts[i][1],q[2]-pts[i][2])),all=len.reduce((a,b)=>a+b,0);let run=0;
  pts.slice(1).forEach((q,i)=>{
   const a=pts[i],flat=Math.abs(q[1]-a[1])<.001&&a[1]<.1,d=[(q[0]-a[0])/len[i],(q[1]-a[1])/len[i],(q[2]-a[2])/len[i]],s=flat?[-d[2],0,d[0]]:[-d[1],d[0],0],u=from+(to-from)*run/all,v=from+(to-from)*(run+len[i])/all;
   const at=(o,k,lift)=>o.map((c,m)=>c+s[m]*k+(flat?(m===1?lift:0):(m===2?lift:0)));
   const e=flat?w:0,A=a.map((c,m)=>c-d[m]*e),B=q.map((c,m)=>c+d[m]*e);
   material(0);quad(at(A,-w*1.9,0),at(B,-w*1.9,0),at(B,w*1.9,0),at(A,w*1.9,0),vaultInk.brass);
   material(31);tri(at(A,-w,.008),at(B,-w,.008),at(B,w,.008),hexOf(u));tri(at(B,w,.008),at(A,w,.008),at(A,-w,.008),hexOf(u));material(0);
   run+=len[i]
  })
 };
 return {...p,lathe,gear,tube,line}
}
// The portal needs a different colour at each corner, so its triangles are written straight into the buffer.
function portalGlass(x,y,z,r,side){
 const v=[],n=44,at=(a,q)=>side?[x,y+q*r*S(a),z-q*r*C(a)]:[x+q*r*C(a),y+q*r*S(a),z],put=(a,q)=>v.push(...at(a,q),.5+.5*q*C(a),.5+.5*q*S(a),0,30);
 for(let i=0;i<n;i++){const a=i*tau/n,b=(i+1)*tau/n;for(const [c,q] of [[a,0],[a,.5],[b,.5],[a,.5],[a,1],[b,1],[a,.5],[b,1],[b,.5]])put(c,q)}
 return new Float32Array(v)
}
// Eighteen cut stones around the glass, a brass lining, lamps and two steps.
function portalFrame(parts,x,z,r,side=0){
 const {quad,box,lathe,line,material}=parts,k=vaultInk,y=r+.34,n=18;
 const at=(a,q,d)=>side?[x+d,y+q*S(a),z-q*C(a)]:[x+q*C(a),y+q*S(a),z+d];
 for(let i=0;i<n;i++){
  const g=.012,a=i*tau/n+g,b=(i+1)*tau/n-g,big=i%3===1?1.1:1,R=r*1.36*big,D=.17*big,col=i%3===1?k.cap:i%2?k.stone:'#8294bd';
  quad(at(a,r*1.06,D),at(b,r*1.06,D),at(b,R-.04,D),at(a,R-.04,D),col);
  quad(at(a,R-.04,D),at(b,R-.04,D),at(b,R,D-.05),at(a,R,D-.05),k.cap);
  quad(at(a,R,D-.05),at(b,R,D-.05),at(b,R,-.16),at(a,R,-.16),k.low);
  for(const t of [a,b])quad(at(t,r*1.06,D),at(t,R-.04,D),at(t,R,-.16),at(t,r*1.06,-.16),k.dark);
  if(i%3===1){const m=(a+b)/2,q=r*1.23;material(15);for(let j=0;j<4;j++){const u=j*tau/4,w=(j+1)*tau/4,c=t=>{const o=at(m,q,D+.012);return side?[o[0],o[1]+.075*S(t),o[2]-.075*C(t)]:[o[0]+.075*C(t),o[1]+.075*S(t),o[2]]};const o=at(m,q,D+.07);parts.tri(o,c(u),c(w),j%2?'#bffff4':'#62dccb')}material(0)}
 }
 for(let i=0;i<44;i++){const a=i*tau/44,b=(i+1)*tau/44;quad(at(a,r*1.08,D0),at(b,r*1.08,D0),at(b,r*.97,D0),at(a,r*.97,D0),i%2?k.brass:k.rim);quad(at(a,r*.97,D0),at(b,r*.97,D0),at(b,r*.97,-.05),at(a,r*.97,-.05),k.brass)}
 const w=r*2.5,d=.62;
 if(side){box(x+.12,0,z,d,.11,w,k.low);box(x+.05,.11,z,d*.7,.1,w*.84,k.cap)}
 else{box(x,0,z+.14,w,.11,d+.2,k.low);box(x,.11,z+.06,w*.84,.1,d,k.cap)}
}
const D0=.2;
const lampPost=({lathe,material},x,z,h=1.5)=>{
 const k=vaultInk;lathe(x,0,z,[[.17,0],[.17,.07],[.09,.12],[.05,.2],[.045,h-.12],[.1,h-.05],[.13,h]],[k.dark,k.low,k.brass,k.teal,k.brass,k.rim],12);
 material(15);lathe(x,h,z,[[.075,0],[.115,.12],[.1,.26],[.02,.3]],'#ffe7a6',10);material(0);lathe(x,h+.28,z,[[.15,0],[.12,.05],[.03,.16],[0,.22]],[k.brass,k.teal,k.brass],12)
};
// Floor, side walls and the furniture that never changes. Themes give every room its own job.
const roomFloor={plug:'#8791b2',number:'#7093b0',name:'#8d80bd',hunt:'#6f8c8c'};
function roomShell(theme){return raw=>{
 const parts=vaultParts(raw),{box,quad,ring,material,lathe,line}=parts,k=vaultInk,W=5.4,H=3.1,D=roomPitch/2;
 const hue={plug:k.brass,number:k.red,name:k.violet,hunt:k.teal}[theme],g=roomFloor[theme];
 material(32);quad([-W,.006,-D],[W,.006,-D],[W,.006,D],[-W,.006,D],g);material(0);
 box(0,-.5,0,2*W+1.2,.49,2*D,k.dark);
 // The library has a polished floor of two violets with a small diamond where four tiles meet.
 if(theme==='name'){
  quad([-W,.0072,-D],[W,.0072,-D],[W,.0072,D],[-W,.0072,D],'#3d3a63');
  for(let i=0;i<9;i++)for(let j=0;j<8;j++){const x=-5.4+1.2*i,z=-4.8+1.2*j,e=.012;quad([x+e,.009,z+e],[x+1.2-e,.009,z+e],[x+1.2-e,.009,z+1.2-e],[x+e,.009,z+1.2-e],(i+j)%2?'#807aa6':'#6d6893')}
  for(let i=1;i<9;i++)for(let j=1;j<8;j++){const x=-5.4+1.2*i,z=-4.8+1.2*j,r=.13;quad([x-r,.0105,z],[x,.0105,z-r],[x+r,.0105,z],[x,.0105,z+r],'#a8a0c8')}
 }
 if(theme==='number')hallFloor(raw);
 // The guardian's floor has a medallion set in it.
 if(theme==='hunt'){
 ring(0,.013,.2,1.5,.06,k.brass);ring(0,.013,.2,1.36,.2,hue);ring(0,.014,.2,.72,.05,k.brass);
 for(let i=0;i<8;i++){const a=i*tau/8,at=(q,t)=>[q*C(t),.015,.2+q*S(t)];raw.tri(at(.24,a-.5),at(1.12,a),at(.24,a),i%2?k.brass:k.rim);raw.tri(at(.24,a+.5),at(1.12,a),at(.24,a),i%2?k.teal:k.brass)}
 }
 for(const s of [-1,1]){
  box(s*(W+.22),0,0,.36,H,2*D,k.low);
 }
 if(theme!=='hunt')line([[roomSpots.comp.x,.016,-2.72],[roomSpots.comp.x,.016,-2.2],[0,.016,-2.2],[0,.016,-4.4]],0,.55)
}}
// The way in: the portal back to the workshop, and the broken wall at the south edge of whichever room comes first.
const entryFrame=raw=>{const parts=vaultParts(raw);parts.box(0,-.5,5.02,12,.49,.5,vaultInk.dark)};
let standDrop=0;
// The wall ahead. It sinks out of view once the player has walked past it.
function roomFront(theme){return raw=>{
 const parts=vaultParts(raw),{box,quad,halo,material,lathe,gear,tube,line}=parts,k=vaultInk,W=5.4,H=3.35,z=-roomPitch/2,gate=1.2;
 const hunt=theme==='hunt',clear=hunt?0:gate;
 for(const s of [-1,1]){
  const w=W-clear,x=s*(clear+w/2);
  box(x,0,z,w,H,.66,k.low)
 }
 if(!hunt){
  // The arch itself is a kit piece. This fills the wall behind it and carries the last stretch of the signal line up both sides.
  const R=gate,y0=1.95,n=14,at=(a,q,d)=>[q*C(a),y0+q*S(a)*.82,z+d];
  material(33);for(let i=0;i<n;i++){const a=i*Math.PI/n,b=(i+1)*Math.PI/n,top=H;quad([at(a,R+.4,.34)[0],Math.min(top,at(a,R+.4,.34)[1]),z+.34],[at(b,R+.4,.34)[0],Math.min(top,at(b,R+.4,.34)[1]),z+.34],[at(b,R+.4,.34)[0],top,z+.34],[at(a,R+.4,.34)[0],top,z+.34],k.stone)}material(0);
  for(const s of [-1,1])line([[s*(gate+.22),.32,z+.55],[s*(gate+.22),y0-.14,z+.55],...Array.from({length:8},(_,i)=>{const a=(i/7)*Math.PI/2;return [s*(R+.23)*C(a),y0+(R+.23)*S(a)*.82,z+.505]})],.58,1,.05);
 }else{
  // The portal home and the great gears are kit pieces.
 }
}}
// While a fight is on, the wall board keeps chalk writing on it instead of going blank.
const boardLines=raw=>{const x=roomSpots.board.x,z=-roomPitch/2+.60;raw.material(15);raw.box(x,2.16,z,.92,.075,.006,'#ffe9bd');for(let i=0;i<4;i++){const y=1.86-i*.26;for(const [d,w] of [[-.72,.13],[-.42,.30],[.02,.16]])raw.box(x+d+w/2,y,z,w,.06,.006,'#8fe6d6');raw.box(x+.62,y,z,.26,.06,.006,'#cfe9ff')}raw.material(0)};
// Four cables, four colours: the computer's is always orange.
const lineTint=['#ff9a3c','#57a7ff','#6fd68a','#c58bff'];
// The story's one cable, from the computer to the spot where it lifts off the floor.
const storyCable=(()=>{const c=roomSpots.comp,a=roomSpots.anchor,key=[[c.x,c.z+.42],[c.x+.25,-1.9],[3.0,-.4],[1.9,.55],[1.1,1.35],[a.x,a.z]],out=[];for(let j=0;j+1<key.length;j++)for(let t=0;t<8;t++){const u=t/8,q=key[Math.max(0,j-1)],p=key[j],n=key[j+1],m=key[Math.min(key.length-1,j+2)],f=k=>.5*(2*p[k]+(n[k]-q[k])*u+(2*q[k]-5*p[k]+4*n[k]-m[k])*u*u+(3*p[k]-q[k]-3*n[k]+m[k])*u*u*u);out.push([f(0),.09,f(1)])}out.push([a.x,.09,a.z]);return out})();
// The loose end moves: on the floor, in the player's hands, or in the socket.
function cableTail(r){
 const a=roomSpots.anchor,z=roomZ(r.k),p=roomSpots.post.plug,q=team[0],end=r.held!==null?[q.x-.1,q.y+.95,q.z-z+.12]:r.stage==='fix'||r.stage==='go'?[roomSpots.loose.x+.2,.12,roomSpots.loose.z]:[p.x+.16,1.0,p.z+.52];
 // Leave the fixed part in the direction it was already heading, so there is never a kink at the join.
 const l=storyCable.at(-1),m=storyCable.at(-4),q0=Math.hypot(l[0]-m[0],l[2]-m[2]),d=Math.hypot(end[0]-a.x,end[2]-a.z),k=Math.min(2.4,d*.95),t0=[(l[0]-m[0])/q0*k,(l[2]-m[2])/q0*k],t1=[(end[0]-a.x)*.8,(end[2]-a.z)*.8],out=[];
 for(let i=0;i<=22;i++){const u=i/22,h0=2*u**3-3*u*u+1,h1=u**3-2*u*u+u,h2=3*u*u-2*u**3,h3=u**3-u*u;out.push([h0*a.x+h1*t0[0]+h2*end[0]+h3*t1[0],Math.max(.1,.1+(end[1]-.1)*Math.max(0,(u-.55)/.45)**1.6),h0*a.z+h1*t0[1]+h2*end[2]+h3*t1[1]])}return out
}
function liveMesh(key,build,ready){
 const v=ready||makeLand(build);let m=placeMeshes.get(key);
 if(!m){const vao=gl.createVertexArray(),buffer=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,v,gl.DYNAMIC_DRAW);propAttributes();m={vao,buffer};placeMeshes.set(key,m)}
 else{gl.bindBuffer(gl.ARRAY_BUFFER,m.buffer);gl.bufferData(gl.ARRAY_BUFFER,v,gl.DYNAMIC_DRAW)}
 m.count=v.length/7;return m
}
const orangeCable=pts=>roundTube(pts.map(p=>[p[0],Math.max(.10,p[1]),p[2]]),.092,'#ff9a30',12,.42);
// A soft contact shadow lies flat on the floor under the cable.
const cableShade=pts=>raw=>{const side=pts.map((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b[0]-a[0],dz=b[2]-a[2],d=Math.hypot(dx,dz)||1;return [-dz/d,dx/d]});for(let i=0;i+1<pts.length;i++){const a=pts[i],b=pts[i+1];if((a[1]+b[1])/2>.4)continue;for(const [w,y,c] of [[.17,.012,'#5d6a92'],[.11,.015,'#414c70']]){const at=(p,q,s)=>[p[0]+q[0]*w*s+.03,y,p[2]+q[1]*w*s+.03];raw.quad(at(a,side[i],1),at(b,side[i+1],1),at(b,side[i+1],-1),at(a,side[i],-1),c)}}};
// The socket wears the same orange as its cable, with a ring big enough to see from the door.
const socketMesh=raw=>{const {box,material}=vaultParts(raw);material(15);for(let i=0;i<24;i++){const a=i*tau/24,b=(i+1)*tau/24,at=(t,q,d)=>[q*C(t),q*S(t),d];raw.quad(at(a,.34,.05),at(b,.34,.05),at(b,.22,.09),at(a,.22,.09),lineTint[0]);raw.quad(at(a,.34,-.06),at(b,.34,-.06),at(b,.34,.05),at(a,.34,.05),'#b45f1c');raw.tri([0,0,.04],at(a,.22,.04),at(b,.22,.04),'#1b2138')}box(0,-.12,.05,.26,.22,.02,'#ffe9bd');box(0,-.08,.06,.19,.14,.02,'#141b36');material(0)};
const bigPlug=raw=>{const {box,material}=vaultParts(raw);material(15);box(0,-.12,0,.36,.24,.28,'#f08a24');box(.22,-.08,0,.12,.16,.18,'#b45f1c');box(-.28,-.10,0,.24,.19,.22,'#c4ebf7');for(let q=-2;q<3;q++)box(-.34,-.115,q*.036,.10,.02,.02,'#ffe09a');material(0)};
function cableMesh(q){return raw=>{
 const {tube,box,lathe}=vaultParts(raw),rows=roomSpots.cables,lanes=q.bend;
 // Over and under: each cable keeps its own height, so crossings read clearly.
 [3,2,1,0].forEach((i)=>{
  const tint=lineTint[i],start=i?[4.2,rows[i]]:[roomSpots.comp.x+.02,roomSpots.comp.z+.42],pts=[],h=.05+.028*((i*3)%4);
  const xs=i?[4.2,3.5]:[3.12,3.3],key=[[xs[1],rows[i]],[1.9,rows[lanes[i][0]]],[.75,rows[lanes[i][0]]],[-.75,rows[lanes[i][1]]],[-1.75,rows[lanes[i][1]]],[-3.05,rows[q.order[i]]],[-3.62,rows[q.order[i]]]];
  if(i)pts.push([start[0],.06,start[1]]);else for(let t=0;t<=8;t++){const u=t/8;pts.push([start[0]+.55*S(u*Math.PI/2)*.6,.05,start[1]+(rows[0]-start[1])*u])}
  for(let j=0;j+1<key.length;j++)for(let t=j?1:0;t<=10;t++){const u=t/10,s=u*u*(3-2*u);pts.push([key[j][0]+(key[j+1][0]-key[j][0])*u,h,key[j][1]+(key[j+1][1]-key[j][1])*s])}
  tube(pts.map(p=>[p[0]+.012,p[1]-.05,p[2]+.02]),.07,'#1b2138',5);tube(pts,.055,tint,8)
 })
}}
const sealMesh=on=>raw=>{const k=vaultInk,at=(a,r,d)=>[r*C(a),r*S(a),d];for(let i=0;i<20;i++){const a=i*tau/20,b=(i+1)*tau/20;raw.quad(at(a,.2,.02),at(b,.2,.02),at(b,.145,.08),at(a,.145,.08),i%2?k.brass:k.rim);raw.quad(at(a,.2,.02),at(b,.2,.02),at(b,.2,-.08),at(a,.2,-.08),k.brass);if(on)raw.material(15);raw.quad(at(a,.145,.07),at(b,.145,.07),at(b,.08,.12),at(a,.08,.12),on?'#ffd24a':'#2a3a58');raw.tri(at(0,0,.135),at(a,.08,.12),at(b,.08,.12),on?'#fff2b8':'#36496b');raw.material(0)}};
const plugMesh=raw=>{const {box,lathe,tube}=vaultParts(raw),k=vaultInk;box(0,-.09,0,.3,.18,.22,k.pale);box(.17,-.06,0,.1,.12,.15,'#ffae3d');box(-.2,-.07,0,.16,.14,.17,'#c4ebf7')};
const tagMesh=raw=>{const {box,lathe}=vaultParts(raw),k=vaultInk;box(0,-.13,0,.62,.26,.05,k.brass);box(0,-.1,.02,.54,.2,.045,'#14304d');lathe(.0,.13,0,[[.05,0],[.05,.05],[0,.06]],k.rim,8)};
const leverMesh=pulled=>raw=>{const {box,tube,lathe}=vaultParts(raw),k=vaultInk,a=pulled?-.7:.7;box(0,-.05,0,.12,.12,.2,k.brass);tube([[0,0,0],[.0,.2*C(a),.02+.3*S(a)*.6]],.025,k.rim);lathe(0,.2*C(a)-.02,.02+.18*S(a),[[.001,0],[.06,.02],[.06,.09],[0,.12]],pulled?'#63d9c6':'#e2574a',10)};
// The workshop itself: the walls, shelves and shield lab players already know, now with a floor to walk on.
const shopSize=.513;

// ---- Light. A handful of soft pools: lamps, portals, the working computer and a small one that follows the player.
function placeLight(){
 lampsNow.length=0;const put=(x,z,r,power,hue)=>{if(power>.02)lampsNow.push([x,z,r,power,...hue])},warm=[1,.74,.42],teal=[.38,1,.92],rose=[1,.42,.82],a=team[0],t=still()?0:clock;
 const flicker=1+.05*S(t*7.3)+.04*S(t*12.1);
 if(!inVault()){
  const s=k=>shopSpot(shopSpots[k]),p=s('portal'),next=nextSeal(),lit=k=>vaultCleared()?.75:signalOff()?k===next?1.25:.35:.18;
  put(p.x,p.z+.9,3.6,(vaultCleared()&&!closing?.15:.8)+.1*S(t*1.7),vaultCleared()?warm:teal);put(s('desk').x,s('desk').z+1,2.7,lit('desk'),warm);put(s('shield').x,s('shield').z+1,2.7,lit('shield'),[.8,.9,1]);put(s('hatch').x,s('hatch').z,2.7,lit('hatch'),warm);put(a.x,a.z,4.2,.35,warm);put(shopAt.x,shopAt.z+2.6,3.6,.5,warm);
  return [.80,.75,.72]
 }
 // Dark stone, warm fires, and one brighter place: the spot where the next thing happens.
 const k=roomOf(a.z),r=call,z=roomZ(k),on=pow[k],hall=r.fault==='number';put(a.x,a.z,3.4,.50,[1,.88,.70]);
 const goal=lightGoal();if(goal)put(goal.x,goal.z,3.1,goal.power,goal.hue==='teal'?teal:warm);
 if(r.stage==='hunt'&&r.heat>2){const c=vaultSpot(roomSpots.crates[r.box],3);put(c.x,c.z,1.7,.16*(r.heat-2)*(.7+.3*S(t*6)),rose)}
 if(hall){put(-3.3,z-3.0,2.8,.8,warm);hallDoors.forEach(h=>put(h.x*3.9,z+h.z+.4,2.9,.72,warm))}
 else for(const [s,e] of torchSpots[r.fault||'hunt'])put(s*4.5,z+e,3.9,(.92+.35*on)*flicker,[1,.66,.34]);
 if(k===0)put(-4.3,z+1.6,2.9,.85,teal);
 if(on>.05)put(0,z-3.5,3.5,1.0*on,teal);
 if(k<3&&on>0)put(0,z-roomPitch,5.4,.55*on,warm);
 if(k===3&&r.stage==='home')put(0,z-3.2,4.4,1.1,teal);
 const lift=on*.13+(hall?.17:0)+(wild?.09:0);return [.40+lift,.44+lift,.60+lift*.7]
}
// Light falls on whatever comes next, so the eye goes there before the arrow does.
function lightGoal(){
 const r=call,at=(p,power=.95,hue='warm')=>({...vaultSpot(p,r.k),power,hue});if(!r||wild)return null;
 if(r.stage==='done')return r.k<3?at({x:0,z:-3.9},.6,'teal'):null;if(r.stage==='home')return at({x:0,z:-3.6},.5,'teal');if(r.stage==='hunt')return r.open?at(boxAt,.9):null;
 if(r.stage==='fix'){if(r.fault==='plug'&&!run.daily)return at(r.held===null?roomSpots.loose:roomSpots.post.plug);if(r.fault==='number')return at(r.held===null?{x:-3.25,z:-3.4}:roomSpots.comp);if(isPointer(r))return at(nameStand)}
 return at(roomSpots.comp)
}
function lightAt(x,z,base){
 const out=[...base];for(const [X,Z,r,w,...hue] of lampsNow){const f=Math.max(0,1-Math.hypot(x-X,z-Z)/r)**2*w;for(let i=0;i<3;i++)out[i]+=hue[i]*f*.8}
 return out.map(v=>Math.min(1.25,v+.08))
}
function drawPlace(m,x,y,z,signal=0,portal=1){
 y+=placeLift;
 gl.uniform3f(u('pieceAt'),x,y,z);gl.uniform3f(u('base'),x-cam.x,y,z-cam.z);gl.uniform1f(u('signalOn'),signal);gl.uniform1f(u('portalOn'),portal);
 gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.count)
}
// A room is its built floor and arch plus its painted pieces, joined into one shape.
const roomMesh=(key,theme,shell,pieces,name=key+theme+(theme==='plug'&&run?.daily?'D':''))=>placeMeshes.get(name)||placeMesh(name,joined(dressStone(makeLand(shell(theme))),fromKit([...(key==='front-'?[['frontA'],['frontB',0,0,0,0,1]]:[]),...pieces[theme](!!run?.daily)],roomHue[theme])));
// Computers along the sides sink away during a battle, so nothing stands in front of the camera.
const deskSink=()=>3*standDrop*standDrop;
const wallDrop=[0,0,0,0],backDrop=[0,0,0,0];let placeLift=0;
// Only the room the player is in is on show. The next one stays behind rock until its gate opens, and the last one sinks away.
const roomShown=(j,k)=>j===k||j===k+1&&(pow[k]>0||!!wild&&j<k)||j===k-1&&backDrop[j]<1,roomLift=(j,k)=>j<k?-5.4*backDrop[j]*backDrop[j]:0;
let placeBase=[1,1,1],indoorPaint=0;
function drawIndoors(){
 kitReady();
 const vault=inVault(),a=team[0],since=Math.max(0,Math.min(.5,clock-indoorPaint));indoorPaint=clock;
 placeBase=placeLight();
 gl.uniform1i(u('interior'),1);gl.uniform3f(u('placeAmbient'),...placeBase);
 const glare=vault?castLamp():null;if(glare)lampsNow.unshift(glare);lampsNow.length=Math.min(env.low?6:10,lampsNow.length);gl.uniform1i(u('placeLamps'),lampsNow.length);
 const spot=new Float32Array(40),hue=new Float32Array(30);lampsNow.slice(0,10).forEach((l,i)=>{spot.set(l.slice(0,4),i*4);hue.set(l.slice(4),i*3)});gl.uniform4fv(u('lampSpot[0]'),spot);gl.uniform3fv(u('lampHue[0]'),hue);
 floorLight();{const k=1-.52*castDark();if(k<1){placeBase=placeBase.map(v=>v*k);gl.uniform3f(u('placeAmbient'),...placeBase)}const d=stormDark();gl.uniform1f(u('storm'),d);if(d>0){gl.uniform3f(u('placeAmbient'),placeBase[0]*(1-.34*d),placeBase[1]*(1-.24*d),placeBase[2]*(1-.06*d))}}gl.uniform1f(u('placeTime'),still()?1.7:clock);gl.uniform1i(u('land'),1);
 if(!vault){
  drawShopRoom();
 }else{
  const k=roomOf(a.z);
  // Rock closes the place in. It hangs over the wall ahead until the gate opens.
  if(!inBattle()){const away=pow[k]>=1&&k<3?1:k<3?pow[k]*pow[k]:0;if(away<1)drawPlace(placeMesh('rimAhead',fromKit([['rimAhead']],roomHue[run.rooms[k].fault||'hunt'])),0,-5*away,roomZ(k))}
  // The next room is put together early, so opening a gate never stutters.
  if(k<3&&clock-(run.rooms[k].ready??=clock)>1.2&&!run.rooms[k].built&&kitBox?.head){run.rooms[k].built=true;const t=run.rooms[k+1].fault||'hunt';roomMesh('room-',t,roomShell,roomPieces);roomMesh('front-',t,roomFront,frontPieces)}
  if(k>0){const up=still()?1:backDrop[k-1];if(up>0)drawPlace(placeMesh('south',fromKit([['south']])),0,-3*(1-up)-(wild?3*standDrop:0),roomZ(k))}
  for(let j=Math.max(0,k-1);j<=Math.min(3,k+1);j++){
   if(j<k){const gone=a.z<roomZ(j)-roomPitch/2-.5?1:0;backDrop[j]=still()||conversationFocus?gone:backDrop[j]+Math.max(-since*3.4,Math.min(since*1.9,gone-backDrop[j]))}
   if(!roomShown(j,k))continue;placeLift=roomLift(j,k);
   const r=run.rooms[j],theme=r.fault||'hunt',z=roomZ(j);
   if(!inBattle())drawPlace(placeMesh('rimSide',fromKit([['rimSide'],['rimSide',0,0,0,0,1]])),0,0,z);
   drawPlace(roomMesh('room-',theme,roomShell,roomPieces),0,0,z,pow[j]);if(j===0)drawPlace(placeMesh('entry',joined(makeLand(entryFrame),fromKit([['south'],['portalIn',-5.12,0,1.6,Math.PI/2]]))),0,wild?-3*standDrop:0,z);
   if(j===k)standDrop=still()?wild?1:0:Math.max(0,Math.min(1,standDrop+(wild?1:-1)*since*2.2));
   const sunk=j===k||wild?-1.75*standDrop*standDrop:0;if(theme==='name'&&run.daily&&sunk>-1.7)drawPlace(placeMesh('stands-name',fromKit(roomSpots.stands.map(p=>['nameStone',p.x,0,p.z]),roomHue.name)),0,sunk,z,pow[j]);
   const past=a.z<z-roomPitch/2+.55?1:0;wallDrop[j]=still()||conversationFocus?past:wallDrop[j]+Math.max(-since*3.4,Math.min(since*3.4,past-wallDrop[j]));
   if(wallDrop[j]<1)drawPlace(roomMesh('front-',theme,roomFront,frontPieces),0,-3.9*wallDrop[j]*wallDrop[j],z,pow[j],theme==='hunt'?0:1);
   if(theme==='number')drawHall(r,z,j===k||wild?2.7*standDrop*standDrop:0);
   if(isPointer(r))drawNames(r,z,j===k||wild?2.7*standDrop*standDrop:0);
   if(j<3&&wallDrop[j]<1&&gateFall(j)<3)drawPlace(placeMesh('fan',fromKit([['fan']])),0,-gateFall(j)-3.9*wallDrop[j]*wallDrop[j],z);
   if(theme==='name'&&wild&&wallDrop[j]<1)drawPlace(placeMesh('boardLines',boardLines),0,0,z);
   if(j===0)drawPlace(placeMesh('backGlass',portalGlass(-5.1,1.26,1.6,.9,1)),0,0,z);
   if(j===3){
    if(wallDrop[3]<1)drawPlace(placeMesh('exitGlass',portalGlass(0,1.46,-roomPitch/2+.54,1.09,0)),0,0,z,0,Math.max(.06,r.stage==='home'?Math.min(1,(clock-r.wonAt)/.8):.2));
    roomSpots.crates.forEach((p,i)=>{const box=r.found&&i===r.box,s=crateSink(r);if(r.stage==='home'&&!r.open||s>=1.3||box&&r.open)return;drawPlace(placeMesh('crate'+i,fromKit([[crateKinds[i],0,0,0,crateTurn[i]]])),p.x+(box&&!wild&&!still()?.025*S(clock*31)*Math.max(0,S(clock*3)):0),(r.tried.includes(i)?-.12:0)-s+(wild&&p.x>-3&&p.x<1?-1.2*standDrop:0),z+p.z)});drawBoxFloor(r,z);continue
   }
   if(r.fault==='plug'){
    if(!run.daily){
     {const rest=r.held!==null?'':r.stage+j,same=rest&&r.tailAt===rest&&placeMeshes.has('cableTail'),tail=same?null:cableTail(r);r.tailAt=rest;drawPlace(placeMesh('storyShade',cableShade(storyCable)),0,0,z);drawPlace(same?placeMeshes.get('tailShade'):liveMesh('tailShade',cableShade(tail)),0,0,z);drawPlace(placeMesh('storyCable',orangeCable(storyCable)),0,0,z);drawPlace(same?placeMeshes.get('cableTail'):liveMesh('cableTail',null,orangeCable(tail)),0,0,z)}
     const s=roomSpots.post.plug;drawPlace(placeMesh('socket',kitOr('socket',socketMesh),1.45),s.x,1.0,z+s.z+.3);if(r.held===null){const loose=r.stage==='go'||r.stage==='fix',q=roomSpots.loose;drawPlace(placeMesh('bigPlug',kitOr('plugBig',bigPlug)),loose?q.x:s.x+.02,loose?.16:1.0,z+(loose?q.z:s.z+.5))}
    }else{
    if(!r.cable){r.cable='cable'+Math.random();placeMesh(r.cable,cableMesh(r.puzzle))}
    drawPlace(placeMeshes.get(r.cable),0,0,z);
    roomSpots.plugs.forEach((p,i)=>{if(i===r.held||i===r.puzzle.answer&&['test','done'].includes(r.stage))return;drawPlace(placeMesh('plug',kitOr('plugSmall',plugMesh)),p.x,.14,z+p.z)});
    if(['test','done'].includes(r.stage))drawPlace(placeMesh('plug',kitOr('plugSmall',plugMesh)),roomSpots.post.plug.x+.02,.92,z+roomSpots.post.plug.z+.24)
    }
   }
   if(r.fault==='name'&&run.daily)roomSpots.stands.forEach((p,i)=>{const pulled=i===r.puzzle.answer&&['test','done'].includes(r.stage)||r.bad?.i===i&&clock-r.bad.at<.7;drawPlace(placeMesh('lever'+pulled,leverMesh(pulled)),p.x+.5,sunk+.62,z+p.z+.04)})
  }
  placeLift=0;drawFlames(k);const r=call;
  if(inBattle()){
   drawPlace(placeMesh('roof-'+(r.fault||'hunt'),battleRoof(r.fault||'hunt')),0,0,roomZ(k));
   const eye=cam.z+cam.dist*cam.up*cam.c-roomZ(k),door=r.fault||'hunt';if(eye<roomPitch/2-.55)drawPlace(placeMeshes.get('door-'+door)||placeMesh('door-'+door,joined(makeLand(battleDoorWall(door)),fromKit([['frontA',0,0,0,Math.PI],['frontB',0,0,0,Math.PI,1]],roomHue[door]))),0,0,roomZ(k));
   fxReady();drawPuddles();battleBits();flushBits();drawStorm()
  }
  // What the player carries is held up high, so it is always in sight.
  if(r.held!==null&&r.held!==undefined&&r.fault){if(r.fault==='plug'&&!run.daily)drawPlace(placeMesh('bigPlug',kitOr('plugBig',bigPlug)),a.x-.25,a.y+.95,a.z+.12);else{drawPlace(r.fault==='plug'?placeMesh('plug',kitOr('plugSmall',plugMesh)):boardMesh(r.puzzle.tags[r.held][0]),a.x,a.y+2.42+(still()?0:.03*S(clock*4)),a.z)}}
 }
 gl.uniform1i(u('land'),0);gl.uniform1i(u('interior'),0);gl.uniform1i(u('placeLamps'),0);
 for(const [m,x,y,z,h,yaw] of indoorModels()){
  gl.uniform3f(u('illumination'),...lightAt(x,z+.3,placeBase));lab.prop(m,x,y,z,h,yaw)
 }
 const l=lightAt(a.x,a.z,placeBase);gl.uniform3f(u('illumination'),...l);gl.uniform1f(u('haze'),0);gl.uniform1f(u('night'),0);gl.uniform3f(u('hazeColor'),.12,.14,.22)
}
// How far a gate has gone into the floor. The panel that fills its arch goes with it.
function gateFall(j){const lift=Math.min(1,Math.max(0,(clock-run.rooms[j].wonAt-1.3)/.8));return pow[j]<1?0:still()?3:3*lift*lift*(3-2*lift)}
// ---- Fire. Each flame is a loop of sixteen shapes, made once and used at every torch. Gate fires wake up when the signal gets through.
const fireLoop=1.1,fireFrames=16;
function flameShape(tall,wide,cols,frame){return raw=>{
 raw.material(15);const g=frame/fireFrames*tau,n=7,rows=[0,.16,.38,.64,.86,1],fat=[.55,1,.86,.52,.22,0];
 cols.forEach((col,l)=>{const k=1-.27*l,at=(j,i)=>{const v=rows[j],a=i*tau/n+l,sway=wide*v*v*(.9*S(g+l*1.7-v*3.1)+.5*S(g*2+l)),r=wide*k*fat[j]*(1+.13*S(g*2+a*2+v*6));return [sway*k+r*C(a),tall*v*(k*(1-.10*l)+.07*S(g*2+l*2))+.012*l,.4*sway+.55*r*S(a)+l*wide*.42]};for(let j=0;j+1<rows.length;j++)for(let i=0;i<n;i++){const c=hexOf(...rgbOf(col[0]).map((q,m)=>q+(rgbOf(col[1])[m]-q)*rows[j]));raw.quad(at(j,i),at(j,i+1),at(j+1,i+1),at(j+1,i),c)}});raw.material(0)
}}
const fireInk={warm:[['#ff7a1e','#e8451a'],['#ffb22e','#ff8a24'],['#fff0a8','#ffd04a']],teal:[['#1fb8b4','#168c9e'],['#5ff0da','#2fcfc4'],['#eafff8','#a8ffee']]};
const fireSpots=(k,theme)=>theme==='hunt'?[-2.25,2.25].map(x=>[x,.98,-3.65]):[-1.42,1.42].map(x=>[x,1.64,-3.78]);
function drawFlames(k){
 const at=n=>still()?0:Math.floor((clock/fireLoop+n*.37)%1*fireFrames),fire=(kind,tall,wide,ink,n)=>{const f=at(n);return placeMesh('fire'+kind+f,flameShape(tall,wide,fireInk[ink],f))};
 for(const j of [k-1,k,k+1]){if(j<0||j>3||!roomShown(j,k))continue;const theme=run.rooms[j].fault||'hunt',z=roomZ(j);placeLift=roomLift(j,k);
  for(const [s,e] of torchSpots[theme])drawPlace(fire('S',.56,.150,'warm',s+e),s*4.88,1.64,z+e);
  if(pow[j]>.55&&wallDrop[j]<.2)for(const p of fireSpots(j,theme))drawPlace(theme==='hunt'?fire('L',.80,.24,'teal',p[0]):fire('B',.56,.155,'teal',p[0]),p[0],p[1]-3.9*wallDrop[j]**2,z+p[2])}
 placeLift=0
}
function indoorModels(){
 let lift=0;const list=[],A=studioAssets,put=(k,x,z,yaw=0,size=1,y=.02)=>{const m=A[k];if(!m)return;const a=size*(m.lo[0]+m.hi[0])/2,b=size*(m.lo[2]+m.hi[2])/2;list.push([m,x+a*C(yaw)+b*S(yaw),y+lift+size*m.lo[1],z-a*S(yaw)+b*C(yaw),size*(m.hi[1]-m.lo[1]),yaw])};
 if(!inVault()){
  const h=shopSpot(shopSpots.hatch),d=shopSpot(shopSpots.desk),m=A.VaultHatch;list.push([m,h.x,.056,h.z,m.thickness*shopSize,0]);
  put('CallDesk',d.x+.55,d.z,-.15,.5,.9);put('CallScreenGood',d.x+.55,d.z,-.15,.5,.9);
  return list
 }
 const k=roomOf(team[0].z);
 if(wild&&cam.z+cam.dist*cam.up*cam.c-roomZ(k)<roomPitch/2-.55)list.push([A.VaultGate,0,0,roomZ(k)+roomPitch/2-.02,2.62,Math.PI]);
 for(let j=Math.max(0,k-1);j<=Math.min(3,k+1);j++){
  if(!roomShown(j,k))continue;lift=roomLift(j,k);const r=run.rooms[j];
  if(j<3&&wallDrop[j]<1&&pow[j]<1.001){if(gateFall(j)<3)list.push([A.VaultGate,0,-gateFall(j)-3.9*wallDrop[j]**2,roomZ(j)-roomPitch/2,2.62,0])}
  if(j===3){if((r.open||r.stage==='home')&&!wild){const p=vaultSpot(boxAt,3);put('CallBox',p.x,p.z,.3)}continue}
  const c=vaultSpot(roomSpots.comp,j),p=vaultSpot(roomSpots.post[r.fault],j),fixed=r.stage==='test'||r.stage==='done',dark=r.fault==='plug'&&!fixed;
  const low=.02-deskSink();if(isPointer(r)&&low>-2.9)for(const s of nameSites){const p=vaultSpot(s,j);put('CallDesk',p.x,p.z,0,1,low);put('CallScreenGood',p.x,p.z,0,1,low)}
  if(r.fault==='number'&&low>-2.9)for(const i of hallOthers){const p=vaultSpot(deskAt(i),j);put('CallDesk',p.x,p.z,0,1,low);put('CallScreenGood',p.x,p.z,0,1,low)}
  const turn=r.fault==='number'||isPointer(r)?0:-.12;put('CallDesk',c.x,c.z,turn);const lit=r.stage==='done'||r.auto&&clock-r.fixedAt>1.25;put('CallScreen'+(lit?'Good':dark||r.fault==='plug'&&r.auto?'Off':'Bad'),c.x,c.z,turn);put('CallPost',p.x,p.z);put('CallLamp'+(dark?'Off':'On'),p.x,p.z)
 }
 return list
}

// ---- Words that belong to the room: house numbers, tags, stones and the directory. Drawn sharp at any size.
function vaultSign(lines,x,z,y,{size=15,tint='#fff3cf',back='#0f2239ee',edge='',fit=0}={}){
 const [X,Y,p]=project(x,z,y);if(!(p>20))return;const f=fit?Math.max(8,fit*p/(lines.length*1.28)):Math.max(12,Math.min(size*1.5,size*p/62));
 ctx.save();ctx.font='600 '+f+'px Kanit,system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
 const w=Math.max(...lines.map(l=>ctx.measureText(l)?.width||l.length*f*.55))+f*1.1,h=lines.length*f*1.28+f*.5;
 if(back){ctx.fillStyle=back;ctx.beginPath();ctx.roundRect?.(X-w/2,Y-h/2,w,h,f*.35);ctx.fill();if(edge){ctx.strokeStyle=edge;ctx.lineWidth=2.5;ctx.stroke()}}
 lines.forEach((l,i)=>{ctx.fillStyle=i&&lines.length>1&&tint==='#fff3cf'?'#9fe8dc':tint;ctx.fillText(l,X,Y+(i-(lines.length-1)/2)*f*1.28)});ctx.restore()
}
// The last room is full of haze. It thins as the signal gets stronger.
function haze(power){
 const a=team[0],[X,Y,s]=project(a.x,a.z,.8),g=ctx.createRadialGradient?.(X,Y,1.7*s,X,Y,6.2*s);if(!g||!(s>0))return;
 const v=power*.86;g.addColorStop(0,'rgba(46,30,74,0)');g.addColorStop(.45,'rgba(52,34,84,'+.55*v+')');g.addColorStop(1,'rgba(38,26,66,'+v+')');ctx.save();ctx.fillStyle=g;ctx.fillRect(0,0,width,height);
 if(!still())for(let i=0;i<7;i++){const x=((i*241+clock*(9+i*2))%(width+500))-250,y=height*(.28+.1*i),q=ctx.createRadialGradient(x,y,0,x,y,230);q.addColorStop(0,'rgba(188,160,232,'+.13*power+')');q.addColorStop(1,'rgba(188,160,232,0)');ctx.fillStyle=q;ctx.fillRect(x-230,y-230,460,460)}
 ctx.restore()
}
function glowAt(x,z,y,r,rgb,power){
 const [X,Y,p]=project(x,z,y);if(!(p>0)||power<=0)return;const R=r*p,g=ctx.createRadialGradient?.(X,Y,0,X,Y,R);if(!g)return;
 g.addColorStop(0,'rgba('+rgb+','+.42*power+')');g.addColorStop(.4,'rgba('+rgb+','+.15*power+')');g.addColorStop(1,'rgba('+rgb+',0)');ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=g;ctx.fillRect(X-R,Y-R,2*R,2*R);ctx.restore()
}
// Spooked Pals pace and twitch. Calm ones sit by the wall and bounce now and then.
function wildPals(){
 if(!inVault()||!run)return [];
 if(wild)return wildActors();
 return run.rooms.filter(r=>r.wild&&roomShown(r.k,call.k)&&(wildHere(r)||r.wild.state==='calm')).map(r=>{
  const w=r.wild,p=vaultSpot(w,r.k),a=team[0],calm=w.state==='calm',t=still()?0:clock+r.k,big=w.when==='guard',near=distance(p,a)<3;
  if(w.leap&&r===call){
   // Out of hiding: a high jump that lands in front of the player.
   const u=Math.min(1,(clock-w.leap.at)/ambushTime()),A=vaultSpot(w.leap.from,r.k),B=vaultSpot(w.leap.to,r.k),f=smooth(u,0,1),X=A.x+(B.x-A.x)*f,Z=A.z+(B.z-A.z)*f;
   return {...fighter(w.id,0),x:X,z:Z,y:still()?0:(big?.7:1.25)*S(Math.PI*u),yaw:Math.atan2(a.x-X,a.z-Z),phase:clock*14,motion:1,guest:true,tall:adventurePalHeight*(big?1.75:1.12+.25*S(Math.PI*u))}
  }
  const x=p.x+(calm?0:.16*S(t*2.3)),jit=calm?0:.03*S(t*37);
  return {...fighter(w.id,0),x:x+jit,z:p.z,y:calm?.09*Math.max(0,S(t*3)):.05*Math.abs(S(t*4.6)),yaw:near||calm?Math.atan2(a.x-x,a.z-p.z):.7*S(t*1.1),phase:t*6,motion:calm?0:.5,guest:true,tall:adventurePalHeight*(big&&!calm?1.75:1.12)}
 })
}
function staticAt(p,h,r,big){
 const [X,Y,s]=project(p.x,p.z,h);if(!(s>0))return;glowAt(p.x,p.z,h,r*1.7,'226,96,255',.55);if(still())return;
 sparkArcs(X,Y,r*s*.80,r*s*.92,big?6:4)
}
function drawSpark(p){const y=.34+(still()?0:.07*S(clock*2.6)),[X,Y,s]=project(p.x,p.z,y);if(!(s>0))return;glowAt(p.x,p.z,y,.6,'255,220,120',.8);const r=.13*s;ctx.save();ctx.fillStyle='#ffe27a';ctx.strokeStyle='#8a5a1c';ctx.lineWidth=2;ctx.beginPath();for(let i=0;i<8;i++){const a=i*tau/8-Math.PI/2,q=i%2?r*.42:r;ctx.lineTo(X+q*C(a),Y+q*S(a))}ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}
// Light runs along the cable: small beads show where it leads, and a big rush of power goes home once it is plugged in.
function cableLight(r,z){
 const path=[...storyCable,...cableTail(r)],at=u=>path[Math.max(0,Math.min(path.length-1,Math.round(u*(path.length-1))))];
 if(r.stage==='go'||r.stage==='fix'){if(!still())for(let i=0;i<4;i++){const q=at((clock*.32+i/4)%1);glowAt(q[0],z+q[2],q[1]+.06,.42,'255,226,150',.9)}
  const p=roomSpots.loose,s=roomSpots.post.plug;if(r.held===null){glowAt(p.x,z+p.z,.25,1.1,'255,190,90',.5+.25*S(clock*5));if(!still()){const f=(clock*1.7)%1;if(f<.35){const [x,y,u]=project(p.x-.3,z+p.z,.2);if(u>0){ctx.save();ctx.strokeStyle='#fff6c8';ctx.lineWidth=3;ctx.beginPath();for(let i=0;i<5;i++){const g=i*1.26+Math.floor(clock*1.7),q=u*(.12+.5*f);ctx.moveTo(x+C(g)*q*.5,y+S(g)*q*.5);ctx.lineTo(x+C(g)*q,y+S(g)*q)}ctx.stroke();ctx.restore()}}}}
  else glowAt(s.x,z+s.z+.3,.92,1.5,'255,190,90',.75+.25*S(clock*6));return}
 const t=still()?1:(clock-r.fixedAt)/1.35;if(t<1)for(let i=0;i<9;i++){const u=1-t+i*.018;if(u<=1){const q=at(Math.max(0,u));glowAt(q[0],z+q[2],q[1]+.05,1.15-.09*i,'255,244,190',1-i*.1)}}
}
// Air: a shaft of light on what comes next, slow dust, a low mist along the walls, and dark corners.
function roomAir(r,k,z){
 const goal=lightGoal(),t=still()?0:clock;ctx.save();
 const v=ctx.createRadialGradient?.(width/2,height*.54,Math.min(width,height)*.42,width/2,height*.54,Math.hypot(width,height)*.60);if(v){v.addColorStop(0,'rgba(7,10,24,0)');v.addColorStop(1,'rgba(7,10,24,.62)');ctx.fillStyle=v;ctx.fillRect(0,0,width,height)}
 ctx.globalCompositeOperation='lighter';
 if(goal&&!pan){const [x,y,s]=project(goal.x,goal.z,0),[X,Y,q]=project(goal.x+.9,goal.z-.6,4.4);if(s>0&&q>0){const g=ctx.createLinearGradient?.(X,Y,x,y),c=goal.hue==='teal'?'130,255,232':'255,222,150';if(g){g.addColorStop(0,'rgba('+c+',0)');g.addColorStop(.35,'rgba('+c+',.13)');g.addColorStop(1,'rgba('+c+',.03)');ctx.fillStyle=g;for(const w of [1,.62]){ctx.beginPath();ctx.moveTo(X-.34*q*w,Y);ctx.lineTo(X+.34*q*w,Y);ctx.lineTo(x+.92*s*w,y);ctx.quadraticCurveTo(x,y+.46*s*w,x-.92*s*w,y);ctx.closePath();ctx.fill()}}
  ctx.fillStyle='rgba(255,240,200,.75)';for(let i=0;i<9;i++){const u=(t*.05+i*.111)%1,f=S(u*Math.PI),[a,b,m]=project(goal.x+.9*(1-u)*.8+.42*S(i*2.4+t*.4),goal.z+.35*C(i*1.9+t*.3),3.4*(1-u)+.15);if(m>0){ctx.globalAlpha=.6*f;ctx.beginPath();ctx.arc(a,b,Math.max(1,.016*m),0,tau);ctx.fill()}}ctx.globalAlpha=1}}
 for(let i=0;i<(env.low?3:6);i++){const s=i%2?1:-1,[x,y,p]=project(s*(4.0+.4*S(t*.16+i)),z-3.4+i*1.35+.5*S(t*.11+i*2),.12);if(!(p>0))continue;const R=1.7*p,g=ctx.createRadialGradient?.(0,0,0,0,0,R);if(!g)continue;const c=r.fault?'120,150,215':'190,120,225';g.addColorStop(0,'rgba('+c+',.15)');g.addColorStop(1,'rgba('+c+',0)');ctx.save();ctx.translate(x,y);ctx.scale(1,.34);ctx.fillStyle=g;ctx.fillRect(-R,-R,2*R,2*R);ctx.restore()}
 ctx.restore();
 if(pow[k]>.55&&wallDrop[k]<.2&&!pan)for(const p of fireSpots(k,r.fault||'hunt'))glowAt(p[0],z+p[2],p[1]+.2,1.15,'110,255,232',.75)
}
function drawCalls(){
 drawClues();
 if(!indoors()||ending)return;
 if(conversationFocus)return;
 if(wild){flushFx();for(const [s,e] of torchSpots[wild.r.fault||'hunt'])glowAt(s*4.88,roomZ(wild.r.k)+e,1.84,1.0,'255,170,80',.5);return drawWild()}
 if(!deskSave().sparks.includes(roomKey()))drawSpark(placeAt(placeSparks[roomKey()]));
 const a=team[0],t=still()?0:clock;
 if(!inVault()){
  drawShopMarks();
  return
 }
 const r=call,k=r.k,at=p=>vaultSpot(p,k),z=roomZ(k);
 if(r.stage==='hunt'&&!r.found)haze(1-.16*(r.heat||0));
 if(r.wild?.leap){const [x,y,s]=project(a.x,a.z,2.15);if(s>0){const p=still()?1:1+.5*Math.max(0,1-(clock-r.wild.leap.at)/.16);ctx.save();ctx.font='900 '+Math.round(Math.max(34,.62*s)*p)+'px Kanit,system-ui';ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=8;ctx.strokeStyle='#4a1030';ctx.fillStyle='#ffd12b';ctx.strokeText('!',x,y);ctx.fillText('!',x,y);ctx.restore()}}
 else if(wildHere(r)){const w=at(r.wild),big=r.wild.when==='guard';staticAt(w,big?.9:.55,big?1.1:.7,big);vaultSign([wildTitle(r.wild).replace('wild','Wild')],w.x,w.z,big?1.95:1.3,{size:14,tint:'#ffc0f6'})}
 for(const [s,e] of torchSpots[r.fault||'hunt'])glowAt(s*4.88,z+e,1.84,1.15,'255,170,80',.62+(still()?0:.10*S(clock*9+e+s)));
 roomAir(r,k,z);
 if(k===0)glowAt(-5.05,z+1.6,1.26,1.7,'120,255,235',.45);
 if(r.stage==='home')glowAt(0,z-4.3,1.46,2.2,'120,255,235',.6);
 drawTool();drawBoxMarks(r,z);
 if(r.stage==='hunt'){if(!r.open)roomSpots.crates.forEach((p,i)=>{if(r.tried.includes(i))vaultSign(['Checked'],p.x,z+p.z,.62,{size:12,tint:'#a9bccb'})});return}
 if(!r.fault)return;
 const live=r.stage==='fix'||r.stage==='test'||r.stage==='done',solved=r.stage==='test'||r.stage==='done',near=callSpots(a)[0];
 if(solved||r.fault!=='plug')glowAt(at(roomSpots.post[r.fault]).x,at(roomSpots.post[r.fault]).z,1.46,.8,'120,255,225',.7);
 if(r.fault==='number'){
  if(run.daily&&!solved&&distance(a,at({x:-3.25,z:-3.6}))>1.2)vaultSign(['Number Hall · 10.0.2'],-3.25,z-3.7,2.45,{size:14,back:'#2f7fe0',tint:'#ffffff'});
  drawHallMarks(r,z);
 }
 if(r.fault==='name'){
  const b=at(roomSpots.board);if(isPointer(r)){vaultSign(['DNS','A name points','to an IP address'],b.x,b.z,1.70,{fit:.98,back:''});drawNameMarks(r,z)}
  else{vaultSign(['Island directory',...r.puzzle.rows.map(q=>q[0]+'   '+q[1])],b.x,b.z,1.66,{fit:1.30,back:''});
  r.puzzle.rows.forEach((q,i)=>{const p=at(roomSpots.stands[i]),ok=solved&&i===r.puzzle.answer;if(near?.n===i||Math.abs(a.x-p.x)<.8&&a.z>p.z&&a.z<p.z+1.5)return;vaultSign([q[0],ok?q[1]:q[2]],p.x,p.z+.15,.72,{size:13,edge:ok?'#7fe7cf':''})})}
 }
 if(r.fault==='plug'&&!run.daily){cableLight(r,z);
  if(!wildHere(r)&&!pan&&r.stage!=='done'){const c=at(roomSpots.comp),ok=r.stage==='test';if(ok||distance(a,c)>1.7)vaultSign([ok?'Connected!':'No connection'],c.x,c.z,r.stage==='fix'?1.98:2.62,{size:14,back:ok?'#17807a':'#b2342b',tint:'#ffffff'})}}
 // Small marks over things worth a look.
 const mark=(p,h)=>{if(distance(a,p)<1.5)return;const [X,Y,s]=project(p.x,p.z,h+(still()?0:.07*S(clock*3.2)));if(!(s>0))return;ctx.save();ctx.fillStyle='#ffd12b';ctx.strokeStyle='#14304d';ctx.lineWidth=3;ctx.beginPath();ctx.arc(X,Y,13,0,tau);ctx.fill();ctx.stroke();ctx.fillStyle='#14304d';ctx.font='900 18px Kanit,system-ui';ctx.textAlign='center';ctx.fillText('?',X,Y+6);ctx.restore()};
 if(run.daily&&r.stage==='go'&&!wildHere(r))mark(at(roomSpots.comp),2);if(run.daily&&(r.stage==='go'||r.stage==='look')&&!r.clues.lamp)mark(at(roomSpots.post[r.fault]),2.05);
 // A wrong plug wakes up whatever it belongs to.
 if(r.bad&&r.fault==='plug'&&clock-r.bad.at<2.2){const i=r.puzzle.order.indexOf(r.bad.i);glowAt(4.55,z+roomSpots.cables[i],1,1.1,'255,220,120',1.2*(1-(clock-r.bad.at)/2.2))}
 const w=clock-r.wonAt;if(w<1.6&&!still()){const c=at(roomSpots.comp);ctx.save();for(let j=0;j<18;j++){const g=j*2.4,q=.25+w*(.5+.05*(j%5)),[x,y,s]=project(c.x+q*C(g),c.z+.2,1.35+q*S(g)*.8+.5*w-.5*w*w);if(s>0){ctx.globalAlpha=1-w/1.6;ellipse(x,y,4,4,['#ffd12b','#7fe7cf','#fff6df'][j%3])}}ctx.restore()}
}
