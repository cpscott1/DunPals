// Fitting can rescale normals. Require a usable direction after packing.
const fs = require('node:fs'), assert = require('node:assert/strict');
const html = fs.readFileSync(__dirname + '/DunPals.html','utf8');
let models = 0, vertices = 0;
for (const key of ['studioAssets','data','buildings','grove','bridge','fountain','merchant','guild']) {
  const start = html.indexOf('\nconst '+key+'=');
  assert(start >= 0, key);
  const value = JSON.parse(html.slice(start+key.length+8,html.indexOf(';\n',start)));
  const entries = value.mesh ? [[key,value]] : Object.entries(value);
  assert(entries.length, key);
  for (const [name,{mesh}] of entries) {
    const normals = Buffer.from(mesh[1],'base64');
    assert(normals.length && normals.length%12===0, name);
    assert.equal(normals.length, Buffer.from(mesh[0],'base64').length, name);
    for (let i=0;i<normals.length;i+=12) {
      const length = Math.hypot(normals.readFloatLE(i),normals.readFloatLE(i+4),normals.readFloatLE(i+8));
      if (!Number.isFinite(length) || length < 1e-8) assert.fail(key+'/'+name+' invalid normal at '+i/12);
    }
    vertices += normals.length/12;
    models++;
  }
}
console.log(models,'packed models,',vertices,'usable normals');
