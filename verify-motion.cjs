// Run with node verify-motion.cjs in the extracted folder. No network access.
const fs=require('node:fs'),assert=require('node:assert/strict');
const game=fs.readFileSync(__dirname+'/DunPals.html','utf8').split('<script>')[1].split('</script>')[0];
new Function(game);
const data=JSON.parse(game.split('const data=')[1].split(';\n')[0]);
const {pose,bindRig,rigs}=new Function(game.slice(game.indexOf('const rigs='),game.indexOf('async function load'))+';return {pose,bindRig,rigs}')();
// Loose pieces, such as Bone Pup's back legs, must stay seated in the body through a full stride.
function loosest(id,m,p){
 const I=new Uint32Array(Uint8Array.from(Buffer.from(m.mesh[3],'base64')).buffer),N=p.length/3;
 const {joints,weights,center,h}=bindRig(id,m,p),seen=new Map(),up=[],groups=new Map();
 for(let a=0;a<N;a++){const key=p.subarray(a*3,a*3+3).join();if(!seen.has(key))seen.set(key,a);up.push(seen.get(key))}
 const root=a=>{while(a!==up[a]){up[a]=up[up[a]];a=up[a]}return a};
 for(let a=0;a<I.length;a+=3){const r=root(I[a]);up[root(I[a+1])]=r;up[root(I[a+2])]=r}
 for(let a=0;a<N;a++){const r=root(a);if(!groups.has(r))groups.set(r,[]);groups.get(r).push(a)}
 const [body,...loose]=[...groups.values()].sort((a,b)=>b.length-a.length);
 const at=(B,a)=>{const v=[0,1,2].map(c=>(p[a*3+c]-center[c])/h),o=[0,0,0];for(let q=0;q<4;q++){const w=weights[a*4+q],b=joints[a*4+q]*16;if(w)for(let c=0;c<3;c++)o[c]+=w*(B[b+c]*v[0]+B[b+4+c]*v[1]+B[b+8+c]*v[2]+B[b+12+c])}return o};
 const seat=(g,B)=>{const O=body.filter((_,q)=>q%4===0).map(a=>at(B,a));return g.filter((_,q)=>q%Math.ceil(g.length/80)===0).map(a=>{const v=at(B,a);return Math.min(...O.map(b=>Math.hypot(v[0]-b[0],v[1]-b[1],v[2]-b[2])))}).sort((a,b)=>a-b)[12]};
 const step=(phase,motion)=>pose({id,phase,motion,y:0,onFoot:true,guard:false,hit:0,dodge:0,attack:0,range:2.5},phase/8);
 return Math.max(0,...loose.filter(g=>g.length>200).map(g=>Math.max(...[1,2,3,4,5,6,7].map(k=>seat(g,step(k*Math.PI/4,1))))-seat(g,step(0,0))))
}
assert.deepEqual(Object.keys(rigs).sort(),Object.keys(data).sort());
for(let [id,m] of Object.entries(data)){
 const points=new Float32Array(Uint8Array.from(Buffer.from(m.mesh[0],'base64')).buffer);
 const {weights,joints}=bindRig(id,m,points);
 // Only the Crown Regent has knees and ankles, on four more bones, and only Mist Kitty has a waist.
 const limbs=id==='cuddlecrown'?10:id==='mistkitty'?7:6;
 assert(joints.every(j=>j>=0&&j<limbs&&Number.isInteger(j)));
 assert(weights.every(w=>w>=0&&w<=1));
 for(let i=0;i<weights.length;i+=4)assert(Math.abs(weights.slice(i,i+4).reduce((a,b)=>a+b,0)-1)<.00001);
 const rest={id,phase:0,motion:0,y:0,guard:false,hit:0,dodge:0,attack:0,range:2.5};
 for(let state of [{},{motion:.43},{motion:1},{y:2},{attack:.115},{attack:.115,range:4},{attack:.115,range:6},{hit:.16},{guard:true},{dodge:.11}]){
  for(let i=0;i<30;i++){
   const bones=pose({...rest,...state,phase:i*.25},i/30);
   assert(bones.length===limbs*16&&bones.every(Number.isFinite));
   for(let j=0;j<bones.length;j+=4)assert(Math.abs(bones[j+3]-(j%16===12?1:0))<.00001)
  }
 }
 // A lifted deck should give the same stride as flat ground. The follower
 // supplies its own hop height separately from its absolute world position.
 // A longer stun holds the recoil without extending the bend.
 assert.deepEqual(pose({...rest,hit:.58},0),pose({...rest,hit:.26},0))
 assert.deepEqual(pose({...rest,attack:0,windPose:1},0),pose(rest,0))
 const follower={...rest,following:true,motion:.85,phase:1.2,bank:.45}
 const floor=pose(follower,.4)
 for(const y of [.2,.32,.345])assert.deepEqual(pose({...follower,y},.4),floor,id+' tucked feet on raised floor')
 for(let i=0;i<=28;i++){
  const t=i/28,lift=2.12*4*t*(1-t)
  const bones=pose({...follower,y:lift+.2,lift,pitch:(2*t-1)*lift*.13,landing:0},t)
  assert(bones.every(Number.isFinite),id+' invalid follower hop')
 }
 assert(pose({...follower,landing:.11},1).every(Number.isFinite))
 const gap=loosest(id,m,points);assert(gap<.02,id+' has a piece that leaves its body by '+gap.toFixed(3))
 console.log(id,points.length/3,'vertices verified, combat and follower poses passed')
}
