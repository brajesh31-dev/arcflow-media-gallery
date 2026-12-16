# Accessibility and motion

The flagship provides image labels, keyboard selection, full-screen viewing and focus restoration. Its motion controls include pause and replay; sound is opt-in. The intro and continuous flow honor `prefers-reduced-motion`. Do not infer that all sibling demos have identical keys or motion rules: check each component's README before integrating it.

## Integration checks

| Interaction | Check |
|---|---|
| Keyboard | Tab in and out, select frames, open the viewer, dismiss it with Escape and confirm focus returns to a usable control. |
| Pointer and touch | A fine-pointer click and a coarse-pointer tap are distinct test cases. On a touch screen, vertical document movement must remain possible next to horizontal browsing. |
| Reduced motion | Verify the opening frame and availability of media when motion is reduced. Never use an animation as the only way to reveal essential content. |
| Text and focus | Supply meaningful photo alternatives and concise titles. Check control labels, visible focus and contrast against the integration's theme. |
| Video | Leave sound off until a user chooses it. Provide accurate captions or an equivalent for meaningful audio in real collections. Silent sample motion is not evidence that another video's content is accessible. |

Browser interaction tests are useful regression evidence, not a claim of formal accessibility conformance. Assess the final embedding page, assets and assistive technology separately.
