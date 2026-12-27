// Conversations. Words type out, the mouth moves only while they do, and the body follows what is being said.
// Quiet lines stay small. One clear pose lands on the big ones. The trainer listens and reacts.
// With reduced motion on, nothing here moves and the whole line shows at once.

// Where each painted eye and mouth sits, in parts of the character's height.
// eye: center x, center y, half width, half height. mouth: line height, half width, how far the corners rise.
// box and patch: a small picture of this person's bare skin that covers the resting mouth. Clear parts are whiskers, which stay in front.
// lip: colour and thickness. grin: the resting art shows teeth, so this person never quite closes up between words.
// Trainers only listen, so they have no mouth here. art/faces/README.md says how these are made.
const faces={
 mentor:{eye:[.0418,.8425,.0215,.0170],skin:[.80,.52,.34],
  mouth:[.7722,.0385,.0062],box:[0.7715,0.05,0.015],lip:[.66,.365,.25,.0046],
  patch:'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'},
 Nia:{eye:[.0415,.7805,.0235,.0155],skin:[.747,.467,.337],
  mouth:[.7263,.029,.0075],box:[0.7262,0.043,0.0175],lip:[.7,.36,.28,.0034],
  patch:'iVBORw0KGgoAAAANSUhEUgAAABgAAAAMCAYAAAB4MH11AAABBElEQVQ4y51U223DMAzkqdqxo2SNztIN+teBAgRBAl9JUZQUh0baEtaTIo9P4+v0TimQ7a0IABH9bKItNtN3dlcGj85vPJOBi7VbHZsuGwU6SuOMB5PGufFgywQNfjcIoXiy/YGOKij+MCGH5Yo25OdplQ2PYjWA0q1QEGKxPeSIxK3lgonrdMOoumsPbAfEs8xOP+Uolosx4QFbiJAqOqJ9QFImo1jYPaD8TvuRvj0aZqZri31uz9+AsHo2o1K9DPlYIeR/YZ4Aqyfd02eeMer7gfgiGweA5gG17aC9QPb6ZaYmV8YX8bK5fHx+y/lyHb8BILpw3efGY21ZYOlsH7f7TX4AeR5K8/G2D9QAAAAASUVORK5CYII='},
 Seller:{eye:[.04,.8265,.02,.0105],skin:[.939,.686,.553],
  mouth:[.7649,.035,.0084],box:[0.7655,0.046,0.0155],lip:[.93,.47,.42,.0032],
  patch:'iVBORw0KGgoAAAANSUhEUgAAABgAAAAMCAYAAAB4MH11AAABRklEQVQ4y41TW3LDIAzcxaT5yfTqPUuPltZfdYIqCTAPO53aI8MIaXclYa6fHyIp4XH/Bt9v4OUCMAAQIJkl4Pl0YyDsVS+4LMASIEFN4wlLSZDHhu3+hetNsZYIPSHStkEWA7UgKYb2aAwMkAamewU1n4fohyVHyhpU5M+62gGiUZuacH1zdVmeDOCm3P1SyGzrC0tQESQeAMYl5+g+WolwR1a153Tis7M7G8BxSGCMWaySREcISkDtn4OwYDBXIkfSnYAYSH0+wbpON8MtBGqpDIod2hn4WFrHKFl9rcJmtFdgtybUJpcEqer+UQW6lrGt9kbUVtQAGeOHQWIGm/e9m37jovw1sIpbBQheA9f2TC2MbULygkimlh3bRJ7crLKNLfEERNr82jxGhWR/myYFIqWCCsABbWDyk3nYOzg7gvbT2fILYAJsBWnNjEIAAAAASUVORK5CYII='},
 Apprentice:{eye:[.0415,.7735,.0215,.017],skin:[.98,.725,.55],
  mouth:[.7217,.032,.0083],box:[0.7218,0.049,0.0135],lip:[.9,.6,.46,.0012],
  patch:'iVBORw0KGgoAAAANSUhEUgAAABgAAAAMCAYAAAB4MH11AAABK0lEQVQ4y31TMXLEIAzcxbw7dV6SNnlCyhTp06S4Kk2qtDdnNgjbIA58msFgkFa7QvD69iwsCxAjsASANgjZAAElIK3AanMCkxBsOwQoLsXf1nmBEmH+0ua/roh2SIuopg04f5uxJGUeyFiW3P7rqQGWENWogpmIaHRUsm+JjyQHo7ppDh64zI5Y8Wv+ZaIlKOwOvnJBXsGhwp2wV93ZkSxbPNgPzmqA28wh32Dq1/YbyTPvezTtrJ1Kcp5ErSIBD5R2TMmmxJefowQ5CZF735zrNsBJ2YbSqfagZxpS7lvOJHTB7Jlzfi+aEAyf3z+PS0+eALJr3QF85xqeXt5xvd2aUGl2Aa5N79e9i88QcmnD5fcPrx9feSN1FaqvtQ5318T4+Ng/OtOUkvAP/4p3CPXC+YMAAAAASUVORK5CYII='},
 Astronomer:{eye:[.041,.814,.021,.0125],skin:[.767,.529,.39],
  mouth:[.7491,.034,.0095],box:[0.75,0.047,0.0155],lip:[.74,.42,.32,.0022],
  patch:'iVBORw0KGgoAAAANSUhEUgAAABgAAAAMCAYAAAB4MH11AAABHklEQVQ4y4VUC67CMAyzu8I7K3fhdpwGBPXrL22XTTBNIjSJkzju+LjfpBiQhPaQ+WWzlQ+VoM8Her6wPd/Vn64b+HcBtg1iyGehJ6vnCDkCTAkx/5a35GU3q12DRkKvGwJ0jcOu5+p56gZmk6rALAWI0TzcY+DFU0AtInACrkVGdLNVCsiAeIBfOkIrQI0OWzx3IWuClYv4gjsy1Xm0YLN/5ZYC+hbYFjP9dD6fy0mr/Y+n1KyBa7dyBc4m4aqNsmSPzKXBHCYt4IcJsKdubH02EwcNnmJTRHXLtDTFxVPdzQWzyT16SgivqLwl7WkgcOheu/szp4ye2uMY/K0yNAXLgbGqKH8KhiI6z+wLnPfZ7rhwvjP2SYE01tvI+gezBl9Wya3U5gAAAABJRU5ErkJggg=='},
 Attendant:{eye:[.0395,.836,.0215,.015],skin:[.976,.694,.565],
  mouth:[.7805,.03,.0098],box:[0.7835,0.043,0.015],lip:[.95,.56,.46,.0018],
  patch:'iVBORw0KGgoAAAANSUhEUgAAABgAAAAMCAYAAAB4MH11AAABc0lEQVQ4y3VTUXbDIAyTgSTtf6+7u+x+vUC70Gg2BgLtxqsbeLEl2Siyf39R4gKmpBGAmIBFIwbw+QTvdyC/sOt+uVwAEeTHA3FZINuKcLsB6wYcB7BnyCsDFlnPOSMhRFDBoD9f1IQXqGEJ2C5g+EGMmqfgtuL1qn9RgVdQyUX2XksxDYbHIjIV1cEKa9DyWEP3KUK4aM6BvpRIQnASzaOqd246TX2vb6yDUAo8qopGYmftULOUpJJWAqsTI5Ca28TZU9hJnAANvGkYlNpdGOAxd9BIWqGpFbSjlJETUUckYS6qc/anj09MkYGVrqRiDCS1hi5+qLfmJ0Bpb4etFGDB25rqzsXeho8tsSlqoGOhfMD+TQKc90N08N7BeZSZ6B+Vs2TO+5Zr7ioEkyLM4CXULdVhHGS423haeiAZjZLk3Tk4gcsFl0v0i+yN1DGIOquQVIeVSXD2YuKHLrjiMLik+H00Ac9x2Bdvucc4f888CPwC3zKYGZZMq0YAAAAASUVORK5CYII='},
 Noelle:{eye:[.036,.8155,.0195,.0133],skin:[.741,.461,.337],
  mouth:[.7635,.031,.008],box:[0.7625,0.047,0.0215],lip:[.66,.24,.22,.0036],grin:true,
  patch:'iVBORw0KGgoAAAANSUhEUgAAABgAAAAMCAYAAAB4MH11AAABqElEQVQ4y3VU7VLjMAxcyQ49vuY+Hu0egvflOfjDMAO0XGzdSpbTForTRLYj7UrypvL48Nf6rqDxXpeKXoAGwdo7Doc92trw9PyCP3e3+HlzzTeC1/0eL+9v+HV/B2XMslyhqqIYUOlf/3XogSgfnPcfBF8KugrMDMQNa0YnUXTp+E2gQoCP1oJAi+L+9gYQibUHMQT8MTmOIihXha+FhLsKcx8uzC93dE8+lHtF6bgkUPjQkKxCaWM3fMc1SAKrAup+rWqyM3skOOce6Bl4tmIBE2PuDz4Z8yTpOXd3r95YSe0EsCjxpIJAGtlpBJwTbPMgGLszhy7p41adIMua9/aWTCNTgoyyvjDIXEjG5phYHl5bBtuZS77d+ATfDbkAvO13I4HLBrPvclb+RZRLwzK9zebDXEUkGGfmlx37mntbyy4jH58JPiSeFhgELkeNk58J6+h9Mp0WY58aZLPFND1EQjXZ0dZ1XSnFwi9xgJVTCVLHn8/gvOejDfF1ClfseYuPtQ8SPwNn9r8Dc0m55rMaB9dJANkyNzmSSMo6pJkZt9YR55py/w9zMug0xwuW2wAAAABJRU5ErkJggg=='},
 Nick:{eye:[0,0,0,0],skin:[.6,.38,.28],
  mouth:[.7795,.034,.005],box:[0.777,0.044,0.018],lip:[.56,.25,.18,.003],grin:true,
  patch:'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'},
 Holly:{eye:[.0455,.786,.0235,.02],skin:[.986,.784,.665],
  mouth:[.7265,.029,.007],box:[0.7225,0.044,0.0185],lip:[.95,.55,.49,.0018],grin:true,
  patch:'iVBORw0KGgoAAAANSUhEUgAAABgAAAAMCAYAAAB4MH11AAABGElEQVQ4y41UC3bDIAyTXLLd/wI9R6+2LcGz+RVIaOs8B8KzJVtA+Pe4K7834Mt8C1AScIe7ghqBeED3AzjM3W430FzNQbGoHA21eI/93QH3nx0BQQBhjogGJoKcoSnBn/zNBJzM5loALclSWeYW7WOKNd/ECLySCqraAmsHGakQYJprez1za6pjWj1GIBisVqAVuQnQhl5C0/RJ0lvpIrjm7KurVXFO6BmGioahBacujAC1mFoIS8Wnovjyc2BpnQpk1Paq1QmMK/ALieh78KlxtaDTmnYHgm8Ilrq/IJr23G5JPHXPdhK5VuxKunnZsAVRRwWI5T6wYz/HcxjT27BDvr1MOz6ed76RiN3Jq/cH5fbnv4IeEf+qn2nCdWDI0QAAAABJRU5ErkJggg=='},
 Otto:{eye:[.053,.824,.0265,.0235],skin:[.83,.57,.42],
  mouth:[.743,.024,.003],box:[0.744,0.037,0.0165],lip:[.77,.42,.33,.0018],grin:true,
  patch:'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'},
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
 const shape=f.skinArt?mouthNow(m):mouthShapes.shut;
 gl.uniform4f(u('mouthShape'),...shape);
 if(!shape[0])return;
 gl.uniform4f(u('faceMouth'),...f.mouth,0);gl.uniform3f(u('faceBox'),...f.box);gl.uniform4f(u('faceLip'),...f.lip);
 gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,f.skinArt);gl.activeTexture(gl.TEXTURE0)
}
// Load the skin pictures once. Until one is ready its owner simply keeps the resting mouth.
function loadFaces(){
 gl.uniform1i(u('facePatch'),3);
 for(const f of Object.values(faces))if(f.patch){
  const img=new Image();img.src='data:image/png;base64,'+f.patch;
  img.decode().then(()=>{
   const t=gl.createTexture();gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
   for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
   gl.activeTexture(gl.TEXTURE0);f.skinArt=t
  }).catch(()=>{})
 }
}
if(typeof studioAssets==='object'&&typeof gl==='object')loadFaces();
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
