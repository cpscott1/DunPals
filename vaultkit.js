// The Signal Vault's stone, wood and roots. Each piece was shaped and shaded in Blender (art/vault/build_kit.py) and is
// painted point by point, so there are no textures. Rooms are put together from these pieces once, then drawn as one shape.
const kitArt={data:'/*VAULT_KIT*/'};
let kitBox=null;
function kitReady(){
 if(kitBox||!kitArt.data)return !!kitBox?.head;
 kitBox={head:null};const mine=kitBox,inline=kitArt.data.startsWith('data:');
 (inline?Promise.resolve(packBytes(kitArt.data.split(',')[1])):fetch(kitArt.data).then(r=>{if(!r.ok)throw Error('vault kit');return r.arrayBuffer()}).then(b=>new Uint8Array(b))).then(async b=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())).then(bytes=>{
  const b=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),d=new DataView(b),n=d.getUint32(0,true),m=d.getUint32(4,true);
  mine.points=8+n;mine.index=8+n+m;mine.view=d;mine.head=JSON.parse(new TextDecoder().decode(bytes.subarray(8,8+n)));
  // A room seen before its pieces arrived was plain. It is put together again with everything in it.
  for(const key of [...placeMeshes.keys()])if(/^(room-|front-|door-|crate|entry|fan|house|hallThings|stands-name|rim|south|nameStand)/.test(key))placeMeshes.delete(key)
 }).catch(()=>{kitBox=null});
 return !!kitBox?.head
}
// Every room's stone leans toward its own color.
const roomHue={plug:[1.07,1,.93],number:[.84,1.04,1.10],name:[1.05,.94,1.05],hunt:[.86,1.02,.88]};
// Pieces are listed as [name, x, y, z, turn, flip]. Flip mirrors a piece from east to west.
function fromKit(list,hue=[1,1,1],dark=false){
 if(!kitBox?.head)return new Float32Array(0);
 const {head,view:d,points,index}=kitBox,out=new Float32Array(list.reduce((n,p)=>n+head[p[0]][2]*7,0));let k=0;
 for(const [name,x=0,y=0,z=0,turn=0,flip=0] of list){
  const [first,at,count]=head[name],c=C(turn),s=S(turn),f=flip?-1:1;
  for(let i=0;i<count;i++){
   const o=points+10*(first+d.getUint16(index+2*(at+i),true)),X=f*d.getInt16(o,true)/2048,Y=d.getInt16(o+2,true)/2048,Z=d.getInt16(o+4,true)/2048,m=d.getUint8(o+9),t=m===1;
   out[k++]=x+X*c+Z*s;out[k++]=y+Y;out[k++]=z-X*s+Z*c;for(let j=0;j<3;j++)out[k++]=dark&&m===15?[.07,.10,.19][j]:d.getUint8(o+6+j)/255*(t?hue[j]:1)*(dark&&!t?[.52,.56,.70][j]:1);out[k++]=t||dark?0:m
  }
 }
 return out
}
const joined=(...a)=>{const out=new Float32Array(a.reduce((n,v)=>n+v.length,0));let k=0;for(const v of a){out.set(v,k);k+=v.length}return out};
const bothSides=(name,x=0,y=0,z=0,other=name)=>[[name,x,y,z],[other,-x,y,z,0,1]];
// Fire on the walls, ivy where the roof lets water in, and stones worn loose at the edges.
// The portal takes the place of one torch, and the signal masts take the place of two.
const torchSpots={plug:[[1,-2.35],[-1,-2.35],[1,2.35]],number:[],name:[[1,-2.35],[-1,-2.35],[1,2.35],[-1,2.35]],hunt:[[1,-2.35],[-1,-2.35]]};
const wallFire=theme=>[...torchSpots[theme].map(([s,z])=>['torch',0,0,z,0,s<0?1:0]),...(theme==='name'?[]:bothSides('edgeStones'))];
const gateFire=()=>[-1.42,1.42].map(x=>['torch',x,0,1.10,Math.PI/2]);
const roomPieces={
 plug:daily=>[...bothSides('wallA',0,0,0,'wallB'),...bothSides('pipes'),...wallFire('plug'),['ivyA',0,0,-.9],['ivyB',0,0,4.0],['ivyA',0,0,-3.5,0,1],['ivyB',0,0,3.9,0,1],
  ...(daily?[['benchLamp',4.55,0,roomSpots.cables[1]],['benchRadio',4.55,0,roomSpots.cables[2]],['benchFan',4.55,0,roomSpots.cables[3]]]:[['column',4.15,0,1.5,1.25]]),
  ['clutterB',-4.6,0,-1.7,1.4],['clutterC',4.6,0,-3.2,1.5],['clutterA',-4.45,0,3.7,1.5],['clutterB',4.5,0,3.55,2.2]],
 number:()=>[...bothSides('wallB',0,0,0,'wallA'),['kerb'],...bothSides('hallLamp',4.72,0,4.15),...bothSides('hallLamp',4.66,0,-3.98),['pot',-4.7,0,.02],['pot',4.7,0,-.6],['pot',4.66,0,3.35],['pot',-4.66,0,3.4]],
 name:()=>[...bothSides('wallA',0,0,0,'wallB'),...wallFire('name'),...[['shelfA','shelfB'],['shelfC','shelfA'],['shelfB','shelfC'],['shelfA','shelfB']].flatMap((p,i)=>bothSides(p[0],0,0,[-3.55,-1.18,1.18,3.55][i],p[1])),['ivyB',0,0,-2.36],['ivyB',0,0,2.45,0,1]],
 hunt:()=>[...bothSides('wallB',0,0,0,'wallA'),...wallFire('hunt'),['breach',0,0,1.18],['breach',0,0,-1.0,0,1],['mast',-4.6,0,3.1],['mast',4.6,0,3.2,2.1],['ivyA',0,0,-3.4],['ivyA',0,0,3.6],['ivyB',0,0,-3.3,0,1],['ivyA',0,0,1.6,0,1],['ivyB',0,0,4.1,0,1],
  ['gateFire',-2.25,0,-3.65],['gateFire',2.25,0,-3.65],['clutterA',4.6,0,-2.5,1.4],['clutterA',-4.6,0,-3.75,.3],['clutterB',4.6,0,-3.1,.8],['clutterA',-4.5,0,1.9,1.9],['clutterC',3.4,0,-4.0]]
};
const frontPieces={plug:()=>[['drum'],['coils'],['crestPlug',0,3.37,-4.30],...gateFire()],number:()=>[['crestHouse',0,3.37,-4.30],...gateFire()],name:()=>[['board'],['crestBook',0,3.37,-4.30],...gateFire()],hunt:()=>[['frontMid'],['ivyFront',4.5,0,0],['ivyFront',-4.35,0,0]]};
const crateKinds=['crateA','crateB','crateC','crateA','crateC','crateB','crateA'],crateTurn=[.12,-.16,.05,-.2,.18,-.08,.14];
