// The Sunspire chest: a finished model with a lid and a charm, opened once, and left open for good.
const assert=require('node:assert'),fs=require('node:fs'),vm=require('node:vm')
const m=JSON.parse(fs.readFileSync(__dirname+'/art/chest/SunChest.json','utf8')),b=s=>Buffer.from(s,'base64')
const P=b(m.mesh[0]),J=b(m.rig[0]),I=b(m.mesh[3]),n=P.length/12;assert(I.length/6<6000,'triangles');assert(n<65536)
const box=[0,1,2].map(j=>{const v=[];for(let i=0;i<n;i++)if(J[4*i]===j)v.push([0,1,2].map(k=>P.readFloatLE(12*i+4*k)));assert(v.length>100);return v})
assert(Math.max(...box[0].map(v=>v[1]))<Math.min(...box[1].map(v=>v[1]))+.09,'the box and lid split along one line')
const old=JSON.parse(fs.readFileSync(__dirname+'/art/post/PostTrunk.json','utf8'));assert.deepEqual([m.lo,m.hi],[old.lo,old.hi],'same size as the trunk')
const js=fs.readFileSync(__dirname+'/parcels.js','utf8'),i=js.indexOf('const chestTime='),j=js.indexOf('const chestMatrix=')
let calm=false,opened=false
const smooth=(t,a=0,c=1)=>{const k=Math.max(0,Math.min(1,(t-a)/(c-a)));return k*k*(3-2*k)}
const context=vm.createContext({Math,S:Math.sin,C:Math.cos,tau:Math.PI*2,smooth,still:()=>calm,progress:{has:()=>opened},exploring:true,clock:0,keys:new Set(),team:[{x:5,z:3.6}],sunChest:{x:5.32,z:2.57},clearPath:()=>true,studioAssets:{}})
vm.runInContext(js.slice(i,j)+';globalThis.q=(t)=>chestPose(t);globalThis.set=v=>chestAt=v',context)
assert.equal(context.q(0).lid,0,'shut before it is found')
opened=true;assert.equal(context.q(0).lid,1.78,'a saved game shows it open');assert.equal(context.q(0).size,0,'and empty')
context.set(0);let last=0,top=0
for(let t=0;t<=3.3;t+=1/60){const q=context.q(t);assert(q.lid>-.01&&q.lid<2);assert(Math.abs(q.lid-last)<.12,'the lid never jumps at '+t);last=q.lid;top=Math.max(top,q.rise)}
assert(top>.55,'the charm rises out');assert.equal(context.q(4).lid,1.78)
calm=true;assert.equal(context.q(.1).lid,1.78,'reduced motion opens it at once');assert.equal(context.q(.4).turn,0)
console.log('ok the Sunspire chest opens, gives its charm and stays open:',I.length/6,'triangles')
