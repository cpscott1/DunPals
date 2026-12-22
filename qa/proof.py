"""Local fixed-view regression captures. No production endpoints or existing browser profiles."""
import argparse, hashlib, json, os, platform, shutil, subprocess, tempfile, threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
QA = ROOT/'qa'
views = json.loads((QA/'views.json').read_text())
shots = [f'{a}/{v}' for a in views for v in views[a]]
parser = argparse.ArgumentParser()
parser.add_argument('label', help='unique pass name')
parser.add_argument('views', nargs='*', help='area or area/shot, default all')
parser.add_argument('--bundle',type=Path,default=ROOT/'DunPals.html')
parser.add_argument('--clay',action='store_true',help='Neutral material for scenery GLB checks')
parser.add_argument('--serve',action='store_true')
args = parser.parse_args()
if args.serve: shots.extend("roots/"+k+"Inland" for k in views["roots"])
if args.serve: shots.extend(['bloomfall/walk','sunspire/cross','sunspire/orbit','emberwatch/orbit','emberwatch/traverse','residents/peak','residents/rest','residents/turn','workshop/wave','replay/run','replay/ultimates','camera/live','camera/ultimate','camera/skykeeper','camera/pip','camera/meadow','camera/grove','camera/frostveil-pier','camera/emberwatch'])
if not args.label.replace('-','').replace('_','').isalnum(): parser.error('Use a simple pass name')
for v in args.views:
    if v not in shots and v not in views: parser.error('Unknown view '+v)
wanted = [s for s in shots if not args.views or s in args.views or s.split('/')[0] in args.views]
raw = args.bundle.read_bytes()
digest = hashlib.sha256(raw).hexdigest()
# Freeze seasonal visitors and omit browser-specific motion preferences in proof mode.
prefix = b"""<style>*{animation:none!important;transition:none!important}</style><script>
window.matchMedia=()=>({matches:false,addEventListener(){}});
let proofSeed=1701; Math.random=()=>((proofSeed=Math.imul(proofSeed,1664525)+1013904223>>>0)/4294967296);
"""
data = raw.replace(b'<script>',prefix,1).replace(b'winterMarket(new Date())',b'winterMarket(new Date(2026,11,17))')
data = data.replace(b'function frame(t){',(QA/"asset-sheet.js").read_bytes()+b"\n"+(QA/"scene.js").read_bytes()+b'\nfunction frame(t){')
trigger = b'start.blur()};requestAnimationFrame(frame)'
if data.count(trigger)!=1: raise RuntimeError('Review the loader before updating the test hook')
camera=(QA/'camera.js').read_text()
camera=camera+"""
 readyMs=Math.round(performance.now())
"""
hooks=(QA/'replay.js').read_text()+"""
function __proofBoot(){
 const [area,shot]=location.pathname.slice(1).split('/');
 if(area==='replay'&&shot==='ultimates'){ultimateSheet();return}
 if(area==='replay'){
  __proofReplay().catch(e=>{document.title=String(e);console.error(e)});return
 }
 if(area==='camera'){
  $('cameraBar').insertAdjacentHTML('beforeend','<button id="capture">Record</button><span id="perf"></span>');
 """+camera+"""
 if(shot==='ultimate'){
  trainerMenu(false);pick.value='shadowpuff';reset(true,true);startPractice(false);team[0].charge=100;trialHUD()
 }
 if(['pip','grove','meadow'].includes(shot)){
  progress.clear();trainerMenu(false);trainer='maya';pick.value='shadowpuff';reset(true,true);checkpoint=0;
  const a=team[0];progress.add('talk1');
  if(shot!=='pip')progress.add('talk0');
  if(shot==='meadow')progress.add('find00');
  const point={pip:[-23.33,-.42],grove:[-27.1,-1.25],meadow:[-21.38,4.68]}[shot];
  a.x=cx=point[0];a.z=cz=point[1];cam.pitch=.62;cam.zoom=.78
 }
 if(shot==='skykeeper'){
  progress.clear();
  trainerMenu(false);trainer='maya';reset(true,true);checkpoint=0;
  for(const flag of ['talk0','find00','find01','lit0'])progress.add(flag);
  team[0].x=cx=-23.69;team[0].z=cz=.52;cam.pitch=.68;cam.zoom=.78;offerCharge()
 }
 if(shot==='frostveil-pier'){trainerMenu(false);trainer='maya';reset(true,true);checkpoint=4;team[0].x=cx=-1.65;team[0].z=cz=24.9;cam.pitch=.81;cam.zoom=.72}
 if(shot==='emberwatch'){trainerMenu(false);trainer='maya';reset(true,true);checkpoint=2;team[0].x=cx=24.15;team[0].z=cz=1.1;cam.pitch=.85;cam.zoom=.74}
 function measure(t){diagnostics(t);requestAnimationFrame(measure)}
 requestAnimationFrame(measure);requestAnimationFrame(frame);return
 }
 __proof(area,shot);
 function contrastReview(){document.documentElement.style.filter=location.hash==='#gray'?'grayscale(1)':''}
 contrastReview();window.addEventListener('hashchange',contrastReview);
 window.addEventListener('keydown',e=>{if(e.code==='KeyG')location.hash=location.hash==='#gray'?'':'gray'});
 document.fonts.ready.then(()=>fetch('/ok'+location.pathname,{method:'POST'}))
}
"""
data=data.replace(b'function frame(t){',hooks.encode()+b'\nfunction frame(t){').replace(trigger,b'start.blur()};__proofBoot()')
data=data.replace(b'return {enter,exit,key,frame,guide,resident,showHuman',b'return {draw,enter,exit,key,frame,guide,resident,showHuman')
if args.clay:
    data=data.replace(b"texture(art,tex).rgb;",b"vec3(.72);")
    colors=b'paint[4*k]/255,paint[4*k+1]/255,paint[4*k+2]/255'
    assert data.count(colors)==1
    data=data.replace(colors,b'.72,.72,.72').replace(b'vec3 c=tint;',b"""vec3 c=tint;
    if(all(equal(tint,vec3(.72)))){
      vec3 n=normalize(cross(dFdx(pos),dFdy(pos)));
      color=vec4(vec3(.5+.37*dot(n,normalize(vec3(-.5,1.,.4)))),1.);return;
    }""")
