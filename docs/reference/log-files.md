---
title: Log files
summary: The log files each instance of Hangar writes, where they are, what a line looks like, and how long they are kept.
screens: []
order: 40
---

# Log files

Each instance of Hangar writes its own log files, in a folder named after the instance inside the shared data folder:
`<HANGAR_DATA_DIR>/log/<instance name>/` (`/var/lib/hangar/log/<instance>/` by default). Because the data folder is
shared, nothing is lost when an instance is replaced, and the logs of every instance can be read from any of them on the
Log files page (Operations › Logs › Log files).

The files are rotated each day at midnight: the day's file is renamed with its date and compressed (`.gz`); the
reconciliation logs are written one file per day without compression; files older than 90 days are deleted. The log of
a task run is one file per run; each instance removes those older than 30 days every night.

No log contains a password, a token or a secret.

## The files {#files}

| File | What it holds |
|---|---|
| `hangar.log` | The main log: start-up, shut-down, warnings and errors of every part of Hangar, sign-ins. Also written to the standard output of the instance (`docker logs`, `kubectl logs`). |
| `request.log` | One line per HTTP request the instance received. |
| `audit/audit.log` | The audit trail, when the capability "Audit trail" is on: every change of configuration and security. |
| `outbound-request.log` | One line per request the instance sent to another server (remote repositories, webhooks…). |
| `cluster.log` | The work of the cluster: instances, shared configuration, locks, scheduling of the tasks run once for the cluster. |
| `reconciliation/<storage>/<date>.log` | What the repair of a storage found and did, one file per storage and per day. |
| `tasks/<task log>.log` | The log of each run of a task, shown in the Tasks page. |

## Main log {#main-log}

A line of `hangar.log` reads:

```text
2026-03-02 14:05:31,207+0100 WARN  [main] backend-1 alice com.example.Component - The message
```

that is: date and time with the offset, level, thread, **instance name**, **user** who made the request
(`*SYSTEM` for Hangar's own work, `*UNKNOWN` before the request is authenticated), the part of Hangar that wrote it,
and the message. The instance name is on every line, so that the outputs of several instances mixed together (`docker compose logs`) can still be told apart.

The level of the main log is set at start-up by `HANGAR_LOG_LEVEL` (`INFO` by default), and can be changed while
Hangar runs, part by part, on the Log levels page (Operations › Logs › Log levels).

## Request log {#request-log}

A line of `request.log` reads:

```text
203.0.113.7 - alice [02/Mar/2026:14:05:31 +0100] "GET /repository/maven-releases/com/example/demo/1.0/demo-1.0.jar HTTP/1.1" 200 - 4096 12 "Apache-Maven/3.9.9" [http-nio-8080-exec-4] backend-1
```

that is: the address of the client (as passed on by the proxy in front of Hangar), the user (`-` when not signed in),
the date, the request line, the status, the size received, the size sent in bytes, the time taken in milliseconds, the
client's `User-Agent`, the thread, and the instance name.
