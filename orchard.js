// Peach packing in Bloomfall. Four baskets hold three peaches each, so the groups stay visible.
// The job lives in memory. Only the existing metSeller flag is saved, after the count.
const orchard={
 trees:[[-29.9,4.6,2.3],[-22.7,5.3,2.4],[-30,1.6,2.1]],
 // Gaps are wide enough to walk through, so the row never traps anyone by the stall.
 baskets:[-28.6,-27.4,-26.2,-25].map(x=>({x,z:4.95})),
 peaches:[[-30.85,4.2],[-29.2,5.4],[-29,3.95],[-30.35,5.4],[-23.7,5],[-22.9,4.3],[-21.75,4.9],[-21.8,5.7],[-31,1.3],[-30.4,2.55],[-29.05,1.9],[-29.4,.7]].map(([x,z])=>({x,z}))
};
const basketSize=3,armful=3;
let packing=null;
function startPacking(){
 // With one petal home, two baskets are already packed.
 const did=half(0)?2:0;
 packing={left:orchard.peaches.map((_,i)=>i>=did*basketSize),filled:orchard.baskets.map((_,i)=>i<did?basketSize:0),carry:0,moving:null};
 pin='Seller';closeTalk();mark('job:Seller');
 say('Carry up to three peaches at a time. Walk over them to pick them up.',5)
}
const packedCount=()=>packing.filled.reduce((a,b)=>a+b,0);
const packingDone=()=>!!packing&&packedCount()===orchard.baskets.length*basketSize;
function nearest(points,a){return points.reduce((best,p)=>!best||distance(a,p)<distance(a,best)?p:best,null)}
const openBaskets=()=>orchard.baskets.filter((_,i)=>packing.filled[i]<basketSize);
const loosePeaches=()=>orchard.peaches.filter((_,i)=>packing.left[i]);
function packGoal(){
 const seller=people.find(p=>p.id==='Seller'),a=team[0];
 if(packingDone())return {...seller,label:'Show the Orchard Seller'};
 const loose=loosePeaches();
 if(packing.carry<armful&&loose.length&&!packing.moving)return {...nearest(loose,a),i:0,label:'Pick up peaches'};
 const b=nearest(openBaskets(),a);
 return {...b,i:0,label:'Pack basket '+(orchard.baskets.findIndex(q=>q.x===b.x)+1)}
}
// One press fills the closest open basket, one peach at a time.
function basketNear(a){
 if(!packing||!packing.carry||packing.moving)return null;
 const b=nearest(openBaskets(),a);
 if(!b||distance(a,b)>1.05)return null;
 const index=orchard.baskets.indexOf(b);
 return {i:0,basket:b,index,verb:'Pack basket '+(index+1)}
}
function packBasket(index){packing.moving={index,next:clock}}
function stepPacking(a){
 if(!packing)return;
 const m=packing.moving;
 if(m&&clock>=m.next){
  if(packing.carry&&packing.filled[m.index]<basketSize){
   packing.carry--;packing.filled[m.index]++;m.next=clock+.17;gameSound('item')
  }
  if(!packing.carry||packing.filled[m.index]===basketSize){
   packing.moving=null;
   if(packing.filled[m.index]===basketSize){
    const full=packing.filled.filter(n=>n===basketSize).length,b=orchard.baskets[m.index],won=full===2&&reveal(0,1,{x:b.x,y:.6,z:b.z})||full===4&&reveal(0,2,{x:b.x,y:.6,z:b.z});
    gameSound(packingDone()?'quest':'near');
    if(packingDone())say(won?'Four full baskets, and the second petal! Take both to Petal House.':'Four full baskets! '+jobNext(0)+'.',5);
    else if(won)say('A beacon petal was hiding in the peaches! Two baskets to go.',4)
   }
  }
  return
 }
 if(m)return;
 orchard.peaches.forEach((p,i)=>{
  if(packing.left[i]&&packing.carry<armful&&distance(a,p)<.62&&a.y<.8){packing.left[i]=false;packing.carry++;gameSound('item')}
 })
}
function packStatus(a){
 if(!packing||district(a.x,a.z)!==0)return null;
 if(packingDone())return 'All 12 peaches packed · '+jobNext(0);
 const full=packing.filled.filter(n=>n===basketSize).length,part=packing.filled.findIndex(n=>n>0&&n<basketSize);
 return 'Carrying '+packing.carry+' of '+armful+' · '+full+' of 4 baskets full'+(part<0?'':' · Basket '+(part+1)+' needs '+(basketSize-packing.filled[part]))
}
function meetSeller(p){
 const flag='met'+p.id,pal=adventureName(team[0].id);
 if(packing&&!packingDone()){
  talk(p.npc,'Three peaches in every basket. '+packedCount()+' of 12 are packed so far!',[['Start over',startPacking]]);return true
 }
 if(!packing){
  if(progress.has(flag))talk(p.npc,'Welcome back! '+residentHint(p),[['Pack again',startPacking],[lit(0)?'Practice with Pip':'',()=>{closeTalk();offerCharge()}]].filter(c=>c[0]));
  else talk(p.npc,jobAsk(0)||'That wind shook my trees bare! Can you and '+pal+' pack four baskets, with three peaches in each?',[['Let’s pack',startPacking],[lit(0)?'Practice with Pip':'',()=>{closeTalk();offerCharge()}]].filter(c=>c[0]));
  return true
 }
 return false
}
// Local-space props, drawn through the land shader at a world offset.
function propAttributes(){for(let j=0;j<3;j++){gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,j===2?1:3,gl.FLOAT,false,28,j*12)}}
function propMesh(build){
 const v=[];build((f,nu,nv,color,inside=false)=>paintSurface(v,f,nu,nv,color,{inside}),v);
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);
 propAttributes();return {vao,count:v.length/7}
}
function putProp(m,x,y,z){
 gl.bindVertexArray(m.vao);gl.uniform3f(u('base'),x-cam.x,y,z-cam.z);gl.drawArrays(gl.TRIANGLES,0,m.count)
}
let orchardMeshes=null;
function buildOrchard(){
 const parts={},make=(name,build)=>{parts[name]=propMesh(build)};
 // Straight-sided profiles turned around the Y axis.
 const turned=pts=>(a,b)=>{
  const s=Math.min(pts.length-1.0001,b*(pts.length-1)),i=Math.floor(s),t=s-i,r=pts[i][0]+(pts[i+1][0]-pts[i][0])*t;
  return [r*C(a*tau),pts[i][1]+(pts[i+1][1]-pts[i][1])*t,-r*S(a*tau)]
 };
 make('peach',surface=>{
  const r=.12;
  surface((a,b)=>{
   const lat=(b-.5)*Math.PI,seam=Math.atan2(S(a*tau),C(a*tau));
   const q=r*(1-.17*Math.exp(-((seam/.24)**2))-.14*Math.exp(-(((1-b)/.09)**2)));
   return [q*C(lat)*C(a*tau),r*.93+q*.95*S(lat),-q*C(lat)*S(a*tau)]
  },16,10,(a,b)=>{
   const blush=Math.min(1,Math.max(0,(.18+.5*S(a*tau+.6)*C((b-.5)*2.2))*1.9));
   return [1-.05*blush,.78-.44*blush,.5-.12*blush]
  });
  surface((a,b)=>[.15*b,r*1.8+.012+.055*S(b*2.2),-.038*S(Math.PI*b)*(2*a-1)],2,5,[.3,.62,.2]);
  surface(turned([[.01,r*1.78],[.007,r*1.78+.05],[.001,r*1.78+.055]]),6,2,[.42,.27,.13])
 });
 make('basket',surface=>{
  const weave=(a,b)=>(Math.floor(a*24+.01)+Math.floor(b*5+.01))%2?[.74,.5,.27]:[.6,.38,.19];
  surface(turned([[.21,0],[.28,.25]]),36,5,weave);
  surface(turned([[.256,.25],[.19,.07],[.001,.07]]),20,2,[.34,.2,.1],true);
  surface((a,b)=>{const q=.275+.025*C(b*tau);return [q*C(a*tau),.25+.025*S(b*tau),-q*S(a*tau)]},24,6,[.8,.57,.31]);
  surface((a,b)=>{const t=b*Math.PI,q=.27+.016*C(a*tau);return [q*C(t),.25+q*1.05*S(t),.016*S(a*tau)]},6,14,[.66,.43,.21],true)
 });
 const halo=color=>surface=>surface(turned([[.46,0],[.455,.012],[.4,.012],[.395,0]]),32,3,color);
 make('open',halo([1,.8,.3]));make('full',halo([.45,.95,.85]));
 make('spot',surface=>surface(turned([[.15,.012],[.001,.012]]),14,1,[.33,.53,.33]));
 return parts
}
function drawOrchard(){
 const a=team[0];
 if(!exploring||distance(a,orchard.baskets[1])>17)return;
 orchardMeshes??=buildOrchard();
 const put=(name,x,y,z)=>putProp(orchardMeshes[name],x,y,z);
 const done=!packing&&progress.has('metSeller');
 orchard.baskets.forEach(({x,z},i)=>{
  const n=packing?packing.filled[i]:done?basketSize:0;
  put('basket',x,.02,z);
  if(packing)put(n===basketSize?'full':'open',x,.02,z);
  [[-.11,.05],[.11,.05],[0,-.1]].slice(0,n).forEach(([dx,dz])=>put('peach',x+dx,.15,z+dz))
 });
 if(!done)orchard.peaches.forEach(({x,z},i)=>{
  if(packing&&!packing.left[i])return;
  put('spot',x,0,z);put('peach',x,.02,z)
 });
 // Fruit still on the branches.
 orchard.trees.forEach(([x,z,h],t)=>{
  for(let j=0;j<5;j++){const w=j*2.4+t,q=h*(.12+.02*(j%2));put('peach',x+q*C(w),h*(.44+.07*j),z+q*S(w))}
 });
 // A carried armful floats beside the trainer.
 if(packing?.carry&&!conversationFocus)for(let j=0;j<packing.carry;j++){
  const side=.46+(j===2?.11:j*.22),lift=.62+(j===2?.17:0)+(still()?0:.025*S(clock*3+j));
  put('peach',a.x+side*cam.c,a.y+lift,a.z-side*cam.s)
 }
}
