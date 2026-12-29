
// Beacon Desk. Residents bring computer trouble to Otto's counter, and the player reads the card, stamps
// the right fix and picks a clear reply. The work itself is the game: every answer is on the card.
// Everything runs offline. One flag in the save holds coins, medals and personal bests.
const ticketBank=/*TICKETS*/;
const deskShifts={
 acc:{name:'Locked Doors',about:'Passwords and logins',job:'Account support',tools:['unlock','reset','deny','up']},
 net:{name:'Lost in the Sky',about:'Pages and connections',job:'Network support',tools:['cable','dns','dhcp','up']},
 odd:{name:'Strange Requests',about:'Tricks and tricky asks',job:'Security awareness',tools:['deny','unlock','reset','up']},
 hw:{name:'Loose Cables',about:'Screens, plugs and printers',job:'Desktop support',tools:['cable','restart','driver','up']},
 mix:{name:'Full Desk',about:'A little of everything',job:'Help desk, tier 1',tools:['unlock','reset','deny','cable','dns','dhcp']}
};
// Each stamp: everyday name, job name, ink color, icon.
const deskTools={
 unlock:['Unlock it','Unlock account','#1f8a70','M7 11V8a5 5 0 0 1 9.600-2M5 11h14v9H5zM12 14.500v2.500'],
 reset:['New password','Reset password','#2b6cb8','M14.500 9.500a4.500 4.500 0 1 0-4 4.470L12 15.500h2V18h2.500v2.500H20V17l-6-6zM9 8.500h.01'],
 deny:['Say no','Deny request','#b8433a','M6 6l12 12M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z'],
 cable:['Check the cable','Check cable (Layer 1)','#9a5b16','M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4'],
 dns:['Clear old names','Flush DNS cache','#7a4bb5','M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM9 9h5M9 13h5'],
 dhcp:['Get a new address','Renew DHCP lease','#0d7f94','M12 21s7-6.200 7-11.500a7 7 0 0 0-14 0C5 14.800 12 21 12 21zM12 7v5M9.500 9.500h5'],
 restart:['Restart it','Reboot device','#4d6b1f','M12 3v8M7 6a8 8 0 1 0 10 0'],
 driver:['Update its helper program','Update driver','#5b5f9e','M12 4v10M8 10l4 4 4-4M5 19h14'],
 up:['Send to Mr. Cam','Escalate (P1)','#a3427a','M12 20V6M6 11l6-6 6 6']
};
const deskFaces={Nia:'Nia',Seller:'Orchard Seller',Apprentice:'Foundry Apprentice',Astronomer:'Astronomer',Attendant:'Pier Attendant',Noelle:'Noelle',Nick:'Nick',Holly:'Holly',Otto:'Otto'};
const deskMedals=[null,['Bronze',15,'#d08a4e'],['Silver',30,'#b9c6d6'],['Gold',50,'#ffcf3f']],shiftTime=90,shiftTickets=8;
let desk=null;

// ---- Save. Damaged or older saves simply start this part fresh.
function deskSave(){
 const flag=[...progress].find(f=>f.startsWith('desk:'));let d={};
 try{d=JSON.parse(flag?.slice(5)||'{}')||{}}catch{}
 const map=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};
 return {coins:deskCoins(),day:typeof d.day==='string'?d.day:'',got:map(d.got),best:map(d.best),medal:map(d.medal),days:+d.days||0,part:Math.max(0,Math.min(4,Math.floor(+d.part)||0)),miss:+d.miss||0,case:+d.case||0,met:!!d.met,sparks:Array.isArray(d.sparks)?[...new Set(d.sparks.filter(k=>places.includes(k)))]:[],clean:+d.clean||0,pro:!!d.pro,calm:!!d.calm}
}
function deskStore(d){
 for(const f of [...progress])if(f.startsWith('desk:'))progress.delete(f);
 progress.add('desk:'+JSON.stringify(d));saveProgress()
}
const deskToday=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
// Three shifts a day, the same for everyone in the room, picked from the date alone.
function deskBoard(day=deskToday()){
 const [y,m,d]=day.split('-').map(Number),n=Math.round(Date.UTC(y,m-1,d)/864e5),keys=Object.keys(deskShifts);
 return [0,1,3].map(k=>keys[(n*2+k)%keys.length])
}

