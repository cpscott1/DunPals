"""Derive the Pages payload from the validated standalone release, without source art."""
from pathlib import Path
import base64, gzip, hashlib, json, re, shutil, subprocess, tempfile, zlib
from geometry import expand, tighten

ROOT = Path(__file__).resolve().parent
REGIONS = {
    'bloomfall': 'BloomfallLand Blossom PetalShed Seller OrchardBench PetalPatch FruitBooth',
    'emberwatch': 'EmberLand EmberStone Ember KilnHouse Apprentice OreCart BrassKiln',
    'astral': 'AstralLand AstralStone Astral StarDome Astronomer StarPillar',
    'frostveil': 'FrostLand FrostStone Frost SnowLodge Attendant Holly IceSpire',
    'sunspire': 'SunspireLand PostLand WorkshopLand BloomfallSpan EmberSpan AstralSpan FrostSpan Laurel ClockWorkshop Nia Noelle Nick Otto PostOffice PostStock PostTrunk PostSeal PostRibbon PostBox LiftFrame LiftPlate CallDesk CallScreenOff CallScreenBad CallScreenGood CallPost CallLampOff CallLampOn CallCableIn CallCableLoose CallBox SunChest SunspireHats mentor guild merchant fountain bridge',
    'workshop': 'VaultHatch VaultDummy VaultGate',
}
AREA = {key: area for area, keys in REGIONS.items() for key in keys.split()}
CORE = 'Laurel ClockWorkshop guild merchant fountain SunspireLand shadowpuff'.split()
# Cold adventure path, including the festival and what can be seen from the post office. The game loads these quietly at the title.
OPENING = CORE + 'Astral OrchardBench StarPillar PostLand WorkshopLand BloomfallSpan EmberSpan AstralSpan FrostSpan AstralStone PetalPatch StarDome Blossom FruitBooth PetalShed bonepup cogcritter lanternwhisp mentor Nia Noelle Nick Otto PostOffice PostStock PostTrunk PostSeal PostRibbon PostBox LiftFrame LiftPlate SunspireHats Ember KilnHouse'.split()
LIMIT = 20_000_000

def preview(texture, out):
    # Keep the source JPEG byte-for-byte for the final GPU texture.
    prefix, encoded = texture.split(',', 1)
    if prefix != 'data:image/jpeg;base64':
        raise ValueError(prefix)
    original = base64.b64decode(encoded, validate=True)
    digest = hashlib.sha256(original).hexdigest()[:16]
    url = f'packs/detail/{digest}.jpg'
    target = out/url
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(original)
    with tempfile.TemporaryDirectory() as folder:
        small = Path(folder)/'preview.jpg'
        if shutil.which('sips'):
            cmd = ['sips','-Z','384','-s','formatOptions','70',target,'--out',small]
        else:
            # Name every setting: newer ImageMagick saves these about 10 KB larger when left to choose.
            cmd = ['convert',target,'-thumbnail','384x384','-strip','-sampling-factor','4:2:0','-interlace','JPEG','-quality','80',small]
        subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL)
        return url, prefix+','+base64.b64encode(small.read_bytes()).decode()

def squeeze(raw):
    # The best setting differs by file and by machine, so try them all and keep the smallest. Same contents either way.
    def pack(level, strategy):
        tool = zlib.compressobj(level, zlib.DEFLATED, 31, 9, strategy)
        return tool.compress(raw)+tool.flush()
    return min((pack(level, strategy) for level, strategy in (
        (1,zlib.Z_DEFAULT_STRATEGY),(3,zlib.Z_DEFAULT_STRATEGY),(6,zlib.Z_DEFAULT_STRATEGY),(9,zlib.Z_DEFAULT_STRATEGY),
        (6,zlib.Z_FILTERED),(9,zlib.Z_FILTERED),(6,zlib.Z_HUFFMAN_ONLY))), key=len)

