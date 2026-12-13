// Run with node verify-motion.cjs in the extracted folder. No network access.
const fs=require('node:fs'),assert=require('node:assert/strict');
const game=fs.readFileSync(__dirname+'/DunPals.html','utf8').split('<script>')[1].split('</script>')[0];
new Function(game);
const data=JSON.parse(game.split('const data=')[1].split(';\n')[0]);
const {pose,bindRig,rigs}=new Function(game.slice(game.indexOf('const rigs='),game.indexOf('async function load'))+';return {pose,bindRig,rigs}')();
assert.deepEqual(Object.keys(rigs).sort(),Object.keys(data).sort());
for(let [id,m] of Object.entries(data)){
 const points=new Float32Array(Uint8Array.from(Buffer.from(m.mesh[0],'base64')).buffer);
 const {weights,joints}=bindRig(id,m,points);
 assert(joints.every(j=>j>=0&&j<6&&Number.isInteger(j)));
 assert(weights.every(w=>w>=0&&w<=1));
 for(let i=0;i<weights.length;i+=4)assert(Math.abs(weights.slice(i,i+4).reduce((a,b)=>a+b,0)-1)<.00001);
 const rest={id,phase:0,motion:0,y:0,guard:false,hit:0,dodge:0,attack:0,range:2.5};
 for(let state of [{},{motion:.43},{motion:1},{y:2},{attack:.115},{attack:.115,range:4},{attack:.115,range:6},{hit:.16},{guard:true},{dodge:.11}]){
  for(let i=0;i<30;i++){
   const bones=pose({...rest,...state,phase:i*.25},i/30);
   assert(bones.length===96&&bones.every(Number.isFinite));
   for(let j=0;j<bones.length;j+=4)assert(Math.abs(bones[j+3]-(j%16===12?1:0))<.00001)
  }
 }
 console.log(id,points.length/3,'vertices verified, 300 pose samples passed')
}
