// Conversations: words type out, the first press only finishes the line, poses stay sound,
// everyone has a face, the camera sees both people, and reduced motion keeps still.
const fs=require('fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const page=fs.readFileSync(__dirname+'/DunPals.html','utf8'),js=page.split('<script>')[1].split('</script>')[0]
assert(page.includes(fs.readFileSync(__dirname+'/talking.js','utf8')),'talking.js is not in the built page')
const graphics=new Proxy({},{get:(_,key)=>key==="createLinearGradient"?()=>({addColorStop(){}}):()=>true}),elements={}
// Just enough page to hold a paragraph of text.
class Bit{constructor(v){this.nodeValue=v}replaceWith(...n){box.kids.splice(box.kids.indexOf(this),1,...n)}}
const box={kids:[]},textOf=()=>box.kids.map(k=>k.nodeValue??k.textContent).join(''),saidText=()=>box.kids.filter(k=>k.className!=='unsaid').map(k=>k.nodeValue??k.textContent).join('')
const classes=new Set()
const get=id=>elements[id]??=id==='talk'?{style:{},hidden:true,html:'',classList:{add:k=>classes.add(k),remove:k=>classes.delete(k)},
 set innerHTML(v){this.html=v;const p=v.match(/<p>([\s\S]*)<\/p><div class="talkActions">/)?.[1]??'';box.kids=p.split(/<[^>]+>/).filter(Boolean).map(t=>new Bit(t))},get innerHTML(){return this.html},
 querySelector:s=>s==='p'?box:{focus(){}}}:{style:{},hidden:true,getContext:()=>graphics,blur(){},add(){},value:'shadowpuff'}
let tick
const context=vm.createContext({document:{getElementById:get,
  createTreeWalker:b=>{const list=b.kids.slice();let i=-1;return {nextNode(){return ++i<list.length},get currentNode(){return list[i]}}}},
 innerWidth:1400,innerHeight:800,Image:class{async decode(){}},Option:class{},atob,localStorage:{getItem(){return null},setItem(){}},requestAnimationFrame:f=>tick=f})
context.Date=class extends Date{constructor(...args){super(...(args.length?args:[2026,11,15]))}}
;(async()=>{
 await vm.runInContext(js,context)
 tick(10);get('confirmTrainer').onclick();get('tour').onclick();get('skipStory').onclick();get('advance').onclick();tick(25)
 const run=code=>vm.runInContext(code,context),press=code=>run("onkeydown({code:'"+code+"',preventDefault(){}})")
 run('cam.classic=false;reduceMotion=false')
 // The page can make spans from here on. Start-up runs without them, like the other checks.
 run('document').createElement=()=>({style:{},textContent:'',className:''})
 // Moods follow the words, and a title such as Mr. does not end a sentence.
 const mood=(s,quiz=false)=>run('moodOf('+JSON.stringify(s)+','+quiz+')')
 assert.equal(mood('Not yet. Count again.'),'gentle');assert.equal(mood('Will you help?'),'ask');assert.equal(mood('How many mugs?',true),'think')
 assert.equal(mood('The pump runs!'),'cheer');assert.equal(mood('Thank you for the help.'),'heart');assert.equal(mood('Follow the west path.'),'point')
 assert.equal(run("sentencesOf('Ask Mr. Cam. He knows! Right?').length"),3)
 // Every person who talks, and every trainer, has a measured face and a finite pose for every mood.
 for(const id of ['Nia','Seller','Apprentice','Astronomer','Attendant','Noelle','Nick','Holly','Otto','hanaStride','kaiStride','leoStride','mayaStride','soraStride','zuriStride'])
  assert(run('studioAssets.'+id+'.face?.skin.length===3'),id+' has no face')
 for(const id of Object.keys(run('manners'))){
  const rest=run("armPose(studioAssets."+id+",1,{arms:[null,null]})")
  for(const m of Object.keys(run('poseBook'))){
   const pose=run("armPose(studioAssets."+id+",1,moodPose('"+m+"',.4,1,mannerOf('"+id+"').hand))")
   assert(pose.length===256&&pose.every(Number.isFinite),id+' '+m)
   // Feet never slide while the hands talk.
   for(const foot of [9,15])for(let i=0;i<16;i++)assert(Math.abs(pose[foot*16+i]-rest[foot*16+i])<1e-5,id+' '+m+' moved a foot')
  }
 }
 // Mouths are drawings that swap. The same one never shows twice running, and only people who talk have one.
 for(const id of ['mentor','Nia','Seller','Apprentice','Astronomer','Attendant','Noelle','Nick','Holly','Otto']){
  const f=run('studioAssets.'+id+'.face');assert(f.mouth.length===3&&f.box.length===3&&f.lip.length===4&&f.patch.startsWith('iVBOR'),id+' mouth')
  assert(f.box[1]>f.mouth[1]&&Math.abs(f.box[0]-f.mouth[0])<f.box[2],id+' skin covers the resting mouth')
 }
 let last='shut';for(const c of 'Three stars fell, and now travelers lose their way! Mmm, bubble.'){const next=run('mouthFor('+JSON.stringify(c)+",'"+last+"',false)");assert(next!==last&&run("'"+next+"' in mouthShapes"),c);last=next}
 assert(run("Object.values(mouthShapes).every(m=>m[1]+m[2]<.012)"),'mouths stay small')
 // One conversation, start to finish.
 const nia="people.find(p=>p.id==='Nia')"
 run("Object.assign(team[0],{x:"+nia+".x+1.2,z:"+nia+".z+.6});view(0);meet("+nia+")")
 const full=textOf();assert(full.length>30&&run('typing()')&&classes.has('typing'));assert.equal(saidText(),'')
 const spot=run('JSON.stringify([team[0].x,team[0].z])')
 run('talkFrame(.05);talkFrame(.05);talkFrame(.05);talkFrame(.05)')
 assert(saidText().length>5&&saidText().length<full.length);assert.equal(textOf(),full,'the box must never change size')
 assert(run('line.voice')>.05,'the mouth moves while words appear')
 press('Digit1');assert(run('speaking&&!typing()'),'the first press only shows the rest');assert.equal(saidText(),full);assert(!classes.has('typing'))
 assert.equal(textOf(),full);for(let i=0;i<20;i++)run('talkFrame(.05)')
 assert.equal(run('line.voice'),0,'the mouth closes when the words stop')
 assert.equal(run('line.mouth'),'shut')
 assert.equal(run('JSON.stringify([team[0].x,team[0].z])'),spot,'nobody walks during a conversation')
 press('Digit1');assert(run('speaking&&typing()'),'the second press answers')
 press('Escape');assert(run('!speaking&&line===null&&!conversationFocus'),'Escape always leaves at once')
 // The longest line still finishes in three seconds.
 run("Object.assign(team[0],{x:"+nia+".x+1.2,z:"+nia+".z+.6});talk('Nia','"+'word '.repeat(80)+".',[])")
 for(let i=0;i<60;i++)run('talkFrame(.05)');assert(run('!typing()'));run('closeTalk()')
 // Both people are in the picture from any side, on wide screens, and the speaker's face clears the box.
 for(const [w,h] of [[1366,768],[1024,768],[768,1024],[844,390]])assert(run(`(()=>{
  const saved={width,height};width=${w};height=${h};
  try{for(const p of [...people,camGuide,otto])for(let k=0;k<8;k++){
   const a=team[0];a.x=p.x+1.3*S(k*tau/8);a.z=p.z+1.3*C(k*tau/8);
   if(p===otto&&a.z<p.z)continue;
   speaker=people.includes(p)?p:null;frameConversation(p.npc||'Otto',1);
   if(conversationFocus?.close===undefined)return 'no close view '+(p.npc||p.id);
   const [x,y]=project(p.x,p.z,marketHeight(p.x,p.z)+(p.h||1.58)*.85),[ax]=project(a.x,a.z,marketHeight(a.x,a.z)+1.1);
   const good=x>width*.1&&x<width*.9&&y>height*.04&&y<height*.5&&(width<height||ax>-width*.05&&ax<width*1.05)&&Math.abs(ax-x)>unit*.3;
   speaker=null;closeTalk();if(!good)return [p.npc,k,x/width,y/height,ax/width].join()
  }return true}finally{Object.assign({},saved);width=saved.width;height=saved.height}
 })()`)===true,w+'x'+h)
 // The Pal waits farther from the camera than the trainer, so it never fills the picture.
 assert(run("(()=>{width=1366;height=768;const a=team[0];for(const p of hosts.filter(p=>favors[p.id]))for(const [x,z] of [[.9,1.3],[-1,1.1]]){a.x=p.x+x;a.z=p.z+z;meet(p);const m=talkMark(a),near=(m.x-a.x)*cam.s+(m.z-a.z)*cam.c;speaker=null;closeTalk();if(!(near<=-.25))return false}return true})()"),'the Pal stays behind the trainer')
 // A note lasts real seconds even when game time runs behind.
 run("say('Note',4)");const gap=run('until-clock');run("{newPlace();loadFor='';paused=false;loadingScene=false;const t=last;frame(t+300)}");assert(run('until-clock')<gap-.25,'a note follows real time')
 // Signs never slide under the goal card.
 run("cardsAt=last;cardPlaces=[{left:30,top:20,right:370,bottom:158,width:340}]");assert(run('underCard(385,128,74)'));assert(!run('underCard(600,128,74)'))
 // Reduced motion: whole line at once, no clock, no waiting for a second press.
 run("reduceMotion=true;Object.assign(team[0],{x:"+nia+".x+1.2,z:"+nia+".z+.6});meet("+nia+")")
 assert(run('!typing()&&line===null'));assert.equal(saidText(),textOf())
 const before=run('clock');run('talkFrame(.05)');assert.equal(run('clock'),before)
 press('Digit1');assert(run('speaking||conversationFocus===null'))
 console.log('Typing, skip, moods, faces, planted feet, framing and reduced motion passed')
})().catch(e=>{console.error(e);process.exit(1)})
