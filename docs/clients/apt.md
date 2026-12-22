---
title: APT
summary: Publish Debian packages to a signed apt repository in Hangar, install them with apt, and mirror Debian or Ubuntu through a proxy.
screens: []
order: 20
---

# APT

An **apt (hosted)** repository holds your own `.deb` packages for one distribution, and signs its package lists with
the key you give it. An **apt (proxy)** repository mirrors a Debian or Ubuntu distribution. There is no apt group.

## Create a hosted repository {#hosted}

You need a PGP key pair to sign the repository. For example:

```sh
gpg --batch --passphrase 'a long passphrase' --quick-gen-key "Hangar apt <apt@example.org>" rsa4096 sign never
gpg --armor --export-secret-key apt@example.org
```

Create an **apt (hosted)** repository with:

- **Distribution**: the code name your machines use, for example `bookworm`;
- **Signing key**: the armored private key printed above; **Key passphrase**: its passphrase.

See [the APT section of the form](../repositories/repositories.md#admin-repository-apt).

## Upload a package {#upload}

Send the `.deb` file with a `POST` to the address of the repository:

```sh
curl -u alice --data-binary @outil_1.0_amd64.deb -H "Content-Type: application/vnd.debian.binary-package" \
  https://hangar.example.org/repository/apt-internal/
```

Hangar reads the name, version and architecture from the package, stores it in
`pool/<first letter>/<package>/`, and rebuilds the package lists of the distribution a couple of seconds later (one
rebuild for several uploads in a row). Every version you upload stays listed: `apt` installs the latest, and
`apt install outil=1.0` an older one. A file that is not a Debian package is refused ("Not a valid Debian package: the
control file is missing"). You can also upload from the screens (see [Upload](../using/upload.md#upload-apt)).

To ask for a rebuild of the package lists at once:

```sh
curl -u alice -X POST https://hangar.example.org/repository/apt-internal/rebuild-indexes
```

## Install from Hangar {#install}

On each machine, trust the public key of the repository, which Hangar serves at `repository-key.gpg`, then add the
repository:

```sh
sudo install -d -m 0755 /etc/apt/keyrings
curl -fsSL https://hangar.example.org/repository/apt-internal/repository-key.gpg \
  | sudo tee /etc/apt/keyrings/hangar-apt-internal.asc > /dev/null
echo "deb [signed-by=/etc/apt/keyrings/hangar-apt-internal.asc] https://hangar.example.org/repository/apt-internal/ bookworm main" \
  | sudo tee /etc/apt/sources.list.d/hangar-apt-internal.list
sudo apt update && sudo apt install outil
```

If guest access is off, give apt your credentials in `/etc/apt/auth.conf.d/hangar.conf` (readable by root only):

```text
machine hangar.example.org
login alice
password the password or the user token of alice
```

## Mirror Debian or Ubuntu {#proxy}

Create an **apt (proxy)** repository with the **Remote address** of a mirror (for example
`http://deb.debian.org/debian/`) and its **Distribution** (`bookworm`). Check **Flat layout** if the remote has no
`dists/` tree. Then use the address of the proxy in `sources.list` in place of the mirror; the packages lists are signed
by the distribution itself, so keep its usual key.

Packages (`.deb`) follow "Keep components for (minutes)"; everything else follows "Keep metadata for (minutes)". When a
new `Release` file comes in, Hangar fetches the matching package lists with it.

## Snapshots {#snapshots}

A snapshot freezes the package lists of a repository at a moment, so that machines can install the same set later:

```sh
# Take a snapshot named 2026-12 of the current lists
curl -u alice -X MKCOL https://hangar.example.org/repository/apt-internal/snapshots/2026-12
# Use it
echo "deb [signed-by=/etc/apt/keyrings/hangar-apt-internal.asc] https://hangar.example.org/repository/apt-internal/snapshots/2026-12/ bookworm main" \
  | sudo tee /etc/apt/sources.list.d/hangar-apt-internal.list
# Delete it
curl -u alice -X DELETE https://hangar.example.org/repository/apt-internal/snapshots/2026-12
```

A snapshot of a repository without a `Release` file yet is refused ("The repository has no Release file to snapshot").

## The apt task {#tasks}

**Apt: rebuild metadata** (Operations › Tasks, see [Tasks](../system/tasks.md)): fields **Target repository** and
**Full rebuild (re-read every package)**. It writes the package lists and their signatures again; use it after
changing the signing key.
