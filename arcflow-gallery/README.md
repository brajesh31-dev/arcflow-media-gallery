# Arcflow Media Gallery

A full-width image and video ribbon with a shared mirrored aperture, drag and keyboard navigation, and a full-screen viewer. The flagship demo includes orbit-to-stack opening choreography, a continuous final scroll and optional inline silent video.

Import the package in a browser build, then insert `<arcflow-gallery aria-label="My media"></arcflow-gallery>`. Assign an array to its `items` property. Each item accepts `src`, `title`, `alt`, `id`, and optional `type`, `poster` or `href`. Call `playIntro()` to replay the opening. Opt in to automatic strip movement using the `flow` attribute, and inline video using `inline-video`.
