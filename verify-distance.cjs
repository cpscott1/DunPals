// Run with node verify-distance.cjs. Checks the lighter shapes used for models seen from far away.
const fs=require('node:fs'),assert=require('node:assert/strict');
const page=fs.readFileSync(__dirname+'/DunPals.html','utf8');
const src=fs.readFileSync(__dirname+'/distance.js','utf8');
assert(page.includes(src),'distance.js is not in the built page');
const unpack=s=>Uint8Array.from(Buffer.from(s,'base64'));
const {farShapes,withFar}=new Function('unpack',src+';return {farShapes,withFar}')(unpack);
let before=0,after=0;
for(const [id,[points,triangles,list]] of Object.entries(farShapes)){
 const name=new RegExp(`"${id}": ?\\{(?="[a-zA-Z]+": ?[\\[{])|const ${id}=\\{`).exec(page);assert(name,id+' is not in the game');
 const open=page.indexOf('[',page.indexOf('"mesh"',name.index)),mesh=JSON.parse(page.slice(open,page.indexOf(']',open)+1)),index=unpack(mesh[3]);
 assert.equal(unpack(mesh[0]).length/12,points,id+' changed: rebuild its far shape');
 const size=index.length/3/triangles;assert(size===2||size===4,id+' triangle count');
 const m={indexBytes:size},all=withFar(id,m,index,points),far=new Uint16Array(unpack(list).buffer);
 assert.equal(m.far,far.length);assert.equal(all.length,index.length+far.length*size);
 assert(far.every(i=>i<points),id+' points past its model');assert(far.length%3===0&&far.length/3<triangles*.6,id+' is not lighter');
 // A model rebuilt with other counts falls back to the full shape.
 const other={indexBytes:size};assert.equal(withFar(id,other,index,points+1),index);assert.equal(other.far,0);
 before+=triangles;after+=far.length/3
}
console.log(Object.keys(farShapes).length,'far shapes match their models,',before,'triangles drawn as',after)
{
 // Sharp textures follow the player, and rest again when a model is out of reach.
 const run=(on,x,z,h)=>new Function('titleOn','exploring','ending','conversationFocus','lab','team','env','unpack','x','z','h',src+';return closeBy(x,z,h)')(()=>false,on,null,null,{active:false},[{x:0,z:0}],{low:false},unpack,x,z,h);
 assert(run(true,8,0,1.6)&&!run(true,11,0,1.6),'people sharpen within about 9 steps');
 assert(run(true,17,0,7.5)&&!run(true,19,0,7.5),'buildings sharpen within 18 steps');
 assert(run(false,60,0,1.6),'battles and menus always use sharp textures');
 const line=page.slice(page.indexOf('function restDetails()'),page.indexOf('const pendingModels'));
 const make=(seen,extra={})=>({fine:true,sharp:true,preview:'small',seen,...extra}),now=50000;
 const rest=async(models,exploring=true)=>{const filled=[];await new Function('bundle','exploring','detailQueue','detailWorkers','performance','fillTexture','detailRest','let restingDetail=false;'+line+';restDetails();')(models.map((m,i)=>[String(i),m]),exploring,[],0,{now:()=>now},(m,s)=>{filled.push([m,s]);return Promise.resolve()},20000);await new Promise(r=>setImmediate(r));return filled};
 (async()=>{
  const near=make(now-1000),far=make(now-30000),plain=make(now-30000,{preview:undefined});
  const done=await rest([near,plain,far]);
  assert.equal(done.length,1);assert.equal(done[0][0],far);assert.equal(done[0][1],'small');assert(!far.sharp&&!far.fine&&near.sharp&&plain.sharp);
  assert.equal((await rest([make(now-30000)],false)).length,0,'nothing rests during a battle');
  console.log('Sharp textures rest out of reach and return when close')
 })().catch(e=>{console.error(e);process.exit(1)})
}
