"""Repair the Suncrest roof during packaging, retaining the original Meshy file."""
from array import array
from base64 import b64decode, b64encode

def repair_roof(hall):
    xyz, normals, uv, faces = [array(t, b64decode(data)) for t,data in zip('fffI',hall['mesh'])]
    # Face IDs belong to Suncrest 37092d. Reflect only the intact cross-roof
    # and dormer cheek, keeping the chimney and the hand-painted atlas.
    if len(faces)!=12682*3:
        raise ValueError('Recheck roof topology before replacing Suncrest')
    center=(hall['lo'][0]+hall['hi'][0])/2
    copies={}
    for face in (1235,11832,11833,5635,5636,5637):
        for i in reversed(faces[3*face:3*face+3]):
            if i not in copies:
                copies[i]=len(xyz)//3
                x,y,z=xyz[3*i:3*i+3]
                nx,ny,nz=normals[3*i:3*i+3]
                # Give the gable shingles a small overhang, tapering to zero
                # at the ridge so the original timber stays under the tiles.
                overhang=.033*(x-center) if face in (5635,5636,5637) else 0
                xyz.extend((2*center-x-overhang,y,z))
                normals.extend((-nx,ny,nz))
                uv.extend(uv[2*i:2*i+2])
            faces.append(copies[i])
    hall['mesh']=[b64encode(a.tobytes()).decode() for a in (xyz,normals,uv,faces)]
