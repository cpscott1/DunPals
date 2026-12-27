import zipfile,pickle,numpy as np,os,cv2
D='/home/claude/talk/sr/'
def weights(p):
    z=zipfile.ZipFile(p);root=[n for n in z.namelist() if n.endswith('data.pkl')][0][:-8]
    class St:pass
    class U(pickle.Unpickler):
        def find_class(s,m,n):
            if n=='_rebuild_tensor_v2':return lambda st,off,size,stride,*a:np.frombuffer(st,'<f4')[off:off+int(np.prod(size))].reshape(size)
            if n=='OrderedDict':import collections;return collections.OrderedDict
            return type(n,(),{})
        def persistent_load(s,i):return z.read(root+'data/'+i[2])
    return U(z.open(root+'data.pkl')).load()
def build():
    import onnx;from onnx import helper as h,numpy_helper as nh,TensorProto as T
    s=weights(D+'RealESRGAN_x4plus_anime_6B.pth');s=s.get('params_ema',s.get('params',s));N=[];I=[];c=[0]
    def t(a,n):I.append(nh.from_array(np.asarray(a),n));return n
    t(np.float32(.2),'k');t(np.array([1,1,2,2],np.float32),'sc')
    def o(op,i,**a):c[0]+=1;r=f'v{c[0]}';N.append(h.make_node(op,i,[r],**a));return r
    def conv(x,k):t(s[k+'.weight'].copy(),k+'w');t(s[k+'.bias'].copy(),k+'b');return o('Conv',[x,k+'w',k+'b'],pads=[1]*4,kernel_shape=[3,3])
    L=lambda x:o('LeakyRelu',[x],alpha=.2)
    def rdb(x,k):
        f=[x]
        for i in range(1,5):f.append(L(conv(o('Concat',f,axis=1) if len(f)>1 else x,f'{k}.conv{i}')))
        return o('Add',[o('Mul',[conv(o('Concat',f,axis=1),k+'.conv5'),'k']),x])
    f=conv('x','conv_first');b=f
    for i in range(6):
        q=b
        for j in(1,2,3):q=rdb(q,f'body.{i}.rdb{j}')
        b=o('Add',[o('Mul',[q,'k']),b])
    f=o('Add',[f,conv(b,'conv_body')]);up=lambda x:o('Resize',[x,'','sc'],mode='nearest',coordinate_transformation_mode='asymmetric',nearest_mode='floor')
    f=L(conv(up(f),'conv_up1'));f=L(conv(up(f),'conv_up2'));f=conv(L(conv(f,'conv_hr')),'conv_last');N[-1].output[0]='y'
    g=h.make_graph(N,'sr',[h.make_tensor_value_info('x',T.FLOAT,[1,3,None,None])],[h.make_tensor_value_info('y',T.FLOAT,[1,3,None,None])],I);m=h.make_model(g,opset_imports=[h.make_opsetid('',13)]);m.ir_version=8;onnx.save(m,D+'sr.onnx')
_s=None
def up4(im):
    """uint8 RGB in, 4x uint8 RGB out"""
    global _s
    import onnxruntime as ort
    if _s is None:
        if not os.path.exists(D+'sr.onnx'):build()
        _s=ort.InferenceSession(D+'sr.onnx',providers=['CPUExecutionProvider'])
    x=im.astype(np.float32).transpose(2,0,1)[None]/255;return (_s.run(None,{'x':x})[0][0].transpose(1,2,0).clip(0,1)*255+.5).astype(np.uint8)
