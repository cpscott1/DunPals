let reviewActive=false,mode=0,opened=false,level=0,turnAt=-5,rot=0;
const fittings=gl.createVertexArray(),pipeBuffer=gl.createBuffer();
gl.bindVertexArray(fittings);gl.bindBuffer(gl.ARRAY_BUFFER,pipeBuffer);
for(let j=0;j<3;j++){gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,j===2?1:3,gl.FLOAT,false,28,j*12)}
gl.bindVertexArray(null);
function drawValve(){
 gl.uniform1f(u('fillTest'),level);
 rot+=((opened?1:0)-rot)*.18;
 const v=[],brass=[.91,.58,.21],edge=[1,.81,.39],dark=[.29,.18,.13],teal=[.08,.55,.56];
 function rod(a,b,r,color,n=12){
  const d=b.map((x,i)=>x-a[i]),len=Math.hypot(...d);if(!len)return;
  const [x,y,z]=d.map(t=>t/len),h=Math.hypot(x,y),U=h?[-y/h,x/h,0]:[1,0,0],V=[y*U[2]-z*U[1],z*U[0]-x*U[2],x*U[1]-y*U[0]];
  const pt=(o,j)=>o.map((k,i)=>k+r*(U[i]*C(tau*j/n)+V[i]*S(tau*j/n)));
  for(let j=0;j<n;j++){
   let l=pt(a,j),m=pt(b,j),p=pt(a,j+1),q=pt(b,j+1);
   const mid=tau*(j+.5)/n;
   const light=.63+.46*(C(mid)*(U[1]-.38*U[0]+.3*U[2])+S(mid)*(V[1]-.38*V[0]+.3*V[2]));
   function face(points,f){for(const t of points)v.push(spring.x+t[0],t[1],spring.z+t[2],color[0]*f,color[1]*f,color[2]*f,0)}
   face([l,m,p,m,q,p],light);face([a,l,p,b,q,m],.92)
  }
 }
 const A=[0,.51,1.41],at=(a,r,z=1.44)=>[r*C(a),.51+r*S(a),z];
 rod([0,.51,1],A,.115,dark);rod([0,.51,1.24],[0,.51,1.32],.19,brass,8);
 if(mode===1){
  const tip=at(.77+rot*1.60,.44);
  rod(A,tip,.046,brass);rod(tip,[tip[0],tip[1],1.65],.068,teal);
 }else{
  let count=mode===2?8:32;
  for(let j=0;j<count;j++){
   const a=tau*j/count+rot*1.24;
   rod(at(a,.31),at(a+tau/count,.31),.034,mode===2?teal:brass);
   if(j%(count/4)===0)rod(A,at(a,.31),.024,edge);
   if(mode===2)rod(at(a,.3),at(a,.37),.043,brass,6)
  }
 }
 rod(A,[0,.51,1.51],.083,edge,6);
 for(let j=0;j<2;j++){
   let y=.39+j*.19;
   rod([-.51,y,1.02],[-.51,y,1.23],.083,brass,8);
   rod([-.51,y,1.22],[-.51,y,1.25],.062,j<level?[.18,.96,1]:dark,8)
 }
 gl.bindVertexArray(fittings);gl.bindBuffer(gl.ARRAY_BUFFER,pipeBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,v.length/7)
}
function valveView(){
 unit=Math.min(width/5.7,height/3.95);
 Object.assign(cam,{x:spring.x+.12,z:spring.z+.68,c:1,s:0,up:C(.37),down:S(.37),focus:.81,dist:height*1.14/unit})
}
function bootReview(){
 winterReplay=true;progress.clear();trainerMenu(false);enterJourney('shadowpuff');reviewActive=true;
 Object.assign(team[0],{x:-6.04,z:5.13,yaw:1.6});cx=spring.x;cz=spring.z;
 document.body.insertAdjacentHTML('beforeend',`<style>body>:is(#home,#guide,#quest,#hints,#map,#playbar,#msg,#waypoint,#interactPrompt){display:none!important}
 .valveBar{position:fixed;left:50%;transform:translateX(-50%);z-index:100;display:flex;gap:6px;align-items:center;justify-content:center;flex-wrap:wrap;padding:7px 10px;border-radius:15px;background:#10243ef5;color:white;font:700 14px system-ui;width:max-content;max-width:92vw}
 .valveBar button{font:700 14px system-ui;padding:8px 12px;border:none;box-shadow:none;background:#244e68;color:white;border-radius:10px}.valveBar button[aria-pressed=true],.valveBar #act{color:#10243e;background:#ffda76}.valveBar output{margin:0 5px}
 </style><div class="valveBar" style="top:2%"><button>A · Wheel</button><button>B · Lever</button><button>C · Gear</button></div><div class="valveBar" style="bottom:3%"><output id="waterNote"></output><button id="act"></button><button id="push">Pump</button><button id="again">Reset</button></div>`);
 const tabs=[...document.querySelector('.valveBar').children];
 function update(note){
  tabs.forEach((b,i)=>b.setAttribute('aria-pressed',i===mode));
  $('waterNote').textContent=note||('Water '+level+'/2 · '+(opened?'Open':'Closed'));
  $('act').textContent=opened?'Close valve':'Open valve'
 }
 tabs.forEach((b,i)=>b.onclick=()=>{mode=i;update()});
 $('act').onclick=()=>{opened=!opened;turnAt=clock;update(!opened&&level===2?'Flow restored!':null)};
 $('push').onclick=()=>{if(!opened)return update('Open the valve first');turnAt=clock;level=Math.min(2,level+1);update(level===2?'Full · Close the valve':null)};
 $('again').onclick=()=>{level=0;opened=false;update()};
 document.addEventListener('keydown',e=>{if(e.key!=='Tab')e.stopPropagation()},true);update()
}
