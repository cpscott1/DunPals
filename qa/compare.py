"""Compare the two newest runs of a single build in the same browser."""
import json
import sys
from pathlib import Path

folder = Path(__file__).resolve().parents[1]/'proof'/'replay'/sys.argv[1]
runs = sorted(folder.glob('*.json'))
if len(runs)<2:
    sys.exit('Run replay/run twice under the same label.')
a,b = [json.loads(p.read_text()) for p in runs[-2:]]
for key in ('build','browser','host','viewport'):
    if a[key]!=b[key]:
        sys.exit('Different '+key+' — repeat under matching conditions')
for run in (a,b):
    if [f['name'] for f in run['frames']]!='menu run jump double-jump land vault arena result'.split() or run['winner']!='player':
        sys.exit('Route incomplete or battle lost')
for x,y in zip(a['frames'],b['frames']):
    print(x['name'], 'match' if x==y else 'CHANGED')
if a['frames']!=b['frames']:
    sys.exit('Review changed checkpoints')
