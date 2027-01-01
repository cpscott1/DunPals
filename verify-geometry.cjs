// Shapes are squeezed inside DunPals.html. The game's own reader must give back every byte.
const assert=require('node:assert'),vm=require('node:vm'),{raw,loosen}=require('./page.cjs'),text=raw();
const js=text.split('<script>')[1].split('</script>')[0],from=js.indexOf('function unpack(str){'),to=js.indexOf('// Downloads overlap',from);
assert(from>0&&to>from,'the reader is in the page');
const unpack=vm.runInNewContext(js.slice(from,to)+';unpack',{atob});
let n=0,bytes=0;const steps=new Set();
for(const [,step,data] of text.matchAll(/"~(\d+):([A-Za-z0-9+\/]+={0,2})"/g)){
 const want=loosen(+step,data),got=Buffer.from(unpack('~'+step+':'+data));
 assert(got.equals(want),'shape '+n+' came back different');n++;bytes+=want.length;steps.add(step)
}
assert(n>300&&bytes>30e6,'shapes are squeezed: '+n);
assert(!/"[A-Za-z0-9+\/]{200000,}={0,2}"/.test(text),'a large shape is not squeezed. Run python3 geometry.py');
// Plain text still works, for the web version. So do the two simpler kinds of block.
assert.deepEqual([...unpack('AQID')],[1,2,3]);
const zlib=require('node:zlib'),some=Buffer.from(Array.from({length:70000},(_,i)=>i*i>>5&255));
for(const o of [{level:0},{strategy:zlib.constants.Z_FIXED},{strategy:zlib.constants.Z_HUFFMAN_ONLY},{level:9}])for(const b of [some,Buffer.from([7])])
 assert(Buffer.from(unpack('~1:'+zlib.deflateRawSync(b,o).toString('base64'))).equals(b),JSON.stringify(o));
// Every reader goes through unpack.
assert(!/atob\((?:m\.mesh|str\),)/.test(js),'a shape is read without unpack');
console.log('Shapes: '+n+' blocks, '+(bytes/1e6).toFixed(1)+' MB, exact')
