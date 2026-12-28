// Check that no strike pulls a fighter's skin out of shape, blows up a hand or foot, or drags a wing.
const assert=require('node:assert/strict'),fs=require('fs'),vm=require('node:vm');
const js=fs.readFileSync(__dirname+'/DunPals.html','utf8').split('<script>')[1].split('</script>')[0]
const graphics=new Proxy({},{get:(_,key)=>key==='createLinearGradient'||key==='createRadialGradient'?()=>({addColorStop(){}}):()=>true}),elements={}
const get=id=>elements[id]??={style:{},hidden:true,getContext:()=>graphics,blur(){},add(){},value:'shadowpuff'}
let tick
const context=vm.createContext({console,document:{getElementById:get},innerWidth:1400,innerHeight:800,Image:class{async decode(){}},Option:class{},atob,localStorage:{getItem(){return null},setItem(){}},requestAnimationFrame:f=>tick=f})
;(async()=>{
 await vm.runInContext(js,context);tick(10);const run=c=>vm.runInContext(c,context)
 const R=JSON.parse(run(`JSON.stringify((()=>{const out={};for(const id of Object.keys(names)){
  const m=data[id],P=new Float32Array(unpack(m.mesh[0]).buffer),raw=unpack(m.mesh[3]),I=m.indexBytes===2?new Uint16Array(raw.buffer):new Uint32Array(raw.buffer),b=bindRig(id,m,P),c0=Object.assign(fighter(id,0),{x:0,z:0,y:0,yaw:0});
  const q=k=>[0,1,2].map(i=>(P[3*k+i]-b.center[i])/b.h),skin=(B,k)=>{const p=q(k),o=[0,0,0];for(let j=0;j<4;j++){const w=b.weights[4*k+j],c=b.joints[4*k+j]*16;if(w)for(let r=0;r<3;r++)o[r]+=w*(B[c+r]*p[0]+B[c+4+r]*p[1]+B[c+8+r]*p[2]+B[c+12+r])}return o},gap=(a,c)=>Math.hypot(...a.map((v,r)=>v-c[r]));
  out[id]={pull:[],grow:0,wing:0};const rest=pose(c0,1);
  strikeMoves[id].forEach((mv,n)=>{const B=pose(c0,1);let grow=1;for(const [j,x,y,z,s] of mv.move(1,.4,c0).limbs||[]){const was=Math.hypot(B[j*16],B[j*16+1],B[j*16+2]);swingLimb(id,B,j,x,y,z,s);if(j<5&&rigs[id][0]!=='wing')grow=Math.max(grow,Math.hypot(B[j*16],B[j*16+1],B[j*16+2])/was)}
   out[id].grow=Math.max(out[id].grow,grow);bendLegs({...c0,attack:.23*.6,move:0,combo:n},B);
   // Swelling is checked above, so leave it out of the pull.
   let worst=0;for(let i=0;i<I.length;i+=3)for(let e=0;e<3;e++){const A=I[i+e],C2=I[i+(e+1)%3];worst=Math.max(worst,gap(skin(B,A),skin(B,C2))/1.15-gap(q(A),q(C2)))}out[id].pull.push(+worst.toFixed(3));
   if(id==='puddleimp')for(let k=0;k<P.length/3;k++){const [x,y,z]=q(k);if(z<-.13&&y>.4&&y<.5)out[id].wing=Math.max(out[id].wing,gap(skin(B,k),skin(rest,k)))}})
 }return out})())`))
 for(const [id,r] of Object.entries(R)){assert(Math.max(...r.pull)<.12,id+' skin pulled '+r.pull);assert(r.grow<1.5,id+' limb grows '+r.grow.toFixed(2));assert(r.wing<.05,id+' wing dragged '+r.wing.toFixed(2))}
 // A swipe crosses from one side to the other, and the pounce comes down on its paws.
 for(const id of ['runturtle','mistkitty']){const side=k=>run(`strikeMoves['${id}'][0].move(1,${k},Object.assign(fighter('${id}',0),{yaw:0})).limbs[0][2]`);assert(side(.12)*side(.45)<0,id+' does not sweep across')}
 // Her pounce ends at rest, so nothing pops when the settle is over, and it is done before the next strike can begin.
 const rest=JSON.parse(run(`JSON.stringify((()=>{const m=strikeMoves.mistkitty[1],q=m.move(0,1+m.after,null);return [q.tall-1,q.hop,q.shift,...q.spin,...q.waist,...q.limbs.flatMap(l=>[l[1],l[2],l[3],(l[4]??1)-1]),(1+m.after)*.23<=.39?0:1]})())`));assert(rest.every(v=>Math.abs(v)<.02),'pounce ends at '+rest)
 // Mist Kitty throws her head and shoulders into the swipe while her back end stays put.
 const turn=run(`(()=>{const at=(k,b)=>{const c=Object.assign(fighter('mistkitty',0),{yaw:0,attack:.23*(1-k),move:0,combo:0}),B=bendLegs(c,pose(c,1));return Math.atan2(B[b*16+8],B[b*16+10])};return [Math.abs(at(.14,6)-at(.45,6)),Math.abs(at(.14,0)-at(.45,0))]})()`);assert(turn[0]>.6&&turn[1]<.1,'body turn '+[...turn])
 console.log('Every strike by all eleven fighters keeps hands, feet and wings in shape')
})().catch(e=>{console.error(e);process.exit(1)})
