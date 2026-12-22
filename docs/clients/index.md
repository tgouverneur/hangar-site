---
title: Connect your tools
summary: What every client tool needs to know to use Hangar — the address of a repository, how to sign in, what a group accepts, and how to read an error.
screens: []
order: 1
---

# Connect your tools

Hangar speaks the protocol of each format, so the official tools work as they are: you only change the address they
use. One page per format gives the exact settings and commands:

| Format | Tools | Page |
|---|---|---|
| `maven2` | `mvn`, Gradle | [Maven](maven.md) |
| `apt` | `apt`, `apt-get` | [APT](apt.md) |
| `raw` | `curl`, any HTTP client | [Raw](raw.md) |
| `docker` | `docker`, `podman`, `helm` (OCI charts) | [Docker](docker.md) |
| `npm` | `npm` | [npm](npm.md) |
| `pypi` | `pip`, `twine` | [PyPI](pypi.md) |
| `helm` | `helm`, `curl` | [Helm](helm.md) |

What each format accepts in each kind of repository is summed up in the [formats matrix](../reference/formats-matrix.md).

The examples use the address `https://hangar.example.org`; use the address of your Hangar, and the names of your
repositories. The address of each repository is shown, with a copy button, in Repositories › Repositories and in
Components › Browse.

## The address of a repository {#address}

```text
https://hangar.example.org/repository/<repository>/
```

Docker repositories are the exception: each one answers on a port of its own, `hangar.example.org:<port>` (see
[Docker](docker.md)).

## Signing in {#sign-in}

Tools sign in with basic authentication (a user name and a password), except npm, which gets a token from `npm login`.

- Use your Hangar user name and password, or, better, a **user token**: a pair of codes made for tools, that you can
  revoke without changing your password (see [User tokens](../security/user-tokens.md)). Your administrator may require
  user tokens for repositories.
- When guest access is on, tools can read without signing in, within what the guest role allows (see
  [Anonymous access](../security/anonymous-access.md)). Docker always asks to sign in.
- What you may do in a repository depends on your privileges ("Repository content": browse, read, add, edit, delete):
  downloading needs **read**; uploading needs **add**, and **edit** to replace (a `PUT`); deleting needs **delete**.

## What each kind accepts {#kinds}

- A **hosted** repository accepts uploads, within its upload policy (Replace allowed, No replacement, Read only).
- A **proxy** repository only serves: it fetches from its remote what it does not have yet. An upload is refused (HTTP
  405).
- A **group** repository only serves: it asks its members in order. An upload is refused with the error of the
  protocol of its format (HTTP 405; for docker, the code `UNSUPPORTED`). Publish to a hosted member instead, and read
  through the group.

## Errors you may get {#errors}

| HTTP status | Meaning |
|---|---|
| 401 | You did not sign in, or the credentials are wrong. |
| 403 | You are signed in but lack the privilege for this action, or a routing rule blocks the path ("This path is blocked by the routing rule of the repository."). |
| 404 | No such file, or no such repository ("No repository with this name"). For a proxy whose remote is blocked, the reason is given. |
| 400 | The upload is refused by the repository: version policy, path check, content type, file already there… The message says why. |
| 405 | This kind of repository does not accept this request (an upload to a proxy or a group). |
| 503 | The repository is not serving ("This repository is offline"), or the server is read-only. |
| 502 | A proxy could not reach its remote. |

### See what happened to a request {#describe}

Add `?describe` to the address of a request to get, instead of the file, a page that describes the request and the
answer Hangar would give ("Request details – *path*"): the request, its headers, the answer, and the reasons of a
failure. `?describe=json` gives the same as JSON. Secrets are hidden: `Authorization`, `Cookie` and token headers show
"(hidden)". A request you are not allowed to make gets its normal 401 or 403.

```sh
curl -u alice "https://hangar.example.org/repository/demo-raw/docs/guide.txt?describe=json"
```

## Behaviour common to every format {#common}

- **Partial downloads**: a `Range: bytes=…` header with one range gets that part of the file (HTTP 206), so that
  interrupted downloads resume.
- **Conditional requests**: `If-None-Match`, `If-Modified-Since`, `If-Match` and `If-Unmodified-Since` are honoured; a
  file that did not change answers 304.
- **Headers**: every file is served with its content type, size, last modification date and an `ETag`.
- **Last download date**: each download of a file updates its last download date (at most every 12 hours by default),
  which cleanup policies can use.
- **Several instances**: every instance of Hangar serves every repository; an upload cut by the stop of an instance
  fails on the client side, which uploads again — nothing partial is kept.
