// Exercise UI logic with lightweight DOM and graphics stubs. No GPU required.
const fs=require('fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const js=fs.readFileSync(__dirname+'/DunPals.html','utf8').split('<script>')[1].split('</script>')[0];
const graphics=new Proxy({},{get:(_,key)=>key==="createLinearGradient"?()=>({addColorStop(){}}):()=>true}),elements={}
const get=id=>elements[id]??={style:{},hidden:true,getContext:()=>graphics,blur(){},add(){},value:'shadowpuff'}
let tick,persisted
const context=vm.createContext({document:{getElementById:get},innerWidth:1400,innerHeight:800,Image:class{async decode(){}},Option:class{},atob,localStorage:{getItem(){return persisted||null},setItem(k,v){persisted=v}},requestAnimationFrame:f=>tick=f})
;(async()=>{
 await vm.runInContext(js,context)
 assert(tick,get('msg').textContent);tick(10)
 const run=code=>vm.runInContext(code,context)
 const hit=act=>get('studio').onclick({target:{dataset:{act}}})
 const check=word=>assert(get('studio').innerHTML.includes(word),word+' missing in '+get('studio').innerHTML.slice(-250))
 const frames=n=>{for(let j=0;j<n;j++)run('lab.frame(.05)')}
 const play=seq=>{for(const a of seq)hit(a);hit('go');frames(80)}
 get('tour').onclick();tick(25)
 run("onkeydown({code:'KeyM'});keys.add('KeyW');for(let i=0;i<35;i++)step(1/60);keys.clear();if(!interaction(team[0])?.shop)throw Error('approach failed '+team[0].x+','+team[0].z);onkeydown({code:'KeyE'})")
 const entry=run('team[0].x')
 assert(run('lab.active'));frames(1);check('workshop floor')
 hit('inside');frames(1);check('workshop floor');hit('room3');check('workshop floor')
 hit('hatch');check('wind Cog');hit('demo');frames(40);check('Your turn');assert(!run("progress.has('vault1-0')"))
 hit('S');hit('single');frames(12);check('Clunk')
 play('SSS');check('Gate open');hit('next');check('Clunk');play('BSS');check('Guess Flag')
 hit('guess2');hit('go');frames(14);check('Clunk on command 1');hit('clear');play('SSB');check('prediction matched')
 hit('next');hit('guess1');play('');check('Clunk on command 2');hit('cut1');hit('single');frames(13);check('Next tile');hit('single');frames(15);check('Gate open')
 hit('next');check('Gate Trial');hit('guess4');play('SBSSSB');check('Workshop Pin');hit('save');hit('next');check('Lookahead');hit('leave')
 assert(run("!lab.active && team[0].x==="+entry+" && exploring && progress.has('vault1-rewards')"))
 get('workshop').onclick();frames(1);check('Clockwork Workshop');hit('inside');hit('room3');frames(1);check('Gate Trial')
 hit('recall');check('Plan restored');hit('peek');check('Preview ends on tile 5')
 const flags=JSON.parse(persisted).flags
 assert(flags.includes('vault1-rewards')&&flags.includes('lookahead3')&&flags.includes('savedPlan:3:SBSSSB'))
 const fresh=vm.createContext({...context,requestAnimationFrame:()=>{}})
 await vm.runInContext(js,fresh)
 get('workshop').onclick();hit('inside');check('2 Lookahead Ticks');hit('room3');hit('recall');check('Plan restored')
 console.log('Reward inventory and plan restored from fresh runtime')
 console.log('Travel, demo, prediction, debugging, trace, all four clears, rewards, return and replay passed')
})().catch(e=>{console.error(e);process.exitCode=1})
