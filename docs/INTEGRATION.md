# Integrate one component

Start with the [runnable minimal example](https://brajesh31-dev.github.io/arcflow-media-gallery/examples/minimal.html) or the [standalone source](../examples/minimal.html).

## Choose a delivery method

- **Build-time npm:** choose the component name and pin its version from [INSTALL.md](../INSTALL.md). This uses GitHub's npm registry and the permission to read that package.
- **Copy source:** the documented shadcn command installs one native browser module and license. No styling framework is required by the module itself.
- **Version-pinned browser module:** import a single [CDN module](DISTRIBUTION.md) directly in a module script. Hosting a reviewed local copy is preferable where CSP, offline use or reproducible inputs matter.

## Flagship data and events

Import the Arcflow module in browser code, then set the element's numeric selected index or its media array. Each item has a `src` and may have `id`, `title`, `alt`, `category`, `detail`, `href`, and `type`. A video can provide a `poster`. Use unique IDs when your application reconciles items by ID. Use meaningful alternative text for photos, and caption source videos that contain meaningful speech before shipping a product integration.

The selection event bubbles and crosses the element boundary. Its detail is a snapshot: `{ index, item, source }`. Listen to it to update app state, and do not write the same index back on every event. An explicit zero-based `.selectedIndex` change can drive the gallery from another control. `.open(index)` opens the media viewer, and `.playIntro()` restarts the decorative introduction if motion is allowed. The `flow` attribute opts into continuous movement; `inline-video` opts into muted inline video.

`.loadItems(url, { signal })` accepts a same-origin or CORS-enabled JSON array. Relative URLs in the array resolve against the JSON response URL. On a route transition, pass an abort signal so a late fetch does not replace newer state. The sample is not connected to any hosted content-management system.

## Companion components

Import the chosen standalone module's named `mount` function. Mount into a connected element and pass the media array. Dispose the instance on unmount: modules return either a teardown function or an object with a `destroy` method. In a framework, call this from a client-only lifecycle or effect, not server-side rendering. Avoid mounting into an element managed simultaneously by the framework and the component; reserve one empty host per demo.

For TypeScript projects, [the repository declaration](../types/arcflow.d.ts) describes the contracts. This is a source-level helper; it does not change the files inside the existing v1.1.0 npm packages.
