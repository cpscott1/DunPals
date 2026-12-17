// Exercise UI logic with lightweight DOM and graphics stubs. No GPU required.
const fs=require('fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const js=fs.readFileSync(__dirname+'/DunPals.html','utf8').split('<script>')[1].split('</script>')[0];
const graphics=new Proxy({},{get:(_,key)=>context[String(key)+"Trace"]|| (key==="createLinearGradient"?()=>({addColorStop(){}}):()=>true)}),elements={}
const get=id=>elements[id]??={style:{},hidden:true,getContext:()=>graphics,blur(){},options:[],add(o){this.options.push(o)},value:'shadowpuff'}
let tick,persisted
const context=vm.createContext({matchMedia:()=>({get matches(){return !!context.reduced}}),document:{getElementById:get},innerWidth:1400,innerHeight:800,Image:class{async decode(){}},Option:class{constructor(text,value){this.value=value}},atob,localStorage:{getItem(){return persisted||null},setItem(k,v){persisted=v}},requestAnimationFrame:f=>tick=f})
;(async()=>{
 await vm.runInContext(js,context)
 assert(tick,get('msg').textContent);tick(10)
 const run=code=>vm.runInContext(code,context)
 const click=id=>get(id).onclick()
 click('confirmTrainer')
 run("reset(true,true);globalThis.events=[];gameSound=(...args)=>events.push(args);Object.assign(team[0],{x:5.32,z:1.65,y:0})")
 assert(run("clearPath(team[0].x,team[0].z,bodyRadius)&&interaction(team[0])?.chest"))
 run("interact();interact()")
 assert.equal(run("events.filter(e=>e[0]==='chest').length"),1)
 assert.equal(run("beaconCharge()"),5)
 run("mark('find00');mark('find00');mark('lit0');mark('lit0')")
 for(const kind of ['item','quest'])assert.equal(run("events.filter(e=>e[0]==='"+kind+"').length"),1)
 console.log('Chest access, single reward, item and quest cues passed')
})().catch(e=>{console.error(e);process.exitCode=1})

const audio={document:{createElement:()=>({})}}
vm.runInNewContext(fs.readFileSync('music/dunpals_audio_manager.js','utf8'),audio)
for(const cue of ['classroom','bloomfall','title_theme','emberwatch','battle_mix']){
 const samples=Float32Array.from({length:8000},(_,i)=>Math.sin(i*.01))
 const buffer={length:samples.length,sampleRate:1000,numberOfChannels:1,getChannelData:()=>samples}
 const manager=audio.DunPalsAudio
 manager.blendSeam(buffer,cue)
 const offset=Math.round(manager.loopOffsets.get(buffer)*1000)
 assert(offset>0&&Math.abs(samples.at(-1)-samples[offset])<.011)
}
console.log('Loop continuity passed')
assert.equal(audio.DunPalsAudio.prefs.footsteps,0)
const lesson=new Float32Array(30328).fill(.25,0,1200)
const buf={length:lesson.length,sampleRate:1000,numberOfChannels:1,getChannelData:()=>lesson}
audio.DunPalsAudio.blendSeam(buf,'classroom')
assert.equal(audio.DunPalsAudio.loopEnds.get(buf),26.1)
assert.equal(lesson[26099],.25)
console.log('Silent footsteps default and shorter classroom tail passed')
for(const rate of [16000,44100,48000]){
 const channels=[1,-1].map(v=>new Float32Array(Math.round(rate*30.772)).fill(v))
 const menu={sampleRate:rate,length:channels[0].length,numberOfChannels:2,getChannelData:i=>channels[i]}
 const mgr=audio.DunPalsAudio
 mgr.blendSeam(menu,'menu_horizon')
 const end=Math.round(mgr.loopEnds.get(menu)*rate)
 assert.equal(end,Math.round(29.65*rate))
 assert.equal(mgr.loopOffsets.get(menu)||0,0)
 for(const x of channels){
  assert.equal(Math.abs(x[end-1])+Math.abs(x[0]),0)
  assert.equal(Math.abs(x[rate*27]),1)
  assert(Math.abs(Math.abs(x[end-1-rate])-.5)<1e-6)
 }
}
console.log('Stereo menu release and restart passed at three sample rates')
// Each loop returns to the same beat at browser and desktop sample rates.
for(const rate of [44100,48000]){
 const cycles={battle_mix:28,boss_cuddle_crown:3840/132,boss_moss_warden:30,
   frostveil:30,emberwatch:3120/110,bloomfall:2880/105,overworld_day:30,
   overworld_night:2400/84,astrarium:2640/90}
 for(const [id,seconds] of Object.entries(cycles)){
  const length=Math.round(rate*(id==='bloomfall'?29.57:30.772))
  const data=new Float32Array(length).fill(.2)
  data.fill(-.3,Math.round(rate*4))
  const b={sampleRate:rate,length,numberOfChannels:1,getChannelData:()=>data}
  const m=audio.DunPalsAudio
  m.blendSeam(b,id)
  const start=Math.round(m.loopOffsets.get(b)*rate),end=Math.round(m.loopEnds.get(b)*rate)
  assert(start>0&&end<=length&&end-start===Math.round(seconds*rate),id)
  assert.equal(data[end-1],data[start],id)
 }
}
console.log('Nine regional and combat loop periods and seams passed at 44.1 and 48 kHz')
