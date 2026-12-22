---
title: Create and configure repositories
summary: The list of repositories, how to create one for a format and kind, every setting of the repository form, and how to delete, reindex or clear a repository.
screens: [admin-repositories, admin-repositories-new, admin-repository-new, admin-repository]
order: 10
---

# Create and configure repositories

Open **Repositories › Repositories** in the menu. You see the repositories whose settings you may read; from there you
create new ones and open the form of an existing one.

## Repositories {#admin-repositories}

![The list of repositories](../images/repositories/repositories/admin-repositories.png)

### What it is for

"Create and configure repositories. Changes reach every node within 5 seconds." The list shows every repository whose
settings you may read, with its state, and the address to give to your tools.

### Columns

| Column | Meaning |
|---|---|
| **Name** | The name of the repository; click it (or the row) to open its form. |
| **Size** | Total size of the files. Shown only when the server is set up to compute it; otherwise "Unknown" or no column. |
| **Kind** | Hosted, Proxy or Group. |
| **Format** | `maven2`, `apt`, `raw`, `docker`, `npm`, `pypi` or `helm`. |
| **Storage** | The blob store that holds the files. |
| **State** | Whether the repository answers clients, and for a proxy the state of its remote. See [State](#admin-repositories-state). |
| **Address** | The address to give to your tools, with a button to copy it ("Point your tools at this address to use the repository."). |

The filter ("Filter by name, format, kind or storage") narrows the list as you type. Columns with an arrow can be
sorted. An empty list says "No repository yet, or you are not allowed to see them."; a filter that matches nothing says
'No repository matches "…".' The section **About repositories** at the bottom of the page recalls the three kinds.

#### State {#admin-repositories-state}

The state is read again every few seconds, so it follows what happens without reloading the page.

| State | Meaning |
|---|---|
| **Serving** | The repository answers client requests. |
| **Not serving** | It was set offline ("Serving" unchecked): clients get an error. |
| **Not checked yet** | A proxy that has not contacted its remote since it started. |
| **Ready** | A proxy ready to contact its remote. |
| **Remote reachable** | The last request to the remote succeeded. |
| **Remote blocked by an administrator** | "Blocked" is checked in the proxy settings: the remote is never contacted. |
| **Remote blocked automatically: unreachable** | The remote failed (no answer, error 5xx, 401 or 407) and "Block automatically when unreachable" is on: Hangar waits before trying again. The wait grows each time the remote still fails (40 s, then 40 s, 80 s, 120 s, 200 s…). |
| **Remote unreachable** | The last request to the remote failed. |
| **Repository not serving** | A proxy that is offline. |

With several instances of Hangar, the state of a remote is shared: what one instance finds is shown for all.

### Actions

- **New repository** — shown if you may create repositories. Opens [Choose a format and kind](#admin-repositories-new).
- Click a row — opens the [form of the repository](#admin-repository).
- Copy button in the **Address** column.

### Who can use it

Users who have at least one "Repository settings" privilege. The list shows only the repositories whose settings they
may read.

## Choose a format and kind {#admin-repositories-new}

![Choosing the format and the kind of a new repository](../images/repositories/repositories/admin-repositories-new.png)

### What it is for

"The format follows the tool your teams use; the kind says where the components come from." Each format has one card,
with one link per kind it offers, written "*format* (*kind*)", for example **npm (proxy)**:

| Format | Hosted | Proxy | Group |
|---|---|---|---|
| `apt` | yes | yes | — |
| `docker` | yes | yes | yes |
| `helm` | yes | yes | yes |
| `maven2` | yes | yes | yes |
| `npm` | yes | yes | yes |
| `pypi` | yes | yes | yes |
| `raw` | yes | yes | yes |

Under each kind, one line says what it is for: hosted "Stores what your builds publish.", proxy "Fetches from a remote
registry and keeps a copy.", group "One address for several repositories of the same format."

### Who can use it

Users who may add repositories of every format (the "add" action of "Repository settings" on all repositories).

## New repository {#admin-repository-new}

![The form of a new maven2 proxy repository](../images/repositories/repositories/admin-repository-new.png)

### What it is for

The form titled "New *format* *kind* repository". It shows only the sections of the chosen format and kind (see
[Sections of the form](#admin-repository-sections)). Every field starts with a sensible value; you must at least give a
**Name**, choose a **Storage** (chosen for you when there is only one) and, for a proxy, give the **Remote address**.

- **Create** — creates the repository and goes back to the list, with "Repository *name* created.". Every instance
  serves it within 5 seconds.
- **Cancel** — back to the list. If you typed something, Hangar asks before leaving the page.

Every check is made by the server. A message about a field appears under that field; other messages appear above the
form.

### Who can use it

Users who may add repositories of every format.

## Repository {#admin-repository}

![The form of an existing repository](../images/repositories/repositories/admin-repository.png)

### What it is for

The settings of one repository, under its name, its format and its kind. The top block shows the **Name**, the
**Format**, the **Kind** (none of them can be changed) and the **Address**, with a button to copy it. The other sections
are those of its format and kind (see [Sections of the form](#admin-repository-sections)).

If you may read but not change the repository, the form is read-only and says "You are not allowed to change this
repository."; passwords, tokens and signing keys are never shown, even to those who may change them (they appear as a
masked value, and are kept if you leave them as they are).

### Actions

- **Save** — saves the changes: "Repository *name* saved.".
- **Cancel** — back to the list (Hangar asks first if you changed something).

#### Rebuild index {#admin-repository-rebuild}

Hosted and proxy repositories. Starts a task that rebuilds the search index of the repository from its content ("Index
rebuild started for *name*."). Use it when search results do not match what the repository holds. The task runs once for
all instances; follow it in Operations › Tasks.

#### Clear caches {#admin-repository-clear-caches}

Proxy and group repositories. Forgets the cached metadata and the remembered missing files, so that the next requests
ask the remote (or the members) again ("Caches of *name* cleared."). The files already downloaded are kept. Every
instance applies it within 5 seconds.

#### Delete {#admin-repository-delete}

Asks for confirmation, then deletes the repository: "Its components and settings go with it, and the groups that hold it
lose a member. This cannot be undone." (for a group: "Its settings go with it; its members stay."). The removal from the
groups and the deletion are done together: if one fails, nothing is deleted. While the server is read-only, deletion is
refused: "The repository cannot be deleted while the system is read-only."

### Who can use it

Reading needs the "read" action of "Repository settings" on the repository; **Save**, **Rebuild index** and **Clear
caches** need "edit"; **Delete** needs "delete" on this repository and on all repositories.

## Sections of the form {#admin-repository-sections}

Which sections a repository shows depends on its format and kind:

| Section | Shown for |
|---|---|
| [Repository](#admin-repository-identity) | every repository |
| [Maven](#admin-repository-maven) | `maven2` hosted and proxy |
| [Raw](#admin-repository-raw) | `raw` |
| [APT](#admin-repository-apt) | `apt` |
| [Docker](#admin-repository-docker) | `docker` |
| [Proxy](#admin-repository-proxy) | every proxy |
| [Storage](#admin-repository-storage) | every repository |
| [Routing rule](#admin-repository-routing-rule) | every proxy |
| [Remember missing files](#admin-repository-negative-cache) | every proxy |
| [Outbound HTTP](#admin-repository-outbound) | every proxy |
| [Hosted](#admin-repository-hosted) | every hosted |
| [Cleanup policies](#admin-repository-cleanup) | hosted and proxy |
| [Members](#admin-repository-members) | every group |

### Repository {#admin-repository-identity}

#### Name {#admin-repository-name}

"Unique name of the repository; cannot be changed later". It becomes part of the address of the repository. Use
letters, digits, `_`, `-` and `.` only, and do not start with `_` or `.`. The name must be unique without regard to case: a second repository called
`Maven-Releases` beside `maven-releases` is refused with "This name is already taken (case is ignored).". The name of a
docker repository must be in lower case ("A docker repository name must be in lower case.").

#### Serving {#admin-repository-online}

"When checked, the repository answers client requests". Uncheck it to take a repository out of service without deleting
it: clients receive an error ("This repository is offline", HTTP 503), the browse screens show "Not serving", and a
group skips it.

### Maven {#admin-repository-maven}

#### Versions kept {#admin-repository-version-policy}

Which versions the repository accepts: **Releases** (fixed versions such as `1.2.0`), **Snapshots** (versions ending
in `-SNAPSHOT`, which change over time) or **Both**. Chosen at creation only. An upload of the wrong kind is refused
("Version *version* is refused by the *policy* version policy of this repository"). For a new maven2 proxy, choosing
**Snapshots** sets "Keep components for (minutes)" to 1440 and **Releases** sets it to -1, as long as you did not type
a value yourself.

#### Path check {#admin-repository-layout-policy}

"Whether paths must follow the Maven layout". **Strict** refuses a file whose path is not a Maven path
(`group/artifact/version/file`) with "This path does not follow the Maven 2 layout"; **Lenient** accepts any path.

#### Download as {#admin-repository-content-disposition}

"How browsers receive the files": **Shown in the browser** (inline) or **Saved as a file** (attachment). It changes only
what a web browser does with a file opened from the repository, not the build tools.

### Raw {#admin-repository-raw}

**Download as** — as for Maven: **Shown in the browser** or **Saved as a file** (the default for raw).

### APT {#admin-repository-apt}

#### Distribution {#admin-repository-distribution}

"Distribution name, for example bookworm". For a hosted repository, the name under which Hangar publishes the package
lists (`dists/<distribution>/…`); for a proxy, the distribution of the remote mirror to copy.

#### Flat layout {#admin-repository-flat}

Proxy only. "The remote has no dists/ tree": check it when the remote is a flat repository, whose `Packages` and
`Release` files sit at its root.

#### Signing key {#admin-repository-signing-key}

Hosted only. "Armored PGP private key, as printed by gpg --export-secret-key --armor". Hangar signs the `Release` file
with it (`InRelease`, `Release.gpg`), and serves the matching public key at
`/repository/<name>/repository-key.gpg` for your machines to trust. The key is stored encrypted and never shown again.

#### Key passphrase {#admin-repository-passphrase}

The passphrase of the signing key, if it has one. Stored encrypted, never shown.

### Docker {#admin-repository-docker}

#### Docker port and Docker address {#admin-repository-docker-port}

"Port on which docker clients reach this repository". A free port is given to the repository when it is created ("A
free port is given to the repository when it is created; docker clients reach it there."); the form of an existing
repository shows the port and the **Docker address** (`hangar.example.org:18001`, with a copy button). Use that address
in `docker login`, `docker push` and `docker pull` (see [Docker](../clients/docker.md)). When every port of the range is
taken, creation is refused: "No docker port is free: no docker repository can be added."

#### Index {#admin-repository-docker-index}

Proxy only. Where the proxy looks up images: **The registry itself** (the remote address above), **Docker Hub**, or
**Other index**, with its **Index address**.

#### Cache foreign layers {#admin-repository-foreign-layers}

Proxy only. "Keep a copy of the layers that images fetch from other sites". Some images point to layers stored outside
their registry; with this box, Hangar fetches and keeps them too, but only from the addresses that match **Allowed
addresses for foreign layers** ("Regular expressions, one per line").

### Proxy {#admin-repository-proxy}

#### Remote address {#admin-repository-remote-url}

"Address of the registry this repository copies", for example `https://repo1.maven.org/maven2/`,
`https://registry.npmjs.org`, `https://pypi.org`, `https://registry-1.docker.io`. Hangar adds a final `/` if it is
missing. Addresses of the internal network are refused: "This remote address is refused: *reason*. An administrator can
allow private networks or specific hosts in the server configuration."

Hangar reaches only the **permitted remote hosts** (see [Permitted remote hosts](../system/remote-hosts.md#settings-http-remote-hosts)). For a
new Helm proxy whose host is not yet permitted, the form offers the box "Add *host* to the permitted remote hosts"
("Proxy repositories reach only permitted hosts. Without it, the repository is refused."), if you may add hosts.

#### Keep components for (minutes) {#admin-repository-component-max-age}

How long a downloaded file is considered fresh before Hangar asks the remote whether it changed. "-1 keeps them
forever", which suits released versions that never change.

#### Keep metadata for (minutes) {#admin-repository-metadata-max-age}

The same for metadata (Maven `maven-metadata.xml`, npm package documents, PyPI and Helm indexes, docker tags, apt
package lists), which change when new versions appear. 1440 (one day) by default.

#### Blocked {#admin-repository-blocked}

"Never contact the remote". The proxy then serves only what it already has.

#### Block automatically when unreachable {#admin-repository-auto-block}

"Stop asking a remote that does not answer, and try it again later". On by default. While the remote is blocked, the
proxy serves what it already has and answers "not found" for the rest, instead of making every client wait. Hangar
checks the remote again when the wait is over.

### Storage {#admin-repository-storage}

#### Storage {#admin-repository-storage-name}

"Where the files of this repository are kept". Chosen at creation, from the blob stores (see
[Blob stores](../storage/blob-stores.md)); it cannot be changed afterwards ("The storage of a repository cannot be
changed.").

#### Check content type {#admin-repository-strict-content-type}

"Refuse files whose type does not suit the format". Hangar compares what a file contains with what its name says (a
`.jar` must be a zip archive, a `.pom` must be XML…) and refuses a mismatch ("Content of *name* looks like [...] but its
name suggests [...]"). On by default, except for raw hosted repositories, which hold any kind of file.

### Routing rule {#admin-repository-routing-rule}

"Rule that limits which paths this repository serves". Choose a routing rule, or **No rule** to serve every path. A path
that the rule blocks is refused with HTTP 403 "This path is blocked by the routing rule of the repository." and is never
asked of the remote. See [Routing rules](routing-rules.md).

### Remember missing files {#admin-repository-negative-cache}

"Do not ask the remote again for a file it did not have". When the remote answers "not found", Hangar remembers it for
**Remember for (minutes)** (1440 by default, 0 or more) and answers "not found" at once to the next requests for that
file. Each instance keeps its own memory; **Clear caches** empties it on all of them, and so does a change of the remote
address.

### Outbound HTTP {#admin-repository-outbound}

#### Sign-in to the remote {#admin-repository-remote-auth}

How the proxy signs in to the remote: **None**, **User name** (a **User name** and a **Password**, sent with basic
authentication) or, for npm proxies, **Bearer token** ("The token alone, without the word Bearer"). Passwords and tokens
are stored encrypted and never shown again.

#### Send credentials on the first request {#admin-repository-preemptive}

maven2 proxies with a user name only. "Credentials are sent even if the remote did not ask for them. Use only if the
remote requires it. Needs an https:// remote address." Usable only when the remote address starts with `https://`.

#### Request settings {#admin-repository-request}

Leave them empty to use the [global outbound settings](outbound-http.md).

- **User-Agent suffix** — text added at the end of the User-Agent header of the requests of this proxy.
- **Retries** — how many times a failed request is tried again, 0 to 10.
- **Timeout (seconds)** — 1 to 3600; empty uses the global setting.
- **Follow redirects to the same address** — follow a redirect that leads back to an address already visited (some
  remotes need it to set a cookie).
- **Keep cookies** — keep the cookies the remote sets, and send them back.
- **Trust the certificates stored in this server** — also accept the remote's certificate when it is among the
  certificates added in Access › SSL certificates (see [SSL certificates](../security/certificates.md)).

### Hosted {#admin-repository-hosted}

#### Upload policy {#admin-repository-upload-policy}

"What clients may upload":

| Choice | Effect |
|---|---|
| **Replace allowed** | A file can be uploaded again and replaces the stored one. Default for raw and docker hosted repositories. |
| **No replacement** | A file can be uploaded once; uploading it again is refused ("*repository path* already exists and cannot be overwritten"). Maven metadata and checksum files stay replaceable. Default for the others. |
| **Read only** | Nothing can be uploaded ("*repository path* cannot be written: the repository is read-only"). |

#### Always allow replacing the latest tag {#admin-repository-latest-tag}

docker hosted only. With **No replacement**, lets `docker push` move the `latest` tag while every other tag stays
fixed.

### Cleanup policies {#admin-repository-cleanup}

Hosted and proxy repositories. Move policies from **Available** to the applied list: "Components matching any applied
policy are deleted." Only policies of the repository's format, and policies for every format, are offered. See
[Cleanup policies](cleanup-policies.md).

### Members {#admin-repository-members}

Groups only. "Choose the repositories of the group and their order." **Available** lists the other repositories of the
same format ("Choose a repository", **Add**); **In the group** lists the members, with buttons to move each one up or
down and to remove it. The order matters: the group asks its members from top to bottom and answers with the first
file found. A group can contain other groups, but never itself, directly or not: "Group *member* already contains
*group*; it cannot be one of its members.".

## Repositories created by the setup {#default-repositories}

When the setup assistant creates the default Maven repositories (when `maven2` is on and the box is left checked), you
get four repositories on the default storage: `maven-releases` (hosted, releases, no replacement), `maven-snapshots`
(hosted, snapshots, replace allowed), `maven-central` (proxy of `https://repo1.maven.org/maven2/`, components kept
forever, metadata one day) and `maven-public` (group of the three). Point Maven at `maven-public` to read, and at
`maven-releases` or `maven-snapshots` to deploy (see [Maven](../clients/maven.md)).