// ---- Rules. Medals come from clean tickets and accuracy. Luck and speed clicking never earn one.
const deskMedal=(clean,served)=>{const a=served?clean/served:0;return clean>=7&&a>=.85?3:clean>=5&&a>=.6?2:clean>=3&&a>=.37?1:0};
function deskShuffle(list){const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function deskDeal(kind){
 const tools=deskShifts[kind].tools;
 return deskShuffle(ticketBank.filter(t=>kind==='mix'?tools.includes(t.fix)&&t.t!=='odd':t.t===kind))
}
const deskWord=text=>{const [plain,job]=text.split('|');return desk?.pro&&job?job:plain};

function openDesk(){
 if(desk)return;
 const d=deskSave();
 rememberFocus();
 desk={view:'board',pro:d.pro,calm:d.calm,wasPaused:paused};paused=true;keys.clear();cam.drag=null;
 $('desk').hidden=false;behind(true);drawDesk()
}
function closeDesk(){
 if(!desk)return;
 titleKeyNow='';paused=desk.wasPaused;desk=null;$('desk').hidden=true;behind(false);keys.clear();returnFocus()
}
function startShift(kind){
 desk={...desk,view:'shift',kind,left:shiftTime,queue:deskDeal(kind),served:0,clean:0,run:0,longest:0,missed:[],shield:(savedPal()||pick.value)==='flufflelgolem',shielded:false,moved:0};
 nextTicket()
}
function nextTicket(){
 const q=desk;
 if(q.calm?q.served>=shiftTickets:q.left<=0)return endShift();
 if(!q.queue.length)q.queue=deskDeal(q.kind).filter(t=>t!==q.ticket);
 q.ticket=q.queue.shift();q.phase='stamp';q.ink=null;q.good=true;q.flip=Math.random()<.5;q.note='';
 gameSound('paper');drawDesk('new')
}
function stampTicket(id){
 const q=desk;if(q?.phase!=='stamp'||!deskShifts[q.kind].tools.includes(id))return;
 const right=id===q.ticket.fix;
 if(!right&&q.shield){
  // Fluffel Golem steadies the player's hand once each shift.
  q.shield=false;q.shielded=true;q.note='Fluffel Golem caught that one! Look at the card again.';gameSound('paper');drawDesk();return
 }
 q.ink=id;q.good=right;q.note='';gameSound('stamp');
 if(right){q.phase='reply';drawDesk('ink')}
 else{q.missed.push(q.ticket);settleTicket('Not that one.');drawDesk('ink')}
}
function sendReply(i){
 const q=desk;if(q?.phase!=='reply')return;
 const right=(i===0)!==q.flip;q.sent=i;
 if(!right){q.good=false;q.missed.push(q.ticket)}
 settleTicket(right?'Solved!':'Right fix, but that reply won’t help them.');drawDesk()
}
function settleTicket(lead){
 const q=desk;q.phase='why';q.lead=lead;q.served++;
 if(q.good){q.clean++;q.run++;q.longest=Math.max(q.longest,q.run);gameSound(q.run%5===0?'spree':'right',q.run)}
 else{q.run=0;gameSound('wrong');if(!q.calm)q.queue.splice(3,0,q.ticket)}
}
function endShift(){
 const q=desk,d=deskSave(),medal=deskMedal(q.clean,q.served),today=deskToday(),board=deskBoard(today);
 if(d.day!==today){d.day=today;d.got={}}
 if(medal&&!Object.keys(d.got).length)d.days++;
 // Each of today's shifts pays for its best medal once. A better medal pays the difference.
 const worth=board.includes(q.kind)&&medal?deskMedals[medal][1]:0,had=+d.got[q.kind]||0,pay=Math.max(0,worth-had);
 if(worth>had)d.got[q.kind]=worth;
 if(medal&&!d.got[q.kind])d.got[q.kind]=0;
 const old=+d.best[q.kind]||0;
 q.record=q.clean>old&&old>0;d.best[q.kind]=Math.max(old,q.clean);d.medal[q.kind]=Math.max(+d.medal[q.kind]||0,medal);
 d.coins+=pay;d.clean+=q.clean;d.pro=q.pro;d.calm=q.calm;deskStore(d);
 Object.assign(q,{view:'result',medal,pay,best:d.best[q.kind],onBoard:board.includes(q.kind)});
 gameSound(medal?'medal':'paper',medal);drawDesk()
}
// The clock only runs while there is something to decide. Reading why is always free.
function deskStep(dt){
 const q=desk;if(q?.view!=='shift'||q.calm||q.phase==='why')return;
 q.left=Math.max(0,q.left-dt);
 const bar=$('deskClock');if(bar?.style){bar.style.transform='scaleX('+(q.left/shiftTime).toFixed(3)+')';bar.className=q.left<15?'low':''}
}
function deskSetting(name,on){
 const d=deskSave();d[name]=desk[name]=on;deskStore(d);drawDesk()
}

// ---- Screens
const deskIcon=(id,size=26)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+deskTools[id][3]+'"/></svg>';
const deskFace=(who,cls='')=>portraitArt[who]?'<i class="face '+cls+'" style="background-image:url(data:image/jpeg;base64,'+portraitArt[who]+')"></i>':'<i class="face none '+cls+'">?</i>';
const deskName=t=>t.w[0]==='?'?t.w.slice(1):deskFaces[t.w];
const toolName=id=>deskTools[id][desk.pro?1:0];
const medalMark=(m,size=44)=>'<svg class="medal" width="'+size+'" height="'+size+'" viewBox="0 0 48 48" aria-hidden="true"><path d="M15 3h7l4 13h-7zM33 3h-7l-4 13h7z" fill="#3f6fb0"/><circle cx="24" cy="30" r="15" fill="'+(m?deskMedals[m][2]:'#33506f')+'" stroke="#122642" stroke-width="2.500"/>'+(m?'<path d="M24 20.500l2.900 5.900 6.500.9-4.700 4.600 1.100 6.500-5.800-3.100-5.800 3.100 1.100-6.500-4.700-4.600 6.500-.9z" fill="#122642" opacity=".72"/>':'')+'</svg>';
function boardMarkup(){
 const d=deskSave(),today=deskToday(),got=d.day===today?d.got:{},board=deskBoard(today);
 const card=(k,main)=>{
  const s=deskShifts[k],pay=+got[k]||0,m=pay?deskMedals.findIndex(q=>q&&q[1]===pay):0;
  return '<button class="shiftCard'+(main?'':' small')+'" data-shift="'+k+'"><span class="icons">'+s.tools.slice(0,4).map(t=>'<b style="--ink:'+deskTools[t][2]+'">'+deskIcon(t,main?24:18)+'</b>').join('')+'</span><strong>'+s.name+'</strong><small>'+(desk.pro?s.job:s.about)+'</small>'+
   (main?'<span class="pay">'+medalMark(m,38)+'<em>'+(m===3?'Gold today!':m?deskMedals[m][0]+' today. Gold pays '+(50-pay)+' more':'Up to 50 coins')+'</em></span>':'<span class="pay"><em>Practice'+(+d.best[k]?' · Best '+d.best[k]:'')+'</em></span>')+'</button>'
 };
 const rest=Object.keys(deskShifts).filter(k=>!board.includes(k)),pick2=(name,on,a,b,label)=>'<div class="pick" role="group" aria-label="'+label+'"><button data-set="'+name+':0" aria-pressed="'+!on+'">'+a+'</button><button data-set="'+name+':1" aria-pressed="'+on+'">'+b+'</button></div>';
 return '<header><div><h2 id="deskTitle">Help Desk</h2><p>The islands need help with their computers. Read the card, stamp the fix, send a kind reply.</p></div><span class="coins">'+coinBalance()+' Coins</span><button data-do="close">Leave</button></header>'+
  '<h3>Today’s shifts</h3><div class="shifts">'+board.map(k=>card(k,true)).join('')+'</div>'+
  '<div class="below"><section><h3>Practice any time</h3><div class="shifts two">'+rest.map(k=>card(k)).join('')+'</div></section>'+
  '<section><h3>How you like to work</h3>'+pick2('pro',desk.pro,'Everyday words','Job words','Word style')+pick2('calm',desk.calm,shiftTime+' seconds','No clock','Clock')+
  '<p class="tally">'+(d.clean?d.clean+' clean ticket'+(d.clean===1?'':'s')+' so far · '+d.days+' day'+(d.days===1?'':'s')+' on the desk':'Your first shift! Take your time with the first card.')+'</p></section></div>'
}
function shiftMarkup(fresh){
 const q=desk,t=q.ticket,s=deskShifts[q.kind],why=q.phase==='why';
 const ink=q.ink?'<div class="ink'+(fresh==='ink'&&!still()?' slam':'')+'" style="--ink:'+deskTools[q.ink][2]+'">'+deskIcon(q.ink,22)+toolName(q.ink)+'</div>':'';
 const rows=t.card.map(([label,value],i)=>'<div class="row'+(why&&i===t.c?' clue':'')+'"><dt>'+deskWord(label)+'</dt><dd>'+deskWord(value)+'</dd></div>').join('');
 const replies=[t.good,t.bad];if(q.flip)replies.reverse();
 let foot;
 if(q.phase==='stamp')foot='<h3>'+(q.note||'Which stamp fixes it?')+'</h3><div class="stamps n'+s.tools.length+'">'+s.tools.map((id,i)=>'<button data-stamp="'+id+'" style="--ink:'+deskTools[id][2]+'"><span class="knob"></span><span class="block">'+deskIcon(id)+'<b>'+toolName(id)+'</b></span><kbd>'+(i+1)+'</kbd></button>').join('')+'</div>';
 else if(q.phase==='reply')foot='<h3>Now write back. Which one helps '+(t.w==='Nia'?'Nia':'them')+' most?</h3><div class="replies">'+replies.map((r,i)=>'<button data-reply="'+i+'"><kbd>'+(i+1)+'</kbd><span>'+r+'</span></button>').join('')+'</div>';
 else foot='<div class="why '+(q.good?'yes':'no')+'" role="status"><div><h3>'+q.lead+(q.ink!==t.fix?' The fix was “'+toolName(t.fix)+'.”':'')+'</h3><p>'+deskWord(t.why)+'</p></div><button data-do="next">Next <kbd>Enter</kbd></button></div>';
 return '<header class="run"><h2 id="deskTitle">'+s.name+'</h2><div class="time">'+(q.calm?'<b>Ticket '+Math.min(shiftTickets,q.served+(why?0:1))+' of '+shiftTickets+'</b>':'<i id="deskClock" style="transform:scaleX('+(q.left/shiftTime).toFixed(3)+')"'+(q.left<15?' class="low"':'')+'></i>')+'</div>'+
  '<span class="pips" aria-label="'+q.clean+' clean tickets, '+q.run+' in a row">'+[0,1,2,3,4].map(i=>'<i class="'+(i<(q.run%5||(q.run?5:0))?'on':'')+'"></i>').join('')+'</span><span class="count">'+q.clean+' clean</span><button data-do="stop">Stop</button></header>'+
  '<div class="counterTop"><article class="ticket'+(fresh==='new'&&!still()?' slide':'')+'">'+deskFace(t.w)+'<div><h3>'+deskName(t)+'</h3><p>“'+deskWord(t.say)+'”</p></div>'+ink+'</article>'+
  '<dl class="record'+(fresh==='new'&&!still()?' slide':'')+'"><h3>'+(q.pro?'Ticket details':'What the desk can see')+'</h3>'+rows+'</dl></div><footer>'+foot+'</footer>'
}
function resultMarkup(){
 const q=desk,s=deskShifts[q.kind],acc=q.served?Math.round(100*q.clean/q.served):0,seen=[...new Set(q.missed)].slice(0,3);
 const goal=q.medal<3?[['Bronze',3,37],['Silver',5,60],['Gold',7,85]][q.medal]:null;
 return '<div class="done"><div class="prize">'+medalMark(q.medal,112)+'<h2 id="deskTitle">'+(q.medal?deskMedals[q.medal][0]+' medal':'Shift over')+'</h2>'+
  '<p class="gain">'+(q.pay?'+'+q.pay+' coins':q.medal?q.onBoard?'Already paid today':'Practice shift':'Every ticket teaches you something')+'</p></div>'+
  '<div class="facts"><dl><div><dt>Clean tickets</dt><dd>'+q.clean+(q.record?' <em>New best!</em>':'')+'</dd></div><div><dt>Accuracy</dt><dd>'+acc+'%</dd></div><div><dt>Best in a row</dt><dd>'+q.longest+'</dd></div></dl>'+
  (goal?'<p>'+goal[0]+' takes '+goal[1]+' clean tickets with '+goal[2]+'% right.</p>':'<p>That’s real '+s.job.toLowerCase()+' work. People get hired to do this.</p>')+
  (seen.length?'<h3>Look at these again</h3><ul>'+seen.map(t=>'<li><b>'+toolName(t.fix)+'</b> '+deskWord(t.why)+'</li>').join('')+'</ul>':'')+
  '<div class="actions"><button data-do="again">Work it again</button><button data-do="board">Shift board</button></div></div></div>'
}
function drawDesk(fresh){
 const el=$('desk'),view=desk.view;
 el.className=['kit','box'].includes(view)?'shift':view==='case'?'result':view;el.innerHTML='<div class="sheet">'+(view==='board'?boardMarkup():view==='shift'?shiftMarkup(fresh):view==='result'?resultMarkup():callMarkup())+'</div>';
 el.querySelector?.(view==='board'?'[data-shift]':view==='result'?'[data-do=again]':view==='case'?'[data-do=close]':view==='shift'&&desk.phase==='why'?'[data-do=next]':'footer button')?.focus?.({preventScroll:true})
}
function deskDo(what){
 if(what==='close')closeDesk();
 else if(what==='next'&&desk.phase==='why')nextTicket();
 else if(what==='again')startShift(desk.kind);
 else if(what==='stop'||what==='board'){desk.view='board';drawDesk()}
}
function deskKey(e){
 const n=+(/^(?:Digit|Numpad)([1-6])$/.exec(e.code)?.[1]||0),q=desk;
 if(e.code==='Tab'){
  const list=[...$('desk').querySelectorAll('button')],at=list.indexOf(document.activeElement);
  e.preventDefault();list[(at+(e.shiftKey?-1:1)+list.length)%list.length]?.focus();return
 }
 if(e.repeat)return;
 if(e.code==='Escape'){e.preventDefault?.();['shift','result'].includes(q.view)?deskDo('board'):closeDesk();return}
 if(q.view==='shift'){
  if(n&&q.phase==='stamp')stampTicket(deskShifts[q.kind].tools[n-1]);
  else if((n===1||n===2)&&q.phase==='reply')sendReply(n-1);
  else if(q.phase==='why'&&['Enter','Space','NumpadEnter'].includes(e.code)){e.preventDefault?.();nextTicket()}
 }else if(q.view==='board'){if(n>=1&&n<=3)startShift(deskBoard()[n-1])}
 else callKey(n)
}
$('desk').onclick=e=>{
 const b=e.target.closest?.('button');if(!b||!desk)return;
 const d=b.dataset;
 if(d.tool)useTool(d.tool);else if(d.part!==undefined)boxChoice(+d.part);
 else if(d.shift)startShift(d.shift);else if(d.stamp)stampTicket(d.stamp);else if(d.reply!==undefined)sendReply(+d.reply);
 else if(d.set){const [name,on]=d.set.split(':');deskSetting(name,on==='1')}else if(d.do)deskDo(d.do)
};
