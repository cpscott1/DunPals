// Use the campaign flags for guidance. Explicit journal pins always take priority.
function routeGoal(){
 const chosen=destination();
 if(chosen)return chosen;
 if(district(team[0].x,team[0].z)===1&&!progress.has('talk1')&&!countLit())return {...keepers[1],label:'Meet Lyra'};
 if(progress.has('crown'))return null;
 const here=district(team[0].x,team[0].z);
 if(here!==1&&lit(here))return {...halls[here],label:'Return to Sunspire'};
 if(countLit()===4||countLit()>=2&&!progress.has('warden'))
  return {...halls[1],label:progress.has('warden')?'Challenge the Crown Regent':'Challenge the Moss Warden'};
 const i=here!==1?here:outer.find(j=>!lit(j));
 if(i==null)return null;
 const [house,keeper,,item]=sites[i];
 if(found(i)===2)return {...halls[i],label:'Light the beacon at '+house};
 if(!progress.has('talk'+i))return {...keepers[i],label:here===1?'Cross to '+districts[i]:'Meet '+keeper};
 return {...relics.find(r=>r.i===i&&!progress.has(r.key)),label:'Collect '+item+' · '+found(i)+'/2'}
}
function setLabel(id,value){
 const node=$(id);if(node.textContent!==value)node.textContent=value
}
function guidePlayer(a,i,near){
 const target=routeGoal(),marker=$('waypoint');
 setLabel('region',names[a.id]+'  /  '+districts[i]);
 setLabel('task',target?.label||'All four beacons restored');
 setLabel('reward',pin!==null?'Tracking · Q to change':target?.npc==='Lyra'?'Find the gold diamond':i===1&&target?.label.startsWith('Cross')?'Follow the gold arrow':i===1?'The Four Beacons':'Beacon reward · +10 boss charge');
 marker.hidden=!target||distance(a,target)<1.3;
 if(!marker.hidden){
  const [px,py]=project(target.x,target.z,1.96);
  const dx=target.x-a.x,dz=target.z-a.z;
  const side=dx*cam.c-dz*cam.s,along=dx*cam.s+dz*cam.c;
  const off=px<24||px>width-24||py<105||py>height-106;
  const angle=Math.atan2(along,side);
  const radius=Math.min(width*.39/Math.max(.01,Math.abs(C(angle))),height*.29/Math.max(.01,Math.abs(S(angle))));
  marker.style.left=(off?width/2+radius*C(angle):px)+'px';
  marker.style.top=(off?height/2+radius*S(angle):py+3*S(clock*3))+'px';
  marker.style.transform='translate(-50%,-50%) rotate('+(off?angle:0)+'rad)';
  setLabel('waypoint',off?'➤':'◆')
 }
 setLabel('hints',near?'E  ·  '+near.verb+(near.shop?'   /   G  ·  Talk':''):'WASD  Move    ·    Space  Jump')
}
function showMode(home){
 $('home').hidden=!home;
 $('prefs').textContent=home?'Settings':'Menu';
 $('quests').hidden=$('guide').hidden=!exploring;
 $('waypoint').hidden=true;
 $('hints').hidden=home;
 $('tools').hidden=true;
 $('playbar').className=home?'':exploring?'explore':'duel';
 if(home){
  setLabel('tourLabel',hasJourney()?'Continue Adventure':'Start Adventure');
  setLabel('previewGoal',hasJourney()?countLit()+' of 4 beacons restored':'Meet Lyra in Sunspire Court');
  setLabel('learn',progress.has('shield-v1')?'Shield equipped · Train Cog':'Code a shield with Mr. Cam');
  setLabel('palIndex','Your DunPal  ·  '+(ids.indexOf(pick.value)+1)+' / '+ids.length);
  setLabel('trait',abilities[pick.value][0]);
 }else if(!exploring)setLabel('hints','J  Strike   ·   K  Special   ·   L  Guard   ·   Shift  Dodge')
}
function menu(open){
 $('tools').hidden=!open;paused=open;keys.clear();cam.drag=null;
 if(!open)return;
 $('restart').hidden=exploring||!$('home').hidden;
 $('returnHome').hidden=!$('home').hidden;
 setLabel('toolTitle',playing?'Paused':$('home').hidden?'Match over':'Settings');
 setLabel('resume',playing?'Resume':'Back');
 setLabel('controlList','WASD move · C walk · Space double jump · Shift dodge. '+(exploring?'E interact · Q quests · M face workshop in Sunspire.':'J strike · K special · L guard · U ultimate at full charge.')+' Drag to orbit. Scroll to zoom.');
}

// Keep adventure choices in the existing save, independent of Arena picks.
let openingStep=0,previousPick;
function savedPal(){return ids.find(id=>progress.has('partner:'+id))}
function hasJourney(){
 return progress.has('talk1')||countLit()>0||outer.some(i=>found(i)||progress.has('talk'+i))
}
function startJourney(){
 tour.blur();
 if(hasJourney()){
  if(savedPal()&&savedPal()!==pick.value){previousPick=pick.value;choosePartner();return}
  reset(true,true);return
 }
 previousPick=pick.value;
 openingStep=1;
 reset(false);
 team[0]=fighter('lanternwhisp',0);
 team[0].x=team[0].yaw=0;
 renderOpening();$("advance").focus?.()
}
function renderOpening(){
 const choosing=openingStep===3;
 $('opening').hidden=false;
 $('launchMenu').hidden=$('prefs').hidden=true;
 $('palRoster').hidden=!choosing;
 $('styles').hidden=!choosing;
 $('skipStory').hidden=choosing;
 setLabel('chapter',choosing?'Choose your companion · All 11 available':'Lyra   /   Sunspire Court   ·   '+openingStep+' of 2');
 const [move,,,effect]=abilities[pick.value];
 setLabel('beat',choosing?names[pick.value]:openingStep===1?'A light went out':'Pip needs us');
 setLabel('line',choosing?move+' · '+effect+'.':openingStep===1?'“Look across the west bridge! Bloomfall’s beacon has gone dark. The little Pals need that light to find their way home.”':'“Pip is searching for two petals to rekindle the beacon. Will you take a friend across the bridge and help?”');
 setLabel('advance',choosing?'Adventure with '+names[pick.value]:openingStep===1?'What happened?':'Let’s find Pip');
 if(choosing)setLabel('palIndex','Browse all 11  ·  '+(ids.indexOf(pick.value)+1)+' / 11')
}
function refreshPal(){
 reset(false);
 if(openingStep===3)renderOpening()
}
function choosePartner(){
 openingStep=3;refreshPal();$('advance').focus?.()
}
function leaveOpening(){
 openingStep=0;
 $('opening').hidden=true;
 $('launchMenu').hidden=$('prefs').hidden=$('palRoster').hidden=false;
 pick.value=previousPick;reset(false);tour.focus?.()
}
$('leaveStory').onclick=leaveOpening;
$('skipStory').onclick=choosePartner;
for(const [button,id] of [['quick','shadowpuff'],['tank','runturtle'],['gear','cogcritter']]){
 $(button).onclick=()=>{pick.value=id;refreshPal()}
}
$('advance').onclick=()=>{
 if(openingStep===1){openingStep=2;renderOpening();return}
 if(openingStep===2){choosePartner();return}
 if(openingStep!==3)return;
 previousPick=pick.value;
 for(const id of ids)progress.delete('partner:'+id);
 if(!hasJourney())progress.add('talk1');mark('partner:'+pick.value);
 leaveOpening();reset(true,true);tour.blur()
};
