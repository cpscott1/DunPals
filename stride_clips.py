"""Convert evenly sampled local GLB tracks to normalized game coordinates."""
import struct
import math

def check_loop(samples, rotation, label):
    # Sample 48 closes the authored cycle. The game interpolates 47 directly to 0.
    if not all(math.isfinite(v) for frame in samples for v in frame):
        raise ValueError(f'{label}: non-finite transform')
    if rotation:
        for i, q in enumerate(samples):
            if abs(math.hypot(*q)-1) > .001:
                raise ValueError(f'{label}: invalid quaternion at {i}')
        # Runtime blends components directly, so opposite signs can collapse a joint.
        for i in range(48):
            if sum(a*b for a,b in zip(samples[i],samples[(i+1)%48])) < 0:
                raise ValueError(f'{label}: quaternion sign flip after {i}')
    first, last = samples[0], samples[-1]
    delta = math.dist(first, last)
    if rotation:
        delta = min(delta, math.dist(first, [-v for v in last]))
    if delta > 1e-5:
        raise ValueError(f'{label}: loop endpoint delta {delta:.6g}')


def extract(doc, view):
    def read(index, width):
        a=doc['accessors'][index]
        assert a['componentType']==5126
        return list(struct.iter_unpack('<'+'f'*width,view(a['bufferView'])))
    clips={}
    joints=doc['skins'][0]['joints']
    for anim in doc['animations']:
        tracks={}
        for channel in anim['channels']:
            target=channel['target']
            sampler=anim['samplers'][channel['sampler']]
            rot=target['path']=='rotation'
            k=joints.index(target['node'])
            assert rot or k==0
            samples=read(sampler['output'],4 if rot else 3)
            times=read(sampler['input'],1)
            assert len(samples)==len(times)==49
            assert all(abs(t[0]-i*times[-1][0]/48)<1e-5 for i,t in enumerate(times))
            if not rot:
                rest=doc['nodes'][joints[0]]['translation']
                bounds=doc['accessors'][doc['meshes'][0]['primitives'][0]['attributes']['POSITION']]
                height=bounds['max'][1]-bounds['min'][1]
                samples=[[(v-r)/height for v,r in zip(frame,rest)] for frame in samples]
            check_loop(samples, rot, f"{anim['name']} joint {k} {target['path']}")
            tracks[k if rot else len(joints)]=samples
        clips[anim['name']]=[[round(v,7) for k in range(len(joints)+1) for v in tracks[k][i]] for i in range(48)]
    assert set(clips)=={'Walk','Run','Idle'}
    return clips
