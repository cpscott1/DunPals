// Conversations. Words type out, the mouth moves only while they do, and the body follows what is being said.
// Quiet lines stay small. One clear pose lands on the big ones. The trainer listens and reacts.
// With reduced motion on, nothing here moves and the whole line shows at once.

// Where each painted eye and mouth sits, in parts of the character's height.
// eye: center x, center y, half width, half height. mouth: line height, half width, how far the corners rise, hair rule.
// box: the patch of skin that hides the painted mouth. tone: that skin's colour, and how it changes across the patch.
// lip: colour and thickness. grin: the resting art shows teeth, so this person never quite closes up between words.
// Trainers only listen, so they have no mouth here.
const faces={
 mentor:{eye:[0,0,0,0],skin:[.7,.425,.269],
  mouth:[.7745,.027,.0045,1],box:[.7745,.034,.0085],lip:[.64,.36,.25,.002],tone:[.73,.476,.311,.002,0,.003,0,0,0,-.001,.001,0]},
 Nia:{eye:[.0415,.7805,.0235,.0155],skin:[.747,.467,.337],
  mouth:[.7263,.029,.0075,0],box:[.7262,.042,.0165],lip:[.7,.36,.28,.0034],tone:[.748,.516,.377,-.005,-.016,-.012,.01,-.014,-.01,.005,-.008,-.006]},
 Seller:{eye:[.04,.8265,.02,.0105],skin:[.939,.686,.553],
  mouth:[.7649,.035,.0084,0],box:[.7655,.044,.014],lip:[.93,.47,.42,.0032],tone:[.955,.727,.587,.002,-.023,-.022,-.001,-.027,-.016,0,-.003,-.002]},
 Apprentice:{eye:[.0415,.7735,.0215,.017],skin:[.98,.725,.55],
  mouth:[.7217,.032,.0083,0],box:[.7245,.048,.013],lip:[.9,.6,.46,.0012],tone:[.98,.727,.57,.002,-.015,-.013,0,0,0,0,-.005,-.006]},
 Astronomer:{eye:[.041,.814,.021,.0125],skin:[.767,.529,.39],
  mouth:[.7491,.034,.0095,0],box:[.75,.045,.014],lip:[.74,.42,.32,.0022],tone:[.819,.584,.443,0,-.009,-.007,.008,-.014,-.014,.001,-.007,-.007]},
 Attendant:{eye:[.0395,.836,.0215,.015],skin:[.976,.694,.565],
  mouth:[.7805,.03,.0098,0],box:[.7845,.041,.013],lip:[.95,.56,.46,.0018],tone:[.984,.737,.596,.008,-.039,-.037,.006,-.059,-.048,-.002,-.028,-.026]},
 Noelle:{eye:[.036,.8155,.0195,.0133],skin:[.741,.461,.337],
  mouth:[.7635,.031,.008,0],box:[.7625,.047,.0215],lip:[.66,.24,.22,.0036],tone:[.776,.485,.365,.004,-.004,-.003,0,0,0,-.001,-.001,-.001],grin:true},
 Nick:{eye:[0,0,0,0],skin:[.6,.38,.28],
  mouth:[.78,.034,.004,3],box:[.7785,.043,.0165],lip:[.56,.25,.18,.0022],tone:[.635,.345,.25,0,0,0,0,0,0,0,0,0],grin:true},
 Holly:{eye:[.0455,.786,.0235,.02],skin:[.986,.784,.665],
  mouth:[.7265,.029,.007,0],box:[.7185,.044,.0265],lip:[.95,.55,.49,.0018],tone:[.986,.744,.634,.001,-.003,0,0,0,0,0,-.002,-.002],grin:true},
 Otto:{eye:[.053,.824,.0265,.0235],skin:[.83,.57,.42],
  mouth:[.743,.024,.003,2],box:[.744,.036,.015],lip:[.77,.42,.33,.0018],tone:[.838,.592,.455,0,0,0,0,0,0,0,0,0],grin:true},
 hanaStride:{eye:[.0425,.82,.0215,.0145],skin:[.951,.71,.584]},
 kaiStride:{eye:[.0405,.792,.021,.0147],skin:[.663,.433,.318]},
 leoStride:{eye:[.0405,.8015,.022,.014],skin:[.876,.627,.463]},
 mayaStride:{eye:[.036,.798,.02,.0143],skin:[.835,.549,.416]},
 soraStride:{eye:[.0395,.8043,.0205,.0135],skin:[.969,.784,.671]},
 zuriStride:{eye:[.044,.852,.0235,.0165],skin:[.71,.461,.343]}
};
if(typeof studioAssets==='object')for(const id in faces)if(studioAssets[id])studioAssets[id].face=faces[id];
// Two blinks in every nine seconds, at a different moment for each person.
function blinkAt(t,seed){
 const u=((t+seed*3.7)%8.7+8.7)%8.7,near=Math.min(Math.abs(u-3.15),Math.abs(u-7.03));
 return Math.max(0,1-near/.1)
}
// Mouths are a few flat drawings that swap, about eight a second. Nothing stretches.
// Each is [width, rise of the upper lip, drop of the lower lip, height of the teeth].
const mouthShapes={
 shut:[0,0,0,0],part:[.66,.0011,.0019,.0014],small:[.62,.0015,.004,.0016],mid:[.72,.0018,.006,.0019],
 open:[.7,.0021,.0086,.0021],wide:[.86,.0018,.0044,.0027],round:[.44,.0026,.0064,0]
};
const mouthBeat=.12;
// The sound under way picks the drawing. The same one never shows twice in a row, so the mouth keeps moving.
function mouthFor(c,last,grin){
 const rest=grin?'part':'shut',k=c.toLowerCase();
 let s=/[.!?,;:]/.test(k)?rest:/[mbp]/.test(k)?rest:/[ah]/.test(k)?'open':/[ouwr]/.test(k)?'round':/[eiy]/.test(k)?'wide':/[a-z0-9]/.test(k)?'mid':'small';
 if(s===last)s=s==='mid'?'small':s==='small'?rest:s===rest?'small':'mid';
 return s
}
let mentorGreets=-1;
function mouthNow(m){
 if(still())return mouthShapes.shut;
 if(line?.model===m)return mouthShapes[line.mouth];
 // Mr. Cam says hello as players walk up.
 if(m===studioAssets.mentor&&mentorGreets>=0&&mentorGreets<1.5)return mouthShapes[['mid','wide','shut','open','small','round','part'][Math.floor(mentorGreets/mouthBeat)%7]];
 return mouthShapes.shut
}
// Called for every character drawn. Anyone without a measured face switches the painting off.
function setFace(m){
 const f=m.face;
 gl.uniform4f(u('faceEye'),...f.eye);gl.uniform3f(u('faceSkin'),...f.skin);
 if(m!==studioAssets.mentor)gl.uniform2f(u('expression'),still()?0:blinkAt(clock,f.eye[1]*40),0);
 const shape=f.mouth?mouthNow(m):mouthShapes.shut;
 gl.uniform4f(u('mouthShape'),...shape);
 if(!shape[0])return;
 gl.uniform4f(u('faceMouth'),...f.mouth);gl.uniform3f(u('faceBox'),...f.box);gl.uniform4f(u('faceLip'),...f.lip);gl.uniform1f(u('faceRound'),f.grin?1:0);
 for(let i=0;i<4;i++)gl.uniform3f(u('faceTone['+i+']'),f.tone[i*3],f.tone[i*3+1],f.tone[i*3+2])
}
function clearFace(){gl.uniform4f(u('faceEye'),0,0,0,0);gl.uniform4f(u('mouthShape'),0,0,0,0)}

