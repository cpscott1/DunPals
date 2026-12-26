from pathlib import Path
root=Path(__file__).resolve().parent
s=(root.parent/'DunPals.html').read_text()
s=s.replace('const demoMode=/', 'const demoMode=true;//').replace('function frameConversation(who,shotStyle){', 'let dialogueStyle=1; function frameConversation(who,shotStyle){shotStyle=dialogueStyle;')
s=s.replace('start.blur()};requestAnimationFrame(frame)', '''start.blur()};cameraReview();requestAnimationFrame(frame)''')
s=s.replace('function frame(t){','''function cameraReview(){
 trainer='maya';trainerMenu(false);pick.value='shadowpuff';reset(true,true);
 const nav=document.createElement('div');
 nav.style.cssText='position:fixed;top:6px;right:6px;z-index:99999;background:#18283c;border-radius:12px;padding:4px';
 document.body.append(nav);
 let nia=false;
 function show(){
  if(speaking)closeTalk();
  travel(nia?1:0);
  const p=nia?people[0]:keepers[0],a=team[0];
  a.x=cx=p.x+.72;a.z=cz=p.z-.82;
  step(.016);
  if(nia)meet(p,true);else askPip('Pal Book · Slime Bun · New entry');
  for(const [i,b] of [...nav.children].entries())b.style.background=i===dialogueStyle||i===(nia?4:3)?'#ffda84':'#f1f9ff';
 }
 for(const [i,label] of ['A','B','C','Pip','Nia'].entries()){
  const b=document.createElement('button');b.textContent=label;
  b.style.cssText='color:#183249;font:bold 14px system-ui;padding:5px 10px;margin:2px;border-radius:9px;border:0';
  b.onclick=()=>{if(i<3)dialogueStyle=i;else nia=i===4;show()};nav.append(b)
 }
 show()
}
function frame(t){''')
assert 'let dialogueStyle=' in s and 'cameraReview();request' in s
(root/'preview').mkdir(exist_ok=True)
(root/'preview/index.html').write_text(s)