def split_game(source, out):
    out.mkdir(parents=True, exist_ok=True)
    sizes = {}
    pals = []
    def separate(match):
        name = match[1]
        models = json.loads(match[2])
        single = 'mesh' in models
        for key, model in ([(name, models)] if single else models.items()):
            if key in sizes or not key.isalnum():
                raise ValueError(key)
            area = AREA.get(key, {'studioAssets':'trainers','data':'pals'}.get(name,'shared'))
            payload = {k:model.pop(k) for k in ('mesh','tex','rig','clips') if k in model}
            if area == "pals": pals.append(key)
            if area != 'pals' and not (area == 'trainers' and not key.endswith('Stride')):
                model['detail'], payload['tex'] = preview(payload['tex'], out)
            # Shapes travel squeezed, about a third smaller. The game opens them with unpack(). Pals stay as they are.
            if area != 'pals':
                for part in ('mesh','rig'):
                    if part in payload: payload[part] = [tighten(s) for s in payload[part]]
            raw = json.dumps(payload,separators=(',',':')).encode()
            blob = squeeze(raw)
            digest = hashlib.sha256(blob).hexdigest()[:16]
            path = f'packs/{area}/{key}-{digest}.bin'
            file = out/path
            file.parent.mkdir(parents=True,exist_ok=True)
            file.write_bytes(blob)
            if gzip.decompress(file.read_bytes()) != raw:
                raise ValueError(path)
            sizes[key] = len(blob)
            model.update(pack=path,preload=key in CORE,early=key in OPENING)
        return f'const {name}='+json.dumps(models,separators=(',',':'))+';'
    html, count = re.subn(r'^const (studioAssets|data|buildings|grove|outdoors|fountain|merchant|guild)=(\{.*\});$',separate,expand(source.read_text()),flags=re.M)
    # Hats load when one is first tried on or worn.
    def rack(match):
        raw = json.dumps(json.loads(match[1]),separators=(',',':')).encode()
        blob = squeeze(raw)
        path = 'packs/shop/hats-'+hashlib.sha256(blob).hexdigest()[:16]+'.bin'
        (out/path).parent.mkdir(parents=True,exist_ok=True)
        (out/path).write_bytes(blob)
        return 'const hatRack='+json.dumps({'pack':path})+';'
    html, racks = re.subn(r'^const hatRack=(\{.*\});$',rack,html,flags=re.M)
    if racks != 1:
        raise ValueError('Hat pack missing')
    if count != 8 or 'function readyModel(' not in html:
        raise ValueError('Rebuild DunPals.html before packaging')
    # The storm picture loads in the vault, just before it is needed.
    def storm(match):
        blob = base64.b64decode(match[2])
        path = 'packs/detail/'+hashlib.sha256(blob).hexdigest()[:16]+'.jpg'
        (out/path).write_bytes(blob)
        return match[1]+path+"'"
    html, storms = re.subn(r"(const stormArt=\{light:')data:image/jpeg;base64,([^']+)'",storm,html)
    def sheet(match):
        blob = base64.b64decode(match[2])
        path = 'packs/detail/'+hashlib.sha256(blob).hexdigest()[:16]+'.webp'
        (out/path).write_bytes(blob)
        return match[1]+path+"'"
    html, sheets = re.subn(r"(const fxArt=\{sheet:')data:image/webp;base64,([^']+)'",sheet,html)
    def stone(match):
        blob = base64.b64decode(match[2])
        path = 'packs/detail/'+hashlib.sha256(blob).hexdigest()[:16]+'.bin'
        (out/path).write_bytes(blob)
        return match[1]+path+"'"
    html, stones = re.subn(r"(const kitArt=\{data:')data:application/octet-stream;base64,([^']+)'",stone,html)
    if stones != 1:
        raise ValueError('Vault kit missing')
    def hang(match):
        blob = base64.b64decode(match[2])
        path = 'packs/detail/'+hashlib.sha256(blob).hexdigest()[:16]+'.bin'
        (out/path).write_bytes(blob)
        return match[1]+path+"'"
    html, hangs = re.subn(r"(,hang:')([A-Za-z0-9+/=]{999,})'",hang,html)
    if storms != 1 or sheets != 1 or hangs != 1:
        raise ValueError('Storm picture missing')
    # Notes for people who work on the game stay in the source. Players do not need to download them.
    html = re.sub(r'^[ \t]*//.*\n','',html,flags=re.M)
    shell = html.encode()
    initial = len(shell)+sum(sizes[k] for k in CORE)
    print(f'Web shell {len(shell):,} bytes, boot {initial:,}, {len(sizes)} packs')
    trainer = max(sizes[k]+sizes[k+'Stride'] for k in sizes if k+'Stride' in sizes)
    partner = max(sizes[k] for k in pals if k not in OPENING)
    estimate = len(shell)+sum(sizes[k] for k in OPENING)+trainer+partner
    print(f'Opening route budget estimate {estimate:,} bytes')
    if max(initial,estimate) > LIMIT:
        raise ValueError('Startup exceeds 20 MB')
    (out/'index.html').write_bytes(shell)
    return sizes

if __name__=='__main__':
    split_game(ROOT/'DunPals.html',ROOT/'_site')
