from pathlib import Path
root=Path(__file__).resolve().parents[1]
s=(root/'DunPals.html').read_text()
def swap(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b)
swap('function frame(t){',(root/'qa/valves.js').read_text()+"""
function frame(t){
 if(reviewActive){clock+=Math.min(.05,(t-last)/1000);last=t;valveView();render();requestAnimationFrame(frame);return}
""")
swap('start.blur()};requestAnimationFrame(frame)','start.blur()};bootReview();requestAnimationFrame(frame)')
swap('gl.bindVertexArray(landVAO);gl.drawArrays','if(reviewActive)drawValve();gl.bindVertexArray(landVAO);gl.drawArrays')
swap('uniform bool raining,repaired;','uniform bool raining,repaired;uniform float fillTest;')
swap('if(stream||jet||','if(jet && (fillTest<.5 || (fillTest<1.5 && abs(pos.x+4.58)>.35)))discard; if(stream||jet||')
swap('let {x,z}=helperCog;',"""let {x,z}=helperCog;
 if(reviewActive){x=spring.x+.59;z=spring.z+1.54;cog.attack=Math.max(0,.35-(clock-turnAt))}""")
swap('Math.atan2(p.x-x,p.z-z)+.28*S(t),pose(cog,t)','reviewActive?-2.06:Math.atan2(p.x-x,p.z-z)+.28*S(t),pose(cog,t)')
swap('x,.04,z,adventurePalHeight,reviewActive','x,.04+.08*Math.max(0,1-(clock-turnAt)*3),z,adventurePalHeight,reviewActive')
swap('sprayAt([X+.89*C(a),low+.02,Z+.89*S(a)],12,8)','')
(root/'Fountain-Preview.html').write_text(s)
