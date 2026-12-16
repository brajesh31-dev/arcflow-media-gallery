# Start a gallery from Arcflow

Choose the **Use this template** button on GitHub to begin with the same root-level component layout, or download the source archive from the [v1.1.0 release](https://github.com/brajesh31-dev/arcflow-media-gallery/releases/tag/v1.1.0) for a frozen baseline. Keep the MIT license when redistributing the component source.

## Open the project

1. Clone your copy or extract the source archive.
2. From the project root run `python3 -m http.server 8765 --bind 127.0.0.1`. On Windows, `py -3 -m http.server 8765 --bind 127.0.0.1` also works.
3. Open `http://127.0.0.1:8765/collection.html` for all 19 components or `http://127.0.0.1:8765/examples/minimal.html` for an example containing one.
4. Replace the sample data in `demo-data.js` with your own media, titles and text alternatives. Keep videos muted by default if you opt into in-strip playback.

The project is static and needs no service account or database. The Pages URL belongs to the source repository; configure Pages and update your copied URLs if you host a new copy. Package publishing jobs are guarded to the original repository. Do not change the guard until you have chosen your own package namespace and publication policy.

## Use only one component

Choose a package name, shadcn item, or versioned browser module from [INSTALL.md](INSTALL.md). You do not need to copy the collection shell or its assets. The browser-native Arcflow element takes an `items` array. Companion components accept media through their own `mount(host, items)` module. See [integration patterns](docs/INTEGRATION.md).
