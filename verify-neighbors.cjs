// Every named Pal belongs to a person, stands with them, and never speaks.
const fs=require('fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const js=require('./page.cjs').page().split('<script>')[1].split('</script>')[0]
const graphics=new Proxy({},{get:(_,key)=>key==='createLinearGradient'?()=>({addColorStop(){}}):()=>true}),elements={}
const get=id=>elements[id]??={style:{},hidden:true,getContext:()=>graphics,blur(){},add(){},value:'shadowpuff'}
let tick
const context=vm.createContext({document:{getElementById:get},innerWidth:1400,innerHeight:800,Image:class{async decode(){}},Option:class{},atob,localStorage:{getItem(){return null},setItem(){}},requestAnimationFrame:f=>tick=f})
;(async()=>{
 await vm.runInContext(js,context)
 tick(10);get('confirmTrainer').onclick();get('tour').onclick();get('skipStory').onclick();get('advance').onclick();tick(25)
 const run=code=>vm.runInContext(code,context)
 const pals=[...run('keepers.map(p=>p.npc)'),...run('Object.values(names)'),'Cog','Courier']
 // Record the name on every conversation from here on.
 run("globalThis.said=[];{const real=talk;talk=function(who,line,...rest){said.push([who,line]);return real(who,line,...rest)}}")
 for(const i of [0,1,2,3,4]){
  assert(run('distance(hosts['+i+'],keepers['+i+'])<=1.2'),'Pal '+i+' is not beside their person')
  // Pressing E at the Pal starts a conversation with the person.
  run('Object.assign(team[0],{x:keepers['+i+'].x,z:keepers['+i+'].z,y:0})')
  const verb=run('interaction(team[0]).verb');assert.equal(verb,'Talk to '+run('hosts['+i+'].npc'))
  run('interact()');assert(run('speaking&&(speaker||conversationFocus.p)===hosts['+i+']'));run('closeTalk()')
 }
 // Lyra keeps up with Mr. Cam through his whole day, on clear ground, and stays out of Nia's way.
 run("Object.assign(team[0],{x:0,z:-5.2});for(const k of ['pump','flow-tested','crew-friend'])progress.add(k)")
 const walk=JSON.parse(run(`(()=>{let far=0,near=9,nia=9,hits=0;for(let i=0;i<200*60;i++){step(1/60);clock+=1/60;const l=keepers[1],d=distance(l,camGuide);far=Math.max(far,d);near=Math.min(near,d);nia=Math.min(nia,distance(l,people[0]));if(!clearPath(l.x,l.z,.2)||!ground(l.x,l.z))hits++}return JSON.stringify({far,near,nia,hits})})()`))
 assert(walk.far<1.6&&walk.near>.6&&walk.nia>.7&&walk.hits===0,JSON.stringify(walk))
 // Play the campaign, both bosses, the Skykeeper greeting and the meadow duel.
 const at=q=>run('Object.assign(team[0],{x:'+q+'.x,z:'+q+'.z,y:0});step(1/60)')
 const hush=()=>{for(let n=0;n<6&&run('speaking');n++)run('answer(0)');run('if(speaking)closeTalk()')}
 at('meadowGuard');run('interact()');run('closeTalk()')
 for(const i of [0,2,3,4]){
  at('hosts['+i+']');run('interact()');run('closeTalk()');run('progress.add("find'+i+'0");progress.add("talk'+i+'")')
  at('hosts['+i+']');run('interact()')
  // With one relic home, the neighbor offers the other half of the job.
  assert(run('$("talk").innerHTML.includes(jobAsks['+i+'].half.split("PAL")[0])'),'No way back to the job '+i);run('closeTalk()')
  run('progress.add("lit'+i+'")')
 }
 for(const level of [1,2]){
  run('exploring||reset(true,true);introduceBoss('+level+')')
  assert(run("conversationFocus?.p===camGuide||speaker===camGuide"));run('closeTalk()')
 }
 run("skyBounce={};progress.add('sky-calm');trust=true;greetSky({id:'mistkitty',sky:2})");run('closeTalk()')
 const said=JSON.parse(run('JSON.stringify(said)'));assert(said.length>=17,'only '+said.length)
 for(const [who,line] of said){
  assert(!pals.includes(who),who+' speaks: '+line)
  assert(!new RegExp('(I’m|I am) ('+pals.join('|')+')').test(line),line)
 }
 // Banners never quote a Pal either, and the finale is told by a person.
 assert(!new RegExp("'("+pals.join('|')+") · ").test(js.replace(/palCaption[\s\S]{0,400}/,'')),'A Pal is quoted in a banner')
 assert(run("(ending={},endingMarkup())").includes('<b>Mr. Cam</b>'));run('ending=null')
 console.log('Seven named Pals belong to a person, and',said.length,'conversations are all spoken by people')
})().catch(e=>{console.error(e);process.exit(1)})
