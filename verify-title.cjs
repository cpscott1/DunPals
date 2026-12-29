// The title screen offers the adventure and Rift Rumble, and opens the Beacon Desk from the workshop.
const fs=require('fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const page=fs.readFileSync(__dirname+'/DunPals.html','utf8'),src=fs.readFileSync(__dirname+'/titlescreen.js','utf8');
assert(page.includes(src),'titlescreen.js is not in the built page');
const js=page.split('<script>')[1].split('</script>')[0];
const graphics=new Proxy({},{get:(_,key)=>key==='createLinearGradient'?()=>({addColorStop(){}}):()=>true}),elements={};
const get=id=>elements[id]??={id,style:{},hidden:true,attrs:{},getContext:()=>graphics,blur(){},add(){},setAttribute(k,v){this.attrs[k]=v},focus(){this.onfocus?.()},value:'shadowpuff'};
let tick;
const context=vm.createContext({document:{getElementById:get,createElement:()=>({getContext:()=>graphics,canPlayType:()=>''})},innerWidth:1366,innerHeight:768,Image:class{async decode(){}},Option:class{},atob,localStorage:{getItem(){return null},setItem(){}},requestAnimationFrame:f=>tick=f,addEventListener(){}});
context.window=context;
const run=code=>vm.runInContext(code,context),key=code=>context.onkeydown({code,preventDefault(){}});
let now=10;const frames=n=>{for(let i=0;i<n;i++)tick(now+=16)};
(async()=>{
 await vm.runInContext(js,context);
 // Names and order in the page itself.
 const menu=page.slice(page.indexOf('id="launchMenu"'),page.indexOf('id="opening"'));
 const at=['Start Adventure','Rift Rumble','Workshop<','The Signal Vault'].map(t=>menu.indexOf(t));
 assert(at.every((v,i)=>v>0&&(!i||v>at[i-1])),'menu names or order '+at);
 assert(!page.includes('Battle Arena'));
 assert(!menu.includes('Coming Soon'));
 frames(1);assert(!run('titleOn()'),'the trainer picker is not the title');
 get('confirmTrainer').onclick();frames(3);assert(run('titleOn()'));
 const scene=()=>get('home').attrs['data-scene'];
 // Down walks the list and wraps. Each button brings its own scene.
 for(const name of ['rumble','workshop','adventure']){key('ArrowDown');frames(2);assert.equal(scene(),name);assert.equal(run('titleScenes[titleScene].id'),name)}
 key('ArrowUp');frames(2);assert.equal(scene(),'workshop');
 // The workshop starts the opening story and remembers where to go. Leaving the story comes straight back.
 key('Enter');frames(2);assert(run("openingStep&&callWaiting&&!playing"),'the workshop did not start the adventure');
 key('Escape');frames(2);assert(run('titleOn()&&!paused'),'the title did not come back');get('tour').onclick();assert.equal(run('callWaiting'),null,'Start Adventure still leads to the workshop');key('Escape');frames(2);run('chooseTitle(2,true)');frames(2);
 // Only Rift Rumble changes the fighter with Left and Right.
 const pal=get('pick').value;key('ArrowRight');assert.equal(get('pick').value,pal);
 key('ArrowUp');frames(2);key('ArrowRight');assert.notEqual(get('pick').value,pal);key('ArrowLeft');assert.equal(get('pick').value,pal);
 assert.equal(run('titleCast().length'),2);assert(run('titleCast()[0].id===pick.value&&titleCast()[1].id!==pick.value'));
 // Posing never touches the real fighters.
 assert(run('team[0].x===0&&!team[0].titled&&!team[0].attack'));
 // Night belongs to the workshop scene, not to the game's own clock.
 run('chooseTitle(2)');frames(2);assert(run('climate(clock,1).day')<.2);
 run('chooseTitle(0)');frames(2);assert(run('climate(clock,1).day')>.9);assert.equal(run('env.time'),0);
 // Low quality rests on one picture, then wakes for a new choice.
 run('env.low=true');frames(2);const clock=run('clock');frames(20);assert.equal(run('clock'),clock);
 key('ArrowDown');frames(3);assert.equal(run('titleScenes[titleScene].id'),'rumble');run('env.low=false');
 // Both open modes still start.
 key('Enter');frames(2);assert(run('playing&&!exploring&&!titleOn()'),'Rift Rumble did not start');
 run('reset(false)');run('chooseTitle(0)');get('tour').onclick();assert.equal(run('openingStep'),'warning');assert(!run('titleOn()'));
 get('leaveStory').onclick();frames(2);assert(run('titleOn()'));
 console.log('Title screen checks passed')
})().catch(e=>{console.error(e);process.exitCode=1});
