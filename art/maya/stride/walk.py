"""The trainers' walk. Each foot is planned from its own shoe, then the leg is solved to reach it.

Heel lands, the shoe rolls flat, the heel peels and the toe pushes off. A shoe on the ground never slides:
whichever point of the sole is lowest stays still while the body passes over it.

rig.py calls walk() when it builds a trainer. To refresh only the walk in the finished files, run
    python3 art/maya/stride/walk.py            (all six)
Meshes, weights, textures, Idle and Run are left byte for byte as they are.
Needs numpy. Lengths are body heights. +Z is forward, and a positive X rotation leans up-pointing bones forward."""
from pathlib import Path
import json, struct, sys
import numpy as np

CYCLE = .80      # ground covered by one full cycle (two steps)
STANCE = .56     # share of the cycle each shoe is down
TRACK = .044     # how far each shoe lands from the middle line
LEAN = .070      # forward lean of the spine, about 4 degrees
DROP, BOB = .031, .015   # how far the hips sink, and how much they rise and fall
IN = .026         # the shoe reaches a little past its landing spot, then comes back with the ground
TAU = 2*np.pi
smooth = lambda x: (lambda u: u*u*(3-2*u))(np.clip(x, 0, 1))

def quat(rx=0, ry=0, rz=0):
    a, b, c = np.array([rx, ry, rz])/2
    i, j, k = np.sin([a, b, c]); l, m, n = np.cos([a, b, c])
    return np.array([i*m*n-l*j*k, l*j*n+i*m*k, l*m*k-i*j*n, l*m*n+i*j*k])

def compose(left, right):
    a, b = np.asarray(left, float), np.asarray(right, float)
    return np.array([*(a[3]*b[:3]+b[3]*a[:3]+np.cross(a[:3], b[:3])), a[3]*b[3]-a[:3]@b[:3]])

def stance_pitch(f):
    # Toe up at the landing, flat through the middle, then up onto the toe.
    return -.30*(1-smooth(f/.20)) + .72*np.clip((f-.52)/.48, 0, 1)**1.7

def plan(sole, steps=4000):
    """Ankle path of one shoe over a cycle: (z, y, pitch) at any phase, where 0 is the landing."""
    ys, zs = sole
    f = np.linspace(0, 1, steps+1); a = stance_pitch(f)
    low = np.array([(ys*np.cos(t)-zs*np.sin(t)).argmin() for t in a])
    y = -(ys[low]*np.cos(a)-zs[low]*np.sin(a))
    reach = lambda i, t: ys[i]*np.sin(t)+zs[i]*np.cos(t)
    z = np.zeros(steps+1)
    # Turn about the point that is down. When the next point touches, carry on from there.
    for i in range(steps): z[i+1] = z[i]+reach(low[i], a[i])-reach(low[i], a[i+1])
    z -= CYCLE*STANCE*f
    z -= (z[0]+z[-1])/2 - .006
    down = np.stack([z, y, a], 1)
    n = 40; v0 = (down[n]-down[0])/(n/steps*STANCE); v1 = (down[-1]-down[-1-n])/(n/steps*STANCE)
    v1[1] = max(v1[1], .25)
    # In the air, the height comes from the shoe itself, so every pair clears the ground by the same amount.
    over = lambda t, gap: gap-(ys*np.cos(t)-zs*np.sin(t)).min()
    keys = [(0, *down[-1]), (.24, down[-1][0]+.045, over(.70, .020), .70), (.52, .030, over(.24, .034), .24), (.80, down[0][0]-IN, over(-.22, .032), -.22), (1, *down[0])]
    T = np.array([k[0] for k in keys]); K = np.array([k[1:] for k in keys]); span = 1-STANCE
    M = [v1*span]+[(K[i+1]-K[i-1])/(T[i+1]-T[i-1]) for i in range(1, 4)]+[np.array([v0[0], -.10, v0[2]*.35])*span]
    def at(phase):
        p = phase % 1
        if p < STANCE: return np.array([np.interp(p/STANCE, f, c) for c in down.T])
        u = (p-STANCE)/span; i = min(np.searchsorted(T, u, 'right')-1, 3); h = T[i+1]-T[i]; s = (u-T[i])/h
        return (2*s**3-3*s*s+1)*K[i]+(s**3-2*s*s+s)*h*M[i]+(3*s*s-2*s**3)*K[i+1]+(s**3-s*s)*h*M[i+1]
    return at

def soles(points, ids, weights, joints):
    out = []
    for k in (9, 15):
        w = np.where(ids == k, weights, 0).sum(1); q = points[(w > .97) & (points[:, 1] < .05)]
        out.append((q[:, 1]-joints[k][1], q[:, 2]-joints[k][2]))
    return out

