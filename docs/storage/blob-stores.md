---
title: Blob stores
summary: Create, change and delete the storages that hold repository files, on a shared folder, in S3 buckets or as a group.
screens: [blob-stores, blob-store-new, blob-store-edit]
order: 10
---

# Blob stores

A storage (blob store) holds the files of one or more repositories. Read [Storage](index.md) first for the kinds of
storage and when to choose each.

## Storage list {#blob-stores}

Repositories > Storage > **Blob stores**.

![The Blob stores list with the kind, status and usage of each storage.](../images/storage/blob-stores/blob-stores.png)

| Column | Meaning |
|---|---|
| Name | The name repositories use to choose the storage. |
| Location | The folder of a File storage, the bucket of an S3 storage; "—" for a group. |
| Kind | File, S3 or Group. |
| Status | **Running**: the storage serves. **Stopped**: it could not start, or is unreachable; its repositories cannot read or write. |
| Files | Number of files stored. |
| Used | Space used. Hover to see the exact number of bytes. |
| Free space | Space left on the volume of a File storage; "No limit" for S3. "Unknown" when it cannot be read. |

"Computing…" appears in Files and Used while a task recounts the usage. Sort by clicking a heading; **Filter by name**
keeps the matching rows. Click a row to open the storage. **About storage**, under the table, recalls what storages are
for.

When the list is empty: "No storage defined yet."

**Who can use it**: `blobstores:read`. **New storage** needs `blobstores:create`.

## New storage {#blob-store-new}

Select **New storage**, choose the **Kind**, then fill in the settings. **Create storage** saves it: "Storage {name}
created". An S3 bucket that does not exist yet is created at that moment.

![The New storage form, before the kind is chosen.](../images/storage/blob-stores/blob-store-new.png)

### Name {#blob-store-name}

Required, up to 255 characters: letters without accents, digits, `_`, `-` and `.`, not starting with `_` or `.`. It must be unique, whatever
the case: "This name is already taken (case is ignored)." It cannot be changed later.

### File storage {#file}

#### Path {#file-path}

Required. "Absolute path, or path relative to {folder}. All instances must see this folder." It is filled in with
`blobs/<name>` under the data folder until you change it. Every instance must reach the same folder at the same path:
on several machines, use a shared file system.

Each File storage needs a folder of its own, not inside the folder of another storage: "Each file storage needs its own
folder, not inside another storage's folder. Conflicting storages: {names}". Hangar creates the folder; it refuses a
path it cannot create or write ("Cannot create folder '{path}'.", "Folder '{path}' is not writable.").

### S3 storage {#s3}

"The S3 account needs the rights to create, list, read, write and delete objects in the bucket."

#### Region {#s3-region}

