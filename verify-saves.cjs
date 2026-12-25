// Save handling: old saves, damaged saves, full or blocked storage, and two open tabs.
// Plain Node. Runs the real save code cut from game.html and interface.js against stub storage.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8').replace(/\r\n/g,'\n');
function cut(text,from,to){
 const a=text.indexOf(from),b=text.indexOf(to,a);
 assert(a>=0&&b>a,'Cannot find '+from);
 return text.slice(a,b)
}
const game=read('game.html'),ui=read('interface.js');
const core=cut(game,"const saveKey='","const outer=");
const messages=cut(ui,'const saveNotes={','// Keep adventure choices');
const KEY='dunpals.beacons.v3';
const pack=(...flags)=>JSON.stringify({flags});

// One browser profile, shared by every tab opened on it.
function profile(seed={}){
 const data=new Map(Object.entries(seed)),tabs=[];
 return {data,tabs,blocked:false,full:false,silent:false}
}
function open(p,search=''){
 const elements={},handlers={},calls={reload:0,quiet:0,shown:0};
 const tab={elements,calls,fire:(type,e)=>(handlers[type]||[]).forEach(f=>f(e))};
 const localStorage={
  getItem(k){if(p.blocked)throw Error('denied');return p.data.has(k)?p.data.get(k):null},
  setItem(k,v){
   if(p.blocked)throw Error('denied');if(p.full)throw Error('quota');
   const old=p.data.get(k);p.data.set(k,String(v));
   if(old!==String(v)&&!p.silent)for(const t of p.tabs)if(t!==tab)t.fire('storage',{key:k,newValue:String(v)})
  },
  removeItem(k){
   if(p.blocked)throw Error('denied');
   if(p.data.delete(k)&&!p.silent)for(const t of p.tabs)if(t!==tab)t.fire('storage',{key:k,newValue:null})
  }
 };
 // Object.keys(localStorage) lists the stored keys, as in a browser.
 const store=new Proxy(localStorage,{ownKeys:()=>[...p.data.keys()],
  getOwnPropertyDescriptor:(t,k)=>p.data.has(k)?{value:p.data.get(k),enumerable:true,configurable:true}:undefined});
 const $=id=>elements[id]??={hidden:true,showModal(){this.open=true;calls.shown++}};
 const box={localStorage:store,$,winterReplay:false,gameSound(){},keys:new Set(['KeyW']),cam:{drag:{}},
  location:{search,reload(){calls.reload++}},DunPalsAudio:{ctx:{suspend(){calls.quiet++}}},
  addEventListener:(type,f)=>(handlers[type]??=[]).push(f)};
 vm.createContext(box);vm.runInContext(core+'\n'+messages,box);
 tab.run=s=>vm.runInContext(s,box);
 tab.flags=()=>[...tab.run('progress')];
 p.tabs.push(tab);return tab
}
const note=t=>t.elements.saveNote?.hidden===false?t.elements.saveNote.innerHTML:'';
const stored=p=>JSON.parse(p.data.get(KEY)).flags;
const checks={
 'a new player saves in the v3 format'(){
  const p=profile(),t=open(p);
  assert.deepEqual(t.flags(),[]);assert.equal(note(t),'');
  t.run("mark('trainer:maya');mark('talk1');mark('talk1')");
  assert.equal(p.data.get(KEY),pack('trainer:maya','talk1'));
  assert.deepEqual(open(p).flags(),['trainer:maya','talk1'])
 },
 'old saves load unchanged, with unknown flags kept'(){
  const p=profile({[KEY]:pack('lit0','savedPlan:4:SBSS','someday')}),t=open(p);
  assert.equal(note(t),'');assert.equal(p.data.size,1);
  t.run("mark('lit2')");
  assert.deepEqual(stored(p),['lit0','savedPlan:4:SBSS','someday','lit2'])
 },
 'empty saves are not called damaged'(){
  for(const text of ['','{}','null',pack()]){
   const p=profile({[KEY]:text}),t=open(p);
   assert.equal(note(t),'',text);assert.equal(p.data.size,1);
   t.run("mark('talk1')");assert.deepEqual(stored(p),['talk1'])
  }
 },
 'a removed flag stays removed'(){
  const p=profile({[KEY]:pack('partner:bonepup','lit0')}),t=open(p);
  t.run("progress.delete('partner:bonepup');mark('partner:mistkitty')");
  assert.deepEqual(stored(p),['lit0','partner:mistkitty'])
 },
 'a damaged save is copied before anything replaces it'(){
  for(const bad of ['{bad','{"flags":["lit0","li','[]','7','"text"','{"flags":"lit0"}','{"other":1}']){
   const p=profile({[KEY]:bad}),t=open(p);
   assert.equal(p.data.get(KEY+'.backup'),bad);assert.equal(p.data.get(KEY),bad);
   assert.match(note(t),/could not read your saved game/);assert.equal(t.run('durable'),true);
   open(p);assert.equal(p.data.size,2,'Reloading made a second copy');
   t.run("mark('talk1')");
   assert.deepEqual(stored(p),['talk1']);assert.equal(p.data.get(KEY+'.backup'),bad)
  }
 },
 'a second damaged save keeps the first copy'(){
  const p=profile({[KEY]:'{two',[KEY+'.backup']:'{one'});open(p);
  assert.equal(p.data.get(KEY+'.backup'),'{one');assert.equal(p.data.get(KEY+'.backup2'),'{two')
 },
 'readable parts of a damaged save are used'(){
  const bad='{"flags":["lit0",5,null]}',p=profile({[KEY]:bad}),t=open(p);
  assert.deepEqual(t.flags(),['lit0']);assert.match(note(t),/Part of/);
  assert.equal(p.data.get(KEY+'.backup'),bad)
 },
 'a damaged save is left alone when no copy can be made'(){
  const p=profile({[KEY]:'{bad'});p.full=true;
  const t=open(p);assert.match(note(t),/left it alone/);assert.equal(t.run('durable'),false);
  t.run("mark('talk1')");assert.equal(p.data.get(KEY),'{bad');
  p.full=false;t.run("mark('talk2')");
  assert.equal(p.data.get(KEY+'.backup'),'{bad');assert.deepEqual(stored(p),['talk1','talk2'])
 },
 'full storage is told once and saving resumes'(){
  const p=profile(),t=open(p);p.full=true;
  t.run("mark('talk1')");
  assert.match(note(t),/not saving your progress/);assert.equal(t.run('durable'),false);
  t.elements.saveNoteOk.onclick();assert.equal(note(t),'');
  t.run("mark('talk2')");assert.equal(note(t),'','Told twice');
  p.full=false;t.run("mark('lit0')");
  assert.equal(t.run('durable'),true);assert.deepEqual(stored(p),['talk1','talk2','lit0'])
 },
 'blocked storage is told once and play continues'(){
  const p=profile();p.blocked=true;const t=open(p);
  assert.match(note(t),/not saving your progress/);t.elements.saveNoteOk.onclick();
  t.run("mark('talk1')");assert.equal(note(t),'');assert.deepEqual(t.flags(),['talk1']);
  assert.equal(t.run('durable'),false)
 },
 'a save that was blocked at the start is not overwritten later'(){
  const p=profile({[KEY]:pack('lit0','lit2')});p.blocked=true;const t=open(p);
  p.blocked=false;t.run("mark('talk1')");
  assert.deepEqual(stored(p),['lit0','lit2']);assert.equal(t.run('tabHeld'),true)
 },
 'the older of two tabs pauses and cannot overwrite'(){
  const p=profile({[KEY]:pack('talk1')}),old=open(p),now=open(p);
  now.run("mark('lit0')");
  assert.equal(old.run('tabHeld'),true);assert.equal(now.run('tabHeld'),false);
  assert.match(old.elements.tabCard.innerHTML,/open in another tab/);assert.equal(old.elements.tabCard.open,true);
  assert.equal(old.run('keys.size'),0);assert.equal(old.calls.quiet,1);
  old.run("mark('sun-chest')");now.run("mark('lit2')");
  assert.deepEqual(stored(p),['talk1','lit0','lit2']);assert.equal(old.calls.shown,1);
  old.elements.tabCard.onclose();assert.equal(old.calls.shown,2,'Closing the card must not resume a stale tab');
  old.elements.tabContinue.onclick();assert.equal(old.calls.reload,1);
  p.tabs.splice(p.tabs.indexOf(old),1);
  const back=open(p);assert.deepEqual(back.flags(),['talk1','lit0','lit2']);
  back.run("mark('lit3')");assert.equal(now.run('tabHeld'),true);
  assert.deepEqual(stored(p),['talk1','lit0','lit2','lit3'])
 },
 'a stale tab is caught without a storage event'(){
  const p=profile(),old=open(p),now=open(p);p.silent=true;
  now.run("mark('lit0')");assert.equal(old.run('tabHeld'),false);
  old.run("mark('talk1')");
  assert.equal(old.run('tabHeld'),true);assert.deepEqual(stored(p),['lit0'])
 },
 'clearing the save in another tab pauses this one'(){
  for(const e of [{key:KEY,newValue:null},{key:null,newValue:null}]){
   const p=profile({[KEY]:pack('lit0')}),t=open(p);p.data.clear();t.fire('storage',e);
   assert.equal(t.run('tabHeld'),true);t.run("mark('lit2')");assert.equal(p.data.has(KEY),false)
  }
 },
 'New player starts clean here and pauses the other tab'(){
  for(const silent of [false,true]){
   const p=profile({[KEY]:pack('lit0','crown'),[KEY+'.backup']:'{old','dunpals-motion':'reduced'});
   const t=open(p),old=open(p);p.silent=silent;
   t.run("clearSave();progress.clear();mark('trainer:kai')");
   assert.equal(t.run('tabHeld'),false);assert.deepEqual([...p.data.keys()],['dunpals-motion',KEY]);
   old.run("mark('lit2')");
   assert.equal(old.run('tabHeld'),true);assert.deepEqual(stored(p),['trainer:kai'],'Old flags came back')
  }
 },
 'a cleared save is not restored even before the new player saves'(){
  const p=profile({[KEY]:pack('lit0')}),old=open(p);p.data.clear();
  old.run("mark('lit2')");assert.equal(p.data.size,0);assert.equal(old.run('tabHeld'),true)
 },
 'a demo table never reads, writes, clears or pauses'(){
  const p=profile({[KEY]:pack('lit0')}),t=open(p,'?demo=1'),other=open(p);
  assert.deepEqual(t.flags(),[]);assert.equal(t.run('durable'),false);assert.equal(note(t),'');
  t.run("mark('trainer:kai');clearSave()");other.run("mark('lit2')");
  assert.equal(t.run('tabHeld'),false);assert.equal(other.run('tabHeld'),false);
  assert.deepEqual(stored(p),['lit0','lit2']);assert.equal(open(p,'?demo=10').flags().length,2)
 },
 'other keys and the same save do not pause play'(){
  const p=profile({[KEY]:pack('lit0')}),t=open(p);
  t.fire('storage',{key:'dunpals-motion',newValue:'reduced'});
  t.fire('storage',{key:KEY,newValue:pack('lit0')});
  assert.equal(t.run('tabHeld'),false)
 },
 'the temporary replay never saves or pauses'(){
  const p=profile({[KEY]:pack('lit0')}),t=open(p),other=open(p);
  t.run("winterReplay=true;progress.clear();mark('trainer:kai')");
  other.run("mark('lit2')");
  assert.equal(t.run('tabHeld'),false);assert.deepEqual(stored(p),['lit0','lit2'])
 },
 'a paused tab ignores game keys'(){
  const t=open(profile());let stopped=0,prevented=0;
  const key=code=>t.fire('keydown',{code,stopImmediatePropagation(){stopped++},preventDefault(){prevented++}});
  key('KeyJ');assert.equal(stopped,0);
  t.run('holdTab()');key('KeyJ');key('Enter');key('Escape');
  assert.equal(stopped,3);assert.equal(prevented,1,'Only Escape is cancelled, so Enter still presses the button')
 },
 'one load and one save touch the save key'(){
  const files=fs.readdirSync(__dirname).filter(f=>/\.js$/.test(f)&&f!=='interface.js');
  const all=game+ui+files.map(read).join('\n');
  assert.equal(all.split('localStorage.setItem(saveKey').length-1,1);
  assert.equal(all.split("'dunpals.beacons.v3'").length-1,1);
  const loop=game.slice(game.indexOf('\nfunction frame(t){'));
  assert.match(loop.slice(0,loop.indexOf('\n}')),/if\(loadingScene\|\|tabHeld\)\{last=t;/,'A paused tab must not run the game')
 }
};
for(const [name,check] of Object.entries(checks)){
 try{check()}catch(error){console.error('FAILED '+name);throw error}
 console.log('ok '+name)
}
console.log('Saves passed: '+Object.keys(checks).length+' checks')
