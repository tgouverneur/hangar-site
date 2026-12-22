---
title: Components, files and folders
summary: What the details of a component, a file and a folder show, how to copy the snippet that uses a component, download a file, and delete a component, a file or a folder.
screens: [component, browse-component, browse-file, browse-folder]
order: 50
---

# Components, files and folders

A **component** is one version of a package: a Maven artifact `com.example:lib-demo:1.0`, an npm package
`left-pad@1.3.0`, a docker image tag, a Debian package… It is made of one or more **files** (also called assets): a
`.jar` and its `.pom`, an image's manifest, a `.deb`. Hangar shows their details when you choose them in the tree of
[Browse](browse.md) or in the results of [Search](search.md).

## Component {#browse-component}

![The details of a Maven component, with its snippets](../images/using/component-details/browse-component.png)

### What it is for

The details of a component, under its name and version.

- **Overview** — **Repository** (for a group, the member that holds it), **Format**, **Namespace** (the Maven group ID,
  the npm scope…), **Name**, **Version**, and the **Tags** attached to it, each a link to the [tag](tags.md#tag).
- **How to use** — ready-made snippets to use the component: choose the **Tool**, then **Copy this snippet**. The
  details of a file show the same block. Snippets:
  - `maven2`: Apache Maven ("Add this to your pom.xml"), Gradle Groovy DSL, Gradle Kotlin DSL, Scala SBT, Apache Ivy,
    Groovy Grape, Leiningen, Apache Buildr, a Maven Central badge and the package URL (PURL);
  - `docker`: `docker pull <docker address>/<image>:<tag>`;
  - `npm`: `npm install <name>@<version>`;
  - `pypi`: `pip install <name>==<version>`;
  - `helm`: `helm install <name> <repository>/<name> --version <version>`;
  - `apt` and `raw` have no snippet.
- **Files** — the files of the component (in the search results); choose one to see its details.

### Actions

#### Delete component {#browse-component-delete}

Asks "Delete this component?" ("The component *name*/*version* and all its files will be deleted."), then "Component
*name*/*version* deleted.". Not offered in a group (delete it in the member that holds it). When you may not delete it,
the button is disabled and says why: "Sign in to delete." or "You are not allowed to delete this component." You need
the right to delete **every** file of the component.

#### Browse snapshots {#browse-component-snapshots}

In the search results, the timestamped versions of a Maven snapshot (`1.0-20261201.101500-1`…) are grouped under their
base version (`1.0-SNAPSHOT`). **Browse snapshots** opens the tree of the repository on the latest of them.

### Who can use it

Everyone who may browse at least one file of the component.

## File {#browse-file}

![The details of a file](../images/using/component-details/browse-file.png)

### What it is for

The details of one file.

| Field | Meaning |
|---|---|
| **Repository**, **Format** | Where the file is. |
| **Component namespace**, **Component name**, **Component version** | The component it belongs to, if any (metadata files belong to none). |
| **Path** | Its path in the repository. Click it to **download** the file. |
| **Media type**, **Size** | Its content type and its size in bytes. |
| **Stored on**, **Replaced on** | When the file was first stored, and when its stored content was last written. |
| **Downloads (30 days)** | How many times it was downloaded during the last 30 days. |
| **Last download** | When it was last downloaded, or "Never downloaded". Updated at most every 12 hours by default; the cleanup criterion "Not downloaded for (days)" reads it. |
| **Stored locally** | Yes when Hangar holds the content of the file (a known type and a size above zero). |
| **Storage reference** | Where the file is in its blob store; useful to support teams. |
| **Held in repository** | The first repository through which you may see the file: the one that holds it, or a group that contains it when your right comes from the group. |
| **Uploaded by**, **Uploaded from** | The user and the IP address that uploaded it. |
| **Properties** | Everything Hangar knows about the file: checksums (MD5, SHA-1, SHA-256, SHA-512) and the attributes of its format. |

### Actions

#### Delete file {#browse-file-delete}

Asks "Delete this file?", then "File *path* deleted.". When you may not, the button is disabled with "Sign in to delete."
or "You are not allowed to delete this file.". Some formats keep their files under their own rules: "Files cannot be
deleted from repository *name*." Not offered in a group.

**Delete folder** is also shown when the file is also a folder (see [Folder](#browse-folder)).

### Who can use it

Everyone who may browse the file.

## Folder {#browse-folder}

![The details of a folder](../images/using/component-details/browse-folder.png)

### What it is for

A folder of the tree, with one action.

#### Delete folder {#browse-folder-delete}

Asks "Delete this folder?": "Every file you are allowed to delete under '*name*' will be removed in the background. The
tree is not refreshed while it runs. This cannot be undone." Then "Folder deletion started.". The deletion goes on even
if you leave the page; if the instance that runs it stops, another one finishes it. Files you may not delete stay.

### Who can use it

Users who may delete in the repository and under the path of the folder.

## Component from the search results {#component}

![A component opened from the search results](../images/using/component-details/component.png)

### What it is for

When you open a component from the [search results](search.md), it gets a page of its own, with the details described
in [Component](#browse-component) and the details of the file you choose. **Back to results** returns to the search,
with its criteria.

### Who can use it

Everyone who may browse at least one file of the component.

## Downloading {#download}

Clicking the **Path** of a file downloads it from the address of its repository, as your build tools would. A file of a
`maven2` or `raw` repository is shown in the browser or saved, as the repository's "Download as" setting says.
