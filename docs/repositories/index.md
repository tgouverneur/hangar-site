---
title: Repositories
summary: What a repository is in Hangar, the three kinds (hosted, proxy, group), the rules that act on them and the rights they need.
screens: [admin]
order: 1
---

# Repositories

A **repository** is where Hangar keeps components of one format, under one address that your build tools use. Everything
your teams publish goes into a repository, and everything they download comes out of one. This section explains how to
create and configure repositories and the rules that act on them.

## The notions {#concepts}

| Notion | What it is | Page |
|---|---|---|
| **Format** | The kind of package a repository holds: `maven2`, `apt`, `raw`, `docker`, `npm`, `pypi` or `helm`. It follows the tool your teams use, and it never changes once the repository exists. An administrator turns each format on or off. | [Formats and clients](../getting-started/formats.md), [Formats](formats.md) |
| **Hosted** repository | Stores what your builds publish (`mvn deploy`, `docker push`, `npm publish`…). | [Repositories](repositories.md) |
| **Proxy** repository | Fetches components from a remote registry (Maven Central, Docker Hub, the npm registry, PyPI…) the first time someone asks for them, and keeps a copy. | [Repositories](repositories.md) |
| **Group** repository | One address for several repositories of the same format. It asks its members in order and answers with the first one that has the file. A group never accepts uploads. | [Repositories](repositories.md) |
| **Storage** | Where a repository keeps its files (a folder or an S3 bucket). Chosen when the repository is created; it cannot be changed afterwards. | [Blob stores](../storage/blob-stores.md) |
| **Cleanup policy** | Criteria that select components to delete (age, last download, release type, file name). A repository applies the policies you choose; a nightly task deletes what matches. | [Cleanup policies](cleanup-policies.md) |
| **Routing rule** | A list of path patterns that a proxy (or a group) may or may not serve. Used to keep a proxy from asking a public registry for your internal names. | [Routing rules](routing-rules.md) |
| **Content selector** | An expression that picks out part of the content of repositories, by format and path. A privilege can then grant access to that part only. | [Content selectors](content-selectors.md) |
| **Outbound HTTP** | How Hangar itself reaches remote sites: User-Agent, timeout, retries, HTTP and HTTPS proxy servers. | [Outbound HTTP](outbound-http.md) |

![A proxy repository answers from its copy when it has one, and asks the remote registry only when it does not](../animations/proxy-request.svg)

![A group asks its members in order and answers with the first one that has the file](../animations/group-resolution.svg)

### The address of a repository {#address}

Every repository has an address of the form `https://hangar.example.org/repository/<name>/`. Point your tools at it
(see [Formats and clients](../getting-started/formats.md)). A docker repository is the only exception: the docker
protocol needs the root of a host, so each docker repository answers on a **port of its own**, given by Hangar when the
repository is created, for example `hangar.example.org:18001` (see [Docker](../clients/docker.md)).

### A change is seen everywhere within 5 seconds

Hangar may run as several instances. When you create, change or delete a repository, a selector, a policy or a rule,
every instance applies the change within 5 seconds, without a restart.

### Rights {#rights}

What you may do with repositories depends on three kinds of privilege (see [Privileges](../security/privileges.md)):

| Kind of privilege | Gives | Example of use |
|---|---|---|
| **Repository content** | Browse, read, add, change (`edit`) or delete the content of a repository, through the screens and the client tools. | A developer who downloads and publishes. |
| **Repository settings** | Read, change, add or delete the settings of a repository. | A team lead who manages the team's repositories. |
| **Selected content** | The same actions as "Repository content", but only on the files that a content selector picks out. | A partner who may read one folder of a raw repository. |

Their permissions are written:

- `repository-view:<format>:<repository>:<actions>` (Repository content);
- `repository-admin:<format>:<repository>:<actions>` (Repository settings);
- `repository-content-selector:<selector>:<format>:<repository>:<actions>` (Selected content).

For every repository, Hangar creates the matching built-in privileges, named
`hangar-repository-view-<format>-<repository>-<action>` and `hangar-repository-admin-<format>-<repository>-<action>`,
plus privileges for every repository of a format (`*` in place of the repository). Add them to roles; they disappear
with the repository.

Cleanup policies and routing rules are managed by administrators only (the `*` privilege). Content selectors need the
privileges `selectors:read`, `selectors:create`, `selectors:update` and `selectors:delete`. Outbound HTTP needs
`settings:read` to see it and `settings:update` to change it.

### Related settings {#related-settings}

Three capabilities change how repositories behave (Operations > Server settings > Capabilities, see
[Capabilities](../system/capabilities.md)):

- **Download date**: "Update the last download date at most every (hours)" (12 by default, at least 1). The last download
  date of a file is what the cleanup criterion "Not downloaded for (days)" reads.
- **Browse tree pruning**: "Remove empty folders" from the browse tree after a deletion, and "Group removals" (at most
  every 2 seconds or 100 removals).
- **Repository webhook**: sends an HTTP POST request to an address for the events of one repository, signed with a
  "Signing secret" that is never shown again. Global webhooks of the kind `repository` announce that a repository was
  created, updated or deleted (see [Webhooks](../system/webhooks.md)).

When the audit trail is on, every change of a repository, a content selector, a cleanup policy, a routing rule and of
the outbound HTTP settings is recorded, without any secret.

### Through the API {#api}

Everything these screens do can be done through the API of Hangar: list, create, read, change and delete repositories
(one operation per format and kind), rebuild a search index, clear caches, manage content selectors, cleanup policies
and routing rules, and create repository privileges. The reference of each operation is on the **API** screen
(Operations > Server settings > API).

## Repository settings {#admin}

![The Repository settings page](../images/repositories/index/admin.png)

### What it is for

The entry page of the Repositories section of the menu: "Repositories and the rules that govern them." It lists, as
links, the screens of this section that you may open, each with one line that says what it is for:

- **Repositories** — create and configure repositories;
- **Blob stores** — where repositories keep their files;
- **Data store** — the database that holds the settings and the metadata;
- **Content selectors**, **Cleanup policies**, **Routing rules**.

If none is open to you, it says "No screen of this section is open to you."

### Who can use it

Every signed-in user. Each link is shown only if you have the right to open its screen.