seen=set()
class Handler(BaseHTTPRequestHandler):
    def log_message(self,*args): pass
    def do_GET(self):
        if self.path[1:] not in shots: return self.send_error(404)
        payload=data
        if self.path=='/assets/archive':
            from archived import archived
            payload=data.replace(b"const bundle=[",b"Object.assign(grove,"+archived()+b");const bundle=[")
        self.send_response(200)
        self.send_header('Content-Type','text/html; charset=utf-8')
        self.send_header('Content-Length',str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)
    def do_POST(self):
        if self.path=='/report':
            if self.headers.get('Origin')!=base[:-1]:return self.send_error(403)
            report=json.loads(self.rfile.read(min(16384,int(self.headers['Content-Length']))))
            report.update(build=digest,host=platform.platform(),browser=self.headers.get('User-Agent'))
            folder=ROOT/'proof'/'replay'/args.label
            folder.mkdir(exist_ok=True,parents=True)
            import time
            (folder/f'{time.time_ns()}.json').write_text(json.dumps(report,indent=2))
            self.send_response(204)
            self.end_headers()
            return
        if not self.path.startswith('/ok/') or self.path[4:] not in shots: return self.send_error(404)
        seen.add(self.path[4:])
        self.send_response(204)
        self.end_headers()
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
base='http://127.0.0.1:%d/'%server.server_port
if args.serve:
    print(base+wanted[0],flush=True)
    server.serve_forever()
threading.Thread(target=server.serve_forever,daemon=True).start()
chrome=os.getenv('CHROME') or shutil.which('chromium') or shutil.which('google-chrome') or '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
for name in wanted:
    area, shot=name.split('/')
    folder=ROOT/'proof'/area/args.label
    folder.mkdir(parents=True,exist_ok=True)
    target=folder/(shot+'.png')
    if target.exists(): raise FileExistsError(target)
    with tempfile.TemporaryDirectory() as profile:
        png=Path(profile)/'shot.png'
        result=subprocess.run([chrome,'--headless','--no-first-run','--disable-background-networking',
            '--user-data-dir='+profile,'--window-size=800,500','--force-device-scale-factor=1',
            '--virtual-time-budget=12000','--screenshot='+str(png),base+name],
            capture_output=True,timeout=75)
        if result.returncode or name not in seen or not png.exists():
            raise RuntimeError(name+' Chrome exit '+str(result.returncode)+' without a verified capture. '+result.stderr.decode(errors='replace')[-450:])
        shutil.copyfile(png,target)
    entry=dict(scene=name,build=digest,host=platform.platform(),seed=1701,
               sha256=hashlib.sha256(target.read_bytes()).hexdigest())
    target.with_suffix('.json').write_text(json.dumps(entry,indent=2)+'\n')
    print(name,entry['sha256'][:12],flush=True)
