// The deploy workflow tests before it stages, and the docs match the build.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const flow=read('.github/workflows/pages.yml'),readme=read('README.md'),play=read('PLAY.txt'),build=read('build.py');
const at=s=>{const i=flow.indexOf(s);assert(i>=0,'pages.yml is missing '+s);return i};
for(const step of ['actions/setup-node','python3 production.py','for test in smoke.cjs verify-*.cjs check-wing-fit.cjs'])
 assert(at(step)<at('python3 web_build.py'),step+' must run before staging');
assert.match(flow,/node "\$test" \|\| exit 1/);
const sources=[...new Set([...build.matchAll(/'([a-z_]+\.js)'/g)].map(m=>m[1]))];
assert(sources.length>15,'Cannot read the source list in build.py');
for(const f of sources)assert(readme.includes(f),'README does not list '+f);
assert.doesNotMatch(play,/Sound.{0,4}Off by default|Reset restarts/);
for(const s of ['New player','?demo=1','Continue here','FOR TEACHERS'])assert(play.includes(s),'PLAY.txt is missing '+s);
console.log('Release passed: workflow order, '+sources.length+' sources in README, PLAY.txt');
