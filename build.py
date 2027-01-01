"""Package saved DunPals jobs offline. Never generate, upload or charge credits."""
from production import validate, pack, check_release
from asset_qa import check_skin, compact_indices
from glb_normals import prepare
sites, rooms = validate()
cast_report = []
from key_geometry import fit_key
from wing_fit import seat_wings
from crown_fit import fit_crown
import base64, json, struct
from pathlib import Path
here=Path(__file__).resolve().parent
models=here/'models'
assets={}
def encode(data):
    return base64.b64encode(data).decode()
jobs=json.loads((here/'meshy-jobs.json').read_text())
trees=['Blossom','Laurel','Ember','Astral','Frost']
treeJobs={n:json.loads((here/f'{n}-job.json').read_text())['task_id'] for n in trees if (here/f'{n}.glb').exists()}
props=json.loads((here/'environment-jobs.json').read_text())
props.pop('TradeCrate')  # OrchardCrate is baked into the static scenery.
for n in ['RockShelf','PetalPatch','FruitBooth','BrassKiln']:
    props[n]=json.loads((here/f'{n}-job.json').read_text())['task_id']
sizes={'PetalShed':(3.36,2.87,2.85),'KilnHouse':(3.28,4.85,2.87),'StarDome':(2.98,5.13,2.93),'SnowLodge':(3.31,4.12,2.89)}
siteJobs={n:json.loads((here/f'{n}-job.json').read_text())['task_id'] for n in sizes}
workshopFiles={k:here/f'{k}.glb' for k in ['ClockWorkshop','VaultHatch','VaultDummy','VaultGate']}
residents='mentor Nia Seller Apprentice Astronomer Attendant Noelle Nick Holly'.split()
workshopFiles.update({name:here/'npc'/'rigged'/(name+'.glb') for name in residents})
for name,fit in json.loads((here/'art/strides/fits.json').read_text()).items():
    if fit.get('resident'):
        workshopFiles[name]=here/'art/strides'/f'{name}-stride.glb'
for name in 'hana kai leo maya sora zuri'.split():
    workshopFiles[name]=here/'trainers'/'rigged'/(name+'.glb')
    residents.append(name)
from stride_clips import extract
workshopFiles['mayaStride']=here/'art/maya/stride/Maya-stride.glb'
residents.append('mayaStride')
for trainer in ('hana','kai','leo','sora','zuri'):
    key=trainer+'Stride'
    workshopFiles[key]=here/'art/strides'/f'{trainer}-stride.glb'
    residents.append(key)
