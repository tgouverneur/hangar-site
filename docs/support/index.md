---
title: Monitoring and support
summary: Watch the health of Hangar, read its logs and metrics, and gather what a support case needs.
screens: []
order: 1
---

# Monitoring and support

These pages help you see whether Hangar is healthy, understand what went wrong when it is not, and give the people who
help you what they need.

| To… | Use | Page |
|---|---|---|
| See at a glance whether every instance is healthy | Operations > Status | [Status](status.md) |
| Let a load balancer or Kubernetes know whether an instance serves | `GET /api/v1/status` and `/status/writable` | [Status](status.md#probes) |
| Feed a monitoring system (Prometheus…) | `GET /api/v1/metrics/prometheus` | [Metrics](metrics.md) |
| Read what an instance wrote | Operations > Logs > Log files | [Logs](logs.md#log-files) |
| Get more detail from one part of Hangar | Operations > Logs > Log levels | [Logs](logs.md#log-levels) |
| Give everything to a support person in one file | Operations > Support > Support ZIP | [Support ZIP and system information](support-bundle.md) |
| Know who changed what | Audit trail | [Audit trail](audit.md) |

## Diagnose an incident {#diagnose}

1. Open Operations > **Status**. An instance marked "{n} checks need attention" or "Unreachable" is where to look.
   Select it to read which checks failed and why.
2. Open Operations > Logs > **Log files**, choose that instance, open `hangar.log`. **Add a marker line** before you
   reproduce the problem, so that you find the moment again.
3. If the log does not say enough, open **Log levels**, set the logger of the part involved to `DEBUG`, reproduce, then
   **Restore default level**: a verbose logger fills the disk quickly.
4. Open Operations > Support > **Support ZIP**, select **Build new ZIP** on that instance, then download it and send it
   with your support case.

Every one of these screens shows one instance at a time: in a cluster, the problem may be on an instance other than the
one that answered your page.

## Other tools for operators {#operator-tools}

These have no screen; they are for support cases and automation. All are about the instance that answers, unless they
take an instance identifier.

### Security diagnostic of a user {#security-diagnostic}

`GET /api/v1/security-diagnostic/users/{userId}` (`atlas:read`) gives, for a user of the local user source, its
details, its roles with their child roles, and every privilege they grant. Use it to understand why someone can or
cannot do something. A role or privilege that cannot be read is listed in `errors` with the reason.

### Identifier of an instance {#instance-identifier}

`DELETE /api/v1/instances/{instanceId}/identity` (`*`) erases the stored identifier of an instance; it gets a new one at
its next start; the current one stays until then.

### Lifecycle phase {#lifecycle}

`GET /api/v1/lifecycle/phase` gives the start-up phase reached by the instance that answers (`TASKS` when it is fully
started). `PUT /api/v1/lifecycle/phase` and `PUT /api/v1/lifecycle/bounce` (`*`) move it to another phase or play a phase
again: for support people, as stopping phases stops parts of the instance. The phases, in order: `OFF`, `KERNEL`,
`STORAGE`, `RESTORE`, `UPGRADE`, `SCHEMAS`, `EVENTS`, `SECURITY`, `SERVICES`, `REPOSITORIES`, `CAPABILITIES`, `TASKS`.
An unknown phase: "Unknown phase {phase}."

### JMX {#jmx}

Each instance registers its management objects in the JMX server of its Java runtime, under the domain `hangar`
(`hangar:type=<type>,instance=<node>`): lifecycle, anonymous access, storages, repositories, events. The event
inspector, off by default, writes every internal event to the log when you turn it on through JMX: for support
people only, it is very verbose. JMX is local to each
instance. A support ZIP can include these values ("JMX data").

### Deployment settings {#settings}

| Setting | Default | Effect |
|---|---|---|
| `HANGAR_NODE_NAME` | host name | The node name of the instance ([Nodes](../system/nodes.md)). |
| `hangar.support-zip.max-file-size`, `hangar.support-zip.max-zip-size` | 30 MB, 50 MB | The size limits of a [support ZIP](support-bundle.md#support-zip-limits). |
| `hangar.webhook.pool-size` | 128 | How many [webhook](../system/webhooks.md) requests an instance sends at the same time. |
| `hangar.health-check.encryption` | true | Runs the Encryption key health check. |
| `hangar.updates.default-url` | `https://hangar.espix.net/releases/versions.json` | The default address of the [version file](../system/updates.md#version-file) (`HANGAR_UPDATES_DEFAULT_URL`; the VM installer sets it to the versions file it was installed from). |
