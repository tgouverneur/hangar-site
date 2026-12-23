---
title: Storage
summary: Where Hangar keeps the files of your repositories and its own data, and how to choose and look after it.
screens: []
order: 1
---

# Storage

Hangar keeps two kinds of data:

- **The files of your repositories** (jars, packages, image layers, charts…) go to **storages**, also called blob
  stores. A hosted repository writes there the files it receives; a proxy repository keeps there what it fetched.
- **Everything else** (configuration, users, the list of components and files, tasks…) goes to a **PostgreSQL
  database**.

Every instance of the cluster uses the same storages and the same database: whichever instance receives a request, it
finds the same content.

## Kinds of storage {#kinds}

| Kind | What it is | When to use it |
|---|---|---|
| File | A folder of the data volume that every instance shares. | A VM, or a cluster with a shared file system (NFS, a ReadWriteMany volume on Kubernetes). |
| S3 | A bucket of an S3-compatible service (MinIO, Ceph, a cloud provider…). | Kubernetes, large volumes, or when you already run object storage. |
| Group | Several other storages seen as one. | To grow without moving anything: add a member when the first is full. |

Each repository uses **one** storage, chosen when the repository is created. Several repositories may share a storage.
To move a repository to another storage later, use the task "Repository - change storage".

The [setup wizard](../install/setup-wizard.md#storage) creates the first storage, named `default`, as a shared folder or
an S3 bucket; the default repositories are stored there.

## What happens to deleted files {#deleted-files}

Deleting a component (by hand, by a cleanup policy or a task) marks its files as deleted at once: they are no longer
served. The space is given back only when the task **Storage - purge deleted files** runs. Schedule it, for example every
night, on each storage. See [Storage tasks](blob-stores.md#storage-tasks).

## Pages of this section {#pages}

- [Blob stores](blob-stores.md): list, create, change, delete storages; S3 settings, groups, usage alerts, tasks.
- [Database](database.md): the database connection, and what to know about upgrades and backups.

## Who can use the storage screens {#privileges}

| Privilege | Lets you |
|---|---|
| `blobstores:read` | see the list and the settings of each storage |
| `blobstores:create` | create a storage |
| `blobstores:update` | change a storage, convert one to a group |
| `blobstores:delete` | delete a storage |
| every privilege (`*`) | see the database settings |