Required: the region of the bucket, or **Default** to let the S3 service decide. The list of regions can be replaced
with the [Custom S3 regions](#custom-s3-regions) capability.

#### Bucket {#s3-bucket}

Required. "3 to 63 characters: lower-case letters, digits, dots and dashes". Two storages cannot use the same bucket and
prefix at the same address: "Storage {name} already uses bucket {bucket}…". If the bucket belongs to another account:
"The bucket belongs to another account."

#### Prefix {#s3-prefix}

"Key prefix inside the bucket": put several storages in one bucket, each under its own prefix. Leave it empty to use
the whole bucket.

#### Credentials (optional) {#s3-credentials}

**Access key** and **Secret key** of the S3 account; each needs the other. **Role to assume (ARN)**: with the access
key and the secret key, Hangar asks the S3 service at the S3 address for temporary credentials of that role. **Session
token**: when the access key and secret key are themselves temporary. Secrets are never shown again once saved.

Errors: "Unknown access key.", "The secret key does not match the access key.", "Access refused: check the credentials
and their rights."

#### Server-side encryption (optional) {#s3-encryption}

**Encryption**: None, **Managed by the S3 service**, or **Managed by KMS**. With KMS, **KMS key (optional)**: "The
service default key is used when empty".

#### Connection {#s3-connection}

- **S3 address** (required): "Address of an S3-compatible service", for example `https://s3.example.org`. Hangar never
  writes to a cloud provider by default: you always say where. The address must be allowed by the outbound network
  settings of Hangar ("S3 address refused: {reason}. Allow it in the outbound network settings.").
- **Maximum connections**: the most connections an instance opens to the service at once. Empty: the default.

#### Path-style addressing {#s3-path-style}

"Put the bucket name in the path of each request": `https://s3.example.org/bucket/key` instead of
`https://bucket.s3.example.org/key`. Self-hosted services such as MinIO usually need it.

#### Replica buckets (optional) {#s3-replicas}

Up to 5 buckets in other regions that hold a copy of the main bucket. Each instance uses the bucket of the region it
runs in, as set in its deployment (`hangar.storage.s3.instance-region`), and the main bucket when it has none or no
replica is in that region. "Set up two-way replication between the main
bucket and this replica.": Hangar does not copy files between buckets; the S3 service must do it. Each replica needs an
explicit region, other than the main one, and only one replica per region. On the page of an existing storage, "Active
region: {region} (main / replica)" says which bucket the instance that answered uses.

### Group storage {#group}

A group spreads files over several member storages, so that you can add room without moving anything.

#### Members {#group-members}

Choose an **Available storage** and select **Add**; order the members with the arrows. A member cannot be a group, the
storage of a repository, a member of another group, or a storage being used by a repository move: "No storage can
join: …" when none is left.

#### Spread rule {#group-spread-rule}

- **Rotate**: each new file goes to the next member, in turn.
- **First writable**: each new file goes to the first member, in the list order, that accepts files.

Reading finds a file in whichever member holds it; deleting removes it from every member that has it. When no member can
take a new file: "No member of group {name} can take new files."

![A group storage with three members: with Rotate, new files go to each member in turn; with First writable, they go to the first member that accepts files, and to the next one once it is full.](../animations/storage-group-spread.svg)

### Usage alert {#usage-alert}

Tick **On** ("Warn when the storage goes past a limit"), choose the **Limit kind** and the **Limit (MB)**:

- **Used space**: warn when the storage holds more than the limit.
- **Free space**: warn when less than the limit is left on its volume. File storage only.

The alert never refuses a file. Every minute, each instance checks the limit; past it, it writes a warning to its log
("Storage {name} uses {used}; its limit is {limit}." or "Storage {name} must keep {limit} free; {free} left.") and the
health check **Storage usage alerts** on the [Status](../support/status.md) screen needs attention.

## Change a storage {#blob-store-edit}

Click a storage in the list. The page "Edit {name}" shows its settings, without Kind and Name.

![The page of a group storage: its members and spread rule.](../images/storage/blob-stores/blob-store-edit.png)

"Saving pauses this storage for a moment. Wrong settings can leave it unusable." **Save** asks "Save storage settings?":
the storage pauses briefly while the new settings apply. **Files are not moved**: if you change the path, the bucket or
the prefix, the files written under the old settings are no longer reachable. If the storage cannot start with the new
settings, Hangar puts the previous ones back: "The storage could not start with the new settings; the previous settings
are back."

Without `blobstores:update`, the page is read-only: "You are not allowed to change this page. Ask an administrator for
access."

### Delete {#blob-store-delete}

**Delete** removes the storage with its settings and usage figures, after "Delete storage?". **Files already written are
not erased**: remove them yourself if you need the space.

The button is disabled, with the reason, when:

- the storage is used: "Used by {n} repositories and {n} storage groups." Move the repositories first (task
  "Repository - change storage") and take the storage out of its group;
- "A repository move is using this storage.";
- you lack `blobstores:delete`.

A storage cannot be deleted while Hangar is in read-only mode.

### Convert to group {#blob-store-convert}

Turns a storage into a group without moving any file, to add room later. "Converting to a group storage cannot be
reversed."

**New name for the current storage**: "The current storage keeps its files under this new name". The group takes the old
name, so repositories keep working unchanged; the renamed storage is its only member, with the spread rule First
writable. Then add a second member to the group.

Only a running storage that accepts files, belongs to no group and has no repository move under way can become a
group. Needs `blobstores:update`.

## Storage tasks {#storage-tasks}

Create them in Operations > [Tasks](../system/tasks.md).

| Task | Settings | What it does |
|---|---|---|
| Storage - purge deleted files | **Storage** (or all), **Keep deleted files for (days)** (0 by default) | Erases the files of deleted components, after the given number of days, and gives the space back. Schedule it regularly. |
| Storage - delete temporary files | **Storage**, **Older than (days)** | Removes the temporary files of the storage older than the given number of days. |
| Repair - recount storage usage | **Storages to recount** | Counts again the files and the space used, when the figures of the list look wrong. |
| Storage - remove a group member | **Group**, **Member to remove** | Stops writing to the member, moves its files to the other members, then removes it from the group. |
| Repository - change storage | **Repository**, **Target storage** | Moves the files of a repository to another storage, then switches the repository to it. |

## Custom S3 regions {#custom-s3-regions}

The **Custom S3 regions** capability (Operations > Server settings > [Capabilities](../system/capabilities.md), group
Storage) replaces the list of regions offered in the Region fields. **Regions**: "Comma-separated list of regions offered
for S3 storage", for example `eu-west-1,eu-central-1`. Useful with a self-hosted S3 service that has its own region
names.

## Through the API {#api}

| Operation | Use |
|---|---|
| `GET /api/v1/storages` | List the storages with their usage. |
| `POST /api/v1/storages`, `GET`, `PUT`, `DELETE /api/v1/storages/{name}` | Create, read, change, delete. |
| `GET /api/v1/storages/{name}/usage-alert` | Whether the storage is past its usage alert. |
| `POST /api/v1/storages/{name}/convert-to-group` | Convert to a group. |
| `POST /api/v1/storage-connection-tests` | Try S3 settings without saving them. |

The limit of a usage alert is given in bytes in the API, in MB on the screen. See [Using the API](../reference/api.md).
