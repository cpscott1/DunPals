// Sunspire Market. Coins the player has already earned buy hats, and every hat fits all six trainers.
// A purchase is a receipt in the save ('own:cap'), like every other reward, so the balance is always
// what was earned minus what was bought. Nothing here uses real money or leaves the computer.
const hatRack=/*HATRACK*/;
const marketSpot={x:5.08,z:-1.93,shop:true,id:'market'};
const marketHats=[['bean','Sunspire Beanie',60],['buck','Sunspire Bucket Hat',80],['cap','Sunspire Cap',100]];
const ownsHat=id=>progress.has('own:'+id),wornHat=()=>marketHats.find(([id])=>progress.has('wear:'+id)&&ownsHat(id))?.[0]||null;
const coinsSpent=()=>marketHats.reduce((sum,[id,,price])=>sum+(ownsHat(id)?price:0),0);
let shopping=null;
function buyHat(id){
 const hat=marketHats.find(h=>h[0]===id);
 if(!hat||ownsHat(id)||coinBalance()<hat[2])return false;
 mark('own:'+id);wearHat(id);return true
}
function wearHat(id){
 for(const [other] of marketHats)progress.delete('wear:'+other);
 if(id&&ownsHat(id))mark('wear:'+id);else saveProgress()
}

// Hats on trainers. Hair is bent under each hat ahead of time, so here the game only swaps in the moved
// points, paints out the trainer's own headwear and draws the hat with the same bones as the head.
const dressed=new Map();
let hatPack=null;
const packBytes=s=>unpack(s),packShorts=s=>new Uint16Array(unpack(s).buffer);
async function hatData(){
 if(!hatRack.pack)return hatRack;
 const response=await fetch(hatRack.pack);
 if(!response.ok)throw Error('Missing hats ('+response.status+')');
 return new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).json()
}
const picture=async src=>{const image=new Image();image.src=src;await image.decode();return image};
function paintTexture(image){
 const texture=gl.createTexture();
 gl.bindTexture(gl.TEXTURE_2D,texture);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);gl.generateMipmap(gl.TEXTURE_2D);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 return texture
}
function attribute(slot,buffer,size,type,normal=false){
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.enableVertexAttribArray(slot);gl.vertexAttribPointer(slot,size,type,normal,0,0)
}
function filled(target,values){
 const buffer=gl.createBuffer();gl.bindBuffer(target,buffer);gl.bufferData(target,values,gl.STATIC_DRAW);return buffer
}
// Join packed pieces into one mesh. Each piece brings its own turn, size and place.
function hatMesh(pieces){
 const points=pieces.reduce((n,[p])=>n+p.k,0),total=pieces.reduce((n,[p])=>n+p.c,0);
 const pos=new Float32Array(points*3),nor=new Float32Array(points*3),uv=new Float32Array(points*2),index=new Uint16Array(total);
 let at=0,to=0;
 for(const [p,rot,scale,off] of pieces){
  const q=packShorts(p.p),n=new Int8Array(unpack(p.n).buffer),t=packShorts(p.t),list=packShorts(p.i);
  for(let i=0;i<p.k;i++)for(let r=0;r<3;r++){
   let place=0,turn=0;
   for(let c=0;c<3;c++){
    const m=rot?rot[r*3+c]:r===c?1:0;
    place+=m*(q[i*3+c]*p.s+p.o[c]);turn+=m*n[i*3+c]/127
   }
   pos[(at+i)*3+r]=place*scale+off[r];nor[(at+i)*3+r]=turn
  }
  for(let i=0;i<p.k*2;i++)uv[at*2+i]=t[i]/65535;
  for(let i=0;i<p.c;i++)index[to+i]=list[i]+at;
  at+=p.k;to+=p.c
 }
 return {pos,nor,uv,index}
}
async function makeDressed(name,hat){
 const key=name+'Stride',base=studioAssets[key],pack=hatPack??=await hatData(),fit=pack.fit[name],k=fit.kinds[hat];
 if(!base.vao||base.points!==fit.verts||base.count!==fit.tris*3)throw Error('Hat fit does not match '+key);
 const twin=[...dressed.values()].find(d=>d.name===name&&d.body),same=[...dressed.values()].find(d=>d.hat===hat&&d.cover);
 let paint=twin?.paint||null;
 if(fit.paint&&!paint){
  const [skin,patch]=await Promise.all([picture(base.detail||base.tex),picture(fit.paint.tex)]);
  const c=document.createElement('canvas'),size=env.low?1536:skin.width,g=c.getContext('2d'),f=size/fit.paint.size;
  // The picture is wider than tall: body on the left, sharp face on the right.
  c.width=size;c.height=Math.round(size*skin.height/skin.width);g.drawImage(skin,0,0,c.width,c.height);
  g.drawImage(patch,fit.paint.at[0]*f,fit.paint.at[1]*f,patch.width*f,patch.height*f);
  paint=paintTexture(c)
 }
 const coverTexture=same?same.coverTexture:paintTexture(await picture(pack.hats[hat].tex));
 // Everything the hat does not move is shared with the trainer who is already on screen.
 gl.bindVertexArray(base.vao);
 const buffers=[0,1,2,3,4].map(i=>gl.getVertexAttrib(i,gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING)),types=[3,4].map(i=>gl.getVertexAttrib(i,gl.VERTEX_ATTRIB_ARRAY_TYPE));
 let indexBuffer=gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING);
 const pos=new Float32Array(fit.verts*3),bits=packBytes(k.m),moved=packShorts(k.p);
 gl.bindBuffer(gl.ARRAY_BUFFER,buffers[0]);gl.getBufferSubData(gl.ARRAY_BUFFER,0,pos);
 for(let i=0,j=0;i<fit.verts;i++)if(bits[i>>3]>>(i&7)&1){for(let c=0;c<3;c++)pos[i*3+c]=moved[j*3+c]*k.s+k.o[c];j++}
 const own=[],body=gl.createVertexArray();
 if(k.cut){
  const wide=base.indexBytes!==2,list=new (wide?Uint32Array:Uint16Array)(base.count);
  gl.getBufferSubData(gl.ELEMENT_ARRAY_BUFFER,0,list);
  for(const t of k.cut)list[t*3]=list[t*3+1]=list[t*3+2]=0;
  gl.bindVertexArray(body);own.push(indexBuffer=filled(gl.ELEMENT_ARRAY_BUFFER,list))
 }else{gl.bindVertexArray(body);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indexBuffer)}
 const moving=filled(gl.ARRAY_BUFFER,pos);own.push(moving);
 attribute(0,moving,3,gl.FLOAT);attribute(1,buffers[1],3,gl.FLOAT);attribute(2,buffers[2],2,gl.FLOAT);
 attribute(3,buffers[3],4,types[0]);attribute(4,buffers[4],4,types[1]);
 const shape=pack.hats[hat],pieces=[[shape,k.rot,k.scale,k.at]];
 if(k.part)pieces.push([pack.parts[k.part[0]],k.rot,k.scale*k.part[1],k.at]);
 if(k.skin)pieces.push([k.skin,null,1,[0,0,0]]);
 const mesh=hatMesh(pieces),cover=gl.createVertexArray(),bones=new Uint8Array(mesh.pos.length/3*4),weights=new Uint8Array(bones.length);
 for(let i=0;i<bones.length;i+=4){bones[i]=3;weights[i]=255}
 gl.bindVertexArray(cover);
 own.push(filled(gl.ELEMENT_ARRAY_BUFFER,mesh.index));
 for(const [slot,values,size,type,normal] of [[0,mesh.pos,3,gl.FLOAT],[1,mesh.nor,3,gl.FLOAT],[2,mesh.uv,2,gl.FLOAT],[3,bones,4,gl.UNSIGNED_BYTE],[4,weights,4,gl.UNSIGNED_BYTE,true]]){
  const buffer=filled(gl.ARRAY_BUFFER,values);own.push(buffer);attribute(slot,buffer,size,type,normal)
 }
 gl.bindVertexArray(null);
 const plain={pack:null,detail:null,mesh:null,rig:null,far:0};
 studioAssets[key+hat]={...base,...plain,vao:body,texture:paint||base.texture,own:key};
 studioAssets[key+hat+'Hat']={...base,...plain,face:null,vao:cover,texture:coverTexture,count:mesh.index.length,indexBytes:2};
 return {name,hat,key,paint,coverTexture,own,arrays:[body,cover],body:true,cover:true}
}
// Keep the hats of the trainer in play. Anyone else's are freed, so switching never piles up.
function dropDressed(name){
 for(const [id,d] of dressed)if(d.name!==name&&!d.loading){
  dressed.delete(id);
  d.own?.forEach(b=>gl.deleteBuffer(b));d.arrays?.forEach(a=>gl.deleteVertexArray(a));
  const rest=[...dressed.values()];
  if(d.paint&&!rest.some(o=>o.paint===d.paint))gl.deleteTexture(d.paint);
  if(d.coverTexture&&!rest.some(o=>o.coverTexture===d.coverTexture))gl.deleteTexture(d.coverTexture);
  delete studioAssets[d.key+d.hat];delete studioAssets[d.key+d.hat+'Hat']
 }
}
function dressUp(name,hat){
 const id=name+hat,found=dressed.get(id);
 if(found)return found.body?found:null;
 if(!studioAssets[name+'Stride']?.vao)return null;
 dressed.set(id,{name,hat,loading:true});dropDressed(name);
 makeDressed(name,hat).then(d=>dressed.set(id,d),error=>{
  // The trainer stays as they are. Another try is allowed the next time the shop opens.
  console.warn('Hat not ready',error);dressed.set(id,{name,hat,failed:true})
 });
 return null
}
const hatNow=()=>shopping&&shopping.hat!==undefined?shopping.hat:wornHat();
// The models that make up a person: usually one, or the trainer with bent hair plus their hat.
function looks(id){
 const hat=trainer&&id===trainer+'Stride'?hatNow():null;
 if(!hat||!studioAssets[id].vao)return [id];
 const ready=!!dressUp(trainer,hat),show=ready?hat:shopping?.last;
 // While a hat loads, keep showing the last look instead of flashing bare.
 if(!show||!studioAssets[id+show])return [id];
 if(shopping)shopping.last=show;
 // Sharper trainer textures can arrive later. Follow them.
 const d=dressed.get(trainer+show);
 if(d&&!d.paint)studioAssets[id+show].texture=studioAssets[id].texture;
 return [id+show,id+show+'Hat']
}
// Battles use the calm walking model as soon as it is ready, so the same trainer and hat show everywhere.
const battleTrainer=()=>studioAssets[trainer+'Stride']?.vao?trainer+'Stride':trainer;

