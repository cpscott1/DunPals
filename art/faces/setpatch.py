import json,re
P=json.load(open('/home/claude/talk/faces/patches.json'));T='/home/claude/build/w-talk/talking.js';s=open(T,encoding='utf8').read()
for n in P:
    s,c=re.subn(r"(?m)(^ "+n+r":\{eye:.*\n  mouth:\[[^\]]*\],box:)\[[^\]]*\](.*\n  patch:')[^']*'",lambda m:m[1]+json.dumps(P[n]['box'],separators=(',',':'))+m[2]+P[n]['png']+"'",s);assert c==1,n
open(T,'w',encoding='utf8').write(s)
