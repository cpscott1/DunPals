"""Score a before and after picture pair, and put the evidence on one sheet. Development only.

    python3 -m pip install opencv-python-headless          (never import this from the game)
    python3 qa/cv_check.py before.png after.png --ignore 0,200,260,60 --out proof/cv/plaza
    python3 qa/cv_check.py --proof bloomfall before after --ignore 0,200,260,60
    python3 qa/cv_check.py old_front.png new_front.png --flat 34,52,71 --out proof/cv/maya

The second form reads what qa/proof.py saved in proof/AREA/before and proof/AREA/after.
Each pair gives OUT_sheet.png (before, after, heat map of the change, edges, outline overlap, grey) and
OUT_scores.json. Every run adds a line to proof/cv/scores.tsv.

Rules for using it
- Same camera, size, light, weather and animation frame in both pictures, or the scores mean nothing.
- Hide moving things and numbers with --ignore x,y,w,h. Repeat it as often as needed.
- Outline overlap only counts on a plain backdrop. Give its colour with --flat. Never use it on a scene.
- Look at the one sheet, at most twice a round. If two rounds bring no gain, stop and write down why.
- Keep two or three other views (another side, night, grey) out of the loop and score them once, at the end.
- The Pals' art is locked. This refuses pictures from those folders, and no score is a reason to change a Pal.
- A good score is not approval. Cam looks at the pictures.
"""
import argparse, json, sys, time
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
LOCKED = ('pals', 'sprites', 'pal-art')

def load(path):
    import cv2
    path = Path(path)
    if any(part.lower() in LOCKED for part in path.resolve().parts):
        sys.exit(f'{path} is locked Pal art. It is not scored.')
    image = cv2.imread(str(path), cv2.IMREAD_UNCHANGED)
    if image is None: sys.exit(f'Cannot read {path}')
    if image.ndim == 2: image = cv2.cvtColor(image, cv2.COLOR_GRAY2BGR)
    alpha = image[:, :, 3] if image.shape[2] == 4 and image[:, :, 3].min() < 250 else None
    return image[:, :, :3].copy(), alpha

def ssim(a, b, keep):
    import cv2
    a, b = a.astype(np.float32), b.astype(np.float32)
    blur = lambda v: cv2.GaussianBlur(v, (11, 11), 1.5)
    ma, mb = blur(a), blur(b)
    va, vb, cov = blur(a*a)-ma*ma, blur(b*b)-mb*mb, blur(a*b)-ma*mb
    score = (2*ma*mb+6.5025)*(2*cov+58.5225)/((ma*ma+mb*mb+6.5025)*(va+vb+58.5225))
    return float(score[keep].mean())

