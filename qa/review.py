"""Create a local side-by-side review sheet for matching proof PNGs."""
import argparse
import json
from pathlib import Path

qa = Path(__file__).resolve().parent
root = qa.parent/'proof'
views = json.loads((qa/'views.json').read_text())
parser = argparse.ArgumentParser()
parser.add_argument('area', choices=views)
parser.add_argument('before')
parser.add_argument('after')
args = parser.parse_args()
labels = (args.before, args.after)
if not all(v.replace('-','').replace('_','').isalnum() for v in labels):
    parser.error('Use simple pass names')
html = ['''<!doctype html><meta charset="utf-8"><title>DunPals review</title>
<style>body{background:#18202a;color:white;font:16px system-ui;margin:2%}
img{width:49%}input:checked~section img{filter:grayscale(1)}
h2{position:sticky;top:0;background:#18202a;padding:10px}span{display:inline-block;width:49%}</style>
<input id="gray" type="checkbox"><label for="gray">Grayscale</label>''',
'<h2>'+''.join(f'<span>{label}</span>' for label in labels)+'</h2>']
for shot in views[args.area]:
    html.append(f'<section><h3>{args.area} / {shot}</h3>')
    for label in labels:
        image = root/args.area/label/(shot+'.png')
        if not image.is_file():
            parser.error(f'Missing capture {image}')
        html.append(f'<img src="{image.relative_to(root)}" alt="{label} {shot}">')
    html.append('</section>')
out = root/f'{args.area}-{args.before}-{args.after}.html'
out.write_text('\n'.join(html))
print(out)
