const fs=require('node:fs'),assert=require('node:assert/strict')
const html=fs.readFileSync(__dirname+'/DunPals.html','utf8')
const models=JSON.parse(html.split('const studioAssets=')[1].split(';\n')[0])
// The pose uses a few one-line helpers from other parts of the game. Take the real ones.
const line=start=>{const i=html.indexOf('\n'+start)+1;assert(i>0,start);return html.slice(i,html.indexOf('\n',i))+'\n'}
const [pose,runLength,walkCycle,runStance]=new Function('tau','C','S','still',line('const smooth=(t')+line('const quatTimes=')+
 html.slice(html.indexOf('function standLife('),html.indexOf('function residentPose('))+';return [stridePose,runLength,walkCycle,runStance]')(2*Math.PI,Math.cos,Math.sin,()=>false)
const floats=s=>new Float32Array(Uint8Array.from(Buffer.from(s,'base64')).buffer)
for(const id of ['maya','hana','kai','leo','sora','zuri']){
const m=models[id+'Stride']
assert(m.clips&&!models[id].clips)
const pos=floats(m.mesh[0]),ids=Buffer.from(m.rig[0],'base64'),wt=floats(m.rig[1])
const h=m.hi[1]-m.lo[1],org=m.lo.map((v,i)=>i===1?v:(v+m.hi[i])/2)
// Wrists must follow their forearms without a separate oscillation.
for(const clip of Object.values(m.clips)) for(const hand of [6,12]){
 const q=frame=>frame.slice(hand*4,hand*4+4)
 for(const frame of clip) assert.deepEqual(q(frame),q(clip[0]))
}
for(const vy of [9,0,-9]){
 const M=pose(m,1,1,.2,1,{vy,airMix:1})
 assert(M.every(Number.isFinite))
 for(const k of [4,5,6,7,8,9,10,11,12,13,14,15]){
  const pivot=m.pivots[k],parent=m.parents[k]
  const at=(bone,row)=>pivot.reduce((v,x,j)=>v+x*M[16*bone+4*j+row],M[16*bone+12+row])
  for(let r=0;r<3;r++)assert(Math.abs(at(k,r)-at(parent,r))<.00001,'joint separation')
 }
}
// Check the actual ankle positions across both halves of the jump.
for(const jumps of [1,2]){
 const stride=[.23,.5,.75].map(jumpPhase=>{
  const M=pose(m,1,1,0,1,{jumps,jumpPhase,airMix:1})
  const ankle=k=>m.pivots[k].reduce((z,x,j)=>z+x*M[16*k+4*j+2],M[16*k+14])
  return ankle(9)-ankle(15)
 })
 assert(stride[0]*stride[2]<0 && Math.abs(stride[0]-stride[2])>.3,id+' airborne leg sweep')
}
const report=[]
// Walking: follow the lowest point of each sole while it is down. The ground carries it back by one
// walkCycle per cycle, so any other movement of that same point is the shoe sliding.
{
 const cycle=walkCycle,at=[]
 assert.equal(m.walkCycle,walkCycle,id+' walks a different distance than the game moves')
 for(const foot of [9,15]){
  const sole=[]
  for(let i=0;i<pos.length/3;i++){
   if((pos[3*i+1]-org[1])/h>.03)continue
   for(let j=i*4;j<i*4+4;j++)if(ids[j]===foot&&wt[j]>.5){sole.push(i);break}
  }
  const frames=[...Array(48).keys()].map(f=>{
   const M=pose(m,0,f*Math.PI/24,1,0)
   return sole.map(i=>{
    const v=[0,1,2].map(r=>(pos[3*i+r]-org[r])/h);let y=0,z=0
    for(let j=i*4;j<i*4+4;j++){const k=ids[j]*16;y+=wt[j]*(M[k+13]+M[k+1]*v[0]+M[k+5]*v[1]+M[k+9]*v[2]);z+=wt[j]*(M[k+14]+M[k+2]*v[0]+M[k+6]*v[1]+M[k+10]*v[2])}
    return [y,z]})})
  const low=frames.map(F=>F.reduce((b,v,i)=>v[0]<F[b][0]?i:b,0)),down=frames.map((F,f)=>F[low[f]][0]<.004)
  let ahead=0,steps=0,drift=0,most=0,least=0
  // Start in the air so the time on the ground is one unbroken stretch.
  const start=down.findIndex((d,f)=>d&&!down[(f+47)%48])
  for(let n=0;n<48;n++){
   const f=(start+n)%48,g=(f+1)%48
   if(!down[f]||!down[g])continue
   const move=frames[g][low[f]][1]-frames[f][low[f]][1]
   steps++;if(move>0)ahead++
   drift+=move+cycle/48;most=Math.max(most,drift);least=Math.min(least,drift)
  }
  at.push([steps/48,ahead/steps,most-least,Math.max(...frames.map((F,f)=>F[low[f]][0]))])
 }
 for(const [share,ahead,drift,lift] of at){
  report.push('walk down '+Math.round(share*100)+'% forward '+Math.round(ahead*100)+'% slide '+drift.toFixed(4)+' lift '+lift.toFixed(3))
  if(!process.env.MEASURE_ONLY){
   assert(ahead===0,id+' walking shoe moves forward on the ground')
   assert(drift<=.03,id+' walking shoe slides '+drift)
   assert(lift>.03&&lift<.07,id+' walking shoe clearance '+lift)
  }
 }
}
// Running arms: each hand passes behind the hip, then reaches out in front. The arm behind is nearly straight and the elbow never curls up tight.
for(const [arm,hip] of [[4,7],[10,13]]){
 const reach=[],folds=[]
 for(let f=0;f<48;f++){
  const M=pose(m,1,f*Math.PI/24,1,1),at=k=>[0,1,2].map(r=>m.pivots[k].reduce((v,x,j)=>v+x*M[16*k+4*j+r],M[16*k+12+r]))
  const [a,b,c,h]=[at(arm),at(arm+1),at(arm+2),at(hip)],u=a.map((v,i)=>v-b[i]),w=c.map((v,i)=>v-b[i])
  reach.push(c[2]-h[2]);folds.push(180-Math.acos((u[0]*w[0]+u[1]*w[1]+u[2]*w[2])/Math.hypot(...u)/Math.hypot(...w))*180/Math.PI)
 }
 const back=Math.min(...reach),front=Math.max(...reach),open=Math.min(...folds),shut=Math.max(...folds)
 report.push('run hand '+back.toFixed(3)+' to '+front.toFixed(3)+' elbow '+open.toFixed(0)+' to '+shut.toFixed(0))
 if(!process.env.MEASURE_ONLY){
  assert(back<-.035&&front>.05,id+' running hand reaches from '+back+' to '+front)
  assert(open<30&&shut<72&&shut-open>14,id+' running elbow '+open+' to '+shut)
 }
}
// Seen from behind. The shoulders must turn with the arms and against the legs, or the arms look like
// they hang out to both sides. The boots must land near one line, or the trainer waddles.
for(const run of [1,0]){
 let turn=0,spread=0,wide=0
 for(let f=0;f<48;f++){
  const M=pose(m,1,f*Math.PI/24,1,run),at=k=>[0,1,2].map(r=>m.pivots[k].reduce((v,x,j)=>v+x*M[16*k+4*j+r],M[16*k+12+r]))
  const shoulders=at(4)[2]-at(10)[2],hands=at(6)[2]-at(12)[2],feet=at(9)[2]-at(15)[2]
  turn+=shoulders*hands;spread-=shoulders*feet
  wide=Math.max(wide,Math.abs(at(9)[1]<at(15)[1]?at(9)[0]:at(15)[0]))
 }
 assert(turn>0&&spread>0,id+(run?' running':' walking')+' shoulders turn the wrong way')
 assert(wide<.056,id+(run?' running':' walking')+' boots land '+wide+' from the middle')
 report.push((run?'run':'walk')+' track '+wide.toFixed(3))
}
let count=0
for(const [walk,run] of [[0,0],[1,0],[1,1],[.5,.5]]){
 let arms=[[],[]],feet=[[],[]],lateral=[[],[]],lows=[]
 for(let f=0;f<48;f++){
  const M=pose(m,f/16,f*Math.PI/24,walk,run)
  assert(M.every(Number.isFinite))
  let low=Infinity,sum=[0,0],samples=[0,0]
  for(let i=0;i<pos.length/3;i++){
   let y=0,x=0
   for(let j=i*4;j<i*4+4;j++){
    const k=ids[j]*16
    x+=wt[j]*(M[k+12]+(M[k]*(pos[3*i]-org[0])+M[k+4]*(pos[3*i+1]-org[1])+M[k+8]*(pos[3*i+2]-org[2]))/h)
    y+=wt[j]*(M[k+13]+(M[k+1]*(pos[3*i]-org[0])+M[k+5]*(pos[3*i+1]-org[1])+M[k+9]*(pos[3*i+2]-org[2]))/h)
   }
   const restX=(pos[3*i]-org[0])/h
   if((ids[i*4]===6||ids[i*4]===12)&&wt[i*4]>.95){const side=Number(restX>0);sum[side]+=x;samples[side]++}
   low=Math.min(low,y)
  }
  // A run has a moment with both boots in the air. Every other gait keeps one on the ground.
  assert(low>-.006&&low<(run===1?.075:.035),id+' sole height '+low+' walk '+walk+' run '+run)
  lows.push(low)
  for(let side=0;side<2;side++){
   assert(samples[side]>20,id+" missing hand vertices");lateral[side].push(sum[side]/samples[side])
   const z=k=>m.pivots[k].reduce((v,x,j)=>v+x*M[16*k+4*j+2],M[16*k+14])
   arms[side].push(z(6+6*side));feet[side].push(z(9+6*side))
  }
  count++
 }
 if(run===1){
  assert(Math.max(...lows)>.03,id+' never leaves the ground')
  assert(lows.filter(v=>v<.012).length>=18,id+' boots do not settle on the ground')
  // While a boot is flat it must travel back exactly as fast as the body moves forward.
  // It lands at .12 of the cycle and the heel starts to peel at .42 of the time it spends down.
  const at=f=>{const M=pose(m,1,f*2*Math.PI,1,1);return m.pivots[9].reduce((v,x,j)=>v+x*M[16*9+4*j+2],M[16*9+14])}
  let worst=[0,0]
  for(let f=.12+runStance*.21;f+.01<=.12+runStance*.42;f+=.005){
   const slide=Math.abs((at(f+.01)-at(f))/.01+runLength)/runLength
   if(slide>worst[0])worst=[slide,f]
  }
  assert(worst[0]<.12,id+' boot slides '+worst)
  report.push('sprint '+(100*worst[0]).toFixed(1)+'%')
 }
 if(walk) for(let s=0;s<2;s++){
  // Walking hands swing straight. A running hand trails clear of the ribs, then comes in across the body.
  const across=Math.max(...lateral[s])-Math.min(...lateral[s])
  assert(across<(run?.125:.024),id+' hands travel sideways '+across)
  const mean=a=>a.reduce((x,y)=>x+y)/48
  assert(arms[s].reduce((v,x,i)=>v+(x-mean(arms[s]))*(feet[s][i]-mean(feet[s])),0)<0)
 }
}
console.log(id,count,'poses passed |',report.join(' | '))

}
