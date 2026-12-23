---
title: Database
summary: The PostgreSQL database Hangar keeps its data in, how to see its connection settings and what to know before an upgrade or a backup.
screens: [data-store]
order: 20
---

# Database

Everything except the repository files lives in one PostgreSQL database shared by every instance: configuration, users
and roles, the list of components and files, tasks, the state of the cluster.

## Database screen {#data-store}

Repositories > Storage > **Data store** shows how the instances connect to the database. It is read-only.

![The Database screen: connection settings, read-only.](../images/storage/database/data-store.png)

| Field | Meaning |
|---|---|
| Connection address | The JDBC address of the database, for example `jdbc:postgresql://db.example.org:5432/hangar`. |
| User | The database account Hangar signs in with. |
| Schema | The PostgreSQL schema of Hangar's tables; "Not set" for the default one. |
| Maximum connections | The size of the connection pool of each instance. |
| Extra settings | Other connection settings given by the deployment, or "None". |

The password is never shown.

"These settings come from the deployment configuration: change them there, then restart the instances." On a VM, that
is the configuration of the installer; on Kubernetes, the values of the chart.

If the screen says "Could not load the database settings.", the instance could not read them; try again, then look at
its log.

**Who can use it**: every privilege (`*`).

## Upgrades and the database {#migrations}

When a new version of Hangar starts, it upgrades the tables of the database by itself, before serving. When several
instances start together, one of them does it while the others wait, then they all start on the upgraded database. You
have nothing to run.

An instance refuses to start on a database that a **newer** version of Hangar has already upgraded: "The database was
written by a newer Hangar version." Never start an older version on it; to go back, restore the backup taken before the
upgrade.

The one-click [update](../system/updates.md#one-click-update) of a VM backs up the database first and puts it back if
the upgrade fails.

## Backups {#backups}

Back up the database and the storages together, so that the list of files and the files match:

1. Turn on [read-only mode](../system/read-only-mode.md).
2. Back up the database (`pg_dump`, or the snapshots of your database service) and the storages (the shared folder, or
   the S3 buckets).
3. Turn off read-only mode.

Keep a copy of the **encryption key** with the backups: without it, a restored database cannot read the passwords and
secrets it holds. After a restore, if files and records do not match, run the [repair plan](../system/tasks.md#repair-plans)
tasks.

## While Hangar is read-only {#read-only}

In read-only mode, Hangar refuses every change to the database, from the screens, the API, the clients and the tasks
alike, except what it needs to keep running: sessions, locks, the state of instances and tasks, health checks and usage
figures.
