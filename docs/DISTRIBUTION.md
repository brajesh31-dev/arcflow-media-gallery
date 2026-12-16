# Distribution channels

Arcflow 1.1.0 is distributed through independent versioned component packages. These channels are different ways to receive the same module, not separate versions.

| Channel | When to use it | Authentication |
| --- | --- | --- |
| [GitHub Pages](https://brajesh31-dev.github.io/arcflow-media-gallery/collection.html) | Test the live cards or open the bundled HTML examples | None |
| [GitHub Packages](../INSTALL.md#github-packages-npm-install-by-package-name) | Install exactly one named dependency through npm | A GitHub Packages read credential |
| [GitHub release](https://github.com/brajesh31-dev/arcflow-media-gallery/releases/tag/v1.1.0) | Download any of the 19 archives plus checksums, or obtain the source ZIP | None |
| [Hosted shadcn registry](../INSTALL.md#hosted-component-registry-shadcn) | Copy a single module and license into your project | None |
| GitHub-backed jsDelivr | Import one immutable Git tag from a browser module | None |
| [Source template](../TEMPLATE.md) | Start a separate project from the full layout | GitHub account to create a repo |

Public npm is not a release channel. npm and compatible clients can install from the listed GitHub sources. A client is not itself a registry.

## Version-pinned CDN module

```html
<script type="module"
  src="https://cdn.jsdelivr.net/gh/brajesh31-dev/arcflow-media-gallery@v1.1.0/arcflow-gallery/standalone.mjs"></script>
<arcflow-gallery aria-label="Selected photographs"></arcflow-gallery>
```

Assign the media items from your browser code; importing the module does not bundle the showcase media. For any companion component, replace the root folder segment with the exact slug in [manifest.json](../manifest.json) and import its `mount` function. Keep the tag pinned rather than using a moving branch. Copy or self-host the reviewed module if your environment cannot allow third-party script origins.

## Offline verification

Download the relevant component from the release and compare it with the published SHA-256 checksum before installing the local archive. Keep package authentication separate from the checked-out repository. The release tag and its published archives should not be edited when updating documentation or repository settings.
