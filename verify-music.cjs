const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const c={lab:{active:false},$:()=>({hidden:true}),team:[{x:0,z:0}],trialState:false,exploring:true,clock:0,district:()=>c.zone,climate:()=>({day:c.day}),playing:true,boss:0}
const src=fs.readFileSync('DunPals.html','utf8')
vm.runInNewContext(src.slice(src.indexOf('function scoreCue()'),src.indexOf('const score=globalThis.DunPalsAudio')),c)
vm.runInNewContext(src.slice(src.indexOf('const QUIET_CUES'),src.indexOf('const DEFAULT_PREFS')),c)
c.day=1
for(const [zone,key] of ['bloomfall','overworld_day','emberwatch','astrarium','frostveil'].entries()){
 c.zone=zone;assert.equal(c.scoreCue(),key);assert(c.mixLevel(key)<=.27)
}
c.zone=1;c.day=0;assert.equal(c.scoreCue(),'overworld_night')
c.lab.active=true;assert.equal(c.scoreCue(),'classroom');assert.equal(c.mixLevel('classroom'),.2)
c.lab.active=false;c.exploring=false
for(const [boss,key] of ['battle_mix','boss_moss_warden','boss_cuddle_crown'].entries()){
 c.boss=boss;assert.equal(c.scoreCue(),key);assert.equal(c.mixLevel(key),.44)
}
console.log('Region, workshop, time, battle and boss cue routing and mix levels passed')
const param=()=>({setTargetAtTime(v){this.value=v}})
const bus={ac:{currentTime:1},master:param(),wind:param(),water:param(),gust:param(),rain:param(),leaves:param(),rumble:param(),last:-1,next:Infinity}
const cues=[]
Object.assign(c,{audioBus:bus,score:{prefs:{nature:.28,fieldMusic:0},playMusic:id=>cues.push(id),stopMusic:()=>cues.push(null),applyVolumes(){}},musicFocus:true,paused:false,speaking:false,musicEnabled:true,wantedCue:'menu_horizon',spring:{x:-4.58,z:4.58},S:Math.sin,exploring:true})
vm.runInNewContext(src.slice(src.indexOf('function soundLevel()'),src.indexOf("$('skyMode').onclick")),c)
vm.runInNewContext(src.slice(src.indexOf('const fieldScore='),src.indexOf('if(score){',src.indexOf('function updateScore()'))),c)
c.soundLevel();assert(bus.master.value>0);c.updateScore();assert.deepEqual(cues,[null])
Object.assign(c.team[0],c.spring);c.ambience({weather:3},1);assert(bus.water.value>0&&bus.rain.value>0)
c.team[0].x=22;bus.ac.currentTime++;c.ambience({weather:2},2)
assert(bus.rumble.value>0&&!bus.rain.value&&!bus.water.value)
c.lab.active=true;c.soundLevel();assert.equal(bus.master.value,0);c.updateScore();assert.equal(cues.at(-1),'classroom')
c.lab.active=false;c.exploring=false;c.boss=0;c.soundLevel();assert.equal(bus.master.value,0);c.updateScore();assert.equal(cues.at(-1),'battle_mix')
console.log('Nature distance, rain, lava, workshop and battle isolation passed')
c.exploring=true;c.zone=0;c.score.prefs.fieldMusic=1;c.score.ctx={currentTime:0}
const at=t=>{c.score.ctx.currentTime=t;c.updateScore()}
at(0);assert.equal(cues.at(-1),'bloomfall')
const count=cues.length
at(5);c.fieldMoment('item');at(6);c.zone=2;at(7);c.zone=0;at(8)
assert.equal(cues.length,count)
at(18);assert.equal(cues.at(-1),null)
at(31);c.fieldMoment('chest');at(31);assert.equal(cues.at(-1),'bloomfall')
at(39);assert.equal(cues.at(-1),null)
at(44);c.fieldMoment('quest');at(44);assert.equal(cues.at(-1),'bloomfall')
at(58);assert.equal(cues.at(-1),null)
c.zone=2;at(60);at(62);assert.equal(cues.at(-1),'emberwatch')
c.score.prefs.fieldMusic=2;c.zone=0;at(63);assert.equal(cues.at(-1),'bloomfall')
at(95);assert.equal(cues.at(-1),'bloomfall')
c.score.prefs.fieldMusic=0;at(96);assert.equal(cues.at(-1),null)
console.log('Arrival, crossing debounce, discovery, quest, continuous mode, fade and opt-out passed')

c.$=()=>({hidden:false})
assert.equal(c.scoreCue(),'menu_horizon')
c.updateScore()
assert.equal(cues.at(-1),'menu_horizon')
assert(c.mixLevel('menu_horizon')<c.mixLevel('title_theme'))
console.log('Beyond the Rift menu selection and gain passed')
