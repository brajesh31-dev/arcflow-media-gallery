# Security policy

## Reporting

Report a suspected vulnerability privately through the repository’s **Security → Report a vulnerability** control if available. If it is not available, contact the repository owner privately through their GitHub profile. Do not post credentials, proof-of-concept payloads, private URLs or user data in a public issue.

Include the affected component, version and delivery channel, browser and OS, expected impact, and a minimal private reproduction with non-sensitive test data. Include the commit SHA or archive checksum if known. This project does not promise a response deadline or backports; check the most recent maintained release before reporting.

## Deployment notes

- Media URLs and optional project links are integration inputs. Approve the hosts and schemes your site allows, and avoid using private, tokenized URLs as demo data.
- When fetching a collection over HTTP, validate the JSON shape, set the requested CORS policy, and do not put secret headers directly into browser source.
- Do not trust a distribution artifact merely because its filename matches. Check the package and version against `packages/index.json` and verify its hash before installing from an archive.
- Keep GitHub Packages credentials in the environment or the registry setup specified in [INSTALL.md](INSTALL.md). Never add a real token to a committed .npmrc.
