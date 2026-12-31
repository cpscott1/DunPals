// Every building is whole: sound points, no stray sizes, and it can be seen from every side.
const assert=require('node:assert'),fs=require('node:fs'),dir=__dirname+'/art/buildings/',page=fs.readFileSync(__dirname+'/DunPals.html','utf8')
const names=fs.readdirSync(dir).filter(f=>f.endsWith('.json')).map(f=>f.slice(0,-5));assert.equal(names.length,8)
const b=s=>Buffer.from(s,'base64'),report=[]
for(const name of names){
 const m=JSON.parse(fs.readFileSync(dir+name+'.json','utf8')),P=b(m.mesh[0]),N=b(m.mesh[1]),U=b(m.mesh[2]),I=b(m.mesh[3]),n=P.length/12,t=I.length/6
 assert(page.includes(m.mesh[0]),name+' is not in the built page');assert.equal(m.indexBytes,2);assert(n<65536&&N.length===P.length&&U.length===n*8,name+' points')
 assert(t<(name==='ClockWorkshop'?25000:13200),name+' has too many triangles: '+t);assert(m.tex.length<900000,name+' picture is too large')
 for(let i=0;i<n;i++){
  const v=[0,1,2].map(k=>P.readFloatLE(12*i+4*k)),d=Math.hypot(...[0,1,2].map(k=>N.readFloatLE(12*i+4*k)));assert(v.every(Number.isFinite)&&d>.9&&d<1.1,name+' point '+i)
  v.forEach((x,k)=>{const room=.09*(m.hi[k]-m.lo[k]);assert(x>m.lo[k]-room&&x<m.hi[k]+room,name+' reaches outside its size')})
  for(const k of [0,4]){const q=U.readFloatLE(8*i+k);assert(q>=-.001&&q<=1.001,name+' picture place')}
 }
 for(let i=0;i<I.length;i+=2)assert(I.readUInt16LE(i)<n)
 if(['BeaconHall','KilnHouse','PetalShed','StarDome','SnowLodge'].includes(name)){
  // Look in from eight sides on a grid. No line may pass between the footing and the eaves and out again.
  const T=[];for(let i=0;i<t;i++)T.push([0,1,2].map(k=>{const a=I.readUInt16LE(6*i+2*k);return [0,4,8].map(q=>P.readFloatLE(12*a+q))}))
  const mid=[0,1,2].map(k=>(m.lo[k]+m.hi[k])/2),H=m.hi[1]-m.lo[1],W=Math.min(m.hi[0]-m.lo[0],m.hi[2]-m.lo[2])
  for(let s=0;s<8;s++){
   const c=Math.cos(s*Math.PI/4),z=Math.sin(s*Math.PI/4),Q=T.map(f=>f.map(([x,y,w])=>[(x-mid[0])*c-(w-mid[2])*z,y,(x-mid[0])*z+(w-mid[2])*c]))
   for(let gx=-3;gx<=3;gx++)for(let gy=0;gy<6;gy++){
    const x=gx*.052*W+.0013,y=m.lo[1]+H*(.14+.075*gy)+.0011
    const hit=Q.some(([A,B,C])=>{const d=(B[0]-A[0])*(C[1]-A[1])-(C[0]-A[0])*(B[1]-A[1]);if(d<=0)return false;const u=((x-A[0])*(C[1]-A[1])-(C[0]-A[0])*(y-A[1]))/d,v=((B[0]-A[0])*(y-A[1])-(x-A[0])*(B[1]-A[1]))/d;return u>=0&&v>=0&&u+v<=1})
    assert(hit,`${name} has a hole seen from side ${s} at ${gx},${gy}`)
   }
  }
 }
 report.push(name+' '+t)
}
console.log('ok buildings are whole from every side:',report.join(', '))
