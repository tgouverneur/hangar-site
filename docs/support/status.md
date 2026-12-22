---
title: Status
summary: The health checks of every instance, and the probes that load balancers and Kubernetes use.
screens: [status]
order: 10
---

# Status

## Status screen {#status}

Operations > **Status** shows one card per instance of the cluster, then the checks of the instance you select.

![The Status screen: one card per instance, and the health checks of the selected one.](../images/support/status/status.png)

### Instance cards {#status-instances}

| Field | Meaning |
|---|---|
| Name | The instance. Select it to see its checks below. |
| Healthy | Every check of the instance passes. |
| {n} checks need attention | Some checks do not pass: select the instance to see which. |
| No result yet | The instance has not published any result yet (it is starting). |
| Unreachable | The instance has not published a result for more than 3 heartbeats: it is stopped, or cannot reach the database. |
| Instance ID, State | Its identifier; Running or Stopped, and "This instance" for the one that answered your page. |
| Last result | When it last published its checks, or "Never". |

Each instance runs its checks at most every 60 seconds and publishes the result for the others. **Check again** reads the
latest results again; for the instance that answered your page, the checks run anew.

### Checks of an instance {#status-checks}

"Checks of {name}" lists every check with its result in words: **Healthy** or **Attention**, the message of the check,
and the error when the check itself failed. "Results of {time}" says when they ran. When there is none: "No health check
result for this instance."

**Who can use it**: `metrics:read`.

## The checks {#checks}

| Check | Healthy when | What to do on Attention |
|---|---|---|
| Thread deadlocks | No threads of the instance block each other. | Build a [support ZIP](support-bundle.md) with a thread dump, then restart the instance. |
| Encryption key | Always: "Secrets are encrypted with key {id}." Hangar does not start without a key. | — |
| Re-encryption | All secrets use the same key: "All secrets use the same key." | "Secrets use more than one key: run the re-encryption task." Re-encrypt the secrets with the active key; while it runs, the check says "Re-encryption running; see the task log." |
| Processors | The instance can use at least 4 processors: "This instance can use {n} processors." | Give the instance more processors ("At least 4 are recommended."). |
| Read-only mode | Read-only mode is off. | It says since when and who set it. Turn it off on the [Nodes](../system/nodes.md) screen when your work is done. |
| Initial administrator password | No initial password is in use: "No initial administrator password: the administrator account was created by the setup wizard." | On an installation made before the setup wizard existed: "The initial administrator password is still in use. Change it." |
| Storage ready | Every storage runs and accepts files. | The message lists the storages that are stopped, read-only or unreachable; see [Blob stores](../storage/blob-stores.md). |
| Storage usage alerts | No storage is over its usage alert. | The message lists the storages over their limit; free space or raise the limit. |
| File storage folders | Every file storage has its own folder. | "Each file storage needs its own folder, not inside another storage's folder. Conflicting storages: {names}" |
| Scheduler | Every task can compute its next start. | "{count} task(s) lost their frequency and must be set again: {names}." Open each task and save its frequency again. |
| Pending upgrade tasks | No upgrade work has been waiting for long. | "Upgrade tasks still pending: {kinds}. They restart after each start-up: look for failed or stuck tasks." |

Other parts of Hangar may add their own checks; each says what it looks at.

## Probes {#probes}

Two addresses answer without credentials, for load balancers, Kubernetes and monitoring. They work even before the
setup is finished.

| Address | Answers 200 when | Answers 503 when |
|---|---|---|
| `GET /api/v1/status` | The instance serves. | It is stopping: the load balancer should stop sending it requests. |
| `GET /api/v1/status/writable` | The instance accepts changes. | Hangar is in [read-only mode](../system/read-only-mode.md), or the check failed. |

```sh
curl -fsS https://hangar.example.org/api/v1/status && echo "serving"
```

The checks above can also be read by the API: `GET /api/v1/health` (every instance) and
`GET /api/v1/health/{instanceId}`, with `metrics:read`.
