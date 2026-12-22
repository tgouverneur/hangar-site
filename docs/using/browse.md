---
title: Browse repositories
summary: Explore the folders and files of a repository as a tree, open the details of a component, a file or a folder, and get a plain listing of a repository.
screens: [browse, browse-repository]
order: 40
---

# Browse repositories

**Components › Browse** shows the content of the repositories you may see, as a tree of folders. A group shows the
content of all its members.

## Browse {#browse}

![The list of repositories to browse](../images/using/browse/browse.png)

### What it is for

"Pick a repository to see its folders and files. A group shows the content of all its members." The list ("Repositories
you can browse") shows **Name**, **Kind**, **Format**, **State** (Serving or Not serving, and for a proxy the state of
its remote, see [State](../repositories/repositories.md#admin-repositories-state)) and **Address**, with a button to copy
it ("Address copied."). Filter it with "Filter by name, kind or format". Click a repository to open its tree.

An empty list says "No repository to explore yet."; a filter that matches nothing, 'No repository matches "…".'

### Who can use it

Everyone who may see at least one repository: a signed-in user with a "Repository content" privilege on a repository,
or a visitor when guest access is on. The **Browse** entry of the menu appears once a repository exists.

## The tree of a repository {#browse-repository}

![The tree of a Maven repository with the details of a component](../images/using/browse/browse-repository.png)

### What it is for

The name of the repository, its format and kind, its address, and two panes: the tree on the left, the details of
what you choose on the right ("Open the folders; choose a component, a file or a folder to see its details.").

The address of the page names the repository and the node you chose: copy it to share a place in the tree.

### The tree {#browse-repository-tree}

Each level of the tree is read when you open it. In a level, components come first, then folders, then files; versions
are sorted as versions (`1.10` after `1.9`), names without regard to case. The icon says what a node is: a **component**
(a package with a version, such as a Maven artifact or an npm package), a **file**, or a **folder**. A file that is also
a folder (a path that has files below it) shows as a file.

How each format places its content:

| Format | Tree |
|---|---|
| `maven2` | `group/as/folders/artifact/version/`, then the files of the version; a timestamped snapshot gets one more folder for its exact version. |
| `apt` | `packages/<first letter>/<package>/<version>/<architecture>/<package>`, the package lists under `metadata/`, snapshots under `snapshots/`. |
| `raw`, `docker`, `npm`, `pypi`, `helm` | The paths of the files, folder by folder; a component sits beside its main file. |

Keyboard: the arrow keys move in the tree; Enter, Space or the right arrow choose a node.

Messages you may see above the tree:

| Message | Meaning |
|---|---|
| "This repository is empty." | Nothing is stored yet. |
| "Only the first *max* entries are shown. Use search to find the others." | A level holds more than 10,000 entries: use [Search](search.md). |
| "The tree of this repository is being rebuilt; some entries may be missing until it finishes." | The task **Rebuild browse tree** runs on this repository (on any instance). The message goes away once it is over. |
| "This entry is no longer in the tree." | The address names a node that was deleted meanwhile. |

You only see the folders and files you may browse: with a [content selector](../repositories/content-selectors.md), you
see only the part it selects.

### Actions

- **Upload** — shown for a hosted repository that accepts uploads from the screens, if you may upload. Opens the
  [upload form](upload.md#upload-repository) of this repository.
- **Plain listing** — opens, in a new tab, the [plain listing](#plain-listing) of the repository.
- **Search** — opens [Search](search.md).
- Choose a node — opens the details of a [component](component-details.md#browse-component), a
  [file](component-details.md#browse-file) or a [folder](component-details.md#browse-folder), with their delete buttons.

### Who can use it

Everyone who may browse this repository.

## Plain listing {#plain-listing}

A simple HTML page, "Contents of /*path*", that lists one folder of a repository with **Name**, **Modified**, **Size**
and **Notes**, and a link "Up one level". It works without the screens of Hangar, for instance with `curl` or a text
browser. When a folder holds more than 10,000 entries, the page says "More entries exist than are shown; use the API to
list them all." An unknown repository answers "No such repository."; an unknown path, "No such path in this
repository." (both with HTTP 404).

Opening the address of a `maven2` repository (or one of its folders) in a web browser gives a short page instead,
which says that the repository cannot be listed at that address, with a link to **Browse** and a link to its plain
listing. Maven repositories are meant to be read by build tools, file by file.

## Keeping the tree right {#maintenance}

The tree follows every upload and deletion, on every instance; nothing is lost if an instance stops. Empty folders are
removed after a deletion (capability "Browse tree pruning"). Should the tree ever be wrong, an administrator can run, in
Operations › Tasks (see [Tasks](../system/tasks.md)):

- **Rebuild browse tree** on a repository: rebuilds its tree from its content ("*percent*% done" while it runs);
- **Remove empty folders from browse tree** on a repository.
