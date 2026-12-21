"""Load superseded source variants only for the optional archive sheet."""
import sys, base64, json
from pathlib import Path
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root))
from glb_normals import prepare

def archived():
    models={}
    for path in ['BeaconHall','ClockWorkshop','npc/rigged/Noelle','npc/rigged/Seller']:
        raw=prepare((root/(path+'.glb')).read_bytes(),path)
        end=20+int.from_bytes(raw[12:16],'little')
        doc=json.loads(raw[20:end])
        def encode(i):
            view=doc['bufferViews'][i]
            start=end+8+view.get('byteOffset',0)
            assert not view.get('byteStride')
            return base64.b64encode(raw[start:start+view['byteLength']]).decode()
        p=doc['meshes'][0]['primitives'][0]
        attrs=[doc['accessors'][i] for i in [*(p['attributes'][k] for k in ['POSITION','NORMAL','TEXCOORD_0']),p['indices']]]
        assert not any(a.get('byteOffset') for a in attrs)
        tex=doc['materials'][p['material']]['pbrMetallicRoughness']['baseColorTexture']['index']
        image=doc['images'][doc['textures'][tex]['source']]
        models['old'+Path(path).name]=dict(mesh=[encode(a['bufferView']) for a in attrs],lo=attrs[0]['min'],hi=attrs[0]['max'],indexBytes={5123:2,5125:4}[attrs[-1]['componentType']],tex='data:'+image['mimeType']+';base64,'+encode(image['bufferView']))
    return json.dumps(models).encode()
