let frameTimes=[],previousFrame=0;
let sampleStart=0,readyMs=0,recording=null,recordCanvas=null;
function diagnostics(t){
 if(!sampleStart||t-previousFrame>1000){sampleStart=t;frameTimes=[]}
 else frameTimes.push(t-previousFrame);
 previousFrame=t;
 if(t-sampleStart>=1000){
  frameTimes.sort((a,b)=>a-b);
  const slow=frameTimes[Math.ceil(frameTimes.length*.95)-1]||0;
  const median=frameTimes[Math.floor(frameTimes.length/2)]||0,worst=frameTimes.at(-1)||0;
  $('perf').textContent=readyMs+' ms ready · '+Math.round(frameTimes.length*1000/(t-sampleStart))+' FPS · '+Math.round(median)+' ms median · '+Math.round(slow)+' ms p95 · '+Math.round(worst)+' ms worst · '+width+' × '+height;
  frameTimes=[];
  sampleStart=t
 }
 if(recording&&recording.state==='recording'){
  const c=recordCanvas.getContext('2d'),w=recordCanvas.width,h=recordCanvas.height;
  for(const layer of [sky,world,$('effects')])c.drawImage(layer,0,0,w,h);
  if(exploring)c.drawImage(map,15,h-135,120,120);
  c.font='bold 17px system-ui';c.fillStyle='#101b36e0';c.fillRect(0,0,w,40);c.fillStyle='white';
  c.fillText((cam.classic?'Classic':'Orbit')+'   /   '+(exploring?districts[district(team[0].x,team[0].z)]:team.map(p=>names[p.id]+' '+p.lives+' lives').join('    '))+'   /   '+$('perf').textContent,15,26)
 }
}
$('capture').onclick=()=>{
 const btn=$('capture');btn.blur();
 if(recording){if(recording.state==='recording')recording.stop();return}
 let stream;
 try{
  recordCanvas=document.createElement('canvas');recordCanvas.width=1280;recordCanvas.height=Math.round(640*height/width)*2;
  stream=recordCanvas.captureStream(30);
  const chunks=[],rec=new MediaRecorder(stream);recording=rec;
  rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
  rec.onstop=()=>{
   stream.getTracks().forEach(t=>t.stop());recording=null;btn.textContent='Record';
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(chunks,{type:rec.mimeType}));
   a.download='Sunspire-'+Date.now()+(rec.mimeType.includes('mp4')?'.mp4':'.webm');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  };
  rec.start(1000);btn.textContent='Stop & save'
 }catch{stream?.getTracks().forEach(t=>t.stop());recording=null;btn.textContent='Unavailable'}
};
