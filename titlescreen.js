// The title screen. The highlighted button chooses a live scene: the road into the Astrarium for the
// adventure, two Pals squaring up for Rift Rumble, and the workshop at night for the mode still to come.
// Scenes are the real game world, so there are no extra pictures to load.
const titleScenes=[
 {id:'adventure',button:'tour',x:.78,z:-5.15,angle:-.10,pitch:.10,dist:4.8,focus:1.42,shift:.2,tall:1.2,drop:.13,phase:0},
 {id:'rumble',button:'start',x:.1,z:0,angle:.12,pitch:.11,dist:5.6,focus:1,shift:.205,tall:1.62,drop:.12,turn:-.05,phase:0},
 {id:'workshop',button:'workshop',x:4.84,z:4.53,angle:.55,pitch:.16,dist:8.5,focus:2.3,shift:.15,tall:1.2,drop:.10,phase:.5}];
let titleScene=0,titleNext=0,titleAt=0,titleSettled=false,titlePress=0,titleSlow=false,titleStart=0,titlePace=[],titleKeyNow='',titleDrawn=0;
const titleOn=()=>!playing&&!exploring&&!openingStep&&!demo&&!trialState&&!ending&&!$('home').hidden&&!$('launchMenu').hidden;
const titleTall=()=>height>560&&(width<=760||width<=height);
function chooseTitle(i,focus){
 titleNext=i;
 $('home').setAttribute?.('data-scene',titleScenes[i].id);
 if(focus)$(titleScenes[i].button).focus?.({preventScroll:true})
}
// The outgoing scene stays on top for a moment and fades. Reduced motion switches at once.
function titleTurn(){
 if(titleNext===titleScene)return;
 const fade=$('titleFade');
 if(!still()&&titleOn()&&fade.animate){
  fade.width=world.width;fade.height=world.height;
  const c=fade.getContext('2d');
  for(const layer of [sky,world,$('effects')])c.drawImage(layer,0,0,fade.width,fade.height);
  fade.hidden=false;
  fade.animate([{opacity:1},{opacity:0}],{duration:340,easing:'ease-in-out',fill:'forwards'}).onfinish=()=>{fade.hidden=true;fade.width=fade.height=1}
 }
 titleScene=titleNext;titleAt=clock
}
function titleView(focal){
 const q=titleScenes[titleScene],tall=titleTall(),ease=still()?1:1-(1-Math.min(1,(clock-titleAt)/7))**3;
 // A slow settle toward the scene, then the camera rests.
 const dist=q.dist*(tall?q.tall*Math.max(1,.62*height/width):Math.max(1,1.5*height/width))*(1.045-.045*ease);
 unit=focal/dist;
 const shift=tall?0:q.shift*width/unit,angle=tall?q.turn??q.angle:q.angle,c=C(angle),s=S(angle);
 Object.assign(cam,{c,s,up:C(q.pitch),down:S(q.pitch),x:q.x-shift*c,z:q.z+shift*s,dist,focus:q.focus-(tall?q.drop*height/unit:0)})
}
// Rift Rumble shows the chosen fighter and the next rival, trading light jabs.
const titleHero=()=>savedPal()||pick.value;
function titleCast(){
 const stand=(p,x,z,yaw,more)=>({...p,x,z,yaw,y:marketHeight(x,z)||0,motion:0,titled:true,...more});
 if(titleScene===0)return [stand(team[0],1.8,-4.75,3.1,{id:titleHero(),tall:adventurePalHeight})];
 if(titleScene===2||!team[1])return [];
 const t=(clock-titleAt)%5.6,jab=at=>still()||t<at||t>at+.46?0:.23*(1-(t-at)/.46);
 return [stand(team[0],-1.3,.3,.62,{motion:.6,attack:jab(1.5),move:0}),stand(team[1],1.25,-.1,-.8,{motion:.6,attack:jab(4.1),move:0})]
}
const titleFeet=()=>titleScene===0?[.95,-5,1.8,-4.75]:titleScene===1?[-1.3,.3,1.25,-.1]:[999,999,999,999];
function drawTitleTrainer(){
 if(titleScene!==0||!trainer)return;
 // The calm standing pose loads with the first view, so the trainer never changes stance on screen.
 const calm=studioAssets[trainer+'Stride'],id=calm&&readyModel(calm)?trainer+'Stride':trainer;
 lab.showHuman(id,.95,-5,1.58,still()?0:clock,3.1,marketHeight(.95,-5)||0)
}
// Low quality, reduced motion and computers that cannot keep up hold one still picture of the scene.
// It is drawn again when something changes, and once a second in case a sharper texture arrived.
function titleRests(elapsed){
 const now=last;
 if(!titleStart)titleStart=now;
 if(!titleSlow&&now-titleStart>4000){
  titlePace.push(elapsed);
  if(titlePace.length>60)titlePace.shift();
  titleSlow=titlePace.length===60&&titlePace.filter(s=>s>.05).length>45
 }
 if(!(env.low||still()||titleSlow))return false;
 const key=[titleScene,titleNext,width,height,pick.value,team[1]?.id,trainer,titleHero()].join();
 if(key===titleKeyNow&&now-titleDrawn<1000)return true;
 titleKeyNow=key;titleDrawn=now;return false
}
// Up and Down move through the menu. Left and Right change the fighter in Rift Rumble.
function titleKey(e){
 const step={ArrowUp:-1,ArrowDown:1}[e.code];
 if(step&&e.target!==pick){
  e.preventDefault?.();
  if(!e.repeat)chooseTitle((titleNext+step+titleScenes.length)%titleScenes.length,true);
  return true
 }
 if(e.code==='ArrowLeft'||e.code==='ArrowRight')return titleNext!==1;
 if(e.code==='Enter'&&!e.repeat&&!['BUTTON','SELECT'].includes(e.target?.tagName)){e.preventDefault?.();$(titleScenes[titleNext].button).onclick?.();return true}
 return false
}
titleScenes.forEach((q,i)=>{
 const button=$(q.button);
 button.onfocus=()=>chooseTitle(i);
 button.onpointerenter=e=>{if(e.pointerType==='mouse')chooseTitle(i,true)};
 button.onpointerdown=()=>{titlePress=titleNext}
});
// A finger cannot hover, so the first tap shows a mode and the next tap starts it.
$('launchMenu').addEventListener?.('click',e=>{
 const i=titleScenes.findIndex(q=>$(q.button).contains(e.target));
 if(i>=0&&e.pointerType==='touch'&&titlePress!==i){e.stopPropagation();e.preventDefault()}
},true);
// The workshop mode is not open yet. Mr. Cam's Workshop inside the adventure still is.
$('workshop').onclick=()=>{
 chooseTitle(2);
 if(!still())$('workshop').animate?.([{translate:'0'},{translate:'7px'},{translate:'-4px'},{translate:'0'}],{duration:240})
};
