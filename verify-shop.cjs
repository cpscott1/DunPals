// Sunspire Market: the coin rules, the save receipts, and hat fits that match the trainers they were made for.
const assert=require('node:assert/strict'),fs=require('fs'),at=f=>__dirname+'/'+f
const source=fs.readFileSync(at('shop.js'),'utf8'),ui=fs.readFileSync(at('interface.js'),'utf8')
const coins=ui.slice(ui.indexOf('const coinBalance'),ui.indexOf('function objectiveMeter'))
const rules=source.slice(source.indexOf('const marketHats'),source.indexOf('// Hats on trainers.'))
const open=flags=>new Function('flags',`const progress=new Set(flags),outer=[0,2,3,4],lit=i=>progress.has('lit'+i);let saves=0;
 const mark=f=>{progress.add(f);saves++},saveProgress=()=>{saves++};${rules}${coins}
 return {progress,buyHat,wearHat,wornHat,ownsHat,coinBalance,coinsEarned,get saves(){return saves}}`)(flags)

let g=open([])
assert.equal(g.coinBalance(),0);assert.equal(g.buyHat('bean'),false);assert.equal(g.ownsHat('bean'),false)
g=open(['lit0'])                                       // one beacon: 100 plus two relics
assert.equal(g.coinBalance(),120)
assert.equal(g.buyHat('cap'),true);assert.equal(g.coinBalance(),20);assert.equal(g.wornHat(),'cap')
assert.equal(g.buyHat('cap'),false,'Never charge twice');assert.equal(g.coinBalance(),20)
assert.equal(g.buyHat('bean'),false,'Never go below zero');assert.equal(g.coinBalance(),20)
assert.equal(g.buyHat('crown'),false)
g.wearHat(null);assert.equal(g.wornHat(),null);assert(g.ownsHat('cap'),'Taking a hat off keeps it')
g.wearHat('bean');assert.equal(g.wornHat(),null,'Only owned hats can be worn')
// A reload gives the same coins, the same hats and the same look.
g.wearHat('cap');const again=open([...g.progress]);assert.equal(again.coinBalance(),20);assert.equal(again.wornHat(),'cap')
// Every hat is affordable in one adventure, and coins never go negative.
g=open(['lit0','lit2','lit3','lit4','winter-claimed']);const all=g.coinBalance();assert.equal(all,630)
for(const id of ['bean','buck','cap'])assert(g.buyHat(id))
assert.equal(g.coinBalance(),all-240);assert.equal([...g.progress].filter(f=>f.startsWith('wear:')).length,1)
// An edited save that claims a hat without the receipt simply wears nothing.
assert.equal(open(['wear:cap']).wornHat(),null)

// Fits: each one lists the trainer's points by position, so counts must match the shipped model.
const pack=JSON.parse(fs.readFileSync(at('art/shop/hats.json'),'utf8')),bytes=s=>Buffer.from(s,'base64')
const names=['hana','kai','leo','maya','sora','zuri'];assert.deepEqual(Object.keys(pack.fit),names)
const check=(p,label)=>{
 assert.equal(bytes(p.p).length,p.k*6,label);assert.equal(bytes(p.n).length,p.k*3,label);assert.equal(bytes(p.t).length,p.k*4,label);assert.equal(bytes(p.i).length,p.c*2,label)
 const list=new Uint16Array(new Uint8Array(bytes(p.i)).buffer);assert(list.every(i=>i<p.k),label)
}
for(const [id,h] of Object.entries(pack.hats)){check(h,id);assert(h.c/3<=5200,id+' is too heavy for a Chromebook')}
for(const [id,p] of Object.entries(pack.parts))check(p,id)
for(const name of names){
 const file=at(name==='maya'?'art/maya/stride/Maya-stride.glb':'art/strides/'+name+'-stride.glb'),fit=pack.fit[name]
 if(fs.existsSync(file)){
  const b=fs.readFileSync(file),doc=JSON.parse(b.subarray(20,20+b.readUInt32LE(12))),p=doc.meshes[0].primitives[0]
  assert.equal(doc.accessors[p.attributes.POSITION].count,fit.verts,'Refit hats: '+name);assert.equal(doc.accessors[p.indices].count,fit.tris*3,'Refit hats: '+name)
 }
 for(const [hat,k] of Object.entries(fit.kinds)){
  assert(pack.hats[hat]);let moved=0;const bits=bytes(k.m);for(let i=0;i<fit.verts;i++)moved+=bits[i>>3]>>(i&7)&1
  assert.equal(moved,k.c);assert.equal(bytes(k.p).length,k.c*6);if(k.skin)check(k.skin,name+hat);if(k.cut)assert(k.cut.every(t=>t<fit.tris))
 }
}
for(const s of ['SunspireMarket','SunspireHats']){const m=JSON.parse(fs.readFileSync(at('art/shop/'+s+'.json'),'utf8'));assert(bytes(m.mesh[3]).length/6<11000,s+' triangles');assert(m.hi[1]>m.lo[1])}
console.log('Sunspire Market: coins, receipts and',names.length*3,'hat fits verified')
