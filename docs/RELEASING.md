# Release checklist

- Verify the inventory in `manifest.json` and check every expected component has a readable source file, a standalone bundle, an npm archive, and an item in both registries.
- Run the unit and browser checks in [Testing](TESTING.md) and validate the offline builds. Record the exact source commit.
- Use a new version for a changed published package. Currently the version resides in `scripts/package-components.py`; update it deliberately before generating changed release artifacts. Never overwrite an existing tag or replace its immutable package bytes.
- Rebuild with `python3 build-preview.py`, `python3 scripts/package-components.py`, and `python3 scripts/build-registry.py`. Verify `packages/SHA256SUMS`, inspect staged changes, and validate that install commands match the version.
- After an authorized push, verify the Quality run and any intended GitHub Packages workflow. Check the actual registry inventory; a local archive is not proof that a registry accepted it.
- If serving the Pages gallery or registry, confirm the served revision, open the collection, check the JSON routes, and compare a downloaded archive against its checksum. Record a deployment as verified only after these checks.
- Public npm publishing is outside this workflow. Do not add a second registry publication target without the owner’s authorization.
