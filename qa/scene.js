// Injected by the local proof server only. Each shot starts with a fresh page.
function __proof(area, shot) {
 const seed = 1701;
 let state = seed;
 Math.random = () => ((state = Math.imul(1664525,state)+1013904223 >>> 0)/4294967296);
 const key = code => onkeydown({code,preventDefault(){},timeStamp:clock*1000});
 const tick = count => {
  for(let i=0;i<count;i++){
   clock+=1/60;
   if(lab.active)lab.frame(1/60);
   else {if(playing)step(1/60);view(1/60)}
  }
 };
 const act = act => $('studio').onclick({target:{dataset:{act}}});
 clock=0;progress.clear();trainer='maya';trainerMenu(false);pick.value='shadowpuff';
 if(shot==='hana')trainer='hana';
 env.time=shot==='night'?3:1;env.weather=1;env.low=false;resize();reset(false);
 if(area==="roots"){reset(true,true);rootSheet(shot);return}
 if(area==="assets"){assetSheet(shot);return}
 if(area==='residents'){
  lab.enter(false);act('inside');lab.frame(0);
  $('studio').hidden=true;ctx.clearRect(0,0,width,height);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform2f(u('size'),.5,.95);
  gl.uniform4f(u('axes'),1,0,1,0);gl.uniform2f(u('lens'),1,36);
  cam.x=cam.z=0;
  people.forEach(({id,x},i)=>{
   const m=studioAssets[id],t=shot==='rest'?0:shot==='turn'?.55:.75;
   lab.draw(m,i%4-1.5,1-Math.floor(i/4),0,1,shot==='turn'?.65:0,residentPose(m,x+t,t))
  });
  return
 }
 if(area==='workshop'&&['portrait','blink','greet'].includes(shot)){
  lab.enter(false);act('inside');lab.frame(0);
  $('studio').hidden=true;ctx.clearRect(0,0,width,height);
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform2f(u('size'),height*4/width,4);
  gl.uniform4f(u('axes'),1,0,1,0);gl.uniform2f(u('lens'),.777,36);
  cam.x=cam.z=0;
  clock=shot==='blink'?3.15:shot==='greet'?.72:0;
  lab.showHuman('mentor',0,0,1,clock,shot==='greet'?.32:0,0,0,0,0,shot==='greet'?{age:clock,explain:1,beat:0,tilt:0}:null);
  return
 }
 if(area==='menu'){
  if(shot==='trainer'){trainerMenu(true);previewChoice('maya')}
  if(shot==='roster'){previousPick=pick.value;choosePartner()}
  if(shot==='settings')menu(true);
 }else if(area==='workshop'){
  lab.enter(false);
  if(shot==='wave'){
   let frame=0;
   function greeting(){
    lab.frame(frame===0?0:1/60);
    if(++frame<=90)requestAnimationFrame(greeting);
    else document.title='Greeting complete'
   }
   greeting();return
  }
  if(shot!=='entrance')act('inside');
  if(shot==='shield')act('bench');
  if(shot==='teaching'){act('bench');tick(45)}
  if(['room','success'].includes(shot))act('hatch');
  if(shot==='success'){
   act('skip');for(let i=0;i<3;i++)act('S');act('go');tick(112);
   if(!document.querySelector('#studio').textContent.includes('Gate open'))throw Error('Room did not clear')
  }
 }else if(area==='arena'){
  if(shot==='crown')beginBoss(2);else reset(true);
  if(shot!=='start')team[1].x=-1.25;
  if(shot==='guard'){key('KeyL');tick(6)}
  if(shot==='special'){key('KeyK');tick(12)}
  if(shot==='knockout'){team[1].hp=99;key('KeyJ');tick(3)}
 }else{
  const i=['bloomfall','sunspire','emberwatch','astrarium','frostveil'].indexOf(area);
  if(i<0)throw Error(area);
  reset(true,true);travel(i);
  const a=team[0],[x,z]=islands[i];
  if(i===0){
   progress.add('talk1');
   if(shot==='walk'){
    a.x=cx=-7.6;a.z=cz=0;cam.angle=Math.PI/2;cam.pitch=.33;cam.dist=0;
    view(0);key('KeyW');
    let frame=0;
    function walk(){
     clock+=1/60;step(1/60);view(1/60);render();
     if(interaction(a)?.npc&&district(a.x,a.z)===0){
      keys.clear();key('KeyE');
      document.title=speaking?'Reached Pip':'Conversation failed'
     }else if(++frame<660)requestAnimationFrame(walk);
     else {keys.clear();document.title='Route stalled at '+a.x.toFixed(2)+' / '+a.z.toFixed(2)}
    }
    walk();return
   }
   if(shot==='rootsWest'){a.x=x-4;a.z=-2;cam.angle=.78;cam.pitch=.48}
   if(shot==='rootsNorth'){a.x=x-1.8;a.z=-4.4;cam.pitch=.5}
   if(shot==='rootsEast'){a.x=x+3;a.z=-2;cam.angle=-.98;cam.pitch=.5}
   if(shot==='market'){a.x=x-3.3;a.z=5.2;cam.pitch=.43}
   if(shot==='return'){a.x=x+4;a.z=0;cam.angle=-Math.PI/2;cam.pitch=.33}
   if(shot==='bank'){a.x=x+5.55;a.z=4.4;cam.angle=.72;cam.pitch=.55}
   if(shot==='restored'){
    for(const flag of ['talk0','find00','find01','lit0'])progress.add(flag);
    a.x=x-2;a.z=1.2;cam.angle=.43;cam.pitch=.51
   }
   if(shot==='grove'||shot==='meadow'){
    progress.add('talk0');
    if(shot==='meadow'){progress.add('find00');a.x=x+2.1;a.z=1;cam.angle=Math.PI;cam.pitch=.6}
    else {a.x=x-3.65;a.z=.35;cam.angle=.95;cam.pitch=.55}
   }
  }
  if(shot==='bridge'){a.x=x*11/23;a.z=z*11/23;cam.angle=Math.atan2(-x,-z);cam.pitch=.29}
  if(i===3&&shot==='orbitSide'){a.x=3;a.z=-26;cam.angle=1.25;cam.pitch=.4}
  if(i===3&&shot.startsWith("gate")){a.x=0;a.z=shot==="gateBack"?-10:-5;cam.angle=shot==="gateBack"?Math.PI:0;cam.pitch=.23;cam.zoom=.74;}
  if(shot==='keeper'||shot==='conversation'){a.x=keepers[i].x+1.22;a.z=keepers[i].z+.8;cam.zoom=.78}
  if(i===1){
   if(shot==='cross'){
    a.x=cx=0;a.z=cz=-3.6;cam.angle=0;cam.pitch=.34;cam.dist=0;
    view(0);key('KeyW');
    let frame=0;
    function cross(){
     tick(1);render();
     if(a.z< -12||++frame>=420){
      keys.clear();document.title=a.z< -12?'Crossed Sunspire gate':'Gate route stalled'
     }else requestAnimationFrame(cross)
    }
    cross();return
   }
   const views={north:[0,-4.2,0,.35],market:[4.7,.4,0,.48],hall:[-3.7,-.5,0,.32],
    approach:[1.2,1,-2.38,.39],west:[-4.8,0,Math.PI/2,.32],
    east:[3,0,-Math.PI/2,.38],south:[0,3.9,Math.PI,.4]};
   if(views[shot])[a.x,a.z,cam.angle,cam.pitch]=views[shot]
  }
  if(i===2){
   if(shot==='traverse'){
    a.x=cx=23.35;a.z=cz=0;cam.angle=0;cam.pitch=.34;cam.dist=0;
    view(0);key('KeyD');
    let ticks=0;
    function traverse(){
     tick(1);render();
     if(a.x>27.5||++ticks>=240){
      keys.clear();document.title=a.x>27.5?'Crossed the casting channel':'Bridge blocked'
     }else requestAnimationFrame(traverse)
    }
    traverse();return
   }
   if(shot==='rimNight')env.time=3;
   const foundry={rim:[21.1,5.8,0,.36],rimNight:[21.1,5.8,0,.36],folds:[24.3,2.21,-1.22,.64],kilns:[24,-1,-.46,.34],crossing:[23.7,0,-Math.PI/2,.52],
    spill:[25,3.4,-2.85,.72],return:[18.2,0,Math.PI/2,.32],
    bank:[28.2,1,1.31,.52],rail:[20.1,5.1,0,.58]};
   if(foundry[shot])[a.x,a.z,cam.angle,cam.pitch]=foundry[shot]
  }
  if(shot==='cargo'||shot==='cargoSide'||shot==='orbit'){
   const [tx,tz]=i===1?[5.32,2.57]:i===0?[-24.98,3.06]:[19.76,3.39];
   cam.angle=shot==='cargo'?.36:-1.12;cam.pitch=.46;cam.zoom=.76;
   if(shot==='orbit'){
    a.x=i===2?21.95:tx-1.12;a.z=i===2?2.15:tz;cam.dist=0;
    function orbit(){
     clock+=1/60;cam.angle+=.015;cx=tx;cz=tz;view(0);render();requestAnimationFrame(orbit)
    }
    orbit();return
   }
   a.x=tx+1.24*Math.cos(cam.angle);a.z=tz-1.24*Math.sin(cam.angle)
  }
  if(i===2&&shot==='cargo'){a.x=21.95;a.z=2.15;cam.angle=.72}
  if(i===2&&shot==='cargoSide'){a.x=18.1;a.z=2;cam.angle=-2.22}
  if(shot==='fountain'){a.x=-2.8;a.z=5.6;cam.angle=.86;cam.pitch=.28}
  if(shot==='workshop'){key('KeyM')}
  if(shot==='pier'){a.x=-1.65;a.z=24.9;cam.pitch=.81;cam.zoom=.72}
  if(i===4&&shot.startsWith('floe')){a.x=2;a.z=24.9;a.y=.20;cam.angle=-1.35;cam.pitch=.52;cam.zoom=.61;if(shot==='floeNight')env.time=3}
  cx=a.x;cz=a.z;cam.dist=0;until=0;msg.textContent='';
  view(0);guidePlayer(a,i,interaction(a))
  if(shot==='conversation')key('KeyE')
 }
 if(lab.active)lab.frame(1/60);
 else {view(1/60);render()}
}
