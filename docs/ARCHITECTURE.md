# Architecture

`manifest.json` is the inventory boundary: one flagship, four first-set entries, and fourteen second-set entries. The repository uses root component folders instead of a common application source directory. `collection.js` mounts the demos; sample records live in `demo-data.js` and local media in `assets/`.

| Layer | Responsibility |
|---|---|
| Readable component modules | Interaction state, geometry, rendering and cleanup for each demo. Some reuse sibling helpers in source. |
| `arcflow-gallery/engine.mjs` | Flagship motion, wrap and snap logic, intro timings, URL normalization. |
| `arcflow-gallery/index.js` | Custom element, media ribbon, pointer and keyboard handling, viewer, optional sound and data loading. |
| `build-preview.py` | Generates self-contained offline demonstrations and bundles each component into a standalone ESM entry point. |
| `standalone.mjs` in each folder | Independently distributable runtime. No sibling source folders or npm runtime dependencies are required. |
| `scripts/build-registry.py` and `scripts/package-components.py` | Generate the two registry forms and the scoped package archives with integrity information. |

Sibling modules consume `mount(host, items)`; use the module's cleanup function when removing a demo from a view. The flagship registers a custom element and uses the browser's lifetime callbacks. Items are an ordered array of image or video records. Author-supplied links and media are integration data; no host service is required by the offline demos.

Keep view-specific changes behind the component boundary. Changes to a shared helper require rechecking every importing component, even if the packaging step turns each output into a separate module.
