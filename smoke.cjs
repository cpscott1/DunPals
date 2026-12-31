// Exercise UI logic with lightweight DOM and graphics stubs. No GPU required.
const fs=require('fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const js=fs.readFileSync(__dirname+'/DunPals.html','utf8').split('<script>')[1].split('</script>')[0];
const graphics=new Proxy({},{get:(_,key)=>key==="createLinearGradient"?()=>({addColorStop(){}}):()=>true}),elements={}
const get=id=>elements[id]??={style:{},hidden:true,getContext:()=>graphics,blur(){},add(){},setAttribute(){},value:'shadowpuff'}
let tick
const context=vm.createContext({document:{getElementById:get,createElement:()=>({getContext:()=>graphics,canPlayType:()=>''})},innerWidth:1400,innerHeight:800,Image:class{async decode(){}},Option:class{},atob,localStorage:{getItem(){return null},setItem(){}},requestAnimationFrame:f=>tick=f,addEventListener(){}})
context.window=context
;(async()=>{
 await vm.runInContext(js,context)
 assert(tick,get('msg').textContent);tick(10);get('confirmTrainer').onclick()
 assert(!get('home').hidden && get('tourLabel').textContent==='Start Adventure')
 const selected=get('pick').value
 get('nextPal').onclick();assert.notEqual(get('pick').value,selected)
 get('prevPal').onclick();assert.equal(get('pick').value,selected)
 get('prefs').onclick();assert(!get('tools').hidden);get('resume').onclick()
 get('tour').onclick()
 assert(!get('opening').hidden && get('palRoster').hidden)
 get('advance').onclick();get('advance').onclick()
 assert(!get('palRoster').hidden)
 get('gear').onclick();assert.equal(get('pick').value,'cogcritter')
 get('quick').onclick();get('advance').onclick();tick(20)
 assert(get('home').hidden && get('task').textContent==='Visit Mr. Cam’s Workshop')
 assert(!get('waypoint').hidden && get('hints').textContent.includes('Shift + WASD'))
 get('prefs').onclick();get('returnHome').onclick();assert(!get('home').hidden)
 get('tour').onclick();tick(21)
 const key=code=>{context.onkeydown({code,preventDefault(){}});context.onkeyup({code})}
 const run=code=>vm.runInContext(code,context)
 const world=get('world');world.setPointerCapture=()=>{}
 world.onpointerdown({button:0,clientX:0,clientY:0})
 world.onpointermove({clientX:Math.PI/.012,clientY:10});world.onpointerup()
 world.onwheel({deltaY:-100,preventDefault(){}})
 assert(run('cam.zoom<1 && cam.pitch>.48'))
 // The load screen holds the first moment of a new mode. The rest of this check is about play.
 tick(35);assert.equal(run('loadFor'),'mode');run("loadFor=''")
 context.onkeydown({code:'KeyW'});tick(36);context.onkeyup({code:'KeyW'})
 assert(run('team[0].x>0 && Math.abs(team[0].z)<.001'))
 key('KeyV');tick(40);assert(run('cam.classic && cam.dist===0'))
 key('KeyV');key('KeyR');tick(45);assert(run('cam.angle===0 && cam.zoom===1 && cam.dist>0'))
 key('KeyQ');assert(!get('journal').hidden);key('Escape');assert(get('journal').hidden);
 context.onkeydown({code:'KeyA'});for(let i=1;i<=908;i++)tick(45+16.667*i)
 context.onkeyup({code:'KeyA'});assert(get('region').textContent.includes('Bloomfall'))
 // Exercise controls with an in-memory audio graph while exploring. No speaker or GPU required.
 const parameter=()=>({value:0,setTargetAtTime(n){this.value=n},setValueAtTime(n){this.value=n},exponentialRampToValueAtTime(n){this.value=n},linearRampToValueAtTime(n){this.value=n}})
 const node=()=>({gain:parameter(),frequency:parameter(),Q:parameter(),connect(){return this},start(){},stop(){}})
 context.AudioContext=class {
  constructor(){this.sampleRate=48000;this.currentTime=1;this.destination={}}
  createBuffer(ch,n){return {getChannelData:()=>new Float32Array(n)}}
  createGain(){return node()}createOscillator(){return node()}createBiquadFilter(){return node()}createBufferSource(){return node()}
  async resume(){}
 }
 get('natureVol').value='40';get('natureVol').oninput()
 assert(run('audioBus.master.value>0'))
 for(let i=0;i<5;i++){
  for(let j=0;j<5;j++){
   assert(run('env.time')===i&&run('env.weather')===j)
   run('audioBus.ac.currentTime+=6;render()')
   if(j)assert.equal(run('climate(0,1).weather'),j+1)
   if(j===2)assert(run('audioBus.rain.value>0'))
   get('weatherMode').onclick()
  }
  get('skyMode').onclick()
 }
 for(let z=0;z<5;z++)run('audioBus.ac.currentTime+=6;ambience(climate(0,'+z+'),'+z+')')
 assert(run('climate(0,1).day===1&&climate(180,1).day===0&&climate(360,1).day===1'))
 assert(run('climate(0,4).weather===4 && climate(0,2).weather===2'))
 key('Escape');tick(16030);assert(run('audioBus.master.value===0'))
 key('Escape');tick(16046);assert(run('audioBus.master.value>0'))
 get('sound').onclick();assert(get('sound').textContent.includes('Adaptive'))
 get('sound').onclick();assert(get('sound').textContent.includes('Off'))
 get('sound').onclick();assert(get('sound').textContent.includes('Continuous'))
 get('natureVol').value='0';get('natureVol').oninput();assert(run('audioBus.master.value===0'))
 get('start').onclick();tick(16060);key('KeyK');tick(16076);assert(get('hud').innerHTML.includes('Dusk Veil'))
 assert(run(`(()=>{
 team[0].x=-6;team[1].x=6;team[1].y=3;
 for(let i=0;i<36;i++){
  cam.angle=i*tau/36;view(.016)
  for(const p of team)for(const h of [0,p.y+2.7]){
   const [x,y]=project(p.x,p.z,h)
   if(!(x>0&&x<width&&y>0&&y<height))return false
  }
 }
 return true
 })()`))
 get('quality').onclick();assert(run('env.low && world.width===width'));tick(16092)
 get('quality').onclick();assert(run('!env.low && world.width===width*1.5'))
 console.log('25 lighting/weather combinations, low effects and ambient audio controls passed with stubs')
 console.log('Camera controls and 36 duel angles passed')
 console.log('Menu, journal, west bridge walk, battle and special passed with stub graphics')
})().catch(e=>{console.error(e);process.exitCode=1})
