"""Check the source endpoint before packing and the actual runtime wrap."""
import json
import sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from stride_clips import extract

def check(path):
    raw = path.read_bytes()
    end = 20 + int.from_bytes(raw[12:16], 'little')
    doc = json.loads(raw[20:end])
    def view(index):
        buf = doc['bufferViews'][index]
        start = end + 8 + buf.get('byteOffset', 0)
        assert not buf.get('byteStride')
        return raw[start:start + buf['byteLength']]
    try:
        clips = extract(doc, view)
    except Exception as error:
        raise ValueError(f'{path.name}: {error}') from error
    print(path.stem, len(doc['skins'][0]['joints']), 'bones,', len(doc['materials']), 'material slots,', ', '.join(sorted(clips)))

for trainer in ('Maya','hana','kai','leo','sora','zuri'):
    folder = 'maya/stride' if trainer == 'Maya' else 'strides'
    check(ROOT / 'art' / folder / (trainer + '-stride.glb'))
