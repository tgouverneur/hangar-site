---
title: Formats and clients
summary: The seven formats Hangar serves, how build tools reach a repository, and where to find the set-up of each tool.
screens: []
order: 40
---

# Formats and clients

Hangar serves seven formats. Each is spoken in its own protocol, so the official tools of each ecosystem work with
Hangar as they would with the public registry: point them at the address of a repository, sign in if needed, and use
them as usual.

| Format | Ecosystem | Tools | Guide |
|---|---|---|---|
| `maven2` | Java, Kotlin, Scala… | `mvn`, Gradle, sbt | [Maven](../clients/maven.md) |
| `apt` | Debian, Ubuntu | `apt`, `apt-get` | [APT](../clients/apt.md) |
| `raw` | any file | `curl`, a browser | [Raw](../clients/raw.md) |
| `docker` | containers, OCI artifacts | `docker`, `podman`, `helm push oci://` | [Docker](../clients/docker.md) |
| `npm` | JavaScript, TypeScript | `npm` | [npm](../clients/npm.md) |
| `pypi` | Python | `pip`, `twine` | [PyPI](../clients/pypi.md) |
| `helm` | Kubernetes charts | `helm` | [Helm](../clients/helm.md) |

## How a request is served {#how}

1. A tool asks for a file at `https://hangar.example.org/repository/<repository>/<path>` (docker: at the port of the
   repository).
2. Hangar finds the repository; an unknown one answers 404, one that is not serving answers 503.
3. Hangar checks that the caller may do this ("Repository content" privileges, or a content selector). A visitor who
   did not sign in gets 401 and signs in; a signed-in user without the right gets 403.
4. The repository answers according to its kind:
   - **hosted**: the stored file, or stores what is uploaded;
   - **proxy**: its copy if it is fresh enough, otherwise the remote's file, which it keeps (a routing rule may block the
     path, a blocked remote is not asked);
   - **group**: the answer of the first member that has the file; for metadata (Maven metadata, npm documents, PyPI and
     Helm indexes), the merged metadata of all members.
5. What was stored or fetched appears at once in Browse and Search, on every instance.

![A proxy repository answers from its copy when it has one, and asks the remote registry only when it does not](../animations/proxy-request.svg)

## Where to go next {#next}

- Create the repositories you need: [Create and configure repositories](../repositories/repositories.md).
- Set up each tool: [Connect your tools](../clients/index.md), and what each format can do in each kind of repository:
  [Formats matrix](../reference/formats-matrix.md).
- Find what was published: [Search](../using/search.md) and [Browse](../using/browse.md).
