"""Fit the workshop mesh in normalized rest space, preserving its original GLB."""
from array import array
from base64 import b64decode, b64encode


def fit_mentor(m):
    points = array('f', b64decode(m['mesh'][0]))
    joints = bytearray(b64decode(m['rig'][0]))
    weights = array('f', b64decode(m['rig'][1]))
    height = m['hi'][1]-m['lo'][1]
    center = (m['hi'][0]+m['lo'][0])/2

    # Follow the diagonal sleeve. Keep the palm and fingers on one rigid bone.
    def blend(t):
        t = min(1., max(0., t))
        return t*t*(3-2*t)

    for side, arm in [(-1,4),(1,10)]:
        m['pivots'][arm:arm+3] = [[side*.105,.64,-.041],
                                   [side*.186,.562,-.04],
                                   [side*.268,.482,-.032]]
    for i in range(len(points)//3):
        x = (points[i*3]-center)/height
        y = (points[i*3+1]-m['lo'][1])/height
        if abs(x)<.085 or y<.31 or y>.72:
            continue
        arm = 4 if x<0 else 10
        # Isolate the cardigan from the arm, with a continuous shoulder transition.
        sleeve = blend((abs(x)-.094)/.067)
        influence = sleeve*blend((y-.508)/.071)+(1-blend((y-.508)/.071))*blend((abs(x)-.134)/.028)
        if abs(x)<.16 and y<.46:
            continue
        if abs(x)<.16 and y<.508:
            for j in range(i*4,i*4+4):
                if arm<=joints[j]<=arm+2:
                    joints[j]=1
            continue
        along = .74*(abs(x)-.186)+.67*(.562-y)
        elbow = blend((along+.061)/.122)
        wrist = blend((along-.072)/.072)
        joints[i*4:i*4+4] = bytes([2,arm,arm+1,arm+2])
        weights[i*4:i*4+4] = array('f',[1-influence,influence*(1-elbow),
                                        influence*elbow*(1-wrist),influence*elbow*wrist])
    m['rig'] = [b64encode(v).decode() for v in (joints,weights)]


# Shoulder, elbow and cuff centers measured on each resident's A-pose.
# Coordinates are thousandths of character height, mirrored across the body.
RESIDENT_ARMS = {
    'Nia':        ((94,622,0), (182,524,1), (252,443,16)),
    'Seller':     ((108,642,-30), (195,563,-30), (268,493,-15)),
    'Apprentice': ((98,633,-27), (185,544,-27), (255,463,-9)),
    'Astronomer': ((99,634,-23), (188,549,-22), (260,462,-6)),
    'Attendant':  ((107,645,2), (199,581,2), (274,517,21)),
    'Noelle':     ((96,635,6), (180,551,7), (247,480,20)),
    'Nick':       ((121,646,-19), (197,559,-21), (284,490,10)),
    'Holly':      ((94,611,-10), (181,540,-10), (252,483,2)),
}


def fit_resident(name, m):
    from math import hypot
    points = array('f', b64decode(m['mesh'][0]))
    joints = bytearray(b64decode(m['rig'][0]))
    weights = array('f', b64decode(m['rig'][1]))
    height = m['hi'][1]-m['lo'][1]
    center = (m['hi'][0]+m['lo'][0])/2
    anchors = RESIDENT_ARMS[name]
    for side, arm in [(-1,4),(1,10)]:
        m['pivots'][arm:arm+3] = [[side*x/1000,y/1000,z/1000] for x,y,z in anchors]
    (sx,sy,_),(ex,ey,_),(wx,wy,_) = anchors
    # Pivot below the outer shoulder surface.
    for arm in (4,10):
        m["pivots"][arm][1] -= .043
    length = hypot(wx-sx,sy-wy)
    # Separate wide belts, bags and skirt hems from hanging hands.
    split = {'Nick':535, 'Seller':545, 'Astronomer':525, 'Holly':487,
             'Noelle':515}.get(name)
    def smooth(t):
        t = max(0.,min(1.,t))
        return t*t*(3-2*t)
    for i in range(len(points)//3):
        x = (points[3*i]-center)*1000/height
        y = (points[3*i+1]-m['lo'][1])*1000/height
        arm = 4 if x<0 else 10
        x = abs(x)
        if x<sx-12 or y<250 or y>755:
            continue
        along = ((x-ex)*(wx-sx)+(ey-y)*(sy-wy))/length
        elbow = smooth((along+54)/108)
        wrist = smooth((along-hypot(wx-ex,ey-wy)+39)/65)
        # Fade into the torso above the sleeve and inside the coat seam.
        seam = sx-12+34*smooth((sy-12-y)/164)
        influence = smooth((x-seam)/71)*smooth((sy+65-y)/65)
        j = 4*i
        if split:
            influence = smooth((x-sx+12)/71)*smooth((sy+65-y)/65)*smooth((x+.8*y-split)/39)
        else:
            influence *= smooth((x-174+max(0,y-410)*.6)/53)
        body = 2
        # Retain head, hair and skirt motion outside the arm.
        if not influence:
            for k in range(j,j+4):
                if arm<=joints[k]<=arm+2:
                    joints[k]=body
            continue
        joints[j:j+4] = bytes([body,arm,arm+1,arm+2])
        weights[j:j+4] = array('f',[1-influence,influence*(1-elbow),
                                    influence*elbow*(1-wrist),influence*elbow*wrist])
    m['rig'] = [b64encode(v).decode() for v in (joints,weights)]
