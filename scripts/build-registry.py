"""Generate both Git-backed and URL-based standalone component registries."""
from pathlib import Path
import json
root=Path(__file__).resolve().parents[1]
manifest=json.loads((root/'manifest.json').read_text())
catalog=(root/'collection.js').read_text()
import re
descriptions={s:(t,d) for s,t,g,d in re.findall(r"\['([^']+)','([^']+)','([^']+)','([^']+)',\w+\]",catalog)}
schema='https://ui.shadcn.com/schema/registry-item.json'
homepage='https://brajesh31-dev.github.io/arcflow-media-gallery/'
out=root/'r';out.mkdir(exist_ok=True)
result={'$schema':'https://ui.shadcn.com/schema/registry.json','name':'arcflow-media-gallery','homepage':homepage,'items':[]}
for slug in manifest['flagship']+manifest['first']+manifest['second']:
 title,blurb=descriptions[slug]
 files=[{'path':f'{slug}/{f}','type':'registry:file','target':f'~/public/arcflow/{slug}/{f}'} for f in ('standalone.mjs','LICENSE')]
 data={'$schema':schema,'name':slug,'type':'registry:item','title':title,'description':blurb,'files':files}
 result['items'].append({k:v for k,v in data.items() if k!='$schema'})
 standalone={**data,'files':[dict(f,content=(root/f['path']).read_text()) for f in files]}
 (out/f'{slug}.json').write_text(json.dumps(standalone,ensure_ascii=False,indent=2)+'\n')
(root/'registry.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
