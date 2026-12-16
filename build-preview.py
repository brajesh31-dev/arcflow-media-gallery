"""Create standalone flagship and collection HTML. Set ARCFLOW_ESBUILD to an esbuild executable."""
from pathlib import Path
import base64
import json
import os
import shutil
import subprocess
from mimetypes import guess_type

root=Path(__file__).resolve().parent
load=lambda name:(root/name).read_text()
tool=os.getenv('ARCFLOW_ESBUILD') or shutil.which('esbuild')
if not tool:
    raise SystemExit('esbuild is required to create the offline files; set ARCFLOW_ESBUILD.')
files={p.name:[guess_type(p)[0],base64.b64encode(p.read_bytes()).decode('ascii')] for p in (root/'assets').iterdir() if p.suffix in ['.webp','.mp4']}
asset_js='const encoded='+json.dumps(files)+';globalThis.__ARCFLOW_INLINE_ASSETS__=Object.freeze(Object.fromEntries(Object.entries(encoded).map(([name,[type,data]])=>[name,URL.createObjectURL(new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],{type}))])));\n'
for html_name,css,entry,out in [
    ('index.html','style.css','demo.js','Arcflow-Preview.html'),
    ('collection.html','collection.css','collection.js','Arcflow-Collection.html')
]:
    bundled=subprocess.check_output([tool,entry,'--bundle','--format=iife','--target=es2022','--log-level=error'],cwd=root,text=True)
    js=(asset_js+bundled).replace('</script','<\\/script')
    html=load(html_name).replace('<link rel="stylesheet" href="'+css+'">','<style>'+load(css)+'</style>')
    html=html.replace('<script type="module" src="'+entry+'"></script>','<script>'+js+'</script>')
    (root/out).write_text(html)

manifest=json.loads(load('manifest.json'))
for folder in manifest['flagship']+manifest['first']+manifest['second']:
    subprocess.run([tool,folder+'/index.js','--bundle','--format=esm','--target=es2022','--log-level=error','--outfile='+folder+'/standalone.mjs'],cwd=root,check=True)
