"""Generate the install guide from the package inventory and registry."""
from pathlib import Path
import json
root=Path(__file__).resolve().parents[1]
packages=json.loads((root/'packages/index.json').read_text())
items=json.loads((root/'registry.json').read_text())["items"]
names={i['name']:i['title'] for i in items}
pages='https://brajesh31-dev.github.io/arcflow-media-gallery'
raw='https://raw.githubusercontent.com/brajesh31-dev/arcflow-media-gallery/main/packages/'
bt=chr(96)
out=[
'# Install one Arcflow component','',
'Arcflow uses the GitHub npm registry for short, package-name installs and a hosted shadcn registry for copying an individual browser module. Every row installs exactly one independent component. No packages are published to npmjs.com.',
'','## GitHub Packages: npm install by package name','',
'Add the scope mapping to the consuming project’s .npmrc:','',
bt*3+'ini','@brajesh31-dev:registry=https://npm.pkg.github.com',
'//npm.pkg.github.com/:_authToken='+chr(36)+'{NODE_AUTH_TOKEN}',bt*3,'',
'Set NODE_AUTH_TOKEN in your environment to a GitHub token with read:packages and access to the package, or use GitHub’s documented npm login flow. Do not commit credentials. GitHub npm authentication is required. If you do not have package access, use the hosted shadcn registry or the download links below.','',
'| Component | Install command |','|---|---|',
]
for e in packages['packages']:
 out.append(f"| {names[e['component']]} | {bt}npm install {e['package']}@{packages['version']}{bt} |")
out+=['','Import the installed package in browser code. The flagship registers the arcflow-gallery custom element; sibling packages each export their own mount(host, items).','',
'## Hosted component registry: shadcn','',
'Run the appropriate command in a project configured for the shadcn CLI. It writes the standalone module and its MIT license under public/arcflow/<component>/, without pulling any other component. The installed modules are browser-native, not React wrappers.','',
'| Component | Install command |','|---|---|']
for e in packages['packages']:
 s=e['component'];out.append(f'| {names[s]} | {bt}npx shadcn@4.24.1 add {pages}/r/{s}.json{bt} |')
out+=['','## Versioned archives and checksums','',
'The direct archives remain available as downloads; they are not the primary install commands. See [checksums](packages/SHA256SUMS).','',
'| Component | Archive |','|---|---|']
for e in packages['packages']:
 out.append(f"| {names[e['component']]} | [{e['archive']}]({raw}{e['archive']}) |")
(root/'INSTALL.md').write_text('\n'.join(out)+'\n')
