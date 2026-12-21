"""Validate original or prepared GLBs without overwriting source files."""
import subprocess
import sys
import tempfile
from pathlib import Path
root = Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root))
from glb_normals import prepare

paths = sorted([*root.glob('*.glb'), *root.glob('models/*.glb'), *root.glob('art/**/*.glb'), *root.glob('*/rigged/*.glb')])
with tempfile.TemporaryDirectory() as folder:
    inputs = []
    for i,path in enumerate(paths):
        raw = path.read_bytes()
        ready = raw if '--original' in sys.argv else prepare(raw,path.name)
        if ready is not raw:
            path = Path(folder)/f'{i}-{path.name}'
            path.write_bytes(ready)
        inputs.append(path)
    sys.stdout.flush()
    raise SystemExit(subprocess.run(['node',root/'qa/glb.cjs',*inputs]).returncode)
