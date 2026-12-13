const fs=require('fs'),assert=require('assert/strict')
const src=fs.readFileSync(__dirname+'/DunPals.html','utf8').split('<script>')[1]
const m=JSON.parse(src.split('const data=')[1].split(';\n')[0]).shadowpuff
const {bindRig,wingRoots,wingAngles,rotation}=new Function(src.slice(src.indexOf('const rigs='),src.indexOf('async function load'))+';return {bindRig,wingRoots,wingAngles,rotation}')()
const [p,,,idx]=m.mesh.map((b,i)=>new (i===3?Uint32Array:Float32Array)(Uint8Array.from(Buffer.from(b,'base64')).buffer))
const {center,h,joints}=bindRig('shadowpuff',m,p)
const xyz=Array.from({length:p.length/3},(_,i)=>center.map((c,k)=>(p[i*3+k]-c)/h))
const body=[]
for(let i=0;i<idx.length;i+=3)if(!joints[4*idx[i]])body.push([xyz[idx[i]],xyz[idx[i+1]],xyz[idx[i+2]]])
function inside(x,y,z){
 let hits=0
 for(let [[a,b,c],[d,e,f],[g,k,l]] of body){
  const det=(d-a)*(k-b)-(g-a)*(e-b)
  if(Math.abs(det)<1e-10)continue
  const u=((x-a)*(k-b)-(y-b)*(g-a))/det,v=((y-b)*(d-a)-(x-a)*(e-b))/det
  if(u>=0&&v>=0&&u+v<=1&&c+u*(f-c)+v*(l-c)>z)hits++
 }
 return hits%2===1
}
for(let s=0;s<2;s++){
 let points=xyz.filter((v,k)=>joints[4*k]===1+s).sort((a,b)=>Math.abs(a[0])-Math.abs(b[0]))
 assert(points.length>600)
 let base=points[0],tip=points.at(-1),excursion=0
 for(let mode of [[0,0,0],[1,0,0],[1,1,0],[0,0,1]])for(let f=0;f<48;f++){
  let r=rotation(...wingRoots[s],0,...wingAngles(s,f/48,...mode))
  const apply=([x,y,z])=>[0,1,2].map(i=>x*r[i]+y*r[i+4]+z*r[i+8]+r[i+12])
  assert(inside(...apply(base)))
  assert(!inside(...apply(tip)))
  excursion=Math.max(excursion,Math.abs(apply(tip)[1]-tip[1]))
 }
 assert(excursion>.02)
 console.log('Wing',s,'192 samples: root inside body, tip outside, motion present')
}
