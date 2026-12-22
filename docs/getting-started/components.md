---
title: Components and files
summary: What Hangar stores — components and their files — and the screens to find, browse, upload, tag and delete them.
screens: []
order: 50
---

# Components and files

Everything stored in a repository is a **file** (also called an asset): a `.jar`, a `.pom`, a `.deb`, an image layer,
an npm archive, a wheel, a chart. Most files belong to a **component**: one version of a package, with a namespace, a
name and a version.

| Format | A component is | Its files |
|---|---|---|
| `maven2` | an artifact version: group ID (the namespace), artifact ID, version | `.jar`, `.pom`, sources, signatures, checksums… |
| `apt` | a package version, with its architecture as namespace | the `.deb` |
| `raw` | a file, named after it, whose namespace is its folder | the file itself |
| `docker` | an image and its tag | its manifest |
| `npm` | a package version, with its scope as namespace | the archive (`.tgz`) |
| `pypi` | a project version | its wheels and source archives |
| `helm` | a chart version | its archive and provenance |

Some files belong to no component: Maven metadata, apt package lists, indexes. Hangar writes them itself.

## The screens {#screens}

All under **Components** in the menu:

| Screen | For | Page |
|---|---|---|
| **Search** | Find components in every repository you may read, by keyword or by any criterion. | [Search for components](../using/search.md) |
| **Browse** | Explore a repository as a tree of folders. | [Browse repositories](../using/browse.md) |
| Details | See a component, a file or a folder; copy a usage snippet; download; delete. | [Components, files and folders](../using/component-details.md) |
| **Upload** | Add files to a Maven, raw or apt hosted repository without a build tool. | [Upload components](../using/upload.md) |
| **Tags** | See the labels your pipelines attach to components, and find their components. | [Tags](../using/tags.md) |

## Rights {#rights}

- **Browse** and the details are open to everyone who may see a repository (guests too, when guest access is on). You
  see only the folders and files your privileges allow.
- **Search** needs `search:read`; **Upload** needs `component:create` and the right to add to the repository; **Tags**
  needs `tags:read` (and `tags:write` to manage tags through the API).
- Deleting needs the "delete" action of "Repository content" on the files.

## Cleaning up {#cleanup}

Components you no longer need are removed by [cleanup policies](../repositories/cleanup-policies.md), by hand from the
details, or by these tasks (Operations › Tasks, see [Tasks](../system/tasks.md)):

| Task | Fields | What it does |
|---|---|---|
| **Delete unused proxy components** | Target repository; Unused for (days) | Removes, from a proxy, the components and files not downloaded for this many days (at least 1). |
| **Rebuild search index** | Target repository | Rebuilds the search index of a repository from its content. |
| **Rebuild browse tree** | Target repository | Rebuilds the browse tree of a repository ("*percent*% done"). |
| **Remove empty folders from browse tree** | Target repository | Removes the folders left without any file. |

Each task runs once for all the instances of Hangar.

## Events and audit {#events}

Every creation, change and deletion of a component or a file can be sent to your systems by a repository webhook
(events `component` and `asset`, see [Webhooks](../system/webhooks.md)), once per change whatever the number of
instances, and is recorded in the audit trail when it is on.
