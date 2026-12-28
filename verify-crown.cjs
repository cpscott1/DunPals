// Check the Crown Regent's surface, his staff and his wings, without a GPU.
const fs=require('fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const js=fs.readFileSync(__dirname+'/DunPals.html','utf8').split('<script>')[1].split('</script>')[0]
const graphics=new Proxy({},{get:(_,key)=>key==='createLinearGradient'||key==='createRadialGradient'?()=>({addColorStop(){}}):()=>true}),elements={}
const get=id=>elements[id]??={style:{},hidden:true,getContext:()=>graphics,blur(){},add(){},value:'shadowpuff'}
let tick
const context=vm.createContext({document:{getElementById:get},innerWidth:1400,innerHeight:800,Image:class{async decode(){}},Option:class{},atob,localStorage:{getItem(){return null},setItem(){}},requestAnimationFrame:f=>tick=f})
;(async()=>{
 await vm.runInContext(js,context);tick(10)
 const run=code=>vm.runInContext(code,context)
 run(`globalThis.R=(()=>{
  const m=data.cuddlecrown,P=new Float32Array(unpack(m.mesh[0]).buffer),I=new Uint32Array(unpack(m.mesh[3]).buffer),b=bindRig('cuddlecrown',m,P),n=P.length/3,used=new Set(I);
  const q=k=>[0,1,2].map(i=>(P[3*k+i]-b.center[i])/b.h);
  const parent=[],seen=new Map(),root=i=>{while(i!==parent[i])i=parent[i]=parent[parent[i]];return i};
  for(let k=0;k<n;k++){const key=q(k).map(v=>v.toFixed(5)).join();if(!seen.has(key))seen.set(key,k);parent.push(seen.get(key))}
  const same=[...parent],edges=new Map(),faces=new Map();
  for(let k=0;k<I.length;k+=3){const f=[0,1,2].map(i=>same[I[k+i]]),id=[...f].sort((a,b)=>a-b).join();faces.set(id,(faces.get(id)||0)+1);for(let i=0;i<3;i++){const e=[f[i],f[(i+1)%3]].sort((a,b)=>a-b).join();edges.set(e,(edges.get(e)||0)+1);parent[root(f[i])]=root(f[(i+1)%3])}}
  const skin=(bones,k)=>{const p=q(k),o=[0,0,0];for(let j=0;j<4;j++){const w=b.weights[4*k+j],c=b.joints[4*k+j]*16;if(w)for(let r=0;r<3;r++)o[r]+=w*(bones[c+r]*p[0]+bones[c+4+r]*p[1]+bones[c+8+r]*p[2]+bones[c+12+r])}return o};
  const staff=[...used].filter(k=>{const [x,y,z]=q(k);return y<.3&&x<-.19&&z>.09}),orb=[...used].filter(k=>{const [x,y,z]=q(k);return y>.68&&x<-.24&&z>.13});
  // Straight lines on the surface, to see how far any part is pulled out of shape.
  const long=b=>{let worst=0;for(const e of edges.keys()){const [i,j]=e.split(',').map(Number),A=q(i),B=q(j),c=skin(b,i),d=skin(b,j);const was=Math.hypot(...A.map((v,r)=>v-B[r])),now=Math.hypot(...c.map((v,r)=>v-d[r]));worst=Math.max(worst,now-was)}return worst};
  return {pieces:new Set([...used].map(root)).size,twins:[...faces.values()].filter(v=>v>1).length,open:[...edges.values()].filter(v=>v===1).length,q,skin,staff,orb,used:[...used],long}
 })()`)
 assert.equal(run('R.pieces'),1,'Something is floating loose');assert.equal(run('R.twins'),0);assert.equal(run('R.open'),0)
 run("globalThis.crown=(more={})=>Object.assign(fighter('cuddlecrown',1),{x:0,z:0,y:0,yaw:0},more)")
 // Standing still, the staff rests on the ground beside his feet.
 for(const t of [0,.6,1.2,1.9,2.7]){const low=run(`Math.min(...R.staff.map(k=>R.skin(bendLegs(crown(),pose(crown(),${t})),k)[1]))`);assert(Math.abs(low)<.02,'staff at '+low)}
 const at=(set,more)=>run(`(()=>{const b=bendLegs(crown(${more}),pose(crown(${more}),1));return Math.min(...R.${set}.map(k=>R.skin(b,k)[1]))})()`)
 // The warning lifts the staff clear of the ground. The pulse brings it back down.
 assert(at('staff','{tell:1}')>.08,'raised '+at('staff','{tell:1}'));assert(at('orb','{tell:1}')>at('orb','{}')+.08);assert(Math.abs(at('staff','{wave:.4}'))<.05,'struck '+at('staff','{wave:.4}'))
 // Walking, one foot is always on the ground and neither sinks in.
 for(let i=0;i<16;i++){const low=run(`(()=>{const c=crown({motion:1,tread:1,phase:${i}*tau/16}),b=bendLegs(c,pose(c,1));return Math.min(...R.used.filter(k=>{const [x,y]=R.q(k);return y<.03&&x>-.19}).map(k=>R.skin(b,k)[1]))})()`);assert(low>-.03&&low<.02,'step '+i+' at '+low)}
 // No move pulls his skin, wings or fingers out of shape.
 const stretch={rest:'bendLegs(crown(),pose(crown(),1))',walk:'bendLegs(crown({motion:1,phase:.6}),pose(crown({motion:1,phase:.6}),1))',raise:'bendLegs(crown({tell:1}),pose(crown({tell:1}),1))'}
 for(let i=0;i<3;i++)stretch['strike'+i]=`(()=>{const b=pose(crown(),1);for(const [j,x,y,z] of strikeMoves.cuddlecrown[${i}].move(1,.3).limbs)swingLimb('cuddlecrown',b,j,x,y,z,1);return bendLegs(crown({attack:.23*.7,move:0,combo:${i}}),b)})()`
 const pulled=Object.fromEntries(Object.entries(stretch).map(([k,v])=>[k,+run(`R.long(${v})`).toFixed(3)]));for(const [k,v] of Object.entries(pulled))assert(v<.11,k+' stretches '+v)
 // The listed reach matches how far each strike really goes.
 const reach=run(`strikeMoves.cuddlecrown.map(m=>{const b=pose(crown(),1),q=m.move(1,.3);for(const [j,x,y,z,s] of q.limbs)swingLimb('cuddlecrown',b,j,x,y,z,s);const o=bendLegs(crown({attack:.23*.7,move:0,combo:strikeMoves.cuddlecrown.indexOf(m)}),bodyMotion(b,0,1,q.spin||[0,0,0],{...q,shift:0}));return Math.max(...R.used.map(k=>R.skin(o,k)[2]))})`)
 console.log([...reach],pulled);reach.forEach((v,i)=>assert(Math.abs(v-run('moveReach.strike.cuddlecrown')[i])<.03,'reach '+i+' '+v))
 console.log('Crown Regent: one clean piece, staff planted, raised and struck, wings and legs in shape, reach passed')
})().catch(e=>{console.error(e);process.exit(1)})
