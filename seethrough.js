// Behind buildings. A house or tree between the camera and the player turns to glass.
// Stalls and rails are part of the ground and cannot fade, so there the player and the
// companion show as a soft teal outline instead.
const seeThrough=()=>exploring&&!conversationFocus&&!cam.classic&&!ending;
const veils=new Map();let veilQueue=[],outlineNext=false,outlineOn=false;
// Houses count to the tips of their eaves. Trees count a little less, so a few leaves do not fade a whole tree.
function hidesFriend(m,x,y,z,h,yaw){
 if(h<1.1)return false;
 const H=m.hi[1]-m.lo[1],k=h/H,edge=m===guild||m===studioAssets.ClockWorkshop||m===studioAssets.PostOffice?.5:.44,w=(m.hi[0]-m.lo[0])*k*edge,d=(m.hi[2]-m.lo[2])*k*edge,c=C(yaw),s=S(yaw);
 const eye=[cam.x+cam.s*cam.up*cam.dist,cam.focus+cam.down*cam.dist,cam.z+cam.c*cam.up*cam.dist];
 for(const a of escort?[team[0],{...escort,y:team[0].y,low:true}]:[team[0]])for(const lift of a.low?[.45]:[.35,1.35]){
  const from=[a.x,a.y+lift,a.z],o=from.map((v,i)=>v-[x,y,z][i]),e=from.map((v,i)=>eye[i]-v);
  const p=[c*o[0]-s*o[2],o[1],s*o[0]+c*o[2]],q=[c*e[0]-s*e[2],e[1],s*e[0]+c*e[2]];
  let near=0,far=1;
  for(const [i,lo,hi] of [[0,-w,w],[1,0,h*.86],[2,-d,d]]){
   if(Math.abs(q[i])<1e-6){if(p[i]<lo||p[i]>hi)far=-1;continue}
   const u=(lo-p[i])/q[i],v=(hi-p[i])/q[i];near=Math.max(near,Math.min(u,v));far=Math.min(far,Math.max(u,v))
  }
  if(far>near)return true
 }
 return false
}
// Returns true when this prop is drawn here instead of by the normal loop.
function veilScenery(m,x,y,z,h,yaw){
 if(chestShowing()){veils.clear();return false}
 if(m===fountain||m.land)return false;
 const key=x.toFixed(2)+z.toFixed(2),hide=hidesFriend(m,x,y,z,h,yaw),was=veils.get(key);
 if(!hide&&!was)return false;
 const v=was||{at:0,seen:clock},dt=Math.max(0,Math.min(.1,clock-v.seen));v.seen=clock;
 // Reduced motion changes at once instead of easing.
 v.at=still()?+hide:Math.max(0,Math.min(1,v.at+(hide?dt:-dt)/.28));
 if(!v.at&&!hide){veils.delete(key);return false}
 veils.set(key,v);if(!v.at)return false;
 const ease=v.at*v.at*(3-2*v.at),show=()=>{
  if(!readyModel(m))return;const H=m.hi[1]-m.lo[1];
  gl.uniform1i(u('plazaMesh'),m===studioAssets.ClockWorkshop?1:0);gl.uniform1i(u('hallMesh'),m===guild?1:0);gl.uniform1i(u('actor'),0);
  gl.bindVertexArray(m.vao);gl.bindTexture(gl.TEXTURE_2D,m.texture);
  gl.uniform3f(u('origin'),(m.hi[0]+m.lo[0])/2,m.lo[1],(m.hi[2]+m.lo[2])/2);gl.uniform3f(u('base'),x-cam.x,y,z-cam.z);
  gl.uniform1f(u('scale'),h);gl.uniform1f(u('modelHeight'),H);gl.uniformMatrix4fv(u('bones[0]'),false,identityBones);
  gl.vertexAttrib4f(3,0,0,0,0);gl.vertexAttrib4f(4,1,0,0,0);gl.uniform1f(u('yaw'),yaw);gl.uniform1f(u('flash'),0);
  setBreeze(Object.keys(swaying).find(k=>grove[k]===m),x,z);drawModel(m,farAway(x,z));setBreeze()
 };
 veilQueue.push([show,1-.76*ease]);
 return true
}
// The outline costs two extra passes, so it only runs when something solid stands between
// a character and the camera. The fountain is low enough to need no outline.
function outlined(a){
 if(!a||distance(a,spring)<3.2)return false;
 for(let k=.5;k<4.6;k+=.4)if(!clearPath(a.x+cam.s*k,a.z+cam.c*k,.05))return true;
 return false
}
function beginActors(){
 outlineOn=!chestShowing()&&(outlined(team[0])||outlined(escort));
 gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.ALWAYS,1,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.REPLACE)
}
// Second pass over the model that was just drawn: only where scenery stands in front.
function drawOutline(m){
 // The flag can be left on from the last frame before a chat or the ending begins.
 if(!outlineOn||!seeThrough())return;
 const paint=()=>drawModel(m,true);
 gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA,gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA);
 gl.depthFunc(gl.GREATER);gl.depthMask(false);gl.stencilFunc(gl.EQUAL,0,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);
 gl.blendColor(0,0,0,.62);gl.uniform4f(u('outline'),.10,.52,.56,1);gl.uniform2f(u('outlineShape'),0,.22);paint();
 gl.blendColor(0,0,0,.95);gl.uniform4f(u('outline'),.70,1,.92,1);gl.uniform2f(u('outlineShape'),.032,.22);paint();
 gl.uniform4f(u('outline'),0,0,0,0);gl.uniform2f(u('outlineShape'),0,0);
 gl.disable(gl.BLEND);gl.depthFunc(gl.LESS);gl.depthMask(true);gl.stencilFunc(gl.ALWAYS,1,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.REPLACE)
}
function endActors(){
 if(ending){drawBeams();return}
 gl.disable(gl.STENCIL_TEST);
 if(!veilQueue.length)return;
 // Glass: lay down depth first so only the outer surface is blended, once.
 gl.depthFunc(gl.LEQUAL);gl.blendFuncSeparate(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA,gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA);
 for(const [show,alpha] of veilQueue){
  gl.colorMask(false,false,false,false);show();gl.colorMask(true,true,true,true);
  gl.enable(gl.BLEND);gl.blendColor(0,0,0,alpha);show();gl.disable(gl.BLEND)
 }
 veilQueue=[];gl.depthFunc(gl.LESS);gl.uniform1i(u('plazaMesh'),0);gl.uniform1i(u('hallMesh'),0)
}
