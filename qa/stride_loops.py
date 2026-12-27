"""Check the source endpoint before packing and the actual runtime wrap."""
import json
import math
import sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from stride_clips import extract

# Largest honest turns between neighbouring samples today, in degrees: 8.2 in Run, 12.1 in Walk
# (a shin swinging through). A joint that snaps jumps further than this in one step.
SNAP = 15
KNEES = {8: 'right knee', 14: 'left knee'}

def joint_limits(clips, name):
    """Largest turn between neighbouring samples, and how far each knee folds, in degrees."""
    worst = (0, '')
    knees = []
    for clip, frames in sorted(clips.items()):
        turn = lambda f, k: frames[f % 48][k*4:k*4+4]
        for k in range(16):
            for f in range(48):
                dot = abs(sum(a*b for a, b in zip(turn(f, k), turn(f+1, k))))
                worst = max(worst, (math.degrees(2*math.acos(min(1, dot))), f'{clip} joint {k} after {f}'))
        for k, label in KNEES.items():
            fold = [math.degrees(2*math.atan2(turn(f, k)[0], turn(f, k)[3])) for f in range(48)]
            knees.append((min(fold), max(fold)))
            if min(fold) < 0 or max(fold) > 150:
                raise ValueError(f'{name}: {clip} {label} folds {min(fold):.1f} to {max(fold):.1f} degrees')
    if worst[0] > SNAP:
        raise ValueError(f'{name}: {worst[1]} snaps {worst[0]:.1f} degrees')
    return f'fastest turn {worst[0]:.1f} ({worst[1]}), knees {min(k[0] for k in knees):.1f} to {max(k[1] for k in knees):.1f}'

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
    print(path.stem, len(doc['skins'][0]['joints']), 'bones,', len(doc['materials']), 'material slots,', ', '.join(sorted(clips)), '|', joint_limits(clips, path.stem))

for trainer in ('Maya','hana','kai','leo','sora','zuri'):
    folder = 'maya/stride' if trainer == 'Maya' else 'strides'
    check(ROOT / 'art' / folder / (trainer + '-stride.glb'))
