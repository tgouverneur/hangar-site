---
title: Formats matrix
summary: What the official tool of each format can do with each kind of repository in Hangar.
screens: []
order: 20
---

# Formats matrix

"Works" means: the official tool, set up with the address of the repository, succeeds. A group never accepts an upload:
it answers with the error of its protocol, never with a false success.

| Format | Hosted | Proxy | Group |
|---|---|---|---|
| `maven2` | `mvn deploy`, `mvn install`; metadata, archetype catalog and index files kept up to date | `mvn install` from Maven Central or another Maven repository | `mvn install`, with merged `maven-metadata.xml`, archetype catalog and index (read only) |
| `apt` | upload of `.deb` files (`POST`), signed `Release`/`InRelease`, `apt install`, snapshots | `apt install` from a Debian or Ubuntu mirror, snapshots | — (no apt group) |
| `raw` | `curl` upload (`PUT`), download, delete | download from any permitted web site | download from the members (read only) |
| `docker` | `docker push` and `docker pull` (OCI and Docker manifests, multi-platform images), deletion of tags and manifests, `helm push` of OCI charts | `docker pull` from Docker Hub | `docker pull` only (read only) |
| `npm` | `npm install`, `npm publish`, `npm search`, `npm login`/`logout`/`whoami`, `npm dist-tag`, `npm deprecate`, `npm unpublish` | `npm install` from the npm registry | `npm install` and `npm search` (read only) |
| `pypi` | `twine upload`, `pip install`, `pip download` | `pip install` from PyPI | `pip install` (read only) |
| `helm` | upload with the ChartMuseum API (`POST /api/charts`), deletion, `helm repo add`, `helm repo update`, `helm install` | `helm repo add`, `helm install` from a public chart repository | `helm install` from a merged `index.yaml` (read only) |

`npm audit` is not available (HTTP 501 on every npm repository).

How to set up each tool: [Connect your tools](../clients/index.md).
