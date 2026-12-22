"""Repair missing shading directions in packed, uncompressed triangle meshes."""
import json
import math
import struct


def prepare(raw, name):
    end = 20 + struct.unpack_from('<I', raw, 12)[0]
    doc = json.loads(raw[20:end])
    result = None
    count = 0

    def stream(index):
        a = doc['accessors'][index]
        view = doc['bufferViews'][a['bufferView']]
        fmt = '<' + {5126:'fff', 5123:'H', 5125:'I'}[a['componentType']]
        size = struct.calcsize(fmt)
        if view.get('byteStride',size)!=size or 'sparse' in a or view.get('buffer',0):
            raise ValueError(f'{name}: unsupported stream layout')
        start = end + 8 + view.get('byteOffset',0) + a.get('byteOffset',0)
        return start, list(struct.iter_unpack(fmt,raw[start:start+size*a['count']]))

    for mesh in doc['meshes']:
        for prim in mesh['primitives']:
            attrs = prim['attributes']
            if 'NORMAL' not in attrs:
                continue
            offset, normals = stream(attrs['NORMAL'])
            missing = {i for i,n in enumerate(normals) if n==(0,0,0)}
            if not missing:
                continue
            if prim.get('mode',4)!=4:
                raise ValueError(f'{name}: expected triangles')
            _, points = stream(attrs['POSITION'])
            _, indices = stream(prim['indices'])
            valid = [i for i in range(len(points)) if i not in missing]
            if not valid:
                raise ValueError(f'{name}: no reference normals')
            adjacent = {i:set() for i in missing}
            for a,b,c in zip(*[iter(indices)]*3):
                face = {a[0],b[0],c[0]}
                for i in face & missing:
                    adjacent[i].update(face-missing)
            if result is None:
                result = bytearray(raw)
            for i in sorted(missing):
                # Degenerate faces have no usable cross product. Prefer connected
                # shading samples, then the closest intact vertex for isolated faces.
                refs = sorted(adjacent[i])
                n = [sum(normals[j][k] for j in refs) for k in range(3)]
                if math.hypot(*n)<1e-6:
                    j = min(refs or valid,key=lambda j:math.dist(points[i],points[j]))
                    n = normals[j]
                length = math.hypot(*n)
                struct.pack_into('<fff',result,offset+12*i,*(v/length for v in n))
            count += len(missing)
    if count:
        print(name, count, 'missing normals restored')
        return bytes(result)
    return raw
