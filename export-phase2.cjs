// Export corrected model geometry and synchronized wing keys from the built game.
const fs=require('node:fs'),assert=require('node:assert/strict');
const src=fs.readFileSync(__dirname+'/DunPals.html','utf8').split('<script>')[1];
const data=JSON.parse(src.split('const data=')[1].split(';\n')[0]);
const {bindRig,wingRoots,wingAngles}=new Function(src.slice(src.indexOf('const rigs='),src.indexOf('async function load'))+';return {bindRig,wingRoots,wingAngles}')();
function exportModel(id,name){
 const m=data[id],wing=id==='shadowpuff';
 const [pos,norm,uv,indices]=m.mesh.map((b,i)=>new (i===3?Uint32Array:Float32Array)(Uint8Array.from(Buffer.from(b,'base64')).buffer));
 const {joints,center,h}=bindRig(id,m,pos);
 const d={asset:{version:'2.0',generator:'DunPals Phase 2'},scene:0,scenes:[{nodes:[]}],nodes:[],meshes:[],bufferViews:[],accessors:[],textures:[{source:0}],materials:[{name:'Original colors',doubleSided:true,pbrMetallicRoughness:{baseColorTexture:{index:0},metallicFactor:0,roughnessFactor:.8}}]};
 if(!wing)d.materials.push({name:'Graphite key',doubleSided:true,pbrMetallicRoughness:{baseColorFactor:[.15,.16,.19,1],metallicFactor:.35,roughnessFactor:.48}});
 let chunks=[],offset=0;
 function view(buf){
  const i=d.bufferViews.push({buffer:0,byteOffset:offset,byteLength:buf.length})-1;
  const pad=(4-buf.length%4)%4;chunks.push(buf,Buffer.alloc(pad));offset+=buf.length+pad;return i
 }
 function acc(values,width,index=false){
  const a=index?new Uint16Array(values):new Float32Array(values);
  const rec={bufferView:view(Buffer.from(a.buffer)),componentType:index?5123:5126,count:a.length/width,type:['','SCALAR','VEC2','VEC3','VEC4'][width]};
  if(width===3||width===1){
   rec.min=Array(width).fill(Infinity);rec.max=Array(width).fill(-Infinity);
   a.forEach((v,k)=>{let j=k%width;rec.min[j]=Math.min(rec.min[j],v);rec.max[j]=Math.max(rec.max[j],v)})
  }
  return d.accessors.push(rec)-1
 }
 const [prefix,bytes]=m.tex.split(',');
 d.images=[{mimeType:prefix.slice(5,-7),bufferView:view(Buffer.from(bytes,'base64'))}];
 const part=k=>wing?joints[4*k]:Number(uv[k*2]<-1);
 const labels=wing?['Shadow Puff','Wing L','Wing R']:['Cog Critter','Windup Key'];
 for(let j=0;j<labels.length;j++){
  let P=[],N=[],U=[],I=[],seen=new Map();
  const pivot=wing&&j?wingRoots[j-1].map((v,k)=>center[k]+v*h):[0,0,0];
  for(let k=0;k<indices.length;k+=3){
   const group=part(indices[k]);assert.equal(part(indices[k+1]),group);assert.equal(part(indices[k+2]),group);
   if(group!==j)continue;
   for(const i of indices.subarray(k,k+3)){
    if(!seen.has(i)){
     seen.set(i,seen.size);
     for(let z=0;z<3;z++){P.push(pos[3*i+z]-pivot[z]);N.push(norm[3*i+z])}
     U.push(uv[2*i],uv[2*i+1])
    }
    I.push(seen.get(i))
   }
  }
  assert(I.length>0&&seen.size<65535);
  const attributes={POSITION:acc(P,3),NORMAL:acc(N,3)};
  if(wing||!j)attributes.TEXCOORD_0=acc(U,2);
  d.meshes.push({name:labels[j],primitives:[{attributes,indices:acc(I,1,true),material:wing?0:j}]});
  d.nodes.push({mesh:j,name:labels[j],translation:pivot});
  if(j===0)d.scenes[0].nodes.push(0);
  else (d.nodes[0].children??=[]).push(j);
  console.log(labels[j],I.length/3,'triangles')
 }
 if(wing){
  const times=Array.from({length:49},(_,i)=>i/48),input=acc(times,1),anim={name:'Hover',channels:[],samplers:[]};
  for(let s=0;s<2;s++){
   const rotations=times.flatMap(t=>{
    const [y,z]=wingAngles(s,t).map(v=>v/2),C=Math.cos,S=Math.sin;
    return [-S(z)*S(y),C(z)*S(y),S(z)*C(y),C(z)*C(y)]
   });
   assert.deepEqual(rotations.slice(0,4).map(Math.fround),rotations.slice(-4).map(Math.fround));
   anim.samplers.push({input,output:acc(rotations,4),interpolation:'LINEAR'});
   anim.channels.push({sampler:s,target:{node:s+1,path:'rotation'}})
  }
  d.animations=[anim]
 }
 d.buffers=[{byteLength:offset}];const json=Buffer.from(JSON.stringify(d)),pad=Buffer.alloc((4-json.length%4)%4,32);
 function words(...v){const b=Buffer.alloc(v.length*4);v.forEach((x,k)=>b.writeUInt32LE(x,k*4));return b}
 const l=json.length+pad.length;
 fs.writeFileSync(__dirname+'/'+name+'.glb',Buffer.concat([words(0x46546c67,2,28+l+offset,l,0x4e4f534a),json,pad,words(offset,0x004e4942),...chunks]))
}
exportModel('cogcritter','CogCritter-Phase2');exportModel('shadowpuff','ShadowPuff-Phase2');
