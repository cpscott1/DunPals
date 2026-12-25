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
