# Install one Arcflow component

Arcflow uses the GitHub npm registry for short, package-name installs and a hosted shadcn registry for copying an individual browser module. Every row installs exactly one independent component. No packages are published to npmjs.com.

## GitHub Packages: npm install by package name

Add the scope mapping to the consuming project’s .npmrc:

```ini
@brajesh31-dev:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

Set NODE_AUTH_TOKEN in your environment to a GitHub token with read:packages and access to the package, or use GitHub’s documented npm login flow. Do not commit credentials. GitHub npm authentication is required. If you do not have package access, use the hosted shadcn registry or the download links below.

| Component | Install command |
|---|---|
| Arcflow Media Gallery | `npm install @brajesh31-dev/arcflow-gallery@1.0.0` |
| Folio Slider | `npm install @brajesh31-dev/arcflow-folio-slider@1.0.0` |
| Flowing Gallery | `npm install @brajesh31-dev/arcflow-flowing-gallery@1.0.0` |
| Coverflow Slideshow | `npm install @brajesh31-dev/arcflow-coverflow-slideshow@1.0.0` |
| Motion Carousel | `npm install @brajesh31-dev/arcflow-motion-carousel@1.0.0` |
| Orbit Gallery | `npm install @brajesh31-dev/arcflow-orbit-gallery@1.0.0` |
| 3D Scale Carousel | `npm install @brajesh31-dev/arcflow-scale-carousel@1.0.0` |
| Glass Carousel | `npm install @brajesh31-dev/arcflow-glass-carousel@1.0.0` |
| Liquid Carousel | `npm install @brajesh31-dev/arcflow-liquid-carousel@1.0.0` |
| Media Carousel | `npm install @brajesh31-dev/arcflow-media-carousel@1.0.0` |
| Stamp Scrapbook | `npm install @brajesh31-dev/arcflow-stamp-scrapbook@1.0.0` |
| Arc Flow Carousel | `npm install @brajesh31-dev/arcflow-arc-flow-carousel@1.0.0` |
| Image Corridor | `npm install @brajesh31-dev/arcflow-image-corridor@1.0.0` |
| Orbit Carousel | `npm install @brajesh31-dev/arcflow-orbit-carousel@1.0.0` |
| Stack Flow Carousel | `npm install @brajesh31-dev/arcflow-stack-flow-carousel@1.0.0` |
| Slider Studio | `npm install @brajesh31-dev/arcflow-slider-studio@1.0.0` |
| Lumina Parallax | `npm install @brajesh31-dev/arcflow-lumina-parallax@1.0.0` |
| Focus Slideshow | `npm install @brajesh31-dev/arcflow-focus-slideshow@1.0.0` |
| Waveflow Carousel | `npm install @brajesh31-dev/arcflow-waveflow-carousel@1.0.0` |

Import the installed package in browser code. The flagship registers the arcflow-gallery custom element; sibling packages each export their own mount(host, items).

## Hosted component registry: shadcn

Run the appropriate command in a project configured for the shadcn CLI. It writes the standalone module and its MIT license under public/arcflow/<component>/, without pulling any other component. The installed modules are browser-native, not React wrappers.

| Component | Install command |
|---|---|
| Arcflow Media Gallery | `npx shadcn@4.24.1 add https://brajesh31-dev.github.io/arcflow-media-gallery/r/arcflow-gallery.json` |
| Folio Slider | `npx shadcn@4.24.1 add https://brajesh31-dev.github.io/arcflow-media-gallery/r/folio-slider.json` |
| Flowing Gallery | `npx shadcn@4.24.1 add https://brajesh31-dev.github.io/arcflow-media-gallery/r/flowing-gallery.json` |
| Coverflow Slideshow | `npx shadcn@4.24.1 add https://brajesh31-dev.github.io/arcflow-media-gallery/r/coverflow-slideshow.json` |
| Motion Carousel | `npx shadcn@4.24.1 add https://brajesh31-dev.github.io/arcflow-media-gallery/r/motion-carousel.json` |
| Orbit Gallery | `npx shadcn@4.24.1 add https://brajesh31-dev.github.io/arcflow-media-gallery/r/orbit-gallery.json` |
| 3D Scale Carousel | `npx shadcn@4.24.1 add https://brajesh31-dev.github.io/arcflow-media-gallery/r/scale-carousel.json` |
| Glass Carousel | `npx shadcn@4.24.1 add https://brajesh31-dev.github.io/arcflow-media-gallery/r/glass-carousel.json` |
| Liquid Carousel | `npx shadcn@4.24.1 add https://brajesh31-dev.github.io/arcflow-media-gallery/r/liquid-carousel.json` |
| Media Carousel | `npx shadcn@4.24.1 add https://brajesh31-dev.github.io/arcflow-media-gallery/r/media-carousel.json` |
| Stamp Scrapbook | `npx shadcn@4.24.1 add https://brajesh31-dev.github.io/arcflow-media-gallery/r/stamp-scrapbook.json` |
| Arc Flow Carousel | `npx shadcn@4.24.1 add https://brajesh31-dev.github.io/arcflow-media-gallery/r/arc-flow-carousel.json` |
| Image Corridor | `npx shadcn@4.24.1 add https://brajesh31-dev.github.io/arcflow-media-gallery/r/image-corridor.json` |
| Orbit Carousel | `npx shadcn@4.24.1 add https://brajesh31-dev.github.io/arcflow-media-gallery/r/orbit-carousel.json` |
| Stack Flow Carousel | `npx shadcn@4.24.1 add https://brajesh31-dev.github.io/arcflow-media-gallery/r/stack-flow-carousel.json` |
| Slider Studio | `npx shadcn@4.24.1 add https://brajesh31-dev.github.io/arcflow-media-gallery/r/slider-studio.json` |
| Lumina Parallax | `npx shadcn@4.24.1 add https://brajesh31-dev.github.io/arcflow-media-gallery/r/lumina-parallax.json` |
| Focus Slideshow | `npx shadcn@4.24.1 add https://brajesh31-dev.github.io/arcflow-media-gallery/r/focus-slideshow.json` |
| Waveflow Carousel | `npx shadcn@4.24.1 add https://brajesh31-dev.github.io/arcflow-media-gallery/r/waveflow-carousel.json` |

