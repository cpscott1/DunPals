// What the workshop and the Signal Vault look like. Rooms are built once from the same kit as the workshop floor.
// Material numbers: 30 portal, 31 signal line, 32 stone floor, 33 stone blocks, 34 oak boards, 15 crystal.
const placeMeshes=new Map(),lampsNow=[];
const hexOf=(r,g=0,b=0)=>'#'+[r,g,b].map(v=>Math.max(0,Math.min(255,Math.round(v*255))).toString(16).padStart(2,'0')).join('');
function placeMesh(key,build,size=1){
 if(!placeMeshes.has(key)){
  const v=typeof build==='function'?makeLand(build):build;if(size!==1)for(let i=0;i<v.length;i+=7)for(let j=0;j<3;j++)v[i+j]*=size;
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
function crate({box,quad},x,z,s=.62){
 const k=vaultInk,h=s*.92,o=s/2;
 box(x,.02,z,s-.05,h-.04,s-.05,'#9a6240');
 for(const a of [-1,1])for(const b of [-1,1])box(x+a*(o-.03),0,z+b*(o-.03),.09,h,.09,'#6e4129');
 for(const y of [.03,h-.09])for(const a of [-1,1]){box(x,y,z+a*(o-.02),s-.09,.075,.05,'#7f4d31');box(x+a*(o-.02),y,z,.05,.075,s-.09,'#7f4d31')}
 for(let i=0;i<4;i++)box(x-o+.1+i*(s-.2)/3,h-.015,z,(s-.2)/3-.018,.035,s-.03,i%2?'#b07a50':'#a36d46');
 for(const a of [-1,1])for(const b of [-1,1])box(x+a*(o-.035),h-.03,z+b*(o-.035),.13,.06,.13,k.brass);
 box(x,h*.38,z+o-.01,.17,.15,.05,k.brass)
}
// Floor, side walls and the furniture that never changes. Themes give every room its own job.
function roomShell(theme){return raw=>{
 const parts=vaultParts(raw),{box,quad,ring,pool,halo,material,lathe,gear,tube,line}=parts,k=vaultInk,W=5.4,H=3.1,D=roomPitch/2;
 const hue={plug:k.brass,number:k.red,name:k.violet,hunt:k.teal}[theme];
 material(32);quad([-W,.006,-D],[W,.006,-D],[W,.006,D],[-W,.006,D],'#7f90b8');material(0);
 box(0,-.5,0,2*W+1.2,.49,2*D+(theme==='plug'?.6:0),k.dark);
 // Brass inlay and a medallion with the room's own color.
 for(const x of [-4.75,4.75])box(x,.0,0,.07,.016,7.9,k.brass);for(const z of [-3.95,3.95])box(0,.0,z,9.5,.016,.07,k.brass);
 ring(0,.013,.2,1.5,.06,k.brass);ring(0,.013,.2,1.36,.2,hue);ring(0,.014,.2,.72,.05,k.brass);
 for(let i=0;i<8;i++){const a=i*tau/8,at=(q,t)=>[q*C(t),.015,.2+q*S(t)];raw.tri(at(.24,a-.5),at(1.12,a),at(.24,a),i%2?k.brass:k.rim);raw.tri(at(.24,a+.5),at(1.12,a),at(.24,a),i%2?k.teal:k.brass)}
 for(const s of [-1,1]){
  const x=s*(W+.2);
  material(33);box(x,0,0,.4,H,2*D,k.stone);material(0);
  box(x-s*.05,0,0,.42,.34,2*D,k.low);box(x-s*.06,.34,0,.42,.05,2*D,k.brass);box(x-s*.08,H-.02,0,.6,.16,2*D,k.cap);box(x-s*.09,H-.1,0,.6,.06,2*D,k.brass);
  for(const z of [-2.35,0,2.35]){
   material(33);box(x-s*.18,.3,z,.34,H-.4,.42,k.cap);material(0);box(x-s*.2,.3,z,.42,.16,.54,k.brass);box(x-s*.2,H-.42,z,.42,.2,.54,k.brass);
   if(z){material(15);lathe(s*(W-.32),1.72,z,[[.02,0],[.1,.08],[.085,.24],[.02,.3]],'#ffdf96',10);material(0);lathe(s*(W-.32),2.0,z,[[.13,0],[.03,.13],[0,.16]],k.teal,10);box(s*(W-.2),1.66,z,.3,.06,.08,k.brass)}
  }
  // Pipes run along both walls and join the rooms together.
  for(const [y,r,c] of [[.62,.07,k.brass],[.84,.05,k.teal]])tube([[s*(W-.1),y,-D],[s*(W-.1),y,D]],r,c);
  for(let i=-4;i<=4;i++)box(s*(W-.1),.53,i*1.05,.19,.42,.07,k.low)
 }
 if(theme==='plug'){
  // The three things that own the other cables.
  const [,a,b,c]=roomSpots.cables,x=4.55;
  for(const z of [a,b,c]){box(x,0,z,.62,.42,.62,'#7a4a33');box(x,.42,z,.7,.05,.7,k.brass);box(x-.3,.1,z,.05,.22,.4,k.oak)}
  lathe(x,.47,a,[[.15,0],[.15,.04],[.035,.08],[.03,.42]],[k.dark,k.brass,k.brass]);lathe(x,.86,a,[[.25,0],[.12,.27],[.05,.29]],[k.rim,k.pale]);
  box(x,.47,b,.34,.36,.5,k.teal);box(x-.18,.53,b-.1,.03,.22,.2,k.pale);for(const q of [.62,.74])lathe(x-.19,q-.02,b+.14,[[.001,0],[.04,.0],[.04,.04]],k.rim,8);tube([[x,.83,b+.15],[x+.02,1.2,b+.28]],.012,k.rim,5);
  box(x,.47,c,.24,.05,.3,k.dark);tube([[x,.5,c],[x,.78,c]],.03,k.brass);
  for(let i=0;i<4;i++){const q=i*tau/4+.4;raw.quad([x-.06,.92,c],[x-.06,.92+.24*S(q),c+.24*C(q)],[x-.09,.92+.26*S(q+.55),c+.26*C(q+.55)],[x-.09,.92+.12*S(q+.7),c+.12*C(q+.7)],k.rim)}
  for(let i=0;i<20;i++){const q=i*tau/20,r=(i+1)*tau/20,o=.29,at=(t,m)=>[x-.12,.92+m*S(t),c+m*C(t)];raw.quad(at(q,o),at(r,o),at(r,o-.03),at(q,o-.03),k.brass)}
 }
 if(theme==='hunt'){
  for(const [x,z] of [[-4.6,3.1],[4.6,3.2]]){lathe(x,0,z,[[.34,0],[.34,.1],[.12,.2],[.06,.3],[.05,1.9]],[k.dark,k.brass,k.low,k.teal]);for(let j=0;j<3;j++)halo(x,1.25+.3*j,z,.34-.08*j,k.brass)}
 }else line([[roomSpots.comp.x,.016,-2.72],[roomSpots.comp.x,.016,-2.2],[0,.016,-2.2],[0,.016,-4.4]],0,.55)
}}
// Pedestals and house stones. The floor swallows them during an encounter, so nothing stands in the way.
function roomStands(theme){return raw=>{
 const {box,material,lathe}=vaultParts(raw),k=vaultInk;
 if(theme==='number')for(const p of roomSpots.stands)lathe(p.x,0,p.z,[[.3,0],[.3,.08],[.2,.15],[.15,.24],[.15,.72],[.24,.82],[.27,.88],[.27,.94],[0,.95]],[k.dark,k.low,k.brass,k.stone,k.cap,k.brass,k.rim,k.low],16);
 if(theme==='name')for(const p of roomSpots.stands){
  box(p.x,0,p.z,.86,.12,.56,k.dark);material(33);box(p.x,.12,p.z-.04,.7,1.02,.3,k.cap);material(0);
  raw.quad([p.x-.35,1.14,p.z+.11],[p.x+.35,1.14,p.z+.11],[p.x+.24,1.32,p.z+.09],[p.x-.24,1.32,p.z+.09],k.cap);raw.quad([p.x-.35,1.14,p.z-.19],[p.x+.35,1.14,p.z-.19],[p.x+.24,1.32,p.z-.17],[p.x-.24,1.32,p.z-.17],k.stone);raw.quad([p.x-.24,1.32,p.z-.17],[p.x+.24,1.32,p.z-.17],[p.x+.24,1.32,p.z+.09],[p.x-.24,1.32,p.z+.09],k.cap);
  box(p.x,.42,p.z+.12,.56,.58,.03,k.violet);for(const e of [-1,1])box(p.x+e*.29,.4,p.z+.13,.03,.62,.03,k.brass);for(const y of [.4,.99])box(p.x,y,p.z+.13,.6,.03,.03,k.brass);
  for(let i=0;i<3;i++)box(p.x-.04*i,.84-i*.13,p.z+.14,.4-.08*i,.035,.02,k.pale)
 }
}}
let standDrop=0;
// The wall ahead. It sinks out of view once the player has walked past it.
function roomFront(theme){return raw=>{
 const parts=vaultParts(raw),{box,quad,halo,material,lathe,gear,tube,line}=parts,k=vaultInk,W=5.4,H=3.35,z=-roomPitch/2,gate=1.2;
 const hunt=theme==='hunt',clear=hunt?0:gate;
 for(const s of [-1,1]){
  const w=W-clear,x=s*(clear+w/2);
  material(33);box(x,0,z,w,H,.7,k.stone);material(0);
  box(x,0,z+.04,w,.34,.74,k.low);box(x,.34,z+.05,w,.05,.74,k.brass);box(x,H-.02,z,w,.17,.92,k.cap);box(x,H-.1,z,w,.06,.94,k.brass)
 }
 if(!hunt){
  // Arch over the gate with a keystone, and the last stretch of the signal line up both sides.
  const R=gate,y0=1.95,n=14,at=(a,q,d)=>[q*C(a),y0+q*S(a)*.82,z+d];
  for(const s of [-1,1]){material(33);box(s*(gate+.22),0,z,.46,y0,.98,k.cap);material(0);box(s*(gate+.22),0,z,.56,.3,1.08,k.brass);box(s*(gate+.22),y0-.12,z,.54,.14,1.06,k.brass)}
  for(let i=0;i<n;i++){
   const a=i*Math.PI/n+.008,b=(i+1)*Math.PI/n-.008,c=i%2?k.stone:k.cap;
   quad(at(a,R,.49),at(b,R,.49),at(b,R+.46,.49),at(a,R+.46,.49),c);quad(at(a,R,.49),at(b,R,.49),at(b,R,-.49),at(a,R,-.49),k.low);quad(at(a,R+.46,.49),at(b,R+.46,.49),at(b,R+.46,-.49),at(a,R+.46,-.49),k.cap)
  }
  material(33);for(let i=0;i<n;i++){const a=i*Math.PI/n,b=(i+1)*Math.PI/n,top=H;quad([at(a,R+.4,.34)[0],Math.min(top,at(a,R+.4,.34)[1]),z+.34],[at(b,R+.4,.34)[0],Math.min(top,at(b,R+.4,.34)[1]),z+.34],[at(b,R+.4,.34)[0],top,z+.34],[at(a,R+.4,.34)[0],top,z+.34],k.stone)}material(0);
  box(0,H-.02,z,2*gate+.1,.17,.92,k.cap);box(0,H-.1,z,2*gate+.1,.06,.94,k.brass);
  for(const s of [-1,1])line([[s*(gate+.22),.32,z+.55],[s*(gate+.22),y0-.14,z+.55],...Array.from({length:8},(_,i)=>{const a=(i/7)*Math.PI/2;return [s*(R+.23)*C(a),y0+(R+.23)*S(a)*.82,z+.505]})],.58,1,.05);
  gear(0,H+.02,z+.44,.5,12,k.brass,k.rim)
 }else{
  portalFrame(parts,0,z+.52,1.12);
  for(const s of [-1,1]){gear(s*3.4,1.75,z+.38,.82,14,k.brass,k.rim,.1);gear(s*2.35,2.6,z+.38,.42,9,k.teal,k.brass,.3)}
 }
 if(theme==='plug'){
  gear(-4.2,2.15,z+.38,.62,12,k.brass,k.rim);gear(-3.28,2.72,z+.38,.38,9,k.teal,k.brass,.2);
  for(const [x,y] of [[3.1,2.82],[4.25,2.70]]){box(x,y,z+.42,.12,.1,.3,k.brass);box(x,y+.09,z+.56,.16,.05,.05,k.rim)}
 }
 if(theme==='name'){
  const x=roomSpots.board.x,f=z+.38;
  box(x,.72,f+.06,2.6,1.86,.16,k.oak);box(x,.84,f+.13,2.36,1.62,.06,'#14304d');for(const y of [.68,2.52])box(x,y,f+.1,2.72,.09,.24,k.brass);for(const s of [-1,1])box(x+s*1.3,.68,f+.1,.1,1.9,.24,k.brass);
  for(const s of [-1,1])lathe(x+s*1.3,2.6,f+.1,[[.001,0],[.09,.02],[.1,.1],[.04,.18],[0,.2]],k.rim,10)
 }
}}
// The street of computers is part of the number puzzle, so it sinks out of sight during a fight like the stands do.
const houseRow=raw=>{
 const {box,quad,material}=vaultParts(raw),k=vaultInk,z=-roomPitch/2;
 for(let i=0;i<4;i++){
  // Four little houses with real roofs, lit windows, doors and chimneys. Their numbers are painted by the sign layer.
  const x=-4.78+i*.94,c=['#c25a47','#35919a','#d9984a','#7c66bd'][i],q=['#8d3b2e','#226a72','#a26b2c','#57468e'][i],f=z+.36,w=.36,y=1.34,top=1.98,F=f+.44;
  box(x,.12,f+.2,.74,.12,.5,k.cap);box(x,.24,f+.2,w*2,y-.24,.44,c);for(const s of [-1,1]){box(x+s*(w-.03),.24,F-.01,.06,y-.24,.03,k.pale)}
  raw.tri([x-w,y,F-.02],[x+w,y,F-.02],[x,top-.05,F-.02],c);
  // Roof slabs with thickness, an overhang and three courses of tiles.
  for(const s of [-1,1])for(let j=0;j<3;j++){const p=t=>[x+s*(w+.10)*(1-t),y-.07+(top-y+.07)*t],a=p(j/3),b=p((j+1)/3+.02),h=.045+.012*(2-j),col=j%2?q:hexOf(...rgbOf(q).map(v=>Math.min(1,v*1.18))),zf=F+.09,zb=f-.06;
   quad([a[0],a[1]+h,zf],[b[0],b[1]+h*.6,zf],[b[0],b[1]+h*.6,zb],[a[0],a[1]+h,zb],col);quad([a[0],a[1],zf],[b[0],b[1],zf],[b[0],b[1]+h*.6,zf],[a[0],a[1]+h,zf],k.rim);quad([a[0],a[1],zf],[a[0],a[1],zb],[a[0],a[1]+h,zb],[a[0],a[1]+h,zf],q)}
  box(x,top-.03,f+.21,.07,.07,.62,k.brass);box(x+.2,1.72,f+.12,.12,.34,.12,'#8a93b5');box(x+.2,2.04,f+.12,.16,.05,.16,k.pale);
  // A round-topped door with a step, and two warm windows with frames.
  box(x,.24,F,.25,.44,.05,k.pale);box(x,.24,F+.02,.19,.40,.05,k.oak);for(let j=0;j<8;j++){const a=j*Math.PI/8,b=(j+1)*Math.PI/8;raw.tri([x,.64,F+.045],[x+.095*C(a),.64+.095*S(a),F+.045],[x+.095*C(b),.64+.095*S(b),F+.045],k.oak);raw.quad([x+.125*C(a),.66+.125*S(a),F+.026],[x+.125*C(b),.66+.125*S(b),F+.026],[x+.095*C(b),.64+.095*S(b),F+.046],[x+.095*C(a),.64+.095*S(a),F+.046],k.pale)}
  box(x+.06,.45,F+.06,.03,.03,.03,k.rim);box(x,.10,F+.12,.32,.08,.18,k.cap);
  for(const s of [-1,1]){box(x+s*.245,.86,F+.0,.17,.22,.04,k.pale);material(15);box(x+s*.245,.885,F+.02,.125,.17,.02,'#ffe39a');material(0);box(x+s*.245,.885,F+.033,.015,.17,.01,k.oak);box(x+s*.245,.96,F+.033,.125,.015,.01,k.oak);box(x+s*.245,.82,F+.03,.19,.035,.07,k.oak)}
 }
};
// While a fight is on, the wall board keeps chalk writing on it instead of going blank.
const boardLines=raw=>{const x=roomSpots.board.x,z=-roomPitch/2+.38+.165;raw.material(15);raw.box(x,2.16,z,.92,.075,.006,'#ffe9bd');for(let i=0;i<4;i++){const y=1.86-i*.26;for(const [d,w] of [[-.72,.13],[-.42,.30],[.02,.16]])raw.box(x+d+w/2,y,z,w,.06,.006,'#8fe6d6');raw.box(x+.62,y,z,.26,.06,.006,'#cfe9ff')}raw.material(0)};
// Four cables, four colours: the computer's is always orange.
const lineTint=['#ff9a3c','#57a7ff','#6fd68a','#c58bff'],streetTint=t=>t.startsWith('192')?'#e2574a':t.startsWith('10.0.9')?'#3fa463':'#2f7fe0';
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
const cableShade=pts=>raw=>{for(let i=0;i+1<pts.length;i++){const a=pts[i],b=pts[i+1],dx=b[0]-a[0],dz=b[2]-a[2],d=Math.hypot(dx,dz)||1,h=(a[1]+b[1])/2;if(h>.4)continue;for(const [w,y,c] of [[.17,.012,'#5d6a92'],[.11,.015,'#414c70']]){const x=-dz/d*w,z=dx/d*w;raw.quad([a[0]+x+.03,y,a[2]+z+.03],[b[0]+x+.03,y,b[2]+z+.03],[b[0]-x+.03,y,b[2]-z+.03],[a[0]-x+.03,y,a[2]-z+.03],c)}}};
// The socket wears the same orange as its cable, with a ring big enough to see from the door.
const socketMesh=raw=>{const {box,material}=vaultParts(raw);material(15);for(let i=0;i<24;i++){const a=i*tau/24,b=(i+1)*tau/24,at=(t,q,d)=>[q*C(t),q*S(t),d];raw.quad(at(a,.34,.05),at(b,.34,.05),at(b,.22,.09),at(a,.22,.09),lineTint[0]);raw.quad(at(a,.34,-.06),at(b,.34,-.06),at(b,.34,.05),at(a,.34,.05),'#b45f1c');raw.tri([0,0,.04],at(a,.22,.04),at(b,.22,.04),'#1b2138')}for(const s of [-1,1])box(s*.08,-.07,.05,.055,.14,.03,'#ffe09a');material(0)};
const bigPlug=raw=>{const {box,material}=vaultParts(raw);material(15);box(0,-.12,0,.36,.24,.28,'#f08a24');box(.22,-.08,0,.12,.16,.18,'#b45f1c');for(const s of [-1,1])box(-.25,-.03,s*.07,.18,.06,.04,'#ffe09a');material(0)};
const streetTag=tint=>raw=>{const {box,lathe,material}=vaultParts(raw);material(15);box(0,-.2,0,.74,.4,.05,'#fff1cf');box(0,-.16,.02,.66,.32,.05,tint);material(0);lathe(0,.2,0,[[.05,0],[.05,.05],[0,.06]],'#ffe09a',8)};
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
// Coils of spare cable hang on the wall.
const spareCoils=()=>{const all=[];for(const [x,y,r] of [[3.1,2.35,.42],[4.25,2.15,.5]])for(let j=0;j<4;j++)all.push(roundTube(Array.from({length:41},(_,i)=>[x+(r-.025*j)*C(i*tau/40),y+(r-.025*j)*S(i*tau/40)-.02*j,-roomPitch/2+.46+.055*j]),.036,j%2?'#ffb04a':'#ea9630',8,.25));const out=new Float32Array(all.reduce((n,a)=>n+a.length,0));let i=0;for(const a of all){out.set(a,i);i+=a.length}return out};
const sealMesh=on=>raw=>{const k=vaultInk,at=(a,r,d)=>[r*C(a),r*S(a),d];for(let i=0;i<20;i++){const a=i*tau/20,b=(i+1)*tau/20;raw.quad(at(a,.2,.02),at(b,.2,.02),at(b,.145,.08),at(a,.145,.08),i%2?k.brass:k.rim);raw.quad(at(a,.2,.02),at(b,.2,.02),at(b,.2,-.08),at(a,.2,-.08),k.brass);if(on)raw.material(15);raw.quad(at(a,.145,.07),at(b,.145,.07),at(b,.08,.12),at(a,.08,.12),on?'#ffd24a':'#2a3a58');raw.tri(at(0,0,.135),at(a,.08,.12),at(b,.08,.12),on?'#fff2b8':'#36496b');raw.material(0)}};
const plugMesh=raw=>{const {box,lathe,tube}=vaultParts(raw),k=vaultInk;box(0,-.09,0,.3,.18,.22,k.pale);box(.17,-.06,0,.1,.12,.15,'#ffae3d');for(const s of [-1,1])box(-.2,-.02,s*.055,.14,.045,.03,k.brass)};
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
 const k=roomOf(a.z);put(a.x,a.z,3.6,.42,[1,.86,.64]);
 for(const j of [k,k-1,k+1]){
  if(j<0||j>3||lampsNow.length>(env.low?4:8))continue;const r=run.rooms[j],on=pow[j],z=roomZ(j);
  if(j===k){for(const s of [-1,1])put(s*4.4,z,5.6,(.34+.66*on)*flicker,warm);if(r.fault){const c=vaultSpot(roomSpots.comp,j);put(c.x-.3,c.z+1,3.7,.5+.45*on,r.stage==='done'||r.stage==='test'?teal:warm)}}
  else put(0,z,5.8,.12+.5*on,warm);
  if(j===0&&k<2)put(-4.5,z+1.6,3.2,.75,teal);
  if(j===3&&k>1)put(0,z-3.2,4,r.stage==='home'?1.1:.05,teal);
  if(on>.05)put(0,z-3.6,3.3,.8*on,teal)
 }
 const r=call;if(r.stage==='hunt'&&r.heat>2){const c=vaultSpot(roomSpots.crates[r.box],3);put(c.x,c.z,1.7,.16*(r.heat-2)*(.7+.3*S(t*6)),rose)}
 const lift=pow[k]*.16;return [.54+lift,.55+lift,.66+lift*.6]
}
function lightAt(x,z,base){
 const out=[...base];for(const [X,Z,r,w,...hue] of lampsNow){const f=Math.max(0,1-Math.hypot(x-X,z-Z)/r)**2*w;for(let i=0;i<3;i++)out[i]+=hue[i]*f*.8}
 return out.map(v=>Math.min(1.25,v+.08))
}
function drawPlace(m,x,y,z,signal=0,portal=1){
 gl.uniform3f(u('pieceAt'),x,y,z);gl.uniform3f(u('base'),x-cam.x,y,z-cam.z);gl.uniform1f(u('signalOn'),signal);gl.uniform1f(u('portalOn'),portal);
 gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.count)
}
const wallDrop=[0,0,0,0];let placeBase=[1,1,1],indoorPaint=0;
function drawIndoors(){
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
  for(let j=Math.max(0,k-1);j<=Math.min(3,k+1);j++){
   const r=run.rooms[j],theme=r.fault||'hunt',z=roomZ(j);
   drawPlace(placeMesh('room-'+theme,roomShell(theme)),0,0,z,pow[j]);
   if(j===k)standDrop=still()?wild?1:0:Math.max(0,Math.min(1,standDrop+(wild?1:-1)*since*2.2));
   const sunk=j===k||wild?-1.75*standDrop*standDrop:0;if((theme==='number'||theme==='name')&&sunk>-1.7)drawPlace(placeMesh('stands-'+theme,roomStands(theme)),0,sunk,z,pow[j]);
   const past=a.z<z-roomPitch/2+.55?1:0;wallDrop[j]=still()||conversationFocus?past:wallDrop[j]+Math.max(-since*3.4,Math.min(since*3.4,past-wallDrop[j]));
   if(wallDrop[j]<1)drawPlace(placeMesh('front-'+theme,roomFront(theme)),0,-3.9*wallDrop[j]*wallDrop[j],z,pow[j]);
   {const low=j===k||wild?2.3*standDrop*standDrop:0;if(theme==='number'&&wallDrop[j]<1&&low<2.2)drawPlace(placeMesh('houseRow',houseRow),0,-3.9*wallDrop[j]*wallDrop[j]-low,z)}
   if(theme==='plug'&&wallDrop[j]<1)drawPlace(placeMesh('coils',spareCoils()),0,-3.9*wallDrop[j]*wallDrop[j],z);
   if(theme==='name'&&wild&&wallDrop[j]<1)drawPlace(placeMesh('boardLines',boardLines),0,0,z);
   if(j===0)drawPlace(placeMesh('backFrame',raw=>portalFrame(vaultParts(raw),-5.12,1.6,.92,1)),0,0,z);
   if(j===0)drawPlace(placeMesh('backGlass',portalGlass(-5.1,1.26,1.6,.9,1)),0,0,z);
   if(j===3){
    if(wallDrop[3]<1)drawPlace(placeMesh('exitGlass',portalGlass(0,1.46,-roomPitch/2+.54,1.09,0)),0,0,z,0,Math.max(.06,r.stage==='home'?Math.min(1,(clock-r.wonAt)/.8):.2));
    roomSpots.crates.forEach((p,i)=>{const box=r.found&&i===r.box;if(!(box&&r.wild.state==='calm'))drawPlace(placeMesh('crate',q=>crate(q,0,0)),p.x+(box&&!wild&&!still()?.025*S(clock*31)*Math.max(0,S(clock*3)):0),(r.tried.includes(i)?-.12:0)+(wild&&p.x>-3&&p.x<1?-1.2*standDrop:0),z+p.z)});continue
   }
   if(r.fault==='plug'){
    if(!run.daily){
     {const tail=cableTail(r);drawPlace(placeMesh('storyShade',cableShade(storyCable)),0,0,z);drawPlace(liveMesh('tailShade',cableShade(tail)),0,0,z);drawPlace(placeMesh('storyCable',orangeCable(storyCable)),0,0,z);drawPlace(liveMesh('cableTail',null,orangeCable(tail)),0,0,z)}
     const s=roomSpots.post.plug;drawPlace(placeMesh('socket',socketMesh,1.45),s.x,1.0,z+s.z+.3);if(r.held===null){const loose=r.stage==='go'||r.stage==='fix',q=roomSpots.loose;drawPlace(placeMesh('bigPlug',bigPlug),loose?q.x:s.x+.02,loose?.16:1.0,z+(loose?q.z:s.z+.5))}
    }else{
    if(!r.cable){r.cable='cable'+Math.random();placeMesh(r.cable,cableMesh(r.puzzle))}
    drawPlace(placeMeshes.get(r.cable),0,0,z);
    roomSpots.plugs.forEach((p,i)=>{if(i===r.held||i===r.puzzle.answer&&['test','done'].includes(r.stage))return;drawPlace(placeMesh('plug',plugMesh),p.x,.14,z+p.z)});
    if(['test','done'].includes(r.stage))drawPlace(placeMesh('plug',plugMesh),roomSpots.post.plug.x+.02,.92,z+roomSpots.post.plug.z+.24)
    }
   }
   if(r.fault==='number')r.puzzle.tags.forEach(([n],i)=>{if(i===r.held||i===r.puzzle.answer&&['test','done'].includes(r.stage))return;const p=roomSpots.stands[i],c=streetTint(n);drawPlace(placeMesh('tag'+c,streetTag(c)),p.x,sunk+1.2+(still()?0:.035*S(clock*2+i)),z+p.z)});
   if(r.fault==='name')roomSpots.stands.forEach((p,i)=>{const pulled=i===r.puzzle.answer&&['test','done'].includes(r.stage)||r.bad?.i===i&&clock-r.bad.at<.7;drawPlace(placeMesh('lever'+pulled,leverMesh(pulled)),p.x+.5,sunk+.62,z+p.z+.04)})
  }
  const r=call;
  if(wild){
   drawPlace(placeMesh('roof-'+(r.fault||'hunt'),battleRoof(r.fault||'hunt')),0,0,roomZ(k));
   const eye=cam.z+cam.dist*cam.up*cam.c-roomZ(k),door=r.fault||'hunt';if(eye<roomPitch/2-.55)drawPlace(placeMesh('door-'+door,battleDoorWall(door)),0,0,roomZ(k));
   fxReady();drawPuddles();battleBits();flushBits();drawStorm()
  }
  // What the player carries is held up high, so it is always in sight.
  if(r.held!==null&&r.held!==undefined&&r.fault){if(r.fault==='plug'&&!run.daily)drawPlace(placeMesh('bigPlug',bigPlug),a.x-.25,a.y+.95,a.z+.12);else{const c=r.fault==='plug'?'':streetTint(r.puzzle.tags[r.held][0]);drawPlace(placeMesh(c?'tag'+c:'plug',c?streetTag(c):plugMesh),a.x,a.y+2.42+(still()?0:.03*S(clock*4)),a.z)}}
 }
 gl.uniform1i(u('land'),0);gl.uniform1i(u('interior'),0);gl.uniform1i(u('placeLamps'),0);
 for(const [m,x,y,z,h,yaw] of indoorModels()){
  gl.uniform3f(u('illumination'),...lightAt(x,z+.3,placeBase));lab.prop(m,x,y,z,h,yaw)
 }
 const l=lightAt(a.x,a.z,placeBase);gl.uniform3f(u('illumination'),...l);gl.uniform1f(u('haze'),0);gl.uniform1f(u('night'),0);gl.uniform3f(u('hazeColor'),.12,.14,.22)
}
function indoorModels(){
 const list=[],A=studioAssets,put=(k,x,z,yaw=0,size=1,y=.02)=>{const m=A[k];if(!m)return;const a=size*(m.lo[0]+m.hi[0])/2,b=size*(m.lo[2]+m.hi[2])/2;list.push([m,x+a*C(yaw)+b*S(yaw),y+size*m.lo[1],z-a*S(yaw)+b*C(yaw),size*(m.hi[1]-m.lo[1]),yaw])};
 if(!inVault()){
  const h=shopSpot(shopSpots.hatch),d=shopSpot(shopSpots.desk),m=A.VaultHatch;list.push([m,h.x,.056,h.z,m.thickness*shopSize,0]);
  put('CallDesk',d.x+.55,d.z,-.15,.5,.9);put('CallScreenGood',d.x+.55,d.z,-.15,.5,.9);
  return list
 }
 const k=roomOf(team[0].z);
 if(wild&&cam.z+cam.dist*cam.up*cam.c-roomZ(k)<roomPitch/2-.55)list.push([A.VaultGate,0,0,roomZ(k)+roomPitch/2-.02,2.62,Math.PI]);
 for(let j=Math.max(0,k-1);j<=Math.min(3,k+1);j++){
  const r=run.rooms[j];
  if(j<3&&wallDrop[j]<1&&pow[j]<1.001){const lift=Math.min(1,Math.max(0,(clock-r.wonAt-1.3)/.8)),open=still()&&pow[j]>=1?1:pow[j]>=1?lift*lift*(3-2*lift):0;if(open<1)list.push([A.VaultGate,0,-2.7*open-3.9*wallDrop[j]**2,roomZ(j)-roomPitch/2,2.62,0])}
  if(j===3){if(r.found&&r.wild.state==='calm'&&!wild){const p=vaultSpot(roomSpots.crates[r.box],3);put('CallBox',p.x,p.z,.3)}continue}
  const c=vaultSpot(roomSpots.comp,j),p=vaultSpot(roomSpots.post[r.fault],j),fixed=r.stage==='test'||r.stage==='done',dark=r.fault==='plug'&&!fixed;
  put('CallDesk',c.x,c.z,-.12);put('CallScreen'+(r.stage==='done'?'Good':dark?'Off':'Bad'),c.x,c.z,-.12);put('CallPost',p.x,p.z);put('CallLamp'+(dark?'Off':'On'),p.x,p.z)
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
 return run.rooms.filter(r=>r.wild&&Math.abs(r.k-call.k)<2&&(wildHere(r)||r.wild.state==='calm')).map(r=>{
  const w=r.wild,p=vaultSpot(w,r.k),a=team[0],calm=w.state==='calm',t=still()?0:clock+r.k,big=w.when==='guard',near=distance(p,a)<3;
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
function drawCalls(){
 if(!indoors()||ending)return;
 if(conversationFocus)return;
 if(wild){flushFx();for(const s of [-1,1])for(const e of [-2.35,2.35])glowAt(s*5.08,roomZ(wild.r.k)+e,1.86,.75,'255,196,110',.45);return drawWild()}
 if(!deskSave().sparks.includes(roomKey()))drawSpark(placeAt(placeSparks[roomKey()]));
 const a=team[0],t=still()?0:clock;
 if(!inVault()){
  drawShopMarks();
  return
 }
 const r=call,k=r.k,at=p=>vaultSpot(p,k),z=roomZ(k);
 if(r.stage==='hunt'&&!r.found)haze(1-.16*(r.heat||0));
 if(wildHere(r)){const w=at(r.wild),big=r.wild.when==='guard';staticAt(w,big?.9:.55,big?1.1:.7,big);vaultSign([wildTitle(r.wild).replace('wild','Wild')],w.x,w.z,big?1.95:1.3,{size:14,tint:'#ffc0f6'})}
 for(const s of [-1,1])for(const e of [-2.35,2.35])glowAt(s*5.08,z+e,1.86,.75,'255,196,110',.45+.35*pow[k]);
 if(k===0)glowAt(-5.05,z+1.6,1.26,1.7,'120,255,235',.45);
 if(r.stage==='home')glowAt(0,z-4.3,1.46,2.2,'120,255,235',.6);
 if(r.stage==='hunt'){roomSpots.crates.forEach((p,i)=>{if(r.tried.includes(i))vaultSign(['Checked'],p.x,z+p.z,.62,{size:12,tint:'#a9bccb'})});return}
 if(!r.fault)return;
 const live=r.stage==='fix'||r.stage==='test'||r.stage==='done',solved=r.stage==='test'||r.stage==='done',near=callSpots(a)[0];
 if(solved||r.fault!=='plug')glowAt(at(roomSpots.post[r.fault]).x,at(roomSpots.post[r.fault]).z,1.46,.8,'120,255,225',.7);
 if(r.fault==='number'){
  vaultSign(run.daily?['Number Street · 10.0.2']:['Blue Street'],-3.37,z-4.4,2.45,{size:17,back:'#2f7fe0',tint:'#ffffff'});
  r.puzzle.used.forEach((n,i)=>vaultSign([String(n)],-4.78+i*.94,z-4.1,1.64,{size:21,back:'#2f7fe0',tint:'#ffffff'}));
  if(!solved)r.puzzle.tags.forEach(([n],i)=>{if(i!==r.held){const p=at(roomSpots.stands[i]);if(near?.n!==i)vaultSign(run.daily?[n]:[n.split('.')[3]],p.x,p.z,1.2,{size:run.daily?13:22,back:run.daily?streetTint(n):'',tint:'#ffffff'})}});
 }
 if(r.fault==='name'){
  const b=at(roomSpots.board);vaultSign([run.daily?'Island directory':'The True List',...r.puzzle.rows.map(q=>q[0]+'   '+(run.daily?q[1]:'→ '+q[1].split('.')[3]))],b.x,b.z,run.daily?1.66:1.7,{fit:1.30,back:''});
  r.puzzle.rows.forEach((q,i)=>{const p=at(roomSpots.stands[i]),ok=solved&&i===r.puzzle.answer;if(near?.n===i||Math.abs(a.x-p.x)<.8&&a.z>p.z&&a.z<p.z+1.5)return;vaultSign([q[0],run.daily?ok?q[1]:q[2]:'→ '+(ok?q[1]:q[2]).split('.')[ok||q[1]===q[2]?3:2]],p.x,p.z+.15,.72,{size:run.daily?13:17,edge:ok?'#7fe7cf':''})})
 }
 if(r.held!==null&&live){if(r.fault!=='plug'){const n=r.puzzle.tags[r.held][0];vaultSign([run.daily?n:n.split('.')[3]],a.x,a.z,a.y+2.42,{size:run.daily?13:22,back:run.daily?streetTint(n):'',tint:'#ffffff'})}}
 if(r.fault==='plug'&&!run.daily)cableLight(r,z);
 // Small marks over things worth a look.
 const mark=(p,h)=>{if(distance(a,p)<1.5)return;const [X,Y,s]=project(p.x,p.z,h+(still()?0:.07*S(clock*3.2)));if(!(s>0))return;ctx.save();ctx.fillStyle='#ffd12b';ctx.strokeStyle='#14304d';ctx.lineWidth=3;ctx.beginPath();ctx.arc(X,Y,13,0,tau);ctx.fill();ctx.stroke();ctx.fillStyle='#14304d';ctx.font='900 18px Kanit,system-ui';ctx.textAlign='center';ctx.fillText('?',X,Y+6);ctx.restore()};
 if(r.stage==='go'&&!wildHere(r))mark(at(roomSpots.comp),2);if(run.daily&&(r.stage==='go'||r.stage==='look')&&!r.clues.lamp)mark(at(roomSpots.post[r.fault]),2.05);
 // A wrong plug wakes up whatever it belongs to.
 if(r.bad&&r.fault==='plug'&&clock-r.bad.at<2.2){const i=r.puzzle.order.indexOf(r.bad.i);glowAt(4.55,z+roomSpots.cables[i],1,1.1,'255,220,120',1.2*(1-(clock-r.bad.at)/2.2))}
 const w=clock-r.wonAt;if(w<1.6&&!still()){const c=at(roomSpots.comp);ctx.save();for(let j=0;j<18;j++){const g=j*2.4,q=.25+w*(.5+.05*(j%5)),[x,y,s]=project(c.x+q*C(g),c.z+.2,1.35+q*S(g)*.8+.5*w-.5*w*w);if(s>0){ctx.globalAlpha=1-w/1.6;ellipse(x,y,4,4,['#ffd12b','#7fe7cf','#fff6df'][j%3])}}ctx.restore()}
}
