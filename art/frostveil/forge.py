"""Blender background build for Cam's split floe, in pier-local units."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import painted_mesh as mesh
from painted_mesh import loft, colors, finish, sin, cos, tau, bpy, bmesh
mesh.root=Path(__file__).parent

def floe(path, height):
    n=len(path)
    x,z=[sum(axis)/n for axis in zip(*path)]
    # The varying lip width gives the snow an uneven inside edge.
    rings=[(.86,-.04),(1,.047),(1.012,.61),(.99,.82),(.94,1),(.82,.96),(.76,.915)]
    rows=[]
    for j,(r,y) in enumerate(rings):
        row=[]
        for i,(u,v) in enumerate(path):
            f=r+(.039*sin(i*1.76) if j==5 else 0)
            h=y*height if j>=2 else y
            if 2<=j<=5:h+=.025*height*sin(i*2.4+j)
            row.append((x+f*(u-x),h,z+f*(v-z)))
        rows.append(row)
    loft(rows,'ade6ff')
    for j,palette in enumerate([['177baa'],['259cdb','46c4f4','228bcc'],['65d8ff','95eaff'],['d5f6ff'],['f6fdff','e8faff'],['d0f3ff']]):
        for i in range(n):
            colors[-1-(6-j)*n+i]=palette[i%len(palette)]

# Matched meandering shores. Leave open water between both pieces.
for side in (-1,1):
    bank=[(side*(.105+.02*cos(8*t))+.145*sin(4*t),t) for t in [i*.16 for i in range(-6,7)]]
    outer=[(.26,1.04),(.52,.99),(.73,.79),(.81,.54),(.95,.27),(.91,.05),(.96,-.15),(.84,-.45),(.69,-.73),(.51,-.91),(.27,-1)]
    floe(bank+[(side*x,z) for x,z in outer],.21 if side<0 else .18)
for x,z,w,d in [(-.72,-1.08,.19,.13),(.79,.99,.14,.103)]:
    floe([(x+w*cos(i*tau/9)*(1+.13*sin(i*4)),z+d*sin(i*tau/9)) for i in range(9)],.12)
finish('SplitFloe')
bm=bmesh.new()
bm.from_mesh(bpy.data.meshes['SplitFloe'])
assert all(e.is_manifold for e in bm.edges)
bm.free()