## Versioned archives and checksums

The direct archives remain available as downloads; they are not the primary install commands. See [checksums](packages/SHA256SUMS).

| Component | Archive |
|---|---|
| Arcflow Media Gallery | [brajesh31-dev-arcflow-gallery-1.0.0.tgz](https://raw.githubusercontent.com/brajesh31-dev/arcflow-media-gallery/main/packages/brajesh31-dev-arcflow-gallery-1.0.0.tgz) |
| Folio Slider | [brajesh31-dev-arcflow-folio-slider-1.0.0.tgz](https://raw.githubusercontent.com/brajesh31-dev/arcflow-media-gallery/main/packages/brajesh31-dev-arcflow-folio-slider-1.0.0.tgz) |
| Flowing Gallery | [brajesh31-dev-arcflow-flowing-gallery-1.0.0.tgz](https://raw.githubusercontent.com/brajesh31-dev/arcflow-media-gallery/main/packages/brajesh31-dev-arcflow-flowing-gallery-1.0.0.tgz) |
| Coverflow Slideshow | [brajesh31-dev-arcflow-coverflow-slideshow-1.0.0.tgz](https://raw.githubusercontent.com/brajesh31-dev/arcflow-media-gallery/main/packages/brajesh31-dev-arcflow-coverflow-slideshow-1.0.0.tgz) |
| Motion Carousel | [brajesh31-dev-arcflow-motion-carousel-1.0.0.tgz](https://raw.githubusercontent.com/brajesh31-dev/arcflow-media-gallery/main/packages/brajesh31-dev-arcflow-motion-carousel-1.0.0.tgz) |
| Orbit Gallery | [brajesh31-dev-arcflow-orbit-gallery-1.0.0.tgz](https://raw.githubusercontent.com/brajesh31-dev/arcflow-media-gallery/main/packages/brajesh31-dev-arcflow-orbit-gallery-1.0.0.tgz) |
| 3D Scale Carousel | [brajesh31-dev-arcflow-scale-carousel-1.0.0.tgz](https://raw.githubusercontent.com/brajesh31-dev/arcflow-media-gallery/main/packages/brajesh31-dev-arcflow-scale-carousel-1.0.0.tgz) |
| Glass Carousel | [brajesh31-dev-arcflow-glass-carousel-1.0.0.tgz](https://raw.githubusercontent.com/brajesh31-dev/arcflow-media-gallery/main/packages/brajesh31-dev-arcflow-glass-carousel-1.0.0.tgz) |
| Liquid Carousel | [brajesh31-dev-arcflow-liquid-carousel-1.0.0.tgz](https://raw.githubusercontent.com/brajesh31-dev/arcflow-media-gallery/main/packages/brajesh31-dev-arcflow-liquid-carousel-1.0.0.tgz) |
| Media Carousel | [brajesh31-dev-arcflow-media-carousel-1.0.0.tgz](https://raw.githubusercontent.com/brajesh31-dev/arcflow-media-gallery/main/packages/brajesh31-dev-arcflow-media-carousel-1.0.0.tgz) |
| Stamp Scrapbook | [brajesh31-dev-arcflow-stamp-scrapbook-1.0.0.tgz](https://raw.githubusercontent.com/brajesh31-dev/arcflow-media-gallery/main/packages/brajesh31-dev-arcflow-stamp-scrapbook-1.0.0.tgz) |
| Arc Flow Carousel | [brajesh31-dev-arcflow-arc-flow-carousel-1.0.0.tgz](https://raw.githubusercontent.com/brajesh31-dev/arcflow-media-gallery/main/packages/brajesh31-dev-arcflow-arc-flow-carousel-1.0.0.tgz) |
| Image Corridor | [brajesh31-dev-arcflow-image-corridor-1.0.0.tgz](https://raw.githubusercontent.com/brajesh31-dev/arcflow-media-gallery/main/packages/brajesh31-dev-arcflow-image-corridor-1.0.0.tgz) |
| Orbit Carousel | [brajesh31-dev-arcflow-orbit-carousel-1.0.0.tgz](https://raw.githubusercontent.com/brajesh31-dev/arcflow-media-gallery/main/packages/brajesh31-dev-arcflow-orbit-carousel-1.0.0.tgz) |
| Stack Flow Carousel | [brajesh31-dev-arcflow-stack-flow-carousel-1.0.0.tgz](https://raw.githubusercontent.com/brajesh31-dev/arcflow-media-gallery/main/packages/brajesh31-dev-arcflow-stack-flow-carousel-1.0.0.tgz) |
| Slider Studio | [brajesh31-dev-arcflow-slider-studio-1.0.0.tgz](https://raw.githubusercontent.com/brajesh31-dev/arcflow-media-gallery/main/packages/brajesh31-dev-arcflow-slider-studio-1.0.0.tgz) |
| Lumina Parallax | [brajesh31-dev-arcflow-lumina-parallax-1.0.0.tgz](https://raw.githubusercontent.com/brajesh31-dev/arcflow-media-gallery/main/packages/brajesh31-dev-arcflow-lumina-parallax-1.0.0.tgz) |
| Focus Slideshow | [brajesh31-dev-arcflow-focus-slideshow-1.0.0.tgz](https://raw.githubusercontent.com/brajesh31-dev/arcflow-media-gallery/main/packages/brajesh31-dev-arcflow-focus-slideshow-1.0.0.tgz) |
| Waveflow Carousel | [brajesh31-dev-arcflow-waveflow-carousel-1.0.0.tgz](https://raw.githubusercontent.com/brajesh31-dev/arcflow-media-gallery/main/packages/brajesh31-dev-arcflow-waveflow-carousel-1.0.0.tgz) |
