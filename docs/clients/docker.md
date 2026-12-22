---
title: Docker
summary: Push and pull container images and OCI Helm charts with Hangar — the port of each docker repository, docker login, hosted, proxy of Docker Hub, and read-only groups.
screens: []
order: 40
---

# Docker

The docker protocol lives at the root of a host (`/v2/`), so a docker repository cannot share the address of the others.
Hangar gives **each docker repository a port of its own** when you create it. You find it, with the full **Docker
address**, in the form of the repository (see [Docker port](../repositories/repositories.md#admin-repository-docker-port)).

In the examples below, `demo-images` (hosted) answers on `hangar.example.org:18001`, `docker-hub` (proxy of Docker Hub)
on `hangar.example.org:18002` and `docker-all` (group of both) on `hangar.example.org:18003`.

If your Hangar is reached over plain HTTP (a test installation), the Docker daemon must be told to accept it: add the
addresses to `insecure-registries` in `/etc/docker/daemon.json`, then restart Docker.

```json
{ "insecure-registries": ["hangar.example.org:18001", "hangar.example.org:18002", "hangar.example.org:18003"] }
```

## Sign in {#login}

Docker repositories always ask you to sign in, for pulling as for pushing, even when guest access is on:

```sh
docker login hangar.example.org:18001
```

Use your Hangar user name and your password or a user token. A wrong password is refused (HTTP 401). Sign in once per
port.

## Push to a hosted repository {#push}

```sh
docker tag app:1.0 hangar.example.org:18001/team/app:1.0
docker push hangar.example.org:18001/team/app:1.0
```

Hangar accepts OCI and Docker image manifests, multi-platform images (manifest lists and OCI indexes), and layers sent in
one piece or in chunks; layers already in the repository are not sent again. Pushing needs the "add" and "edit" actions
on the repository. An upload interrupted by the stop of an instance fails on your side: push again, nothing partial is
kept; an upload left unfinished is removed after 24 hours.

With the upload policy **No replacement**, a tag cannot be pushed twice; check **Always allow replacing the latest tag**
to let `latest` move while other tags stay fixed.

Image names use lower case letters, digits and separators (`team/app`, `team/my-app_2`); tags up to 128 characters.

## Pull {#pull}

```sh
docker pull hangar.example.org:18003/team/app:1.0
docker pull hangar.example.org:18003/library/alpine:3.20
```

Pull from the group to get your images and those of Docker Hub from one address. Images from Docker Hub without a
namespace (`alpine`) are asked for under `library/`.

## Delete {#delete}

Through the registry API, with the "delete" action:

```sh
# Delete a tag only
curl -u alice -X DELETE https://hangar.example.org:18001/v2/team/app/manifests/1.0
# Delete a manifest and every tag that points to it
curl -u alice -X DELETE https://hangar.example.org:18001/v2/team/app/manifests/sha256:<digest>
```

Layers no longer used by any manifest are removed later, by the cleanup of the storage. You can also delete a component
from the screens (see [Components, files and folders](../using/component-details.md#browse-component-delete)) or with a
[cleanup policy](../repositories/cleanup-policies.md) (by age, last download, or keeping the latest versions).

## Proxy Docker Hub {#proxy}

Create a **docker (proxy)** repository with the **Remote address** `https://registry-1.docker.io` and the **Index**
**Docker Hub**. Hangar fetches images anonymously and keeps them: tags are metadata (kept "Keep metadata for (minutes)"),
manifests by digest and layers never change. See [the Docker section of the form](../repositories/repositories.md#admin-repository-docker).

## Groups are read-only {#group}

A **docker (group)** repository serves pulls from its members, in order; its tag list merges theirs. A push to a group
is refused with HTTP 405, code `UNSUPPORTED`: "This group repository is read-only: push to a hosted repository".

## Helm charts in a docker repository {#helm-oci}

A docker hosted repository also stores Helm charts pushed as OCI artifacts:

```sh
helm registry login hangar.example.org:18001
helm push mychart-0.1.0.tgz oci://hangar.example.org:18001/charts
helm install demo oci://hangar.example.org:18001/charts/mychart --version 0.1.0
```

For chart repositories with an `index.yaml`, see [Helm](helm.md).

## Errors {#errors}

Errors come in the format docker expects, with a code: `UNAUTHORIZED` (sign in), `DENIED` (no privilege),
`NAME_UNKNOWN`, `MANIFEST_UNKNOWN`, `BLOB_UNKNOWN` (nothing under that name), `MANIFEST_INVALID`,
`MANIFEST_BLOB_UNKNOWN` (a layer the manifest needs is missing), `DIGEST_INVALID` (the content does not match its
digest), `UNSUPPORTED` (not possible in this kind of repository).