def walk(joints, shoes, spread):
    """49 frames of (16 quaternions, pelvis offset). Frame 48 equals frame 0."""
    J = np.array(joints, float); feet = [plan(s) for s in shoes]; frames = []
    L = lambda a, b: np.hypot(J[a][1]-J[b][1], J[a][2]-J[b][2])
    rest_angle = lambda a, b: np.arctan2(J[a][2]-J[b][2], J[a][1]-J[b][1])
    for i in range(49):
        t = (i % 48)/48*TAU; c = np.cos(t-.12)
        # Lowest with both shoes down, highest as one leg passes the other. The hips drift over the shoe that is down.
        rise = -DROP-BOB*np.cos(2*(t-.04*TAU)); shift = -.008*np.sin(t-.03*TAU)
        turn = .068*c
        q = [quat(0, turn), quat(LEAN), quat(0, -.145*c), quat(-LEAN+.012, .077*c)]
        for side, s in enumerate((-1, 1)):
            a = 4+side*6; b = a+3
            z, y, pitch = feet[side](i % 48/48+side*.5)
            l1, l2 = L(b, b+1), L(b+1, b+2)
            down = J[b][1]+rise-y; ahead = z-(-J[b][0]*np.sin(turn)+(J[b][2]-J[0][2])*(np.cos(turn)-1))
            d = np.hypot(down, ahead); assert d < (l1+l2)*.9995, ('leg too short', i, side, d, l1+l2)
            line = np.arctan2(-ahead, down)
            thigh = line-np.arccos((l1*l1+d*d-l2*l2)/(2*l1*d))
            shin = np.arctan2(-l1*np.sin(thigh)+d*np.sin(line), d*np.cos(line)-l1*np.cos(thigh))
            A, C = thigh-rest_angle(b, b+1), shin-rest_angle(b+1, b+2)
            # Shoes land near one line under the body. The free one swings a little wider to clear the other.
            phase = (i % 48/48+side*.5) % 1; free = np.sin(np.pi*(phase-STANCE)/(1-STANCE)) if phase > STANCE else 0
            tilt = np.arctan2(s*(TRACK+.016*free)-J[b+2][0]-shift, down)
            # Arms swing against the leg on their own side. The elbow follows a moment later.
            # Lower the A-pose first, then swing in the body's forward plane, countering the chest twist.
            back = -s*c; rest = quat(rz=-s*spread)
            shoulder = compose(quat(ry=.077*c), compose(quat(.03+.36*back), rest))
            bend = -.20+.105*(-s*np.cos(t-.12-.20))
            elbow = compose(quat(rz=s*spread), compose(quat(bend), rest))
            q += [shoulder, elbow, quat(rz=-s*.105), compose(quat(ry=-turn), compose(quat(rz=tilt), quat(A))), quat(C-A), compose(quat(pitch-C), quat(rz=-tilt))]
        frames.append(([v/np.linalg.norm(v) for v in q], np.array([shift, rise, 0])))
    for k in range(16):
        for i in range(1, 49):
            if frames[i][0][k]@frames[i-1][0][k] < 0: frames[i][0][k] = -frames[i][0][k]
    return frames

def refresh(path, spread):
    raw = bytearray(path.read_bytes()); end = 20+int.from_bytes(raw[12:16], 'little')
    doc = json.loads(raw[20:end]); body = raw[end+8:]
    def view(i, kind=None):
        a = doc['accessors'][i]; v = doc['bufferViews'][a['bufferView']]
        n = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}[a['type']]; dt = {5126: '<f4', 5121: 'u1', 5123: '<u2'}[a['componentType']]
        return np.frombuffer(body, dt, n*a['count'], v.get('byteOffset', 0)+a.get('byteOffset', 0)).reshape(-1, n)
    at = doc['meshes'][0]['primitives'][0]['attributes']; p = view(at['POSITION']).astype(float)
    # The box recorded in the file is the one the game measures from.
    box = doc['accessors'][at['POSITION']]; lo, hi = np.array(box['min']), np.array(box['max']); h = hi[1]-lo[1]
    o = (lo+hi)/2; o[1] = lo[1]
    J = doc['extras']['pivots']; frames = walk(J, soles((p-o)/h, view(at['JOINTS_0']), view(at['WEIGHTS_0']), J), spread)
    anim = next(a for a in doc['animations'] if a['name'] == 'Walk'); order = doc['skins'][0]['joints']
    rest = np.array(doc['nodes'][order[0]]['translation'])
    for ch in anim['channels']:
        k = order.index(ch['target']['node']); turn = ch['target']['path'] == 'rotation'
        data = np.array([f[0][k] if turn else rest+h*f[1] for f in frames], '<f4')
        v = doc['bufferViews'][doc['accessors'][anim['samplers'][ch['sampler']]['output']]['bufferView']]
        s = v.get('byteOffset', 0); assert v['byteLength'] == data.nbytes; body[s:s+data.nbytes] = data.tobytes()
    doc['extras']['walkCycle'] = CYCLE
    j = json.dumps(doc, separators=(',', ':')).encode(); j += b' '*(-len(j) % 4)
    path.write_bytes(b'glTF'+struct.pack('<II', 2, 28+len(j)+len(body))+struct.pack('<I', len(j))+b'JSON'+j+struct.pack('<I', len(body))+b'BIN\0'+body)
    print(path.stem, 'walk refreshed')

if __name__ == '__main__':
    here = Path(__file__).resolve().parent; strides = here.parents[1]/'strides'; fits = json.loads((strides/'fits.json').read_text())
    for name in sys.argv[1:] or ('maya', 'hana', 'kai', 'leo', 'sora', 'zuri'):
        refresh(here/'Maya-stride.glb' if name == 'maya' else strides/f'{name}-stride.glb', .49 if name == 'maya' else fits[name]['angle'])
