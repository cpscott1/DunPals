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

// Use actual training hits, canvas layers and combat time for the roster comparison.
function ultimateSheet(){
 const board=document.createElement('canvas'),pen=board.getContext('2d');
 board.width=940;board.height=1050;
 board.style.cssText='position:fixed;inset:0;z-index:9999;width:min(940px,100vw,89vh);height:auto;display:block';
 document.body.appendChild(board);
 trainerMenu(false);trainer='maya';
 function show(age){
  pen.fillStyle='#102038';pen.fillRect(0,0,940,1050);
  ids.forEach((id,i)=>{
   pick.value=id;reset(true,true);startPractice(false);
   team[0].charge=100;onkeydown({code:'KeyU',preventDefault(){}});
   if(!team[0].cast?.ultimate||team[1].hp!==38)throw Error('Missing ultimate '+id);
   const steps=Math.ceil(age*60);
   for(let j=0;j<steps;j++){clock+=age/steps;stepTrial(age/steps)}
   view(0);render();
   const x=i%2*470,y=Math.floor(i/2)*210;
   for(const layer of [sky,world,$('effects')]){
    const h=layer.height,w=layer.width;
    pen.drawImage(layer,w/2-h*.74,h*.19,1.48*h,.58*h,x,y,468,183)
   }
   pen.fillStyle='white';pen.font='bold 15px system-ui';pen.fillText(names[id]+'   /   '+finishers[id][0],x+12,y+202)
  });
  document.title='Ultimates '+age
 }
 show(.48);
 window.addEventListener('keydown',e=>{if(e.key==='1')show(.14);if(e.key==='2')show(.48);if(e.key==='3')show(.74)})
}