// ---- The line on screen ----
const typeSpeed=58,typeLimit=2.8;
let line=null;
const typing=()=>!!line&&!line.done;
const sentencesOf=text=>[...text.matchAll(/(?:\b(?:Mr|Mrs|Ms|Dr)\.|[^.!?])+[.!?]*[”’")]*\s*/g)].map(m=>({from:m.index,to:m.index+m[0].length,text:m[0].trim()})).filter(s=>s.text);
// What a sentence feels like. Most plain sentences get no gesture at all.
function moodOf(text,quiz){
 const s=text.toLowerCase();
 if(/^(not yet|almost|careful|wait|oops|hmm|sorry)/.test(s))return 'gentle';
 if(/^(hi|hey|hello|welcome|good (morning|day|evening)|come in)\b/.test(s))return 'greet';
 if(/\?["”’]?$/.test(s))return quiz?'think':'ask';
 if(/\b(thank|thanks|proud|friends?|together|grateful|care about|means a lot|crew|kind of you)\b/.test(s))return 'heart';
 if(/!["”’]?$/.test(s))return s.length<46?'cheer':'open';
 if(/\b(follow|find|track|look for|over there|path|bridge|north|south|east|west|behind|beside|near the|by the|outside)\b/.test(s))return 'point';
 if(/\b(maybe|wonder|think|remember|used to|once|long ago)\b/.test(s))return 'think';
 return 'plain'
}
// How big and how quick each person moves, and which hand leads.
const manners={
 mentor:{size:.85,pace:.9,hand:1,plain:'explain'},Nia:{size:1.05,pace:1.15,hand:0,plain:'explain'},
 Seller:{size:.8,pace:.85,hand:0,plain:'heart'},Apprentice:{size:1.15,pace:1.25,hand:1,plain:'open'},
 Astronomer:{size:.8,pace:.75,hand:0,plain:'think'},Attendant:{size:.75,pace:.85,hand:1,plain:'explain'},
 Noelle:{size:1,pace:1.1,hand:0,plain:'open'},Nick:{size:1.1,pace:.9,hand:1,plain:'open'},
 Holly:{size:1,pace:1.2,hand:0,plain:'explain'},Otto:{size:.95,pace:.9,hand:1,plain:'explain'}
};
const mannerOf=id=>manners[id]||{size:1,pace:1,hand:0,plain:'explain'};

function startLine(el,quiz){
 line=null;
 const p=conversationFocus?.p,box=el.querySelector?.('p');
 if(!box||typeof document.createTreeWalker!=='function')return;
 // A pump panel redraws itself on every press. Only fresh words from someone type out.
 if(still()||flowTest||!p||p.shot||p.id==='fountain')return;
 const walk=document.createTreeWalker(box,4),nodes=[];
 while(walk.nextNode())if(walk.currentNode.nodeValue.trim())nodes.push(walk.currentNode);
 const bits=[];let total=0,text='';
 for(const node of nodes){
  // Unsaid words are see-through, not missing, so the box never jumps and screen readers get the full line.
  const said=document.createElement('span'),rest=document.createElement('span'),value=node.nodeValue;
  rest.className='unsaid';rest.textContent=value;
  node.replaceWith(said,rest);
  bits.push({said,rest,value,from:total});total+=value.length;text+=value
 }
 if(!total)return;
 // A new paragraph ends a sentence even without a full stop.
 const sentences=bits.flatMap(b=>sentencesOf(b.value).map(s=>({...s,from:s.from+b.from,to:s.to+b.from})));
 let last='';
 for(const s of sentences){
  s.mood=moodOf(s.text,quiz);
  // One pose at a time: no repeats, and plain talk rests between gestures.
  if(s.mood===last)s.mood='rest';
  last=s.mood
 }
 const id=p.id==='Nia'||people.includes(p)?p.id:p===camGuide?'mentor':p===otto?'Otto':null;
 line={el,bits,text,total,sentences,id,model:id?studioAssets[id]:null,shown:0,index:-1,at:clock,cue:clock,mood:'rest',from:'rest',voice:0,mouth:'shut',mouthAt:clock,tail:.5,
  speed:Math.max(typeSpeed,total/typeLimit),done:false,doneAt:0};
 el.classList?.add('typing')
}
function finishLine(hurried=true){
 if(!typing())return;
 if(hurried)line.tail=.25;
 for(const b of line.bits){b.said.textContent=b.value;b.rest.textContent=''}
 line.shown=line.total;line.done=true;line.doneAt=clock;line.el.classList?.remove('typing');
 const s=line.sentences.length-1;if(s>line.index)cueSentence(s)
}
function cueSentence(i){
 line.index=i;const mood=line.sentences[i].mood;
 line.from=line.mood;line.mood=mood;line.cue=clock
}
function stepLine(dt){
 if(!line)return;
 if(!line.done){
  const before=line.shown;line.shown=Math.min(line.total,line.shown+dt*line.speed);
  const n=Math.floor(line.shown);
  for(const b of line.bits){
   const k=Math.max(0,Math.min(b.value.length,n-b.from));
   if(b.k!==k){b.k=k;b.said.textContent=b.value.slice(0,k);b.rest.textContent=b.value.slice(k)}
  }
  let i=line.index;while(i+1<line.sentences.length&&line.sentences[i+1].from<=n)i++;
  if(i!==line.index)cueSentence(i);
  if(line.shown>=line.total&&before<line.total)finishLine(false)
 }
 // The mouth keeps going for a moment after the last word lands, then settles into the resting art.
 const grin=!!line.model?.face?.grin,after=line.done?clock-line.doneAt:0;
 if(line.done&&after>=line.tail)line.mouth='shut';
 else if(clock-line.mouthAt>=mouthBeat){
  line.mouthAt=clock;
  line.mouth=line.done?(line.mouth==='small'?'part':'small'):mouthFor(line.text[Math.floor(line.shown)]||' ',line.mouth,grin)
 }
 // The head rides the voice a little.
 const open=mouthShapes[line.mouth][2]/.0086;line.voice+=(open-line.voice)*Math.min(1,dt*14);
 if(line.mouth==='shut'&&line.done&&line.voice<.02)line.voice=0
}

// The world still waits during a conversation. Only the people in the shot move.
let talkWait=0;
function talkFrame(dt){
 if(still())return;
 // Weak computers draw every other frame here, so words and answers stay quick.
 talkWait+=dt;if(env.low&&talkWait<.03)return;
 dt=Math.min(.1,talkWait);talkWait=0;clock+=dt;stepLine(dt);
 if(conversationFocus){view(0);render()}
}
// The first press while someone is talking shows the rest of the line. The next one answers.
function hurryLine(e){
 if(!typing()||e.code==='Tab'||/^(Shift|Alt|Control|Meta)/.test(e.code||''))return false;
 e.preventDefault?.();finishLine();return true
}

// ---- The shot ----
// Look past the trainer's shoulder at whoever is talking, close enough to see the face and hands.
// Pals and machines keep their own wider shots. Of the two shoulders, take the one with the stall or fountain behind.
function closeAngle(p,backdrop){
 if(!people.includes(p)&&p!==camGuide&&p!==otto)return undefined;
 const a=team[0],toward=Math.atan2(a.x-p.x,a.z-p.z),now=conversationFocus.angle,apart=(m,n)=>Math.abs(Math.atan2(S(m-n),C(m-n)));
 const clear=r=>!backdrop||(backdrop.x-p.x)*S(r)+(backdrop.z-p.z)*C(r)<=0;
 const solids=new Set();
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)for(const s of cells.get(cell(p.x+2*i,p.z+2*j))||[])solids.add(s);
 // Lamps, posts and crates standing between the camera and the speaker count against a view.
 const blocked=r=>{
  let sum=0;const side=(a.x-p.x)*C(r)-(a.z-p.z)*S(r)>0?1:-1;
  for(const s of solids){
   const dx=s.x-p.x,dz=s.z-p.z,front=dx*S(r)+dz*C(r),wide=(dx*C(r)-dz*S(r))*side,size=Math.max(s.r,s.w||0,s.d||0);
   if(front>.55&&front<3.6&&wide>-.75-size&&wide<.95+size)sum++
  }
  return sum
 };
 const near=[.62,.5,.8,.95].flatMap((turn,i)=>[toward-turn,toward+turn].map(r=>({r:p===otto?postView(r):r,cost:i*.3})));
 const views=near.filter(v=>clear(v.r)).map(v=>({r:v.r,cost:v.cost+blocked(v.r)+.25*apart(v.r,now)}));
 return views.sort((m,n)=>m.cost-n.cost)[0]?.r??now
}
function faceView(){
 const {p,close}=conversationFocus,a=team[0],h=p.h||1.58,floor=marketHeight(p.x,p.z),tall=width<height;
 unit=Math.min(height*.42,width*.62);
 // Step back when the trainer stands far away, so the shoulder never fills the screen.
 const reach=distance(a,p)*C(Math.atan2(a.x-p.x,a.z-p.z)-close),dist=Math.max(height*1.11/unit,reach+1.55);
 unit=height*1.11/dist;
 // The trainer's shoulder goes on one side of the picture and the speaker on the other.
 const side=(a.x-p.x)*C(close)-(a.z-p.z)*S(close)>0?1:-1,shift=side*(tall?.05:.13)*width/unit;
 Object.assign(cam,{x:p.x+shift*C(close),z:p.z-shift*S(close),c:C(close),s:S(close),up:C(.10),down:S(.10),
  focus:floor+Math.max(h,1.52)*.84-height*.235/unit,dist})
}

// ---- Bodies ----
// Arms are aimed in the character's own space: x to the side, y up, z toward the listener.
// The left list is the leading hand on its own side. mirror() makes the other one.
const mirror=v=>[-v[0],v[1],v[2]];
const poseBook={
 rest:()=>({}),
 greet:t=>({a:{up:[.60,.10,.42],fore:[.16+.24*S(t*9.5),.95,.24]},tilt:.07,look:.04}),
 explain:t=>({a:{up:[.34,-.88,.34],fore:[.20,.18+.16*S(t*5.2),.95]},nod:.03*S(t*5.2),look:.05}),
 open:t=>({a:{up:[.44,-.86,.26],fore:[.50,.10+.10*S(t*4.6),.84]},b:{up:[.44,-.86,.26],fore:[.50,.02+.10*S(t*4.6+.5),.84]},bend:-.03}),
 heart:()=>({a:{up:[.36,-.86,.36],fore:[-.62,.46,.63]},nod:.09,tilt:.06}),
 think:t=>({a:{up:[.16,-.80,.58],fore:[-.34,.90,.26]},b:{up:[.20,-.92,.32],fore:[-.86,.10,.50]},tilt:.11,look:.12+.03*S(t*1.6),nod:-.06}),
 ask:()=>({a:{up:[.44,-.88,.18],fore:[.74,.20,.64]},b:{up:[.44,-.88,.18],fore:[.74,.14,.64]},tilt:.12,nod:-.04}),
 point:()=>({a:{up:[.72,-.42,.54],fore:[.84,.06,.54]},look:.24,lean:-.03}),
 cheer:t=>({a:{up:[.56,-.46,.52],fore:[.16,.95,.26]},b:{up:[.56,-.50,.50],fore:[.16,.93,.30]},nod:-.09,bend:-.05,hop:Math.max(0,S(t*9))*(t<.7?1:0)}),
 gentle:t=>({a:{up:[.32,-.90,.30],fore:[.30,.04,.95]},look:.13*S(t*7)*(t<1.4?1:0),tilt:.06,nod:.03})
};
const easeOut=x=>{x=Math.max(0,Math.min(1,x));return 1-(1-x)**3};
// The pose snaps in within a quarter second, holds, and relaxes once the line has settled.
function moodPose(name,t,size,hand){
 const p=poseBook[name](t),flip=v=>v&&{up:unitVec(v.up),fore:unitVec(v.fore)},right=v=>v&&{up:mirror(v.up),fore:mirror(v.fore)};
 const lead=flip(p.a),other=flip(p.b),side=hand?1:-1;
 // arms[0] is the character's right arm, on the -x side.
 return {arms:hand?[right(other),lead]:[right(lead),other],nod:(p.nod||0)*size,look:(p.look||0)*size*side,tilt:(p.tilt||0)*size*side,bend:(p.bend||0)*size,lean:(p.lean||0)*size*side,hop:(p.hop||0)*size}
}
function mixPose(a,b,k,wa,wb){
 const out={arms:[0,1].map(i=>{
  const p=a.arms[i],q=b.arms[i];
  if(!p&&!q)return null;
  if(!p)return {...q,w:wb*k};
  if(!q)return {...p,w:wa*(1-k)};
  const l=(m,n)=>unitVec(m.map((v,j)=>v+(n[j]-v)*k));
  return {up:l(p.up,q.up),fore:l(p.fore,q.fore),w:wa+(wb-wa)*k}
 })};
 for(const f of ['nod','look','tilt','bend','lean','hop'])out[f]=a[f]+(b[f]-a[f])*k;
 return out
}
function speakerPose(id){
 const w=mannerOf(id),name=n=>n==='plain'?w.plain:n,t=clock,age=(clock-line.cue)*w.pace;
 const hold=line.done?1-easeOut((clock-line.doneAt-1.5)/.7):1;
 const now=line.done&&hold<=0?'rest':name(line.mood);
 const g=mixPose(moodPose(name(line.from),9,w.size,w.hand),moodPose(now,age,w.size,w.hand),easeOut(age/.26),1,hold);
 for(const f of ['nod','look','tilt','bend','lean'])g[f]*=now==='rest'?1:.35+.65*hold;
 // Small life under everything: weight shifting, and the head riding the voice.
 g.lean+=.018*S(t*.9*w.pace);g.look+=.03*S(t*.63+1);g.nod+=.05*line.voice*S(t*8.2)+.012*S(t*1.9);
 return g
}
// The trainer hears each sentence end, tilts at a question and perks up at good news.
function listenerPose(){
 const g={arms:[null,null],nod:.012*S(clock*1.8),look:.02*S(clock*.7),tilt:0,bend:0,lean:.012*S(clock*.8+2),hop:0};
 if(!line)return g;
 const age=clock-line.cue,back=line.index>0||line.done?clock-(line.done?line.doneAt:line.cue):9;
 if(back<.62)g.nod+=.15*Math.abs(S(Math.PI*back/.31))*(1-back/.62);
 const k=easeOut(age/.35);
 if(line.mood==='ask'||line.mood==='think')g.tilt=.10*k;
 if(line.mood==='cheer'){g.nod-=.05*k;g.bend=-.02*k}
 return g
}
// Resident scans have no motion clips, so build their resting pose here: arms down, breathing.
const aboutX=a=>[S(a/2),0,0,C(a/2)],aboutZ=a=>[0,0,S(a/2),C(a/2)];
function restQuat(m,k,t){
 if(k===4)return aboutZ(m.armRest);
 if(k===10)return aboutZ(-m.armRest);
 if(k===2)return aboutX(.022*S(t*1.92));
 return [0,0,0,1]
}
const speaks=p=>!!line&&conversationFocus?.p===p&&!still();
// Pals have no hands or painted lips to move. They bounce on the words, nod and tilt instead.
function palTalk(a){
 if(!speaks(conversationFocus.p)||a!==conversationFocus.p&&a.npc!==conversationFocus.p.npc)return a;
 const v=line.voice,age=clock-line.cue,cheer=line.mood==='cheer'||line.mood==='greet'||line.mood==='open';
 const hop=cheer&&age<.62?Math.abs(S(Math.PI*age/.31))*(1-age/.62):0,side=line.index%2?1:-1;
 return {...a,onFoot:true,motion:0,y:(a.y||0)+.13*hop,lift:.9*hop,landing:0,bank:(line.mood==='ask'||line.mood==='think'?.8:.25)*side*easeOut(age/.4),
  pitch:.055*v*S(clock*9)+(line.mood==='heart'?.12:line.mood==='gentle'?.07:0)*easeOut(age/.3),yaw:a.yaw+.10*side*easeOut(age/.5)+.03*S(clock*1.3)}
}
// The companion looks from one speaker to the other.
const palListens=a=>still()||!line?a:{...a,yaw:a.yaw+.16*S(clock*.55),bank:.2*S(clock*.9),pitch:clock-line.cue<.5?.08*S(Math.PI*(clock-line.cue)/.5):0};
