from inspect_pose import *
import base64
# Read back actual animation samples from the GLB output.
raw=(root/'Maya-stride.glb').read_bytes()
end=20+int.from_bytes(raw[12:16],'little')
doc=json.loads(raw[20:end]);buf=raw[end+8:]
clips={}
for anim in doc['animations']:
 tracks=[read(s['output'],4 if i<16 else 3) for i,s in enumerate(anim['samplers'])]
 poses=np.array([skin(q[:16],q[16]) for q in zip(*tracks)])
 assert np.allclose(poses[0],poses[-1],atol=1e-5) and np.isfinite(poses).all()
 assert poses[:,:,1].min()>-1e-5
 if anim['name']!='Idle':
  for side in [-1,1]:
   palm=poses[:,side*x>.29,2].mean(1);boot=poses[:,(side*x>0)&(y<.05),2].mean(1)
   assert np.corrcoef(palm,boot)[0,1]<-.85
 print(anim['name'],'passed',flush=True)
 frames=[]
 for P in poses[:-1:3]:
  save(np.hstack([render(P,a) for a in [0,1.57,3.14159]]))
  frames.append(base64.b64encode(Path('/tmp/mposes.png').read_bytes()).decode())
 clips[anim['name']]=frames
(root/'Maya-preview.html').write_text('''<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Maya · Movement study</title>
<style>body{margin:6vh auto;text-align:center;background:#223447;color:white;font:16px system-ui}h1{font-size:24px}img,footer{width:min(100%,672px);margin:auto;display:block}footer{display:flex;justify-content:space-around;color:#bdd3df}button{margin:6px;padding:10px 16px;border:0;border-radius:24px;background:#42586d;color:white;font:inherit;cursor:pointer}button[aria-pressed=true]{background:#ffdc7c;color:#123}input{width:min(80%,500px);accent-color:#ffdc7c}</style>
<h1>Maya · Movement study</h1><div id="controls"></div><img id="view" alt="Maya from three angles"><footer><span>Front</span><span>Side</span><span>Back</span></footer><p><button id="pause">Pause</button><input aria-label="Frame" id="frame" type="range" min="0" max="15" value="0"></p>
<script>const clips='''+json.dumps(clips)+''';let mode="Walk",playing=true,i=0,last=0;
function draw(){view.src="data:image/png;base64,"+clips[mode][i];frame.value=i;for(let b of controls.children)b.setAttribute("aria-pressed",b.textContent===mode)}
for(let m of Object.keys(clips)){let b=document.createElement("button");b.textContent=m;b.onclick=()=>{mode=m;i=0;draw()};controls.append(b)}
pause.onclick=()=>{playing=!playing;pause.textContent=playing?"Pause":"Play"};
frame.oninput=()=>{if(playing)pause.click();i=+frame.value;draw()};
function tick(t){if(playing&&t-last>={Idle:3000,Walk:1000,Run:680}[mode]/16){i=(i+1)%16;draw();last=t}requestAnimationFrame(tick)}draw();tick(0)</script>''')
