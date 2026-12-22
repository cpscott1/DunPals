// Measure the rendered skin, since valid bone matrices alone can still stretch cuffs.
const fs = require('node:fs')
const assert = require('node:assert/strict')
const html = fs.readFileSync(__dirname+'/DunPals.html','utf8')
const assets = JSON.parse(html.split('const studioAssets=')[1].split(';\n')[0])
const pose = new Function('studioAssets',
  html.slice(html.indexOf('function rotation('),html.indexOf('const wingRoots=')) +
  html.slice(html.indexOf('function residentPose'),html.indexOf('let speaking=')) +
  'return residentPose')(assets)
const read = (s,T) => new T(Uint8Array.from(Buffer.from(s,'base64')).buffer)
const length = (p,i,j) => Math.hypot(p[i]-p[j],p[i+1]-p[j+1],p[i+2]-p[j+2])

function check(id,m,lesson=false) {
  const p=read(m.mesh[0],Float32Array), q=new Float32Array(p.length)
  const idx=read(m.mesh[3],m.indexBytes===2?Uint16Array:Uint32Array)
  const joints=read(m.rig[0],Uint8Array), weights=read(m.rig[1],Float32Array)
  for(let i=0;i<p.length;i++){
    const k=i%3
    p[i]=(p[i]-(k===1?m.lo[k]:(m.lo[k]+m.hi[k])/2))/(m.hi[1]-m.lo[1])
  }
  const edges=[]
  for(let k=0;k<idx.length;k++){
    const i=idx[k]*3, j=idx[k%3===2?k-2:k+1]*3
    const l=length(p,i,j)
    if(Math.abs(p[i])>.13 && l>.002) edges.push([i,j,l])
  }
  let peak=0, left=0, right=0, rest, lift=0
  for(let frame=0;frame<=90;frame++){
    const t=frame/60
    const b=lesson ? pose(m,t,-1,0,0,0,{beat:0,tilt:0,explain:Math.sin(t*Math.PI/2)}) : pose(m,t,t)
    let height=0, count=0
    for(let i=0;i<p.length;i+=3){
      for(let a=0;a<3;a++){
        let s=0
        for(let k=i/3*4;k<i/3*4+4;k++){
          const n=16*joints[k]+a
          s+=weights[k]*(p[i]*b[n]+p[i+1]*b[n+4]+p[i+2]*b[n+8]+b[n+12])
        }
        q[i+a]=s
      }
      if((lesson?p[i]:-p[i])>.25 && p[i+1]<.55){
        height+=q[i+1]
        count++
      }
    }
    assert(count>0,id+' missing hand samples')
    rest ??= height/count
    lift=Math.max(lift,height/count-rest)
    for(const [i,j,l] of edges){
      const ratio=length(q,i,j)/l
      peak=Math.max(peak,ratio)
      if(p[i]<-.23)right=Math.max(right,ratio)
      if(p[i]>.23)left=Math.max(left,ratio)
    }
  }
  console.log(id,lesson?'lesson':'wave','left/right/outer mesh/lift',
    [left,right,peak,lift].map(v=>v.toFixed(3)).join(' '))
  assert(left>0 && right>0 && Math.max(left,right)<1.25,id+' hand stretch')
  assert(peak<(id==='mentor'?1.65:2.1),id+' outer mesh distortion')
  assert(lift>(lesson?.02:.15),id+' gesture too small')
}
for(const [id,fit] of Object.entries(require('./art/strides/fits.json'))){
  if(fit.resident)check(id,assets[id])
}
check('mentor',assets.mentor,true)
