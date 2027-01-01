// Local review only. Render the actual packed mesh with the game shader.
function assetSheet(group){
 view(0);render();
 const groups={
  archive:["oldBeaconHall","oldClockWorkshop","oldNoelle","oldSeller"],
  trees:['Blossom','Laurel','Ember','Astral'],
  props:['BloomfallSpan','PetalPatch','FruitBooth','OrchardBench'],
  halls:['PetalShed','KilnHouse','SnowLodge'],
  cast:['cuddlecrown','hana']
 };
 const sheet=document.createElement('canvas'),ink=sheet.getContext('2d');
 sheet.width=960;sheet.height=240*groups[group].length;
 sheet.style='position:fixed;inset:0;width:100%;height:100%;z-index:99999';
 document.body.appendChild(sheet);
 ink.fillStyle='#b5c6d4';ink.fillRect(0,0,960,sheet.height);
 ink.fillStyle='#182935';ink.font='bold 14px system-ui';
 cam.x=cam.z=0;
 gl.uniform1i(u('land'),0);
 groups[group].forEach((id,row)=>{
  const m=outdoors[id]||grove[id]||buildings[id]||studioAssets[id]||data[id];
  const [w,h,d]=m.hi.map((v,i)=>v-m.lo[i]);
  [[0,0],[1.57,0],[0,1.57],[.7,.48]].forEach(([yaw,pitch],col)=>{
   const extent=col===3?Math.hypot(w,h,d):Math.max(col===1?d:w,col===2?d:h);
   const scale=1.66*h/extent;
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.uniform2f(u('size'),scale,scale);
   gl.uniform4f(u('axes'),1,0,Math.cos(pitch),Math.sin(pitch));
   gl.uniform2f(u('lens'),.5,60);
   lab.draw(m,0,0,0,1,yaw,Float32Array.from({length:30*16},(_,i)=>i%16%5===0?1:0));
   ink.drawImage(world,col*240,row*240,240,240);
   ink.fillText(id+' · '+['front','right','top','angled'][col],col*240+8,row*240+230)
  })
 });
 document.title='Sheet ready '+group;
}

// Look inward from the cliff to expose unsupported roots and wet banks.
function rootSheet(kind){
 const inland=kind.endsWith("Inland");
 if(inland)kind=kind.slice(0,-6);
 const rows=plantings.filter(([name])=>name===kind);
 const sheet=document.createElement('canvas'),ink=sheet.getContext('2d');
 sheet.width=960;sheet.height=200*Math.ceil(rows.length/3);
 sheet.style='position:fixed;inset:0;width:100%;height:100%;z-index:99999;background:#142437';
 document.body.appendChild(sheet);
 rows.forEach(([,x,,z,h],i)=>{
  const [a,b]=islands[district(x,z)];
  cx=x;cz=z;cam.angle=Math.atan2(x-a,z-b)+(inland?Math.PI+.52:0);cam.pitch=inland?.55:.27;cam.dist=0;cam.zoom=.39;
  view(0);cam.focus=.36;render();
  const u=i%3*320,v=Math.floor(i/3)*200;
  const w=Math.min(320,180*width/height),d=w*height/width;
  for(const layer of [sky,world])ink.drawImage(layer,u+(320-w)/2,v+(180-d)/2,w,d);
  ink.fillStyle='#fff';ink.font='14px system-ui';
  ink.fillText(kind+' '+(i+1)+'   '+x.toFixed(2)+', '+z.toFixed(2),u+8,v+195)
 });
}
