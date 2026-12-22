const fs=require('node:fs'), validator=require('gltf-validator');
(async()=>{
 const files=process.argv.slice(2);
 if(!files.length)throw Error('Provide raw GLB paths');
 let errors=0,warnings=0;
 const codes={};
 for(const file of files){
  const {issues}=await validator.validateBytes(new Uint8Array(fs.readFileSync(file)),{maxIssues:0});
  errors+=issues.numErrors;
  warnings+=issues.numWarnings;
  for(const m of issues.messages)if(m.severity===1)codes[m.code]=(codes[m.code]||0)+1;
  if(issues.numErrors)console.error(file,issues.numErrors,[...new Set(issues.messages.filter(m=>!m.severity).map(m=>m.code))].join(','));
 }
 console.log(codes);
 console.log(files.length,'GLBs,',errors,'errors,',warnings,'warnings');
 if(errors)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
