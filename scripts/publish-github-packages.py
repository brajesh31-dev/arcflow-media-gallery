"""Publish pre-verified archives to GitHub Packages only, without overwriting versions."""
import json
import subprocess
import tarfile
import tempfile
import time
from pathlib import Path

root=Path(__file__).resolve().parents[1]
data=json.loads((root/'packages/index.json').read_text())
registry='https://npm.pkg.github.com'
def npm(args,cwd=None, check=True):
    q=subprocess.run(['npm',*args,'--registry='+registry,'--fetch-retries=1','--fetch-timeout=15000'],
                     cwd=cwd,text=True,capture_output=True)
    if check and q.returncode: raise RuntimeError(q.stderr[-1800:])
    return q
for x in data['packages']:
    a=root/'packages'/x['archive']
    with tarfile.open(a) as t:
        meta=json.load(t.extractfile('package/package.json'))
    if meta['name']!=x['package'] or not meta['name'].startswith('@brajesh31-dev/arcflow-') or meta['version']!=data['version']:
        raise RuntimeError(f'Unexpected package identity: {x["archive"]}')
    if meta['repository']['url']!='git+https://github.com/brajesh31-dev/arcflow-media-gallery.git':
        raise RuntimeError('Unexpected repository binding')
    pkg=meta['name']+'@'+meta['version']
    view=npm(['view',pkg,'dist.integrity','--json'],check=False)
    if view.returncode:
        if 'E404' not in view.stderr and 'E404' not in view.stdout:
            raise RuntimeError(view.stderr[-1300:])
        npm(['publish',str(a),'--ignore-scripts','--access','public'])
        print('Published',pkg,flush=True)
    elif json.loads(view.stdout or 'null')!=x['integrity']:
        raise RuntimeError('Existing version has different content: '+pkg)
    for attempt in range(4):
        q=npm(['view',pkg,'dist.integrity','--json'],check=False)
        if not q.returncode and json.loads(q.stdout or 'null')==x['integrity']: break
        time.sleep(2)
    else:
        raise RuntimeError('Published integrity did not verify: '+pkg)
    with tempfile.TemporaryDirectory(prefix='arcflow-registry-probe-') as d:
        p=Path(d)
        (p/'package.json').write_text('{"name":"arcflow-registry-smoke","version":"0.0.0","private":true}')
        npm(['install',pkg,'--ignore-scripts','--no-audit','--no-fund','--save-exact'],cwd=p)
        lock=json.loads((p/'package-lock.json').read_text())['packages']
        installed={name for name in lock if name.startswith('node_modules/')}
        only='node_modules/'+meta['name']
        if installed!={only} or lock[only]['integrity']!=x['integrity']:
            raise RuntimeError('Incorrect dependency set or integrity: '+pkg)
        if not (p/only/'standalone.mjs').is_file():
            raise RuntimeError('Installed entrypoint missing: '+pkg)
        print('Verified independent named install',pkg,flush=True)
