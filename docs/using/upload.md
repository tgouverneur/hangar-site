---
title: Upload components
summary: Add files to a Maven, raw or apt hosted repository from the screens, without a build tool.
screens: [upload, upload-repository]
order: 60
---

# Upload components

Build tools publish to Hangar on their own (`mvn deploy`, `docker push`, `npm publish`, `twine upload`…, see
[Formats and clients](../getting-started/formats.md)). **Components › Upload** is for the other cases: a library you got
as a file, a document, a Debian package built elsewhere. It works for hosted repositories of the formats `maven2`, `raw`
and `apt`.

## Upload {#upload}

![The repositories that accept uploads](../images/using/upload/upload.png)

### What it is for

"Choose the repository to upload to. Only hosted repositories accept uploads from this screen." The list ("Repositories
that accept uploads") shows **Name**, **Format** and **Address** (with **Copy address**). Filter it with "Filter by name
or format". If none fits: "No repository accepts uploads." Click a repository to open its form.

### Who can use it

Users with the privilege `component:create`. Writing to a repository also needs the "add" action of "Repository
content" on it.

## Upload to a repository {#upload-repository}

![The upload form of a Maven repository](../images/using/upload/upload-repository.png)

### What it is for

"Upload to *repository*", with the address of the repository. The form depends on the format. Fields marked as required
must be filled ("Required."). **Upload** sends everything; **Cancel** goes back. After a successful upload ("Upload
complete."), Hangar opens a search on the folder of the uploaded files, so that you see them at once.

### Maven {#upload-maven}

One or more files (**Add a file**, **Remove file *n***). For each file:

- **File** — the file to upload.
- **Classifier** — optional, for example `sources` or `javadoc`.
- **Extension** — required, filled in from the name of the file (`jar`, `pom`…).

Then the **Coordinates** of the component:

- **Group ID**, **Artifact ID**, **Version** — required, unless one of the files is a POM: "The coordinates will be read
  from the POM file you provided."
- **Also create a POM from these coordinates** — Hangar writes a minimal POM for the component.
- **Packaging** — the packaging written in that POM (`jar` by default).

Two files with the same classifier and extension are refused ("Two files have the same details.").

Messages you may see: "Snapshot repositories accept uploads from the Maven client only." (use `mvn deploy` for
snapshots); "This repository only accepts RELEASE versions ('*path*')."; "The POM file cannot be read."; "The POM file
must give a group ID, artifact ID and version without placeholders (*g*:*a*:*v*)."

### Raw {#upload-raw}

- **Folder** — "Where to store the files, e.g. /path/to/files/".
- One or more files, each with its **File name** in that folder.

### Apt {#upload-apt}

One `.deb` file. Hangar reads the package name, version and architecture from the package itself and stores it at
`pool/<first letter>/<package>/<package>_<version>_<architecture>.deb`; the package lists of the repository are rebuilt
a few seconds later. A file that is not a Debian package is refused ("Not a valid Debian package: the control file is
missing"); a package without one of the fields says "The package has no *field* field."

### Errors you may see {#upload-errors}

| Message | Meaning |
|---|---|
| "Repository *name* is offline." | The repository is not serving; ask an administrator. |
| "Only hosted repositories accept uploads." / "Repository *name* does not accept uploads from this screen." | Choose a hosted `maven2`, `raw` or `apt` repository. |
| "You are not allowed to write to '*path*'." | You may see the repository but not add files at that path. |
| "*repository path* already exists and cannot be overwritten" | The upload policy of the repository is **No replacement** and the file exists. |
| "The upload failed." | The upload stopped without an answer (network, instance stopped). Nothing partial is kept: upload again. |

### Who can use it

Users with `component:create` and the right to add to this repository.

## Through the API {#api}

The API of Hangar uploads a component in one `multipart/form-data` request, with the same fields as the form ("The
request must be multipart/form-data."). See the **API** screen (Operations › Server settings › API).
