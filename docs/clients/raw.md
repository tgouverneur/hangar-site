---
title: Raw
summary: Store and serve any file — installers, archives, documents, build outputs — with curl or any HTTP client.
screens: []
order: 30
---

# Raw

A **raw** repository stores any file at the path you choose. There is no metadata: the path is the only name of a file.
Each file is also a component, named after the file, whose group is its folder.

## Upload {#upload}

```sh
curl -u alice --upload-file app-1.0.zip https://hangar.example.org/repository/demo-raw/releases/app/1.0/app-1.0.zip
```

A `PUT` stores the file (HTTP 201) with its MD5, SHA-1, SHA-256 and SHA-512 checksums. Uploading to an existing path
replaces the file when the repository's upload policy is **Replace allowed** (the default for raw), and is refused
otherwise. You can also upload several files at once from the screens (see [Upload](../using/upload.md#upload-raw)).

## Download {#download}

```sh
curl -fO https://hangar.example.org/repository/demo-raw/releases/app/1.0/app-1.0.zip
```

Add `-u alice` when guest access is off. In a web browser, the file is shown or saved as the repository's **Download
as** setting says. A path that ends with `/` serves the `index.html` of that folder if there is one, which lets a raw
repository serve a small static site (a documentation, a report). For the list of a folder, use the
[plain listing](../using/browse.md#plain-listing).

## Delete {#delete}

```sh
curl -u alice -X DELETE https://hangar.example.org/repository/demo-raw/releases/app/1.0/app-1.0.zip
```

HTTP 204 when deleted, 404 when the file does not exist.

## Proxy and group {#proxy-group}

- A **raw (proxy)** repository copies files from any web site you name as **Remote address** (if Hangar may reach it):
  the path you ask is added to the remote address.
- A **raw (group)** repository serves the file of the first member that has it. Uploads go to a hosted member.

## Good to know {#notes}

- **Check content type** is off by default for raw hosted repositories, since they hold any kind of file. Turn it on
  to refuse, for example, a file named `.pdf` that is not a PDF.
- Files served from a repository can never run scripts with your rights in Hangar: every answer carries a
  `Content-Security-Policy: sandbox` header.
