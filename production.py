"""Validate authoring files before replacing the playable build."""
from collections import deque
from hashlib import sha256
from pathlib import Path
import json
import math

ROOT = Path(__file__).resolve().parent
CONTENT = ROOT / 'content'


def require(ok, reason):
    if not ok:
        raise ValueError(reason)


def solve(room):
    """Breadth-first search for a shortest valid Step/Bump plan."""
    end = room['tiles'] - (1 if room['id'] in ('steps','first-gate') else 2)
    pending = deque([(0, frozenset(room['dummies']), '')])
    seen = set()
    while pending:
        x, targets, plan = pending.popleft()
        if x == end and not targets:
            return plan
        if (x, targets) in seen or len(plan) >= room['limit']:
            continue
        seen.add((x, targets))
        if x + 1 in targets:
            pending.append((x, targets - {x + 1}, plan + 'B'))
        elif x < end:
            pending.append((x + 1, targets, plan + 'S'))
    raise ValueError(f"{room['id']} cannot be cleared within its command limit")


def load(name):
    return json.loads((CONTENT / (name + '.json')).read_text())


def rows(name, ids, fields):
    data = load(name)
    require([r['id'] for r in data] == ids.split(), name + ' IDs/order must preserve saved progress')
    for row in data:
        require(set(row) == {'id', *fields.split()}, 'Unexpected fields in ' + row['id'])
        for k in set(fields.split()) - {'tiles','dummies','limit','relics'}:
            v = row[k]
            require(isinstance(v,str) and (v.strip() or k == 'item') and not any(c in v for c in '<>'),
                    row['id'] + ' invalid ' + k)
    return data


def validate():
    jobs = json.loads((ROOT/'meshy-jobs.json').read_text())
    locked = load('pal-art.lock')
    require(set(locked) == set(jobs) and len(jobs) == 11, 'Check ten companions and the boss')
    for pal, task in jobs.items():
        path = ROOT/'models'/f'rift_{pal}_{task[-6:]}.glb'
        require(sha256(path.read_bytes()).hexdigest() == locked[pal], 'Changed model source: ' + pal)
    sites = rows('islands', 'bloomfall sunspire emberwatch astrarium frostveil',
                 'landmark keeper pal item hint relics')
    for key in ('keeper','landmark','pal'):
        require(len({s[key] for s in sites}) == len(sites), 'Duplicate '+key)
    for s in sites:
        name, points = s['id'], s['relics']
        require(s['pal'] in locked, 'Unknown keeper Pal in '+name)
        require(len(points) == (0 if name == 'sunspire' else 2) and
                bool(s['item']) == bool(points), 'Check relic count in '+name)
        for p in points:
            require(len(p)==2 and all(type(v) in (float,int) for v in p)
                    and math.hypot(*p)<8.5 and points.count(p)==1, 'Invalid relic in '+name)
    rooms = rows('vault','steps clunk too-close gate first-gate','title tiles dummies limit lesson')
    for r in rooms:
        require(all(type(r[k]) is int and 1<=r[k]<=6 for k in ('tiles','limit'))
                and r['tiles']>=2, 'Check board or command budget')
        ds = r['dummies']
        require(all(type(x) is int and 0<x<r['tiles'] and ds.count(x)==1 for x in ds),
                'Invalid dummy tile in '+r['id'])
        plan = solve(r)
        require(r['id']!='steps' or plan=='SSS','First room must match the guided demo')
        if r['id']=='first-gate':
            require(plan=='SBSS' and r['limit']==4, 'First Gate needs one Bump and three Steps')
        if r['id']=='gate':
            require(plan=='SBSSSB' and r['limit']==6, 'Keep the advanced Gate Trial intact')
        print(r['id'], plan, len(plan), '/', r['limit'])
    return sites, rooms


def pack(data, keys):
    return json.dumps([[row[k] for k in keys.split()] for row in data],ensure_ascii=False)


def check_release(path):
    data = path.read_bytes()
    for token in (b'#frostveil-pier',b'#emberwatch',b'__proof',b'MediaRecorder',b'speechSynthesis',
                  b'/*ISLAND_DATA*/',b'/*VAULT_DATA*/',b'api.openai.com',b'generativelanguage.googleapis.com'):
        require(token not in data, f'Unexpected student build marker {token!r}')
    require(data.count(b'<script>')==1 and b'function frame(t)' in data,'Incomplete bundle')


if __name__ == '__main__':
    sites, rooms = validate()
    path = ROOT/'DunPals.html'
    check_release(path)
    html = path.read_bytes()
    for rows_to_check, fields in [(sites,'landmark keeper pal item hint relics'),
                                  (rooms,'title tiles dummies limit lesson')]:
        require(pack(rows_to_check,fields).encode() in html,'Content changed. Run python3 build.py')
