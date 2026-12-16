# Testing

Run the dependency-free gates from the repo root with Node.js 22 and Python 3:

```sh
node --test test/engine.test.mjs
(cd packages && sha256sum -c SHA256SUMS)
```

The Quality workflow additionally checks the inventory against both registries and the npm index, verifies that the registry contains the same standalone bytes as readable distribution files, and confirms that every archive contains only the expected payload and hashes. It does not publish anything.

## Browser runs

Install Playwright in a disposable local environment and point `PLAYWRIGHT_MODULE` at that installation if it is not normally resolvable. Run `node test/browser.cjs` with its expected test URL; one option is to start `python3 -m http.server 8765` at the root and use `ARCFLOW_BASE=http://127.0.0.1:8765/`. For the offline preview, set `ARCFLOW_BASE` to the absolute `file://` URL of `Arcflow-Preview.html`. Set `ARCFLOW_CHROMIUM` if using a specific local browser executable.

Check the collection page separately for all 19 rows: switch each inventory filter, navigate each updated study, verify modal or embedded content, and rerun with touch, narrow and tablet viewports, keyboard only, and reduced motion. No browser run alone verifies a hosted deployment, GitHub permissions, or the package service.

## Hosted browser evidence

The [Arcflow Browser workflow](https://github.com/brajesh31-dev/arcflow-media-gallery/actions/workflows/browser.yml) serves the checkout over loopback, installs a pinned Playwright build in the runner's temporary directory, and uses Chromium to exercise the real page rather than mocked click handlers. It verifies all 19 mounts and tier filters, one-card-per-row layout, autoplay, reduced motion, flagship viewer and input behavior, and the actual clipboard text. The workflow can retain screenshots and server logs as artifacts. The separate Quality workflow checks checksums and compares the registry items with their source and packaged modules.

The hosted check is a Chromium regression suite, not a claim of full browser compatibility or accessibility certification. Use the manual checklist when testing assistive technology or platform-specific media behavior.
