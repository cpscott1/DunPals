// Round 2: what the player does here changes the place, and people remember it.
// ---- Dizzy. Stars circle the boss while hits count. With reduced motion they hold still.
function dizzyPose(p,bones){
 const t=still()?0:clock*3.1;
 return bodyMotion(bones,0,1,[.02+.018*S(t),.045*C(t),0],{tall:.95})
}
function drawDizzy(){
 const b=boss&&team[1];if(!b||!isDizzy(b)||knockout||victory)return;
 const [x,y,s]=project(b.x,b.z,b.y+3.35);if(!(s>0))return;
 const left=b.dizzy-clock,turn=still()?.4:clock*2.6;
 ctx.save();ctx.globalAlpha=Math.min(1,left/.3);ctx.lineJoin='round';ctx.lineWidth=3;ctx.strokeStyle='#1b1f45';ctx.fillStyle='#ffe06b';
 for(let i=0;i<5;i++){
  const a=i*tau/5+turn,X=x+C(a)*s*.95,Y=y+S(a)*s*.26,r=s*(.19+.03*S(a));ctx.beginPath();
  for(let j=0;j<10;j++){const q=j%2?r*.45:r,w=j*tau/10-Math.PI/2;ctx.lineTo(X+q*C(w),Y+q*S(w))}
  ctx.closePath();ctx.stroke();ctx.fill()
 }
 ctx.restore()
}
// ---- Beacons. A lit beacon keeps its beam, warms its island and colors its point on the Court's compass floor.
const beaconHue={0:'#ff9dc4',2:'#ffb25e',3:'#b79bff',4:'#7fdcff'};
const litSince={};
const homeAge=i=>litSince[i]===undefined?Infinity:clock-litSince[i];
const beamRise=i=>!lit(i)?0:still()?1:smooth(homeAge(i),.9,1.4);
const homeWarmth=i=>!lit(i)?0:still()?1:smooth(homeAge(i),1.4,2.4);
let lightRun=-9;
function beaconLit(i){
 litSince[i]=clock;
 // The bell rings as the camera arrives. Each beacon adds a note to the ones before it.
 bellAt=clock+(still()?.1:.95)
}
let bellAt=null;
function setHomeLight(day){
 gl.uniform4f(u('homeLit'),...outer.map(homeWarmth));
 const run=clock-lightRun;gl.uniform1f(u('lightRun'),!still()&&run>=0&&run<1.6?run*4:-9);gl.uniform1f(u('homeGlow'),0)
}
let warmHouses=null;
function setHomeGlow(m,name,x,z){
 warmHouses??=new Set(Object.values(buildings));
 const i=warmHouses.has(m)||name==='BrassKiln'?district(x,z):1;
 gl.uniform1f(u('homeGlow'),i===1?0:.72*homeWarmth(i))
}
let homeBeam=null;
function drawHomeBeams(day){
 if(!exploring||ending||indoors()||!outer.some(lit))return;
 if(!homeBeam){
  homeBeam=gl.createVertexArray();gl.bindVertexArray(homeBeam);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-.5,0,0,.5,0,0,.5,1,0,-.5,0,0,.5,1,0,-.5,1,0]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0)
 }
 gl.bindVertexArray(homeBeam);gl.enable(gl.BLEND);gl.depthMask(false);gl.blendFuncSeparate(gl.CONSTANT_ALPHA,gl.ONE,gl.CONSTANT_ALPHA,gl.ONE);
 gl.vertexAttrib4f(3,0,0,0,0);gl.vertexAttrib4f(4,1,0,0,0);gl.uniform3f(u('origin'),0,0,0);gl.uniform1f(u('modelHeight'),1);gl.uniform1f(u('yaw'),Math.atan2(cam.s,cam.c));gl.uniform1f(u('flash'),0);
 // Strongest at dusk and night, softer but still there at noon.
 const power=.95+.35*(1-day),strips=env.low?[[.62,.16,0],[.2,.5,.5]]:[[.8,.05,0],[.62,.06,0],[.46,.08,0],[.32,.12,.05],[.2,.18,.2],[.09,.34,.6]];
 for(const i of outer){
  const on=beamRise(i);if(!on)continue;
  const h=halls[i],tall=46*on,rgb=[1,3,5].map(k=>parseInt(beaconHue[i].slice(k,k+2),16)/255);
  gl.uniform3f(u('base'),h.x-cam.x,1.15,h.z-cam.z);gl.uniform1f(u('scale'),tall);
  for(const [wide,a,white] of strips){
   const one=Float32Array.from(identityBones);one[0]=wide*2/tall;gl.uniformMatrix4fv(u('bones[0]'),false,one);
   gl.uniform4f(u('outline'),...rgb.map(c=>c+(1-c)*white),1);gl.blendColor(0,0,0,Math.min(1,a*power*(still()?1:.95+.05*S(clock*1.7+i))));gl.drawArrays(gl.TRIANGLES,0,6)
  }
 }
 gl.uniform4f(u('outline'),0,0,0,0);gl.disable(gl.BLEND);gl.depthMask(true)
}
// Where the camera rests while an island wakes up: x, height, z, distance, angle, tilt.
const wakeViews={0:[-24.7,.9,-.7,8,.85,.36],2:[21.6,1.95,-.6,10.5,-.12,.2],3:[-.4,2,-23.6,10.5,0,.25],4:[-.6,1.9,23.4,10.5,.35,.24]};
// ---- Emberwatch's carts. Once the beacon is lit, the crane sends a full one out now and then.
const cartRest=9,cartTrip=1.4+shipEnd+1;let cartRun=-99;
function idleCart(){
 if(loading||still()||!lit(2)||homeWarmth(2)<1)return null;
 if(clock<cartRun)cartRun=-99;
 // It waits while someone stands at the crane.
 if(clock-cartRun>cartTrip+cartRest&&distance(team[0],craneStand)>3.5)cartRun=clock;
 const t=clock-cartRun;return t<cartTrip?t:null
}
// ---- Arrivals. Crossing a bridge turns the view toward the island ahead, so each one gets its entrance.
const islandAngle=i=>({0:Math.PI/2,2:-Math.PI/2,4:Math.PI})[i]||0;
let arrival={zone:1,low:0,high:0,turn:null,steer:null};
const walkKeys=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
function faceIsland(i){
 cam.angle=islandAngle(i);arrival={zone:i,low:i===1?0:23,high:i===1?0:23,turn:null,steer:null}
}
function stepArrival(a){
 if(arrival.steer&&!walkKeys.some(k=>keys.has(k)))arrival.steer=null;
 const X=Math.abs(a.x),Z=Math.abs(a.z),far=Math.max(X,Z),z=arrival;
 z.low=Math.min(z.low,far);z.high=Math.max(z.high,far);
 const side=X>Z?a.x<0?0:2:a.z<0?3:4;
 let to=null;
 if(z.zone===1&&far>8.6&&far>z.low+3)to=side;
 else if(z.zone!==1&&far<13.4&&far<z.high-3)to=1;
 if(to!==null){
  z.zone=to;z.low=z.high=far;
  // A player who is steering the view keeps it. Reduced motion never swings the view.
  if(!cam.classic&&!still()&&!cam.drag&&clock-(cam.draggedAt??-99)>6){
   z.turn={at:clock,from:cam.angle,by:Math.atan2(S(islandAngle(to)-cam.angle),C(islandAngle(to)-cam.angle))};
   if(walkKeys.some(k=>keys.has(k)))z.steer??={angle:cam.angle}
  }
 }
 if(!z.turn)return;
 if(cam.drag||cam.classic){z.turn=null;return}
 const k=smooth(clock-z.turn.at,0,1.25);cam.angle=z.turn.from+z.turn.by*k;if(k===1)z.turn=null
}
// Keys held since before the turn keep walking the same way until they are let go.
const walkAngle=()=>exploring&&arrival.steer?arrival.steer.angle:cam.angle;
// ---- The two guardians. Each one says goodbye to the fight, then stays in town.
const sitPose=(p,bones)=>bodyMotion(bones,0,1,[.02+(still()?0:.006*S(clock*1.6)),0,0],{tall:.86,wide:1.05});
const calmPose=(p,bones)=>bodyMotion(bones,0,1,[still()?0:.008*S(clock*1.4),0,0],{tall:1+(still()?0:.008*S(clock*1.4))});
const bowPose=(p,bones)=>bodyMotion(bones,0,1,[.075,0,0],{tall:.97});
const guardians=[
 {...fighter('flufflelgolem',0),npcName:'Moss Warden',flag:'warden',level:1,x:-6.35,z:-2.35,yaw:.95,guest:true,tall:2.1,pose:calmPose},
 {...fighter('cuddlecrown',0),npcName:'Crown Regent',flag:'crown',level:2,x:2.75,z:-5.35,yaw:-.35,guest:true,tall:2.05,pose:calmPose}
];
let parting=null,partingNext=null;
function townGuardians(){
 if(!exploring||indoors()||ending)return [];
 if(parting)return [parting];
 const a=team[0];return guardians.filter(g=>progress.has(g.flag)&&distance(a,g)<15).map(g=>{
  if(!conversationFocus)g.yaw+=Math.atan2(S((distance(a,g)<3.2?Math.atan2(a.x-g.x,a.z-g.z):g.rest??=g.yaw)-g.yaw),C((distance(a,g)<3.2?Math.atan2(a.x-g.x,a.z-g.z):g.rest)-g.yaw))*.06;
  g.y=marketHeight(g.x,g.z);return g})
}
const guardianNear=a=>exploring&&!indoors()?guardians.find(g=>progress.has(g.flag)&&distance(a,g)<1.75):null;
// They are big. Step around them, not through them.
function aroundGuardians(a){
 for(const g of guardians){
  if(!progress.has(g.flag))continue;
  const d=distance(a,g);if(d>=.82||d<.001)continue;
  const x=g.x+(a.x-g.x)/d*.82,z=g.z+(a.z-g.z)/d*.82;if(clearPath(x,z,.2)&&ground(x,z)){a.x=x;a.z=z}
 }
}
const guardianLines={
 warden:['“The light is in good hands.” It taps the ground, very gently.','“You jumped well, small one. Again, sometime?”','“Four beacons. I have not counted to four in a long, long while.”'],
 crown:['“It is brighter with company. I should have tried it sooner.”','“The Orchard Seller calls me ‘dear.’ Nobody has ever called me ‘dear.’”','“You dodge better than I rule. Care for another round?”']
};
function meetGuardian(g){
 speaker=g;const n=g.chats=(g.chats??-1)+1,lines=guardianLines[g.flag];
 talk(g.npcName,lines[n%lines.length],[['Friendly rematch',()=>{closeTalk();beginBoss(g.level)}]])
}
// Right after the win: no lift-off beam, just the boss, the player and one line.
function sayGoodbye(level,next){
 const g=guardians[level-1];
 parting={...g,x:1.25,z:-.75,yaw:-.95,y:marketHeight(1.25,-.75),tall:level===1?2.35:2.25,pose:level===1?sitPose:bowPose};
 Object.assign(team[0],{x:-.55,z:.35,yaw:2.1});cx=team[0].x;cz=team[0].z;
 if(level===2){lightRun=clock+.5;bellAt=clock+.5}
 speaker=parting;partingNext=next;
 talk(g.npcName,level===1?'“You stood your ground. The light is in good hands. I will guard the door with you now.”':'“I thought sharing it would make it smaller. Then let it shine for everyone.”',[])
}
function stepParting(){
 if(bellAt!==null&&clock>=bellAt){bellAt=null;gameSound('beacon',Math.max(1,countLit()))}
 if(!partingNext||speaking)return;
 const next=partingNext;partingNext=parting=null;next()
}
// The beaten boss stays in the picture while the trainer and Pal celebrate, unless it would stand in front of them.
function sittingBoss(){
 const b=boss&&team[1];if(!b||!victory?.leave)return [];
 const p=victory.p;if((b.x-p.x)*cam.s+(b.z-p.z)*cam.c>-.4)return [];
 return [{...fighter(b.id,0),x:b.x,z:b.z,y:marketHeight(b.x,b.z),yaw:Math.atan2(p.x-b.x,p.z-b.z),guest:true,tall:3.15,pose:sitPose}]
}
// ---- Neighbors remember.
const vaultRooms={Seller:0,Apprentice:1,Astronomer:2};
const helpedInVault=id=>id in vaultRooms&&(vaultCleared()||deskSave().part>vaultRooms[id]);
const vaultThanks={Seller:'You’re the one who got my fruit stand back online!',Apprentice:'It’s you! You got my mail working again.',Astronomer:'You gave me my stars back.'};
const settledNews={
 Seller:['Mist Kitty naps under my stall now, and Bone Pup guards the peaches.'],
 Apprentice:['Watch the crane! Full carts are rolling out all day again.'],
 Astronomer:['Travelers follow the lit ring now. Nobody has been lost since.'],
 Holly:['It’s always winter in Frostveil, so our festival never has to end.'],
 Attendant:['The lanterns carry all the way across the ice. Nobody walks home in the dark.']
};
const afterwards={
 Seller:'The Crown Regent stopped by for a peach. Such good manners!',
 Apprentice:'Tock saluted the Crown Regent this morning. I think they’re friends now.',
 Astronomer:'Four beacons, one sky. I drew you into tonight’s chart.',
 Attendant:'I watched all four lights from the pier. Reef stayed up past bedtime.',
 Noelle:'You brought every light home! The next cocoa is on me.',
 Nick:'The Crown Regent asked me for a toy. I made a tiny crown.',
 Holly:'I rang one bell for each beacon. Four bells, just for you.',
 Nia:'Even the Moss Warden visits the fountain now. It likes the sound.',
 mentor:'You brought every light back, and you made two new friends doing it. I couldn’t be prouder.',
 Otto:'We have two new stops on the route: the Moss Warden and the Crown Regent!'
};
const chats={};
// What a settled neighbor talks about. Newest news first, then around again, never the same line twice in a row.
function neighborNews(id,base=[]){
 const pool=[...(progress.has('crown')?[afterwards[id]]:[]),...base,...(settledNews[id]||[]),...(helpedInVault(id)?[vaultThanks[id]+' I haven’t forgotten.']:[]),...(wornHat()?['That hat looks great on you, by the way.']:[])].filter(Boolean);
 if(!pool.length)return null;
 const n=chats[id]=(chats[id]??-1)+1;return pool[n%pool.length]
}
