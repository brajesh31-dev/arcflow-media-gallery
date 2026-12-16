# Contributing

Work with the smallest component that demonstrates the problem. The collection is intentionally fixed at 19 entries; propose inventory changes separately rather than silently adding a root folder or a registry item.

## Local setup

Use Node.js 22 and Python 3. Build-time bundling needs an esbuild executable; the components themselves do not depend on it at runtime. Start `python3 -m http.server 8765` at the repository root and open `http://localhost:8765/collection.html`. The module pages require HTTP. Open the generated offline HTML files directly only when verifying the standalone format.

## Changes to a component

1. Reproduce the issue in that component's collection row. If it also occurs with a local `standalone.mjs` import, say so.
2. Edit the readable source, not the generated ESM, registry JSON, npm archives, or offline HTML. Preserve the documented public contract unless the PR includes a migration note.
3. Rebuild with `python3 build-preview.py`, then `python3 scripts/package-components.py` and `python3 scripts/build-registry.py` when distribution artifacts change. Review the resulting diffs and keep generated outputs in sync. For a previously published version, follow [release guidance](docs/RELEASING.md) before dispatching any publishing workflow.
4. Run the checks in [Testing](docs/TESTING.md). Exercise the changed component at narrow and wide widths, with keyboard and reduced motion as well as a mouse. Include a compact reproduction or a screenshot if it helps review.

Use original or redistributable media, and preserve any license notices. Never include API keys, auth headers, real customer data, or npm tokens in sample configuration.

For Arcflow maintenance, keep one changed file per commit. Use a topic branch when a group of dependent changes needs to land together; verify the combined state before updating the default branch. Do not rewrite published history or replace released artifacts.