def outline(image, alpha, flat):
    import cv2
    if alpha is not None: return alpha > 127
    if flat is None: return None
    far = np.abs(image.astype(int)-np.array(flat[::-1])).max(2) > 14
    return cv2.morphologyEx(far.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0

def compare(before, after, out, ignore=(), flat=None, crop=None, limit=8):
    import cv2
    (a, aa), (b, ab) = load(before), load(after)
    if a.shape != b.shape: sys.exit(f'Different sizes: {a.shape[1]}x{a.shape[0]} and {b.shape[1]}x{b.shape[0]}')
    keep = np.ones(a.shape[:2], bool)
    for x, y, w, h in ignore: keep[y:y+h, x:x+w] = False
    if crop:
        x, y, w, h = crop; cut = (slice(y, y+h), slice(x, x+w))
        a, b, keep = a[cut], b[cut], keep[cut]; aa, ab = [v if v is None else v[cut] for v in (aa, ab)]
    a[~keep] = b[~keep] = 90
    change = cv2.absdiff(a, b).max(2)
    ga, gb = [cv2.cvtColor(v, cv2.COLOR_BGR2GRAY) for v in (a, b)]
    ea, eb = [cv2.Canny(v, 60, 140) > 0 for v in (ga, gb)]
    # An edge within a pixel of its partner counts as the same edge.
    wide = lambda e: cv2.dilate(e.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    agree = (ea & wide(eb)) | (eb & wide(ea)); every = ea | eb
    lift = (gb.astype(float)-ga)[keep]
    scores = dict(changed_pct=round(100*float((change[keep] > limit).mean()), 3), mean_abs_diff=round(float(change[keep].mean()), 3),
                  biggest_diff=int(np.percentile(change[keep], 99.9)), brighter=round(float(lift.mean()), 3),
                  edge_iou=round(float(agree.sum()/max(1, every.sum())), 4), ssim=round(ssim(ga, gb, keep), 4), mask_iou=None)
    ma, mb = outline(a, aa, flat), outline(b, ab, flat)
    edges = np.zeros_like(a); edges[ea & ~agree] = (255, 120, 40); edges[eb & ~agree] = (60, 60, 255); edges[agree] = (80, 200, 90)
    masks = np.full_like(a, 40)
    if ma is not None and mb is not None:
        scores['mask_iou'] = round(float((ma & mb).sum()/max(1, (ma | mb).sum())), 4)
        masks[ma & mb] = 150; masks[ma & ~mb] = (255, 120, 40); masks[mb & ~ma] = (60, 60, 255)
    heat = cv2.applyColorMap(np.clip(change.astype(np.float32)*8, 0, 255).astype(np.uint8), cv2.COLORMAP_INFERNO)
    tiles = [('before', a), ('after', b), ('change, 8x stronger', heat), ('edges: blue lost, red new', edges),
             ('outline' if ma is not None else 'outline: needs a plain backdrop', masks), ('after, grey', cv2.cvtColor(gb, cv2.COLOR_GRAY2BGR))]
    width = min(700, a.shape[1]); made = []
    for name, tile in tiles:
        tile = cv2.resize(tile, (width, round(tile.shape[0]*width/tile.shape[1])), interpolation=cv2.INTER_AREA)
        tile = cv2.copyMakeBorder(tile, 26, 0, 0, 4, cv2.BORDER_CONSTANT, value=(30, 26, 24))
        cv2.putText(tile, name, (8, 18), cv2.FONT_HERSHEY_SIMPLEX, .5, (235, 235, 235), 1, cv2.LINE_AA); made.append(tile)
    out = Path(out); out.parent.mkdir(parents=True, exist_ok=True)
    cv2.imwrite(f'{out}_sheet.png', np.vstack([np.hstack(made[:3]), np.hstack(made[3:])]))
    Path(f'{out}_scores.json').write_text(json.dumps(scores, indent=1)+'\n')
    log = ROOT/'proof/cv/scores.tsv'; log.parent.mkdir(parents=True, exist_ok=True)
    if not log.exists(): log.write_text('when\tpair\t'+'\t'.join(scores)+'\n')
    with log.open('a') as f: f.write(time.strftime('%Y-%m-%d %H:%M')+f'\t{out.name}\t'+'\t'.join(str(v) for v in scores.values())+'\n')
    return scores

def main():
    numbers = lambda n: lambda s: (lambda v: v if len(v) == n else sys.exit(f'{s}: expected {n} numbers'))([int(x) for x in s.split(',')])
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('files', nargs='+', help='BEFORE AFTER, or AREA BEFORE_LABEL AFTER_LABEL with --proof')
    p.add_argument('--proof', action='store_true'); p.add_argument('--out', default='proof/cv/check')
    p.add_argument('--ignore', type=numbers(4), action='append', default=[]); p.add_argument('--crop', type=numbers(4)); p.add_argument('--flat', type=numbers(3))
    a = p.parse_args()
    if a.proof:
        area, one, two = a.files; folder = ROOT/'proof'/area
        pairs = [(f, folder/two/f.name, ROOT/'proof/cv'/f'{area}-{f.stem}') for f in sorted((folder/one).glob('*.png')) if (folder/two/f.name).exists()]
        if not pairs: sys.exit(f'No matching pictures in {folder/one} and {folder/two}')
    else: pairs = [(*a.files, a.out)]
    for one, two, out in pairs: print(Path(out).name, json.dumps(compare(one, two, out, a.ignore, a.flat, a.crop)))

if __name__ == '__main__': main()
