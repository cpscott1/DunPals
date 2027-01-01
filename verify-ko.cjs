const fs=require('fs'),assert=require('node:assert/strict')
const src=require('./page.cjs').page().split('<script>')[1].split('</script>')[0]
new Function(src)
const names=new Function(src.slice(src.indexOf('const names='),src.indexOf('const $='))+'return names')()
const raw=src.slice(src.indexOf('const islands='),src.indexOf('const terrain='))+src.slice(src.indexOf('function clearPath'),src.indexOf('function ellipse'))
const outdoors=JSON.parse(src.slice(src.indexOf('const outdoors=')+15,src.indexOf(';\n',src.indexOf('const outdoors='))))
const storage=new Map(),localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}
function run(test){
 new Function('outdoors','assert','fs','names','localStorage',`
 const data=names,studioAssets={},els={},$=k=>els[k]??={style:{}},pick={value:'shadowpuff'},start={},msg={};
 let cx=0,cz=0,width=1280,height=720,unit=60;
 `+src.slice(src.indexOf('const rigs='),src.indexOf('async function load'))+raw+test)(outdoors,assert,fs,names,localStorage)
}
run(`
makeLand();
for(const id of Object.keys(names)){
 pick.value=id;reset(true);clock=0;
 let seconds=0;
 for(;playing&&seconds<90;seconds+=1/60){
  clock+=1/60;
  const [a,b]=team,d=distance(a,b);
  if(d<2.49&&Math.abs(a.y-b.y)<2.15)strike(a,b,a.charge>=100?2:0)
  step(1/60)
 }
 assert(!playing&&team[1].lives===0)
 assert($('ko').innerHTML.includes('Victory!'))
 console.log(id,Math.round(seconds),team.map(p=>[p.lives,Math.round(p.hp)]))
}
reset(true)
for(let i=0;i<60*120&&playing;i++){clock+=1/60;step(1/60)}
assert(!playing&&team[0].lives===0&&$('ko').innerHTML.includes('Defeat'))
reset(true);assert(!$('ko').innerHTML)
team[1].hp=99;step(.016);assert.equal(team[1].lives,3)
team[1].hp=100;step(.016);assert(knockout&&team[1].lives===3)
for(let i=0;i<200&&knockout;i++){clock+=1/60;step(1/60)}
assert.equal(team[1].lives,2);assert.equal(team[1].hp,0)
assert($('ko').innerHTML.includes('Opponent KO!'))
console.log('Player defeat, rematch, threshold, life reset and KO banner passed')
`)