workshopFiles['ClockWorkshop']=here/'Clocktower.glb'
for name,job in {**jobs,**{n:'local' for n in workshopFiles},**siteJobs,**treeJobs,**props,'bridge':json.loads((here/'BloomfallBridge-job.json').read_text())['task_id'],'fountain':json.loads((here/'SunspireFountain-job.json').read_text())['task_id'],'market':json.loads((here/'SunspireStall-job.json').read_text())['task_id'],'beacon':'01a276ea-60f3-7528-9fb7-55e06d37092d'}.items():
    path=models/f'rift_{name}_{job[-6:]}.glb'
    raw=(workshopFiles[name] if name in workshopFiles else here/f'{name}.glb' if name in props or name in treeJobs or name in siteJobs else here/'BloomfallBridge.glb' if name=='bridge' else here/'SunspireFountain.glb' if name=='fountain' else here/'SunspireStall.glb' if name=='market' else here/'BeaconHallSuncrest.glb' if name=='beacon' else path).read_bytes()
    assert raw[:4]==b'glTF' and len(raw)==int.from_bytes(raw[8:12],'little')
    raw=prepare(raw,name)
    end=20+int.from_bytes(raw[12:16],'little')
    doc=json.loads(raw[20:end])
    def view(i):
        v=doc['bufferViews'][i]
        start=end+8+v.get('byteOffset',0)
        assert not v.get('byteStride')
        return raw[start:start+v['byteLength']]
    primitive=doc['meshes'][0]['primitives'][0]
    attrs=primitive['attributes']
    pos,normal,uv,indices=[doc['accessors'][i] for i in (attrs['POSITION'],attrs['NORMAL'],attrs['TEXCOORD_0'],primitive['indices'])]
    assert indices['componentType'] in (5123,5125) and not any(a.get('byteOffset') for a in (pos,normal,uv,indices))
    material=doc['materials'][primitive['material']]['pbrMetallicRoughness']
    image=doc['images'][doc['textures'][material['baseColorTexture']['index']]['source']]
    assets[name]=dict(mesh=[encode(view(a['bufferView'])) for a in (pos,normal,uv,indices)],lo=pos['min'],hi=pos['max'],tex='data:'+image['mimeType']+';base64,'+encode(view(image['bufferView'])))
    # Large embedded textures use compact copies. Preserve the full GLB sources.
    # Talking characters carry a finished picture with a sharp face beside it (art/faces), so it goes in untouched.
    if len(view(image['bufferView'])) > 350000 and not doc.get('extras',{}).get('faceArt'):
        import subprocess, tempfile, shutil
        if shutil.which('sips'):
            with tempfile.TemporaryDirectory() as folder:
                src=Path(folder)/'base.png'
                dst=Path(folder)/'base.jpg'
                src.write_bytes(view(image['bufferView']))
                detailed = name=='mentor' or name.endswith('Stride') or 'armRest' in doc.get('extras',{})
                subprocess.run(['sips','-Z','1536' if (detailed or name in ('kai','maya','beacon')) else '1024','-s','format','jpeg','-s','formatOptions','94' if (detailed or name in ('kai','maya','beacon')) else '90',str(src),'--out',str(dst)],stdout=subprocess.DEVNULL,check=True)
                assets[name]['tex']='data:image/jpeg;base64,'+encode(dst.read_bytes())
    if indices['componentType']==5123:
        from array import array
        assets[name]['mesh'][3]=encode(array('I',array('H',view(indices['bufferView']))).tobytes())
    if name in residents: assets[name].update(doc['extras'])
    if name in residents:
        bones=check_skin(name,doc,attrs,view)
        cast_report.append((name,indices['count']//3,bones,pos['count']))
        assets[name]['rig']=[encode(view(doc['accessors'][attrs[k]]['bufferView'])) for k in ('JOINTS_0','WEIGHTS_0')]
    if name=='mentor':
        from mentor_fit import fit_mentor
        fit_mentor(assets[name])
    elif assets[name].get("armRest"):
        from mentor_fit import fit_resident
        fit_resident(name, assets[name])
    if name.endswith('Stride'): assets[name]['clips']=extract(doc,view)
    if name=='cogcritter': fit_key(assets[name])
    if name=='shadowpuff': seat_wings(assets[name])
    if name=='cuddlecrown': fit_crown(assets[name])
    print(name,len(base64.b64decode(assets[name]['mesh'][3]))//12,'triangles')
workshopModels={n:assets.pop(n) for n in workshopFiles}
buildings={name:assets.pop(name) for name in sizes}
# The hatch source is a vertical disk. Rotate its front toward +Y.
from array import array
tower=workshopModels['ClockWorkshop']
tower['worldHeight']=5.9*(tower['hi'][1]-tower['lo'][1])/(tower['hi'][0]-tower['lo'][0])
lid=workshopModels['VaultHatch']
for i in (0,1):
    v=array('f',base64.b64decode(lid['mesh'][i]))
    for j in range(0,len(v),3): v[j+1],v[j+2]=v[j+2],-v[j+1]
    if i==0:
        lid['lo']=[min(v[j::3]) for j in range(3)]
        lid['hi']=[max(v[j::3]) for j in range(3)]
        lid['thickness']=3.12*(lid['hi'][1]-lid['lo'][1])/(lid['hi'][0]-lid['lo'][0])
    lid['mesh'][i]=encode(v.tobytes())
grove={name:assets.pop(name) for name in treeJobs}
# These static vertex-painted GLBs share the land shader and its draw call.
def scenery_mesh(name,area):
    import struct
    raw=(here/'art'/area/(name+'.glb')).read_bytes()
    magic,version,total,n,chunk=struct.unpack_from('<4sIII4s',raw)
    assert (magic,version,total,chunk)==(b'glTF',2,len(raw),b'JSON')
    model=json.loads(raw[20:20+n])
    prim=model['meshes'][0]['primitives'][0]
    def stream(index,kind,shape):
        a=model['accessors'][index]
        assert (a['componentType'],a['type'])==(kind,shape)
        view=model['bufferViews'][a['bufferView']]
        offset=28+n+view.get('byteOffset',0)
        return encode(raw[offset:offset+view['byteLength']])
    return [stream(prim['attributes']['POSITION'],5126,'VEC3'),
            stream(prim['attributes']['COLOR_0'],5121,'VEC4'),
            stream(prim['indices'],5123,'SCALAR')]

bloom_names=['OrchardWalk','CottageSill','BrookCrossing']+['MossOutcrop'+str(i) for i in range(4)]
template=(here/'game.html').read_text().replace('/*SPECIALS*/',(here/'specials.js').read_text())
for key,ext in [('HOME','html'),('SKIN','css'),('GUIDE','js')]:
    template=template.replace('/*'+key+'*/',(here/('interface.'+ext)).read_text())
for portrait in (here/'trainers').glob('*.jpg'):
    template=template.replace('/*face-'+portrait.stem+'*/',encode(portrait.read_bytes()))
sun_names='SolarRose FrostLantern EmberLantern AstralLantern OrchardLantern BeaconLantern SunPortal SpringSill SpringJewel WorkshopTerrace HallLanding TradeSteps MarketFinial MarketSilks CourierCase BridgeApron OrchardCrate'.split()
ember_names='CogBridge LoadingQuay Davit RailStop BrickLane BasaltShelf CinderGroup'.split()
scenery={k:scenery_mesh(k,area) for area,names in [('bloomfall',bloom_names),('sunspire',sun_names),('emberwatch',ember_names),('frostveil',['SplitFloe'])] for k in names}
template=template.replace('/*BLOOM_MESHES*/',json.dumps(scenery))
template=template.replace('OPENING_ISLANDS',encode((here/'art'/'opening-islands.webp').read_bytes()))
template=template.replace('/*WORDMARK*/',encode((here/'art'/'Dunpals-four-beacons-logo.webp').read_bytes()))
if template.count('/*ASSETS*/')!=1:
    raise ValueError('Invalid template. Preserving the previous build.')
template=template.replace('/*SCORE*/','\n'.join((here/'music'/f).read_text() for f in ('dunpals_audio_manager.js','score.js','effects.js')))
tmp=here/'DunPals.tmp'
fountain=assets.pop('fountain')
assert template.count('/*FOUNTAIN*/')==1
market=assets.pop('market')
# Fit the Sunspire terrace while preserving the downloaded GLB.
from array import array
# Fit each unique building to the formerly shared lodge footprint.
# Match the replacement props to their gameplay footprints.
propSizes={'BrassKiln':(1.88,4.6,1.77),'RockShelf':(3.38,2.35,1.74),'PetalPatch':(.84,.43,.63),'FruitBooth':(2.35,2.12,1.24),'OreCart':(.98,.98,1.26),'OrchardBench':(1.25,1,.82),'StarPillar':(.87,3.5,.87),'IceSpire':(1.22,2.8,1.22)}
assert props.keys()==propSizes.keys()
sizes.update(propSizes)
for name,model in {**buildings,**{n:assets[n] for n in props}}.items():
    bounds=model['lo'],model['hi']
    factors=[dim/(bounds[1][i]-bounds[0][i]) for i,dim in enumerate(sizes[name])]
    for a in (0,1):
        data=array('f',base64.b64decode(model['mesh'][a]))
        for j in range(len(data)):
            data[j]*=factors[j%3] if a==0 else 1/factors[j%3]
        model['mesh'][a]=encode(data.tobytes())
    for bound in bounds:
        for i in range(3):bound[i]*=factors[i]
assert template.count('/*BUILDINGS*/')==1
# Draw each tree around its trunk, independent of the asymmetry of its crown.
for tree in grove.values():
    points=array('f',base64.b64decode(tree['mesh'][0]))
    low,high=tree['lo'],tree['hi']
    limit=low[1]+.16*(high[1]-low[1])
    for axis in (0,2):
        base=[points[i+axis] for i in range(0,len(points),3) if points[i+1]<limit]
        offset=(min(base)+max(base)-low[axis]-high[axis])/2
        for i in range(axis,len(points),3): points[i]-=offset
    tree['mesh'][0]=encode(points.tobytes())
assert template.count('/*GROVE*/')==template.count('/*TREE_IDS*/')==1

# Leave the raw GLB intact. Remove the upper shaft above the carved lotus.
xyz=array('f',base64.b64decode(fountain['mesh'][0]))
indices=array('I',base64.b64decode(fountain['mesh'][3]))
floor=fountain['lo'][1]
cut=floor+.518
kept=array('I')
for i in range(0,len(indices),3):
    face=indices[i:i+3]
    if min(xyz[3*k+1] for k in face)<cut: kept.extend(face)
for i in range(1,len(xyz),3): xyz[i]=min(xyz[i],cut)
fountain['hi'][1]=cut
fountain['mesh'][0]=encode(xyz.tobytes())
fountain['mesh'][3]=encode(kept.tobytes())
print('Fitted fountain',len(kept)//3,'triangles')
# Remove the surrounding ground slab and seat the arch under a flat, playable deck.
bridge=assets.pop('bridge')
pts=array('f',base64.b64decode(bridge['mesh'][0]))
idx=array('I',base64.b64decode(bridge['mesh'][3]))
kept=array('I')
for i in range(0,len(idx),3):
    face=idx[i:i+3]
    if min(pts[j*3+1] for j in face)>-.143 and max(pts[j*3+2] for j in face)<.14:
        kept.extend(face)
for i in range(0,len(pts),3):
    x,y,z=pts[i:i+3]
    pts[i:i+3]=array('f',[x*8.38,min(-.035,(y-.15)*7),max(-1.7,min(1.7,(z+.143)*6.6))])
bridge['lo']=[min(pts[i::3]) for i in range(3)]
bridge['hi']=[max(pts[i::3]) for i in range(3)]
bridge['mesh'][0]=encode(pts.tobytes())
bridge['mesh'][3]=encode(kept.tobytes())
print('Fitted bridge',len(kept)//3,'triangles')
assert template.count('/*BRIDGE*/')==1

# Sunspire Market is finished art: painted, slimmed and scaled ahead of time. See art/shop/README.md.
market=json.loads((here/'art/shop/SunspireMarket.json').read_text())
assert template.count('/*MARKET*/')==1
hall=assets.pop('beacon')
from hall_roof import repair_roof
repair_roof(hall)
assert template.count('/*HALL*/')==1
template=template.replace('/*RESIDENTS*/',(here/'residents.js').read_text()+(here/'orchard.js').read_text()+(here/'ore.js').read_text()+(here/'stargaze.js').read_text()+(here/'icehop.js').read_text()+(here/'launch.js').read_text()+(here/'palstyles.js').read_text()+(here/'knockout.js').read_text()+(here/'windup.js').read_text()+(here/'strikes.js').read_text()+(here/'victory.js').read_text()+(here/'showstoppers.js').read_text()+(here/'seethrough.js').read_text()+(here/'finale.js').read_text()+(here/'parcels.js').read_text()+(here/'distance.js').read_text()+(here/'titlescreen.js').read_text()+(here/'shop.js').read_text()+(here/'talking.js').read_text()+(here/'ticketrush.js').read_text()+(here/'vault.js').read_text()+(here/'encounter.js').read_text()+(here/'fxcards.js').read_text().replace('/*FX_SHEET*/','data:image/webp;base64,'+encode((here/'art/battlefx/battle-fx.webp').read_bytes()))+(here/'battlefx.js').read_text()+(here/'riftfx.js').read_text()+(here/'vaultkit.js').read_text().replace('/*VAULT_KIT*/','data:application/octet-stream;base64,'+encode((here/'art/vault/vault-kit.bin').read_bytes()))+(here/'battlebits.js').read_text().replace('/*STORM_LIGHT*/','data:image/jpeg;base64,'+encode((here/'art/storm/storm-light.jpg').read_bytes())).replace('/*STORM_HANG*/',encode((here/'art/storm/storm-hang.bin').read_bytes()))+(here/'numberhall.js').read_text()+(here/'namehall.js').read_text()+(here/'handson.js').read_text()+(here/'workshoproom.js').read_text()+(here/'vaultview.js').read_text())
assert template.count('/*TICKETS*/')==1
template=template.replace('/*TICKETS*/',(here/'content/ticket-rush.json').read_text())
# The title screen lettering is a small copy of Kanit (SIL Open Font License, art/fonts/OFL.txt).
assert template.count('/*TITLE_FONTS*/')==1
template=template.replace('/*TITLE_FONTS*/',''.join("@font-face{font-family:Kanit;font-style:%s;font-weight:%s;src:url(data:font/woff2;base64,%s)}"%(style,weight,encode((here/'art/fonts'/('kanit-%s-%s.woff2'%(weight,style))).read_bytes())) for weight,style in ((900,'italic'),(600,'normal'))))
for portrait in (here/'art/portraits').glob('*.jpg'):
    template=template.replace('/*portrait-'+portrait.stem+'*/',encode(portrait.read_bytes()))
assert '/*portrait-' not in template,'Missing resident portrait'
# Hats: shelf pictures, and one pack with three hats and the hair fits for all six trainers.
for hat in ('bean','buck','cap'):
    mark='/*hat-'+hat+'*/';assert template.count(mark)==1
    template=template.replace(mark,'data:image/webp;base64,'+encode((here/'art/shop'/('hat-'+hat+'.webp')).read_bytes()))
hat_pack=json.loads((here/'art/shop/hats.json').read_text())
for name,fit in hat_pack['fit'].items():
    walker=workshopModels[name+'Stride']['mesh']
    # The fits list points by position. A changed trainer needs new fits.
    assert (len(base64.b64decode(walker[0]))//12,len(base64.b64decode(walker[3]))//12)==(fit['verts'],fit['tris']),'Refit hats: '+name
assert template.count('/*HATRACK*/')==1
template=template.replace('/*HATRACK*/',json.dumps(hat_pack,separators=(',',':')))
# Compact after all fitting passes, which edit 32-bit triangle lists.
scenery={**workshopModels,**buildings,**grove,**{n:assets[n] for n in props},
         'bridge':bridge,'fountain':fountain,'beacon':hall}
saved=sum(compact_indices(n,m) for n,m in scenery.items())
print('Index bytes saved',saved,'Joint GPU bytes saved',sum(v*12 for _,_,_,v in cast_report))
for n,t,b,v in cast_report:
    model=workshopModels[n]
    print('Cast',n,t,'triangles',b,'bones',len(model.get('clips',{})),'embedded clips',
          len(json.dumps(model).encode()),'bytes', 'OVER 10k' if t>10000 else '')
# Otto is a finished in-game model: his own mesh, rig and painting, made from npc/otto-postmaster.png.
workshopModels['Otto']=json.loads((here/'npc'/'Otto.json').read_text())
# The post office and its props. Concept pictures and Meshy task ids sit beside them.
for name in 'PostOffice PostStock PostTrunk PostSeal PostRibbon PostBox LiftFrame LiftPlate'.split():
    workshopModels[name]=json.loads((here/'art'/'post'/(name+'.json')).read_text())
# The chest that opens is cut from the trunk by art/chest/build_chest.py.
workshopModels['SunChest']=json.loads((here/'art/chest/SunChest.json').read_text())
workshopModels['SunspireHats']=json.loads((here/'art/shop/SunspireHats.json').read_text())
# House call equipment, made by art/calls/build.py.
for f in sorted((here/'art/calls').glob('*.json')):workshopModels[f.stem]=json.loads(f.read_text())
# Finished buildings, made or cleaned by the scripts in art/buildings. Each one takes the place of its older model.
for f in sorted((here/'art/buildings').glob('*.json')):
    done=json.loads(f.read_text())
    if f.stem=='BeaconHall':hall=done
    elif f.stem=='merchant':market=done
    else:
        shelf=buildings if f.stem in buildings else workshopModels
        shelf[f.stem]={**{k:v for k,v in shelf[f.stem].items() if k not in ('mesh','lo','hi','tex','indexBytes')},**done}
template=template.replace('/*STUDIO*/',(here/'workshop.js').read_text()).replace('/*STUDIO_CSS*/',(here/'workshop.css').read_text()).replace('/*MODELS*/',json.dumps(workshopModels))
grove.update({n:assets.pop(n) for n in props})
template=template.replace('/*ISLAND_DATA*/',pack(sites,'landmark keeper pal item hint relics'))
template=template.replace('/*VAULT_DATA*/',pack(rooms,'title tiles dummies limit lesson'))
tmp.write_text(template.replace('/*ASSETS*/',json.dumps(assets)).replace('/*BUILDINGS*/',json.dumps(buildings)).replace('/*GROVE*/',json.dumps(grove)).replace('/*TREE_IDS*/',json.dumps([n if n in grove else None for n in trees])).replace('/*BRIDGE*/',json.dumps(bridge)).replace('/*FOUNTAIN*/',json.dumps(fountain)).replace('/*MARKET*/',json.dumps(market)).replace('/*HALL*/',json.dumps(hall)))
from geometry import pack as tighten_shapes
tmp.write_bytes(tighten_shapes(tmp.read_text()).encode())
check_release(tmp)
tmp.replace(here/'DunPals.html')

# The web release uses the same validated art and game code.
from web_build import split_game
split_game(here/"DunPals.html",here/"_site")
