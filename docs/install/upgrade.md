---
title: Upgrade Hangar
summary: Move to a new version of Hangar, with a backup taken first and a way back. One click or one command on a VM, helm upgrade on Kubernetes.
screens: []
order: 30
---

Hangar reads a public versions file (by default `https://hangar.espix.net/releases/versions.json`) to tell its
administrators that a new version is out. It sends nothing about your installation when it does: a plain download, without
any identifier. You can change its address, or turn it off, in the setup assistant.

A new version may migrate the database when it starts. An older version then refuses to start on that database, so the way
back always goes through a backup of the database taken before the upgrade.

## 1. On a VM: one click, or one command {#vm}

When a new version is out, Hangar shows it to its administrators with an **Update** button. The button asks the machine to
run the update; you can also run it yourself:

```sh
sudo /opt/hangar/bin/install.sh update
```

To go to a given version rather than the latest stable one, add `--to 1.2.0`.

![An update backs up the database, the settings and the keys, stops Hangar behind a maintenance page, starts the new version, which migrates the database, and checks its health. If the check fails, the backup is restored and the previous version starts again.](../animations/vm-update.svg)

The update runs these steps. Hangar keeps running until the new version is downloaded and checked:

1. It reads the versions file and refuses a version that is unknown, older than the installed one, or that cannot be
   reached directly from it (`Update to <version> first.`). If the installed version is already the one asked for, or
   the latest one when none is asked for, it says `Hangar <version> is already up to date.`, changes nothing and ends
   with code 0.
2. It downloads the new images and the installer of the new version, and checks their SHA-256 against the versions file.
3. It shows a maintenance page and stops the server: the API and the repositories answer 503 with `Retry-After: 30`.
4. It backs up the database, `/etc/hangar` (settings, keys), the certificate and the description of the running version,
   in `/var/backups/hangar/<date>-<version>/`. If the backup fails, it starts the running version again and changes
   nothing else (`Backup failed: <reason>. Nothing was changed.`).
5. It starts the new version, which migrates the database.
6. It waits for the health check: 600 seconds at most, or the `--update-timeout` given at installation (60 to 86400
   seconds, kept in `/etc/hangar/install.conf`; `--update-timeout` on the `update` command line changes it for that
   update only). The same limit applies when the running version is started again after a failed backup, and when the
   previous version is started again during a rollback. It is separate from `--timeout`, which only bounds the first
   start at installation (1800 seconds by default).

**Expected result:** `Hangar updated from <a> to <b>.` and code 0. The three most recent backups are kept, older ones are
deleted.

## 2. If the update fails {#rollback}

If the new version is not healthy in time, or a step after the backup fails, the installer rolls back by itself: it stops
the new version, restores the database from the backup, puts back `/etc/hangar`, the certificate and the previous version,
and starts it.

**Expected result:** `Update to <b> failed (<reason>). Hangar <a> was restored from the backup of <date>.` and code 3.
Hangar shows the failure to its administrators.

To go back yourself to the version you had before the last update:

```sh
sudo /opt/hangar/bin/install.sh rollback
```

It tells you what will be lost (`Changes made since <date> will be lost.`) and asks you to type the host name, or takes
`--yes`. Without a previous version and its backup, it answers `Nothing to roll back to.`

If the machine stops during an update, Hangar starts again with the version that was running and says so: when that is
not the version you had before, check it with `sudo /opt/hangar/bin/install.sh status`, then run
`sudo /opt/hangar/bin/install.sh rollback` if you want the previous version back.

### If the rollback fails {#rollback-failed}

If the automatic rollback fails too, the installer stops Hangar, prints
`Rollback failed. Hangar is stopped. Backup: <folder>. See <site>/docs/install/upgrade#rollback-failed.` and tries
nothing else (code 4); `<site>` is the address of the Hangar site, and an installer that does not know it names this
section instead (`the page "Upgrade Hangar" of the Hangar documentation (install/upgrade#rollback-failed)`). Read
`/var/log/hangar/installer.log` and the log of the server (`cd /opt/hangar/current && sudo docker compose -p hangar logs
backend`), fix the cause (a full disk, Docker not answering, a backup file that no longer
matches its checksum), then run `sudo /opt/hangar/bin/install.sh rollback` again. The backup folder named in the message
holds everything needed: `manifest.json` lists its files and their SHA-256.

## 3. Back up at any time {#backup}

```sh
sudo /opt/hangar/bin/install.sh backup
```

**Expected result:** `Backup: /var/backups/hangar/<date>-<version>` then `Done.`

The backup holds the database and the configuration. It does not hold the files of the components (under
`/var/lib/hangar/hangar/blobs`, or in your S3 bucket): back them up with your usual tools.

### A new major version of PostgreSQL {#postgresql}

A new major version of PostgreSQL is never installed silently: if a version of Hangar needs one, `update` stops before
changing anything (`This version needs PostgreSQL <n>; see <site>/docs/install/upgrade#postgresql.`). Hangar keeps
running the version you have. The steps to follow will be given here with the version of Hangar that needs it.

## 4. On Kubernetes: back up, then helm upgrade {#kubernetes}

Back up the database first, with your usual tools or with `pg_dump`:

```sh
pg_dump --format=custom --file=hangar-before-upgrade.dump \
  --host=postgres.example.org --username=hangar hangar
```

Then upgrade the release, with the same values file:

```sh
helm upgrade hangar oci://ghcr.io/tgouverneur/charts/hangar --version <new version> \
  --namespace hangar -f values.yaml
```

The replicas are replaced one at a time, without losing a request. The first server of the new version migrates the
database; the others wait for it.

**Expected result:** `kubectl -n hangar rollout status deployment/hangar-backend` ends with `successfully rolled out`, and
`helm test hangar --namespace hangar` succeeds.

### Going back on Kubernetes {#kubernetes-rollback}

`helm rollback` alone is not enough after a migration: the previous version refuses to start, with
`The database was written by a newer Hangar version.` Stop the servers, restore the backup into an empty database (drop and
create it with an administrator account of PostgreSQL), then roll back:

```sh
kubectl -n hangar scale deployment/hangar-backend --replicas=0
dropdb --host=postgres.example.org --username=postgres hangar
createdb --host=postgres.example.org --username=postgres --owner=hangar hangar
pg_restore --dbname=hangar --host=postgres.example.org --username=hangar hangar-before-upgrade.dump
helm rollback hangar --namespace hangar
```

`helm rollback` puts back the previous number of replicas.

### Upgrading automatically {#automatic}

The chart does not upgrade itself. If your cluster is managed from Git, Renovate can open a merge request when a new
version of the chart is published, and Flux can install it:

```yaml
apiVersion: source.toolkit.fluxcd.io/v1beta2
kind: OCIRepository
metadata:
  name: hangar
  namespace: hangar
spec:
  interval: 12h
  url: oci://ghcr.io/tgouverneur/charts/hangar
  ref:
    semver: ">=1.0.0 <2.0.0"
---
apiVersion: helm.toolkit.fluxcd.io/v2
kind: HelmRelease
metadata:
  name: hangar
  namespace: hangar
spec:
  interval: 12h
  chartRef:
    kind: OCIRepository
    name: hangar
  valuesFrom:
    - kind: ConfigMap
      name: hangar-values
```

An automatic upgrade takes no backup of the database. Turn it on only if your database has its own backups that let you
go back to the moment before the upgrade.
