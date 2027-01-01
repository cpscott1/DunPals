"""Store the 3D shapes in DunPals.html at about half the space, without losing a single bit.

pack()   turns each long block of shape data into '~' + step + ':' + squeezed data.
expand() turns it back into exactly the text it came from.
The game does the same as expand() in unpack() (game.html) the moment a model is first needed.
web_build.py and the tests work from expand(), so the web release and its model files never see the squeezed form."""
import base64, re, sys, zlib
from pathlib import Path

PLAIN = re.compile(r'"([A-Za-z0-9+/]{400,}={0,2})"')
TIGHT = re.compile(r'"~(\d+):([A-Za-z0-9+/]+={0,2})"')
MODELS = re.compile(r'^const (?:studioAssets|data|buildings|grove|outdoors|fountain|merchant|guild|sceneryData|hatRack)=\{.*\};$',re.M)
STEPS = (1,2,4,6,8,12,16)

def weave(raw, step):
    # Put the first byte of every group together, then the second, and so on. Alike bytes side by side squeeze well.
    return b''.join(raw[i::step] for i in range(step))

def unweave(rows, step):
    out = bytearray(len(rows)); at = 0
    for i in range(step):
        count = len(range(i,len(rows),step)); out[i::step] = rows[at:at+count]; at += count
    return bytes(out)

def deflate(raw):
    tool = zlib.compressobj(9,zlib.DEFLATED,-15,9)
    return tool.compress(raw)+tool.flush()

def tighten(text):
    if len(text)%4: return text
    raw = base64.b64decode(text,validate=True)
    if base64.b64encode(raw).decode()!=text: return text
    size, step, blob = min(((len(b),s,b) for s in STEPS for b in (deflate(weave(raw,s)),)),key=lambda t:t[:2])
    done = f'~{step}:'+base64.b64encode(blob).decode()
    return done if len(done)<len(text)*.95 else text

def loosen(match):
    return '"'+base64.b64encode(unweave(zlib.decompress(base64.b64decode(match[2]),-15),int(match[1]))).decode()+'"'

def pack(html):
    # Only the lines that hold models. Everything on them is read through unpack().
    done = MODELS.sub(lambda line:PLAIN.sub(lambda m:'"'+tighten(m[1])+'"',line[0]),html)
    if expand(done)!=expand(html): raise ValueError('Shape data changed while packing')
    return done

def expand(html):
    return TIGHT.sub(loosen,html)

if __name__=='__main__':
    # python3 geometry.py            packs DunPals.html in place
    # python3 geometry.py expand X   writes the expanded page to X
    page = Path(__file__).resolve().parent/'DunPals.html'
    text = page.read_bytes().decode()
    if sys.argv[1:2]==['expand']: Path(sys.argv[2]).write_bytes(expand(text).encode())
    else:
        done = pack(text); page.write_bytes(done.encode())
        print(f'{len(text.encode()):,} -> {len(done.encode()):,} bytes')
