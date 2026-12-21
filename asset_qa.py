"""Validate human GLBs before bundling. Never rewrite the authored source."""
from array import array
from base64 import b64decode, b64encode
from production import require


def check_skin(name, doc, attrs, view):
    def check(ok, message):
        require(ok, name+' — '+message)
    access=doc['accessors']
    n=access[attrs['POSITION']]['count']
    bones=len(doc['skins'][0]['joints'])
    check(0<bones<=96 and len(doc['extras']['pivots'])==bones, 'invalid palette')
    check(not any(k.startswith(('WEIGHTS_', 'JOINTS_')) and k not in ('WEIGHTS_0','JOINTS_0') for k in attrs), 'extra influence sets')
    def stream(key, kind):
        a=access[attrs[key]]
        check(a['type']=='VEC4' and a['componentType']==kind and a['count']==n
              and not a.get('byteOffset') and 'sparse' not in a, 'unsupported '+key)
        return view(a['bufferView'])
    ids=stream('JOINTS_0',5121)
    weights=array('f',stream('WEIGHTS_0',5126))
    check(len(ids)==len(weights)==4*n and max(ids)<bones,'bad joint indices')
    for i in range(0,len(ids),4):
        w=weights[i:i+4]
        if not (min(w)>=0 and max(w)<=1 and abs(sum(w)-1)<.0001):
            raise ValueError(f'{name} invalid skin weights at vertex {i//4}')
    return bones


def compact_indices(name, model):
    indices=array('I',b64decode(model['mesh'][3]))
    count=len(b64decode(model['mesh'][0]))//12
    require(indices and len(indices)%3==0 and max(indices)<count,name+' invalid triangle')
    if max(indices)>65535:
        return 0
    model['mesh'][3]=b64encode(array('H',indices).tobytes()).decode()
    model['indexBytes']=2
    return 2*len(indices)