// The stall stands where the fruit stall was. Its shelves show the same hats it sells.
let stallParts=null;
function marketStall(){
 if(!stallParts){
  const m=merchant,h=studioAssets.SunspireHats,s=2.45,mid=(q,i)=>(q.lo[i]+q.hi[i])/2,x=5.08,y=.36,z=-3.36;
  stallParts=[[m,x,y,z,(m.hi[1]-m.lo[1])*s,0],[h,x+(mid(h,0)-mid(m,0))*s,y+(h.lo[1]-m.lo[1])*s,z+(mid(h,2)-mid(m,2))*s,(h.hi[1]-h.lo[1])*s,0]]
 }
 return stallParts
}

// The counter. The camera turns to the trainer, who can be spun around while trying things on.
const shopIcons={bean:'/*hat-bean*/',buck:'/*hat-buck*/',cap:'/*hat-cap*/'};
// Everyone tries hats on at the same mark, so the shot never depends on where the player walked up from.
const counterSpot={x:4.86,z:-2.08};
function shopView(p){
 const side=width>640&&width>height*1.05,pitch=side?.11:.40,floor=marketHeight(counterSpot.x,counterSpot.z);
 unit=side?Math.min(height*.40,width*.30):Math.min(height*.225,width*.42);
 Object.assign(cam,{...counterSpot,c:C(p.angle),s:S(p.angle),up:C(pitch),down:S(pitch),dist:cam.classic?0:side?4.2:5.2,focus:floor+(side?1.09:.98-height*.262/unit)});
 if(side){const shift=Math.min(width*.245,250)/unit;cam.x+=shift*cam.c;cam.z-=shift*cam.s}
}
function openMarket(){
 if(shopping||!exploring||!trainer)return;
 for(const [id,d] of dressed)if(d.failed)dressed.delete(id);
 const a=team[0];
 rememberFocus();
 shopping={hat:wornHat(),said:''};
 marketSpot.angle=.24;marketSpot.turn=0;
 conversationFocus={p:marketSpot,style:-1,angle:0,cam:{...cam},unit,yaw:0};
 paused=true;keys.clear();cam.drag=null;
 if(!progress.has('met-market'))mark('met-market');
 $('shop').hidden=false;drawMarket();
 $('shopClose').focus?.({preventScroll:true});gameSound('hello')
}
function closeMarket(){
 if(!shopping)return;
 const shot=conversationFocus;conversationFocus=null;shopping=null;
 Object.assign(cam,shot.cam);unit=shot.unit;
 $('shop').hidden=true;paused=false;keys.clear();returnFocus()
}
function tryHat(id){
 if(!shopping)return;
 shopping.hat=shopping.hat===id&&wornHat()!==id?wornHat():id;shopping.said='';drawMarket()
}
function hatAction(id){
 if(!shopping)return;
 const [,name,price]=marketHats.find(h=>h[0]===id),who=trainerName(trainer);
 if(!ownsHat(id)){
  if(buyHat(id)){shopping.hat=id;shopping.said='It’s yours! '+who+' is wearing the '+name+'.';gameSound('quest')}
  else{shopping.hat=id;shopping.said='You need '+(price-coinBalance())+' more coins. Light a beacon for 100, or find a relic for 10.'}
 }else if(wornHat()===id){wearHat(null);shopping.hat=null;shopping.said=who+' took off the '+name+'.';gameSound('item')}
 else{wearHat(id);shopping.hat=id;shopping.said=who+' is wearing the '+name+'.';gameSound('item')}
 drawMarket(id)
}
function drawMarket(focusHat){
 const money=coinBalance(),worn=wornHat();
 setLabel('shopCoins',money+' Coins');setLabel('shopWho',trainerName(trainer));setLabel('shopSay',shopping.said||'Try on anything for free. Hats fit every trainer.');
 $('shopHats').innerHTML=marketHats.map(([id,name,price],i)=>{
  const own=ownsHat(id),on=shopping.hat===id,note=worn===id?'Wearing now':on?'Trying it on':own?'In your bag':'Try it on';
  const label=worn===id?'Take off':own?'Wear':price+' Coins';
  return '<div class="hat'+(on?' on':'')+'"><button class="try" data-try="'+id+'" aria-pressed="'+on+'"><img src="'+shopIcons[id]+'" alt="" width="86" height="66"><span><strong>'+name+'</strong><small>'+note+'</small></span></button>'+
   '<button class="act'+(own?' own':money<price?' low':'')+'" data-act="'+id+'" aria-label="'+(own?label+' '+name:'Buy '+name+' for '+price+' coins')+'">'+label+'</button></div>'
 }).join('');
 if(focusHat)$('shopHats').querySelector?.('[data-act="'+focusHat+'"]')?.focus?.({preventScroll:true})
}
function turnTrainer(by){marketSpot.turn+=by}
function shopKey(e){
 if(e.code==='Escape'){e.preventDefault?.();if(!e.repeat)closeMarket();return}
 if(e.code==='ArrowLeft'||e.code==='ArrowRight'){e.preventDefault?.();turnTrainer(e.code==='ArrowLeft'?-.18:.18);return}
 if(e.repeat)return;
 const i=['Digit1','Digit2','Digit3'].indexOf(e.code);
 if(i>=0){tryHat(marketHats[i][0]);return}
 if(e.code==='Tab'){
  const list=[...$('shop').querySelectorAll('button')],at=list.indexOf(document.activeElement);
  e.preventDefault();list[(at+(e.shiftKey?-1:1)+list.length)%list.length]?.focus()
 }
}
$('shopClose').onclick=closeMarket;
$('shopLeft').onclick=()=>turnTrainer(-.6);$('shopRight').onclick=()=>turnTrainer(.6);
$('shopHats').onclick=e=>{
 const act=e.target.closest?.('[data-act]'),look=e.target.closest?.('[data-try]');
 if(act)hatAction(act.dataset.act);else if(look){const id=look.dataset.try;tryHat(id);$('shopHats').querySelector('[data-try="'+id+'"]')?.focus({preventScroll:true})}
};
{
 let grab=null;const stage=$('shopStage');
 stage.onpointerdown=e=>{grab=e.clientX;stage.setPointerCapture?.(e.pointerId)};
 stage.onpointermove=e=>{if(grab===null)return;turnTrainer((e.clientX-grab)*.012);grab=e.clientX};
 stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=()=>{grab=null}
}
// One quiet hint, the first time there are enough coins for a hat.
function marketTip(){
 if(progress.has('met-market')||progress.has('market-tip')||coinBalance()<marketHats[0][2]||district(team[0].x,team[0].z)!==1||paused||speaking)return;
 mark('market-tip');say('You have '+coinBalance()+' coins! Sunspire Market sells hats, by the red and white awning.',6)
}
