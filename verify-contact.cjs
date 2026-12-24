// Check that fighters keep their own space and hits stop at the surface, without a GPU.
const fs=require('fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const js=fs.readFileSync(__dirname+'/DunPals.html','utf8').split('<script>')[1].split('</script>')[0]
const graphics=new Proxy({},{get:(_,key)=>key==='createLinearGradient'||key==='createRadialGradient'?()=>({addColorStop(){}}):()=>true}),elements={}
const get=id=>elements[id]??={style:{},hidden:true,getContext:()=>graphics,blur(){},add(){},value:'shadowpuff'}
let tick
const context=vm.createContext({document:{getElementById:get},innerWidth:1400,innerHeight:800,Image:class{async decode(){}},Option:class{},atob,localStorage:{getItem(){return null},setItem(){}},requestAnimationFrame:f=>tick=f})
;(async()=>{
 await vm.runInContext(js,context)
 tick(10);get('confirmTrainer').onclick();get('tour').onclick();get('skipStory').onclick();get('advance').onclick();tick(25)
 const run=code=>vm.runInContext(code,context)
 run("globalThis.tickDuel=s=>{for(let i=0;i<Math.round(s*60);i++){clock+=1/60;if(playing&&!holdHit(1/60))step(1/60);view(1/60)}}")
 run("globalThis.ready=(id,rival,level=0)=>{level?beginBoss(level):reset(true);keys.clear();clock=50;const lives=team[0].lives;team[0]=fighter(id,0);if(!level)team[1]=fighter(rival,1);Object.assign(team[0],{lives,x:-1.4,z:.6,charge:20});Object.assign(team[1],{x:.8,z:.6,cd:99,rehearsal:false});if(level)warning=99;view(.016)}")
 const ids=run('Object.keys(names)');assert(ids.every(id=>run(`bodyFront['${id}']>.3&&moveReach.strike['${id}'].length>=strikeMoves['${id}'].length&&moveReach.special['${id}']>0&&moveReach.finish['${id}']>0`)))
 for(const a of ids)for(const b of ids){
  // Walking straight into a rival never merges the bodies, and the room stays inside attack range.
  run(`ready('${a}','${b}');keys.add('KeyD');tickDuel(1)`);const d=run('distance(...team)'),gap=run('bodyGap(...team)');assert(d>gap-.22,`${a} ${b} ${d} ${gap}`);assert(gap<1.81)
  run('keys.clear();tickDuel(.4)');assert(run('distance(...team)-bodyGap(...team)')>-.03,a+' '+b)
  // Pressed together, no strike reaches far past the rival's front.
  run('strike(...team,0);tickDuel(.05)');const past=run("(()=>{const [p,q]=team;return (moveReach.strike[p.id][p.combo]+contactShift(p,2.2,moveReach.strike[p.id][p.combo],.42))*2.2-(distance(p,q)-frontOf(q))})()");assert(past<.45,`${a} into ${b} by ${past}`)
 }
 // From full range the Pal still steps in to connect.
 run("ready('cogcritter','slimebun');Object.assign(team[0],{x:-1.6});strike(...team,0)");assert(run("contactShift(team[0],2.2,moveReach.strike.cogcritter[0],.42)")>.1)
 // Rivals still close in and attack, even the two longest Pals.
 run("ready('gemmuncher','bonepup');Object.assign(team[1],{x:4,cd:0});tickDuel(3)");assert(run('team[0].hp')>0)
 // Special moves leave room too.
 run("ready('mistkitty','bonepup');strike(...team,1)");assert(run('team[0].x>team[1].x&&distance(...team)>=bodyGap(...team)'))
 run("ready('puddleimp','flufflelgolem');strike(...team,1);tickDuel(1)");assert(run('distance(...team)-bodyGap(...team)')>-.12)
 for(const level of [1,2]){run(`ready('bonepup','',${level});keys.add('KeyD');tickDuel(1);keys.clear();tickDuel(.4)`);assert(run('distance(...team)-bodyGap(...team)')>-.05)}
 // Standing still at the edge, or in the same spot, never shoves anyone off or breaks.
 for(let i=0;i<24;i++){run(`ready('gemmuncher','runturtle');(()=>{const w=${i}*tau/24;let r=1;while(ground((r+.1)*C(w),(r+.1)*S(w))&&clearPath((r+.1)*C(w),(r+.1)*S(w),bodyRadius)&&r<6.5)r+=.1;for(const p of team)Object.assign(p,{x:r*C(w)-(p.side?0:.3*C(w)),z:r*S(w)-(p.side?0:.3*S(w))})})();for(let j=0;j<60;j++)keepApart(1/60)`);assert(run('team.every(p=>ground(p.x,p.z)&&clearPath(p.x,p.z,bodyRadius))'))}
 run("ready('bonepup','bonepup');Object.assign(team[1],{x:team[0].x,z:team[0].z});for(let j=0;j<60;j++)keepApart(1/60)");assert(run('Number.isFinite(team[0].x)&&distance(...team)>1.6'))
 // Jumping well above a rival is left alone, and so is adventure.
 run("ready('bonepup','bonepup');Object.assign(team[0],{x:.7,y:2.5});keepApart(1/60)");assert.equal(run('team[0].x'),.7)
 console.log('Body room, contact depth, rival attacks, specials, bosses and edges passed')
})().catch(e=>{console.error(e);process.exit(1)})
