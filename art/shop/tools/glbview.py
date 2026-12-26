"""glbview.py file out az:el[:zoom] ...  simple lit software-GL view of a GLB through the browser"""
import sys,json,struct,base64,io,numpy as np
from playwright.sync_api import sync_playwright
from PIL import Image
def glb(f):
    b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);B=b[28+n:]
    T={5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'};D={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
    def rd(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];o=v.get('byteOffset',0)+a.get('byteOffset',0);return np.frombuffer(B,T[a['componentType']],a['count']*D[a['type']],o).reshape(-1,D[a['type']])
    p=j['meshes'][0]['primitives'][0];im=j['images'][j['textures'][j['materials'][p.get('material',0)]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']];v=j['bufferViews'][im['bufferView']]
    return rd(p['attributes']['POSITION']).astype('f4'),rd(p['attributes']['NORMAL']).astype('f4'),rd(p['attributes']['TEXCOORD_0']).astype('f4'),rd(p['indices']).reshape(-1,3).astype('u4'),B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']],im['mimeType']
JS="""(d)=>{const c=document.getElementById('c'),g=c.getContext('webgl2',{preserveDrawingBuffer:true,antialias:true});const U=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
const S=(t,s)=>{const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);return h},P=g.createProgram();g.attachShader(P,S(g.VERTEX_SHADER,`#version 300 es
layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec2 t;uniform mat3 R;uniform float z;uniform vec3 o;out vec3 N;out vec2 T;void main(){vec3 q=R*(p-o)*z;gl_Position=vec4(q.x*.8,q.y,-q.z*.3,1.);N=R*n;T=t;}`));g.attachShader(P,S(g.FRAGMENT_SHADER,`#version 300 es
precision highp float;in vec3 N;in vec2 T;uniform sampler2D x;uniform int flat_;out vec4 C;void main(){vec3 n=normalize(N);if(flat_==1&&!gl_FrontFacing){C=vec4(1.,0.,1.,1.);return;}float l=.62+.45*max(0.,dot(n,normalize(vec3(-.4,.7,.6))));C=vec4(texture(x,T).rgb*l,1.);}`));g.linkProgram(P);g.useProgram(P);
[d.p,d.n,d.t].forEach((b,i)=>{g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,U(b),g.STATIC_DRAW);g.enableVertexAttribArray(i);g.vertexAttribPointer(i,i==2?2:3,g.FLOAT,false,0,0)});g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,U(d.i),g.STATIC_DRAW);
return new Promise(r=>{const im=new Image();im.onload=()=>{g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,im);g.generateMipmap(g.TEXTURE_2D);g.enable(g.DEPTH_TEST);window.draw=(R,z,o,f)=>{g.clearColor(.85,.89,.98,1);g.clear(16640);g.uniformMatrix3fv(g.getUniformLocation(P,'R'),false,R);g.uniform1f(g.getUniformLocation(P,'z'),z);g.uniform3fv(g.getUniformLocation(P,'o'),o);g.uniform1i(g.getUniformLocation(P,'flat_'),f);g.drawElements(g.TRIANGLES,d.count,g.UNSIGNED_INT,0)};r(1)};im.src=d.im})}"""
def views(model,vs,back=0,center=None):
    p,n,t,i,im,mt=model;e=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode();o=(p.min(0)+p.max(0))/2 if center is None else np.array(center);out=[]
    with sync_playwright() as w:
        br=w.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);pg=br.new_page(viewport=dict(width=1000,height=800));pg.set_content('<body style="margin:0"><canvas id=c width=1000 height=800></canvas>')
        pg.evaluate(JS,dict(p=e(p),n=e(n),t=e(t),i=e(i),count=int(i.size),im=f'data:{mt};base64,'+base64.b64encode(im).decode()))
        for v in vs:
            a,el=np.radians(v[0]),np.radians(v[1]);z=v[2] if len(v)>2 else 1.75;Y=np.array([[np.cos(a),0,-np.sin(a)],[0,1,0],[np.sin(a),0,np.cos(a)]]);X=np.array([[1,0,0],[0,np.cos(el),-np.sin(el)],[0,np.sin(el),np.cos(el)]]);R=X@Y
            pg.evaluate("a=>draw(a[0],a[1],a[2],a[3])",[R.T.ravel().tolist(),z,o.tolist(),back]);out.append(Image.open(io.BytesIO(pg.screenshot())).convert('RGB'))
        br.close()
    return out
def sheet(ims,cols,out,w=640):
    h=int(w*.8);s=Image.new('RGB',(cols*w,-(-len(ims)//cols)*h))
    for k,m in enumerate(ims):s.paste(m.resize((w,h),Image.LANCZOS),(k%cols*w,k//cols*h))
    s.save(out,quality=92)
if __name__=='__main__':
    vs=[tuple(map(float,a.split(':'))) for a in sys.argv[4:]];sheet(views(glb(sys.argv[1]),vs,int(sys.argv[3])),4,sys.argv[2])
