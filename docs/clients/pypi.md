---
title: PyPI
summary: Install Python packages with pip through Hangar, publish your own with twine, and proxy the public PyPI.
screens: []
order: 60
---

# PyPI

A common set-up: `pypi-internal` (hosted) for your packages, `pypi-org` (proxy of `https://pypi.org`) and `pypi-all`
(group of both).

## Install through the group {#install}

pip reads the "simple" index of the repository, under `simple/`:

```sh
pip install --index-url https://hangar.example.org/repository/pypi-all/simple/ requests
```

Or once for all, in `~/.config/pip/pip.conf` (`%APPDATA%\pip\pip.ini` on Windows):

```ini
[global]
index-url = https://hangar.example.org/repository/pypi-all/simple/
```

When guest access is off, give pip your credentials in `~/.netrc` (readable by you only):

```text
machine hangar.example.org
login alice
password the password or the user token of alice
```

Hangar serves the index as HTML and as JSON, with the SHA-256 of each file and the Python versions it requires, so that
pip checks what it downloads. Project names are normalised (`My_Package` and `my-package` are the same project).

## Publish with twine {#upload}

Upload to the hosted repository (its address, without `simple/`):

```sh
python -m build
twine upload --repository-url https://hangar.example.org/repository/pypi-internal/ -u alice dist/*
```

or in `~/.pypirc`:

```ini
[distutils]
index-servers = hangar

[hangar]
repository = https://hangar.example.org/repository/pypi-internal/
username = alice
```

then `twine upload -r hangar dist/*`. Wheels and source archives are accepted. Messages you may get: "The digest
supplied does not match the uploaded file" (the file was damaged on the way), "Missing field: *name*". A file that is
already there is refused when the repository's upload policy is **No replacement**. Uploading to a proxy or a group is
refused (HTTP 405).

## Proxy PyPI {#proxy}

Create a **pypi (proxy)** repository with the **Remote address** `https://pypi.org`. Hangar fetches the index of a
project when you ask for it, and the files from the host where PyPI keeps them; it rewrites the links so that pip
downloads through Hangar. The list of all projects (`simple/`) of a proxy only lists the projects already fetched.

## Group {#group}

A **pypi (group)** repository merges the index of a project across its members: all their files, the first member
winning when two have a file of the same name.
