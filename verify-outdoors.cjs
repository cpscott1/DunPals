// The sculpted cliffs and bridges must meet the walkable ground, and must not change where anyone can walk.
const fs=require('node:fs'),assert=require('node:assert/strict');
const html=require('./page.cjs').page();
const from=html.indexOf('const outdoors=')+15,outdoors=JSON.parse(html.slice(from,html.indexOf(';\n',from)));
const names=['BloomfallLand','SunspireLand','EmberLand','AstralLand','FrostLand','PostLand','WorkshopLand','BloomfallSpan','EmberSpan','AstralSpan','FrostSpan','EmberStone','AstralStone','FrostStone'];
assert.deepEqual(Object.keys(outdoors).sort(),[...names].sort());
let triangles=0;
for(const name of names){
 const m=outdoors[name],[P,N,U]=m.mesh.slice(0,3).map(t=>{const b=Buffer.from(t,'base64');return new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))}),I=Buffer.from(m.mesh[3],'base64');
 assert.equal(P.length,N.length,name);assert.equal(P.length/3,U.length/2,name);
 for(let k=0;k<I.length;k+=2)assert(I.readUInt16LE(k)<P.length/3,name+' points past its own shape');
 assert(P.every(Number.isFinite)&&U.every(u=>u>=-.01&&u<=1.01),name);
 assert.equal(m.indexBytes,2,name);assert(m.tex.startsWith('data:image/jpeg;base64,'),name);
 triangles+=I.length/6;
 if(name.endsWith('Land'))assert(m.hi[1]<=.12,name+' rises above the ground people walk on: '+m.hi[1]);
 if(name.endsWith('Span')){
  // Look at the middle lane of the deck. Feet are drawn at the ground height, so it has to be flat and close to it.
  let high=-9;for(let k=0;k<P.length;k+=3)if(Math.abs(P[k+2])<.9&&Math.abs(P[k])<3.5)high=Math.max(high,P[k+1]);
  assert(Math.abs(high)<.09,name+' deck is at '+high);
 }
 assert(!!m.land===!name.endsWith('Stone'),name);
}
assert(triangles<270000,'outdoor pieces grew to '+triangles+' triangles');
console.log(names.length,'outdoor pieces,',triangles,'triangles');
