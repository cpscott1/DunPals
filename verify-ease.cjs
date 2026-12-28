// A fighter knocked from one move into another must keep its shape, whichever way it turns.
const assert=require('node:assert'),fs=require('node:fs'),vm=require('node:vm')
const S=fs.readFileSync(__dirname+'/strikes.js','utf8'),i=S.indexOf('const poseCore='),j=S.indexOf('// When a fighter is knocked out of one move')
const context=vm.createContext({S:Math.sin,C:Math.cos,Math});vm.runInContext(S.slice(i,j)+';globalThis.turnBetween=turnBetween',context)
const spin=(axis,a)=>{const c=Math.cos(a),s=Math.sin(a);return axis==='y'?[c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]:axis==='x'?[1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]:[c,s,0,0, -s,c,0,0, 0,0,1,0, 0,0,0,1]}
let checked=0
for(const axis of ['x','y','z'])for(let a=-Math.PI;a<=Math.PI+.01;a+=Math.PI/8)for(let yaw=-Math.PI;yaw<=Math.PI+.01;yaw+=Math.PI/4)for(const k of [0,.25,.5,.75,1]){
 const from=spin(axis,a),to=spin('y',0),out=context.turnBetween([...from,...from],[...to,...to],yaw,k)
 assert(out.every(Number.isFinite),'not a number')
 for(let b=0;b<2;b++)for(const c of [0,4,8]){const L=Math.hypot(out[b*16+c],out[b*16+c+1],out[b*16+c+2]);assert(Math.abs(L-1)<1e-6,`squashed to ${L} (${axis} ${a} turn ${yaw} at ${k})`)}
 // It ends exactly on the new pose.
 if(k===1)out.forEach((v,n)=>assert(Math.abs(v-[...to,...to][n])<1e-6))
 checked++
}
console.log('ok a body keeps its full width between any two directions:',checked,'blends')
