// Beacon Desk: the ticket bank, the medal rules, the daily board, the coin receipts and a whole shift by keyboard.
const fs=require('fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const page=fs.readFileSync(__dirname+'/DunPals.html','utf8'),bank=JSON.parse(fs.readFileSync(__dirname+'/content/ticket-rush.json','utf8'))
const js=page.split('<script>')[1].split('</script>')[0]
const graphics=new Proxy({},{get:(_,key)=>key==='createLinearGradient'?()=>({addColorStop(){}}):()=>true})
let tick
function boot(saved){
 const store=new Map(saved?[['dunpals.beacons.v3',saved]]:[]),elements={}
 const get=id=>elements[id]??={id,style:{},hidden:true,getContext:()=>graphics,blur(){},add(){},setAttribute(){},focus(){},value:'shadowpuff'}
 const context=vm.createContext({document:{getElementById:get,createElement:()=>({getContext:()=>graphics,canPlayType:()=>''})},innerWidth:1366,innerHeight:768,Image:class{async decode(){}},Option:class{},atob,localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},requestAnimationFrame:f=>tick=f,addEventListener(){}})
 context.window=context
 return {context,store,get,js:vm.runInContext(js,context),run:c=>vm.runInContext(c,context),key:code=>context.onkeydown({code,preventDefault(){}})}
}
;(async()=>{
 let g=boot();await g.js;const {run,key}=g;let now=10;const frames=n=>{for(let i=0;i<n;i++){run("loadFor=''");tick(now+=16)}}
 // Every ticket can be solved with the stamps on that desk, points at a clue, and fits the card.
 const shifts=run('JSON.parse(JSON.stringify(deskShifts))'),faces=run('Object.keys(deskFaces)')
 assert.equal(bank.length,36)
 for(const t of bank){
  assert(shifts[t.t].tools.includes(t.fix),t.say);assert(t.card[t.c],t.say);assert.equal(t.card.length,3)
  assert(faces.includes(t.w)||t.w[0]==='?',t.w);assert(t.good!==t.bad&&t.why)
  assert(!/[—–]/.test(JSON.stringify(t)),'dash in '+t.say);assert(Math.max(t.say.length,t.good.length,t.bad.length)<=95,'too long: '+t.say)
  for(const text of [t.why,...t.card.flat()])assert(text.split('|').length<=2&&text.split('|').every(Boolean),text)
 }
 // The longer reply must not give the answer away.
 const longer=bank.filter(t=>t.good.length>t.bad.length).length/bank.length;assert(longer>.35&&longer<.65,'longer reply is right '+longer)
 for(const k of Object.keys(shifts))for(let n=0;n<20;n++){const deal=run(`deskDeal('${k}').map(t=>t.fix)`);assert(deal.length>=8&&new Set(deal).size>=4,k)}
 // Medals need both care and accuracy, so stamping at random never earns one.
 for(const [c,s,m] of [[0,0,0],[2,2,0],[3,8,1],[3,20,0],[5,8,2],[7,8,3],[7,12,1],[9,10,3],[11,45,0]])assert.equal(run(`deskMedal(${c},${s})`),m,c+' of '+s)
 let lucky=0;for(let r=0;r<4000;r++){let c=0;for(let i=0;i<8;i++)c+=Math.random()<1/8;lucky+=run(`deskMedal(${c},8)`)>0}
 assert(lucky/4000<.10,'guessing earns medals '+lucky/4000)
 // The board changes by date alone, always with three different shifts, and every shift comes around.
 const seen=new Set();for(let d=1;d<=10;d++){const b=run(`deskBoard('2027-01-${String(d).padStart(2,'0')}')`);assert.equal(new Set(b).size,3);b.forEach(k=>seen.add(k))}
 assert.equal(seen.size,5);assert.deepEqual([...run("deskBoard('2027-03-14')")],[...run("deskBoard('2027-03-14')")])
 // A whole shift from the title with only the keyboard, without the clock.
 frames(1);g.get('confirmTrainer').onclick();frames(3);assert(run('titleOn()'));const before=run('coinBalance()')
 run('openDesk();deskSetting("calm",true)')
 const solve=(first=true)=>{const t=run('desk.ticket'),i=shifts[run('desk.kind')].tools.indexOf(t.fix);key('Digit'+(i+1));assert.equal(run('desk.phase'),'reply');key('Digit'+(run('desk.flip')===first?2:1));assert.equal(run('desk.phase'),'why')}
 key('Digit1');assert.equal(run('desk.view'),'shift')
 for(let i=0;i<8;i++){solve();assert.equal(run('desk.good'),true);key('Enter')}
 assert.equal(run('desk.view'),'result');assert.equal(run('desk.medal'),3);assert.equal(run('desk.pay'),50);assert.equal(run('coinBalance()'),before+50)
 // The same shift pays once a day. A practice shift never pays.
 run('startShift(desk.kind)');for(let i=0;i<8;i++){solve();key('Enter')}assert.equal(run('desk.pay'),0);assert.equal(run('coinBalance()'),before+50)
 run("startShift(Object.keys(deskShifts).find(k=>!deskBoard().includes(k)))");for(let i=0;i<8;i++){solve();key('Enter')}assert.equal(run('desk.medal'),3);assert.equal(run('desk.pay'),0)
 // Better medals pay the difference: bronze first, then gold.
 run('startShift(deskBoard()[1])')
 for(let i=0;i<8;i++){if(i<3)solve();else{const t=run('desk.ticket'),tools=shifts[run('desk.kind')].tools;key('Digit'+(tools.findIndex(x=>x!==t.fix)+1));assert.equal(run('desk.phase'),'why');assert.equal(run('desk.good'),false)}key('Enter')}
 assert.equal(run('desk.medal'),1);assert.equal(run('desk.pay'),15);assert(run('desk.missed.length')>=5)
 run('startShift(deskBoard()[1])');for(let i=0;i<8;i++){solve();key('Enter')}assert.equal(run('desk.pay'),35);assert.equal(run('coinBalance()'),before+100)
 // Fluffel Golem forgives one stamp per shift.
 run("pick.value='flufflelgolem';startShift('acc')");let t=run('desk.ticket');const wrong=()=>shifts.acc.tools.findIndex(x=>x!==run('desk.ticket').fix)+1
 key('Digit'+wrong());assert.equal(run('desk.phase'),'stamp');assert.equal(run('desk.served'),0);key('Digit'+wrong());assert.equal(run('desk.phase'),'why');run("pick.value='shadowpuff'")
 // The clock stops while the reason is on screen, and the shift ends when time is up.
 run('desk.calm=false;startShift("hw")');frames(60);const left=run('desk.left');assert(left<90&&left>88);solve();const held=run('desk.left');frames(60);assert.equal(run('desk.left'),held)
 key('Enter');run('desk.left=.01');frames(3);assert.equal(run('desk.view'),'shift','the last ticket may be finished');solve();key('Enter');assert.equal(run('desk.view'),'result')
 key('Escape');assert.equal(run('desk.view'),'board');key('Escape');assert(run('!desk&&titleOn()'))
 // The save holds it, old saves are untouched, and a damaged entry only resets this part.
 const saved=g.store.get('dunpals.beacons.v3');assert.equal(JSON.parse(saved).flags.filter(f=>f.startsWith('desk:')).length,1)
 g=boot(saved);await g.js;assert.equal(g.run('coinBalance()'),before+100);assert.equal(g.run('deskSave().calm'),false)
 // Thirty earned coins and an old save buy a real hat.
 g=boot(JSON.stringify({flags:['lit0','find00','own:bean','desk:'+JSON.stringify({coins:30})]}));await g.js
 assert.equal(g.run('coinBalance()'),90);assert.equal(g.run("buyHat('buck')"),true);assert.equal(g.run('coinBalance()'),10);assert(g.run("lit(0)&&ownsHat('bean')"))
 for(const bad of ['desk:','desk:{oops','desk:null','desk:[]','desk:{"coins":-5}','desk:{"coins":"lots"}','desk:{"coins":1e99}']){
  g=boot(JSON.stringify({flags:['lit0',bad]}));await g.js;const c=g.run('coinBalance()');assert(c===120||c===120+99999,bad+' '+c);g.run('openDesk()');assert.equal(g.run('desk.view'),'board');g.run('closeDesk()')
 }
 const size=fs.statSync(__dirname+'/content/ticket-rush.json').size+fs.statSync(__dirname+'/ticketrush.js').size
 console.log('Beacon Desk: 36 tickets, medals, daily board, receipts and a full shift verified.',size,'bytes')
})().catch(e=>{console.error(e);process.exitCode=1})
