// The pieces battle effects are made of. The fire and smoke were simulated, and the stones, gears, crystals and jelly were modelled
// and lit in Blender (art/battlefx). They live on one picture sheet, and every piece here is a small card from it that
// stands in the 3D room.
const fxArt={sheet:'/*FX_SHEET*/',w:2048,h:2944};
const fxCells={fire:[0,0,128,256,16,16],blast:[0,256,256,256,16,8],smoke:[0,768,256,256,16,8],burst:[0,1280,256,256,16,8],claw:[0,1792,256,256,8,8],stone:[0,2048,128,128,16,16],moss:[0,2176,128,128,16,16],gear:[0,2304,128,128,16,16],gem:[0,2432,128,128,16,16],feather:[0,2560,128,128,16,16],jelly:[0,2688,128,128,16,16],glow:[0,2816,128,128,1,1],ring:[128,2816,128,128,1,1],twinkle:[256,2816,128,128,1,1],streak:[384,2816,128,128,1,1],ember:[512,2816,128,128,1,1],bubble:[640,2816,128,128,1,1],crescent:[768,2816,128,128,1,1],star:[896,2816,128,128,1,1],heart:[1024,2816,128,128,1,1],petal:[1152,2816,128,128,1,1],plate:[1280,2816,128,128,1,1],shock:[1408,2816,128,128,1,1],solid:[1536,2816,128,128,1,1],wind:[1664,2816,128,128,1,1]};
// fxFloor is the height of the ground the cards stand on. In the vault it is always 0.
let fxMesh=null,fxSkin=null,fxList=[],fxFloor=0;
function fxReady(){
 if(fxSkin||!fxArt.sheet)return !!fxSkin?.map;
 fxSkin={map:null};const mine=fxSkin;
 picture(fxArt.sheet).then(image=>{if(env.low){const c=document.createElement('canvas');c.width=fxArt.w/2;c.height=fxArt.h/2;c.getContext('2d').drawImage(image,0,0,c.width,c.height);image=c}
  gl.activeTexture(gl.TEXTURE0);mine.map=paintTexture(image);gl.bindTexture(gl.TEXTURE_2D,mine.map);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAX_LEVEL,2)}).catch(()=>{fxSkin=null});
 return false
}
// One card. at runs 0 to 1 through its frames. add 0 is solid, 1 is pure light. face lays the card across a direction.
function fxCard(kind,at,x,y,z,size,{tint='#ffffff',a=1,add=0,rot=0,wide=1,tall=1,face=null,near=0}={}){
 // An effect with no picture is left out. It must never stop a match.
 if(!(a>.01&&size>.004)||!fxCells[kind])return;const [cx,cy,w,h,n,row]=fxCells[kind],i=Math.max(0,Math.min(n-1,Math.floor(at*n))),px=cx+(i%row)*w,py=cy+(i/row|0)*h,[R,G,B]=[1,3,5].map(i=>parseInt(tint.slice(i,i+2),16)/255),q=v=>Math.round(Math.max(0,Math.min(1,v))*31);
 const e=[cam.s*cam.up,cam.down,cam.c*cam.up];let r=[cam.c,0,-cam.s],o=[e[1]*r[2]-e[2]*r[1],e[2]*r[0]-e[0]*r[2],e[0]*r[1]-e[1]*r[0]];if(face==='floor'){r=[1,0,0];o=[0,0,-1]}else if(face){r=[face[1],0,-face[0]];o=[0,1,0]}
 const C1=C(rot),S1=S(rot),X=size*wide*(w>h?w/h:1),Y=size*tall*(h>w?h/w:1),pack=((q(R)*32+q(G))*32+q(B))*256+Math.round(Math.min(1,a)*63)*4+Math.round(add*3),v=[];
 x+=e[0]*near;y+=e[1]*near;z+=e[2]*near;
 for(const [s,t] of [[-1,1],[1,1],[1,-1],[-1,1],[1,-1],[-1,-1]]){const l=s*X*C1-t*Y*S1,m=s*X*S1+t*Y*C1;v.push(x+r[0]*l+o[0]*m,y-fxFloor+r[1]*l+o[1]*m,z+r[2]*l+o[2]*m,(px+(s>0?w-1:1))/fxArt.w,(py+(t>0?1:h-1))/fxArt.h,pack,39)}
 fxList.push([x*e[0]+y*e[1]+z*e[2],v])
}
function flushFx(){
 if(!fxList.length)return;const list=fxList.sort((p,q)=>p[0]-q[0]),out=new Float32Array(list.length*42);list.forEach(([,v],i)=>out.set(v,i*42));fxList=[];if(!fxReady())return;
 // Cards go on after the Pals, so smoke and flame can pass in front of them.
 if(!fxMesh){fxMesh={vao:gl.createVertexArray(),buffer:gl.createBuffer()};gl.bindVertexArray(fxMesh.vao);gl.bindBuffer(gl.ARRAY_BUFFER,fxMesh.buffer);propAttributes()}
 gl.bindVertexArray(fxMesh.vao);gl.bindBuffer(gl.ARRAY_BUFFER,fxMesh.buffer);gl.bufferData(gl.ARRAY_BUFFER,out,gl.DYNAMIC_DRAW);
 gl.uniform1i(u('land'),1);gl.uniform4f(u('outline'),0,0,0,0);gl.uniform3f(u('base'),-cam.x,fxFloor,-cam.z);
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,fxSkin.map);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
 gl.drawArrays(gl.TRIANGLES,0,out.length/7);gl.depthMask(true);gl.disable(gl.BLEND);gl.uniform1i(u('land'),0)
}
const fxRand=(i,k=0)=>{const v=S(i*12.9898+k*78.233+4.1)*43758.5453;return v-Math.floor(v)},fxTime=()=>still()?.8:clock;
// ---- Building blocks. f runs 0 to 1 through each of them.
// A flame stands on its base.
const flameAt=(i,x,y,z,size,a=1,rot=0,wide=1)=>fxCard('fire',(fxTime()*1.5+i*.37)%1,x,y+size*1.78,z,size,{a,add:.62,rot,wide:(i%2?-1:1)*wide});
const embersAt=(x,y,z,f,n,spread,tint='#ffb347',up=1.5)=>{if(f<=0||f>=1)return;for(let i=0;i<(env.low?n>>1:n);i++){const g=i*2.4,r=spread*(.25+.75*fxRand(i))*(1-(1-f)**2),w=.5+.5*S(fxTime()*21+i*3);fxCard('ember',0,x+r*C(g),y+up*f*(.35+.65*fxRand(i,2))+.08*S(f*9+i),z+r*S(g),(.045+.045*fxRand(i,3))*(1-f),{tint,a:.5+.5*w,add:1})}};
const twinkles=(x,y,z,f,n,spread,tint='#fff3c4',size=.22,drop=.7)=>{if(f<=0||f>=1)return;for(let i=0;i<(env.low?Math.ceil(n*.6):n);i++){const g=i*2.4+.4,r=spread*(.35+.65*fxRand(i,5))*(1-(1-f)**2.4),e=(fxRand(i,6)-.35)*1.5;fxCard('twinkle',0,x+r*C(g),y+r*e+.2*f-drop*f*f,z+r*S(g)*.8,size*(.6+.7*fxRand(i,7))*S(Math.PI*Math.min(1,.12+f*.9)),{tint,add:.9,rot:f*2+i})}};
const smokeAt=(x,y,z,f,size,tint='#ffffff',a=1,rot=0)=>{if(f>0&&f<1)fxCard('smoke',.04+f*.94,x,y+.22*size*f,z,size,{tint,a:a*Math.min(1,(1-f)*2.2),rot,wide:rot>1.5?-1:1})};
const liquidAt=(x,y,z,f,size,tint,a=1)=>{if(f>0&&f<1)fxCard('burst',f*.96,x,y,z,size,{tint,a:a*Math.min(1,(1-f)*2.6),near:.1})};
const chipsAt=(kind,x,y,z,f,n,spread,size)=>{if(f<=0||f>=1)return;for(let i=0;i<n;i++){const g=i*2.4+.8,r=spread*(.45+.55*fxRand(i,8))*f;fxCard(kind,(f*2.2+i*.31)%1,x+r*C(g),Math.max(fxFloor+size*.4,y+(1.1+1.5*fxRand(i,9))*f-2.9*f*f),z+r*S(g)*.8,size*(.6+.5*fxRand(i,1))*Math.min(1,(1-f)*3),{rot:f*(4+i)*(i%2?1:-1)})}};
const raysAt=(x,y,z,f,n,size,tint='#fff1c0')=>{if(f<=0||f>=1)return;for(let i=0;i<n;i++){const g=i*tau/n+.35*fxRand(i,4),r=size*(.35+1.05*(1-(1-f)**3)),k=size*(.34+.22*fxRand(i,3))*(1-f);fxCard('streak',0,x+cam.c*r*C(g),y+r*S(g),z-cam.s*r*C(g),k,{tint,add:.9,rot:g,tall:.42,near:.25})}};
// Each kind of hit has its own look, so nothing ever lands as a plain puff.
const fxKind={shadowpuff:'night',bonepup:'sound',cogcritter:'brass',runturtle:'tide',lanternwhisp:'fire',mistkitty:'claw',gemmuncher:'gem',puddleimp:'water',flufflelgolem:'rock',slimebun:'jelly',cuddlecrown:'crown'};
const fxHue={night:'#9a7cff',sound:'#ffe2a0',brass:'#ffbe4a',tide:'#5ff0dc',fire:'#ff8a2a',claw:'#c3a6ff',gem:'#ff86d6',water:'#6cc6ff',rock:'#cdb890',jelly:'#9be84a',crown:'#ffd35a'};
function hitFx(kind,x,y,z,f,s=1){
 if(f<=0||f>=1)return;const hue=fxHue[kind],quick=Math.min(1,f*2.6);
 fxCard('glow',0,x,y,z,s*(1.0+.5*quick),{tint:hue,a:.55*(1-quick),add:1,near:.3});raysAt(x,y,z,Math.min(1,f*2.3),env.low?7:11,s*.85,kind==='fire'?'#ffd27a':'#fff4d2');
 if(kind==='fire'){fxCard('blast',.24+f*.74,x,y+.25*f,z,s*1.12*(.55+.45*Math.min(1,f*5)),{a:Math.min(1,(1-f)*2.4),near:.2});embersAt(x,y-.2,z,f,16,s*1.0)}
 else if(kind==='water'||kind==='tide'){liquidAt(x,y,z,f,s*1.15,kind==='tide'?'#7ff0e2':'#7cc8ff');if(kind==='tide')chipsAt('stone',x,y,z,f,5,s*1.1,.13)}
 else if(kind==='jelly'){liquidAt(x,y,z,f,s*1.15,'#8ee23c');chipsAt('jelly',x,y,z,f,5,s*1.1,.12)}
 else if(kind==='rock'){smokeAt(x,y-.25,z,f,s*1.05,'#d6c6a4',.95);chipsAt('moss',x,y,z,f,8,s*1.25,.15)}
 else if(kind==='brass'){smokeAt(x,y,z,f,s*.8,'#ffe3b0',.7);chipsAt('gear',x,y,z,f,6,s*1.25,.15);twinkles(x,y,z,f,8,s*1.0,'#ffcf5a',.17)}
 else if(kind==='gem'){smokeAt(x,y,z,f,s*.75,'#ffc0ea',.6);chipsAt('gem',x,y,z,f,7,s*1.2,.15);twinkles(x,y,z,f,10,s*1.0,'#ffd0f2',.2)}
 else if(kind==='night'){smokeAt(x,y,z,f,s*1.05,'#7a62d8',.9);twinkles(x,y,z,f,8,s*1.0,'#d8c8ff',.18)}
 else if(kind==='sound'){smokeAt(x,y,z,f,s*.85,'#fff0cf',.75);for(let i=0;i<2;i++){const g=Math.min(1,f*1.7-i*.22);if(g>0&&g<1)fxCard('ring',0,x,y,z,s*(.35+1.1*g),{tint:hue,a:1-g,add:.7,near:.2})}}
 else{smokeAt(x,y,z,f,s*.75,'#e6dcff',.7);twinkles(x,y,z,f,11,s*1.05,kind==='crown'?'#ffe08a':'#e9dcff',.21)}
}
// Dust rolls out low from a landing.
function dustAt(x,z,f,size=1,tint='#c3cbe4'){if(!(f>0&&f<1))return;const n=env.low?5:8;for(let i=0;i<n;i++){const g=i*tau/n+.3,r=size*(.22+.55*(1-(1-f)**2));smokeAt(x+C(g)*r,fxFloor+.12*size,z+S(g)*r*.9,f,size*(.25+.10*fxRand(i)),tint,.62,i%2?0:2)}}
