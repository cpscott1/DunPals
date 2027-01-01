"""Swap the sculpted outdoor pieces into the built page, without a full rebuild: python3 art/outdoor/install.py"""
import json, re, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0,str(ROOT))
from geometry import pack
def pieces():
    return {f.stem:json.loads(f.read_text()) for f in sorted((ROOT/'art/outdoor').glob('*.json'))}
if __name__=='__main__':
    page = ROOT/'DunPals.html';text = page.read_bytes().decode()
    line = 'const outdoors='+json.dumps(pieces(),separators=(',',':'))+';'
    text,n = re.subn(r'^const outdoors=\{.*\};$',lambda m:line,text,flags=re.M)
    if n!=1:raise SystemExit('The page has no outdoors line')
    page.write_bytes(pack(text).encode());print(f'{page.stat().st_size:,} bytes')
