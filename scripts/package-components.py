"""Pack each browser component as its own dependency-free npm tarball."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import hashlib, json, shutil, subprocess
root=Path(__file__).resolve().parents[1]
manifest=json.loads((root/'manifest.json').read_text())
folders=manifest['flagship']+manifest['first']+manifest['second']
out=root/'packages';out.mkdir(exist_ok=True)
scope='@brajesh31-dev'
version='1.0.0'
def make(slug):
    folder=root/slug
    name=slug if slug=='arcflow-gallery' else f'arcflow-{slug}'
    data={
        'name':f'{scope}/{name}','version':version,'description':f'{slug.replace("-"," ").title()} media component for Arcflow.',
        'type':'module','license':'MIT','main':'./standalone.mjs','module':'./standalone.mjs',
        'exports':{'.':'./standalone.mjs'},'files':['standalone.mjs','README.md','LICENSE'],
        'repository':{'type':'git','url':'git+https://github.com/brajesh31-dev/arcflow-media-gallery.git','directory':slug},
    }
    (folder/'package.json').write_text(json.dumps(data,indent=2)+'\n')
    shutil.copyfile(root/'LICENSE',folder/'LICENSE')
    packed=subprocess.check_output(['npm','pack','--ignore-scripts','--json','--pack-destination',str(out)],cwd=folder,text=True)
    item=json.loads(packed)[0]
    file=out/item['filename']
    import tarfile
    with tarfile.open(file) as t:
        assert t.extractfile('package/standalone.mjs').read()==(folder/'standalone.mjs').read_bytes()
        assert json.load(t.extractfile('package/package.json'))['name']==data['name']
        assert {x.name for x in t.getmembers()}=={'package/package.json','package/standalone.mjs','package/README.md','package/LICENSE'}
    return {'component':slug,'package':data['name'],'archive':file.name,'sha256':hashlib.sha256(file.read_bytes()).hexdigest(),'integrity':item['integrity']}
with ThreadPoolExecutor(max_workers=6) as p:
    entries=list(p.map(make,folders))
(out/'index.json').write_text(json.dumps({'version':version,'packages':entries},indent=2)+'\n')
(out/'SHA256SUMS').write_text(''.join(f"{e['sha256']}  {e['archive']}\n" for e in entries))
labels={
'arcflow-gallery':'Arcflow Media Gallery','folio-slider':'Folio Slider','flowing-gallery':'Flowing Gallery','coverflow-slideshow':'Coverflow Slideshow','motion-carousel':'Motion Carousel','orbit-gallery':'Orbit Gallery','scale-carousel':'3D Scale Carousel','glass-carousel':'Glass Carousel','liquid-carousel':'Liquid Carousel','media-carousel':'Media Carousel','stamp-scrapbook':'Stamp Scrapbook','arc-flow-carousel':'Arc Flow Carousel','image-corridor':'Image Corridor','orbit-carousel':'Orbit Carousel','stack-flow-carousel':'Stack Flow Carousel','slider-studio':'Slider Studio','lumina-parallax':'Lumina Parallax','focus-slideshow':'Focus Slideshow','waveflow-carousel':'Waveflow Carousel'}
base='https://raw.githubusercontent.com/brajesh31-dev/arcflow-media-gallery/main/packages/'
lines=['# Install a single Arcflow component','','Each command installs exactly one dependency-free package using npm and a public, versioned GitHub archive. These are not npmjs.com registry packages. Archive hashes are published in [SHA256SUMS](packages/SHA256SUMS).','']
for e in entries:
    lines += [f"## {labels[e['component']]}","",'\x60\x60\x60sh',"npm install "+base+e['archive'],'\x60\x60\x60',"",f"Package import: \x60{e['package']}\x60.",'']
(root/'INSTALL.md').write_text('\n'.join(lines))
