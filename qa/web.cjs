// Run the deployed loader with real compressed packs and a stub GPU.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const html=fs.readFileSync('_site/index.html','utf8')
const script=html.split('<script>')[1].split('</script>')[0]
const graphics=new Proxy({},{get:(_,key)=>key==='createLinearGradient'?()=>({addColorStop(){}}):()=>true})
const elements={}, seen=new Set(), frames=[]
const get=id=>elements[id]??={style:{},hidden:true,getContext:()=>graphics,blur(){},add(){},setAttribute(){},value:'shadowpuff'}
let bytes=Buffer.byteLength(html)
const context=vm.createContext({
 document:{getElementById:get,createElement:()=>({getContext:()=>graphics,canPlayType:()=>''})},
 innerWidth:1400,innerHeight:800,Image:class{async decode(){
  if(this.src.startsWith('packs/'))assert(fs.existsSync('_site/'+this.src))
 }},Option:class{},atob,localStorage:{getItem(){return null},setItem(){}},
 requestAnimationFrame:f=>frames.push(f),addEventListener(){},performance,Response,DecompressionStream,
 async fetch(path){
  assert(!seen.has(path),path);seen.add(path)
  const file=fs.readFileSync('_site/'+path);bytes+=file.length
  return new Response(file)
 }
})
context.window=context
const run=code=>vm.runInContext(code,context)
async function render(){
 for(let i=0;i<5;i++){
  for(const f of frames.splice(0))f(performance.now())
  if(!run('loadingScene'))return
  const until=Date.now()+15000
  while(run('loadingScene')){
   assert(Date.now()<until&&get('bootRetry').hidden,'Scene load failed')
   await new Promise(resolve=>setTimeout(resolve,10))
  }
 }
 throw Error('Scene never settled')
}
;(async()=>{
 await run(script)
 assert(frames.length)
 await render()
 get('confirmTrainer').onclick();await render()
 get('tour').onclick();await render()
 get('advance').onclick();await render()
 get('advance').onclick();await render()
 get('quick').onclick();get('advance').onclick();await render()
 assert(run('exploring && detailEnabled'))
 console.log('First adventure',bytes,'bytes across',seen.size,'packs plus shell')
 assert(bytes<=20000000)
 assert(run('bundle.some(([,m])=>!m.texture)'))
 await run('prepareGame(bundle.filter(([,m])=>!m.texture))')
 assert(run('bundle.every(([,m])=>m.texture&&m.vao&&m.count>0)'))
 assert.equal(seen.size,run('bundle.length'))
 console.log('All web model packs decoded once')
})().catch(error=>{console.error(error);process.exitCode=1})
