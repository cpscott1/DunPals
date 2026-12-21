// Fixed 60 Hz simulation. Browser presentation intervals are measured separately.
async function __proofReplay(){
 const key=code=>onkeydown({code,preventDefault(){},timeStamp:clock*1000});
 const up=code=>onkeyup({code,timeStamp:clock*1000});
 const act=act=>$('studio').onclick({target:{dataset:{act}}});
 const stamps=[],frames=[],start=performance.now();
 const pose=async name=>{
  const image=document.createElement('canvas');
  image.width=width;image.height=height;
  const pen=image.getContext('2d');
  for(const layer of [sky,world,$('effects')])pen.drawImage(layer,0,0,width,height);
  const hash=await crypto.subtle.digest('SHA-256',pen.getImageData(0,0,width,height).data);
  frames.push({name,hash:Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')})
 };
 __proof('menu','home');
 await pose('menu');
 enterJourney('shadowpuff');
 const advance=async n=>{
  for(let i=0;i<n;i++){
   stamps.push(await new Promise(requestAnimationFrame));
   clock+=1/60;
   if(lab.active)lab.frame(1/60);
   else {if(playing)step(1/60);view(1/60);render()}
  }
 };
 key('KeyD');await advance(18);key('ShiftLeft');await advance(22);await pose('run');
 up('KeyD');key('KeyA');await advance(10);key('Space');up('Space');
 await advance(14);await pose('jump');key('Space');up('Space');
 await advance(10);await pose('double-jump');await advance(56);
 up('KeyA');up('ShiftLeft');await advance(12);await pose('land');
 lab.enter(true);act('hatch');act('skip');
 for(let i=0;i<3;i++)act('S');
 act('go');await advance(113);
 if(!$('studio').textContent.includes('Gate open'))throw Error('Vault replay failed');
 await pose('vault');lab.exit();
 reset(true);key('KeyJ');
 for(let i=0;i<5400&&playing;i++){
  if(i===75)await pose('arena');
  await advance(1)
 }
 up('KeyJ');
 if(playing)throw Error('Match exceeded 90 simulation seconds');
 await pose('result');
 const intervals=stamps.slice(1).map((t,i)=>t-stamps[i]).sort((a,b)=>a-b);
 const report={frames,viewport:[width,height],readyMs:start,frameCount:stamps.length,
  medianMs:intervals[Math.floor(intervals.length/2)],p95Ms:intervals[Math.floor(intervals.length*.95)],
  worstMs:intervals.at(-1),elapsedMs:performance.now()-start,winner:team[0].lives?'player':'rival'};
 const response=await fetch('/report',{method:'POST',body:JSON.stringify(report)});
 document.title=response.ok?'Replay complete':'Replay report failed'
}
