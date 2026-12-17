import bpy
from mathutils.bvhtree import BVHTree
from collections import Counter
C=bpy.context
log=[]
for o in C.scene.objects:
 if o.name.startswith(('Left hand','Right hand')):
    m=o.evaluated_get(C.evaluated_depsgraph_get()).data
    vs=[v.co.copy() for v in m.vertices]
    fs=[list(f.vertices) for f in m.polygons]
    tree=BVHTree.FromPolygons(vs,fs)
    def group(i):
        p=min(o.data.vertices,key=lambda p:(p.co-vs[fs[i][0]]).length)
        return (p.index-103)//8
    log.append(Counter((group(a),group(b)) for a,b in tree.overlap(tree) if a<b and set(fs[a]).isdisjoint(fs[b])).most_common(15))
open('/Users/cameronperry/Downloads/meshy-roblox-mcp/rift/art/maya/check.txt','w').write(str(log))
