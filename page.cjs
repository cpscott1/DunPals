// The tests read the built page through here. Shapes come back as plain text, by a different decoder than the game's own.
const fs=require('node:fs'),zlib=require('node:zlib');
const raw=(file=__dirname+'/DunPals.html')=>fs.readFileSync(file,'utf8');
const loosen=(step,text)=>{
 const rows=zlib.inflateRawSync(Buffer.from(text,'base64')),out=Buffer.alloc(rows.length);
 for(let s=0,at=0;s<step;s++)for(let i=s;i<out.length;i+=step)out[i]=rows[at++];
 return out
};
const page=file=>raw(file).replace(/"~(\d+):([A-Za-z0-9+\/]+={0,2})"/g,(m,step,text)=>'"'+loosen(+step,text).toString('base64')+'"');
module.exports={raw,page,loosen};
