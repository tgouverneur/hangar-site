---
title: Support ZIP and system information
summary: Gather the diagnostic data of an instance in one archive, and read its versions, settings and environment.
screens: [support-zip, system-information]
order: 40
---

# Support ZIP and system information

When you ask for help, the person who helps you needs to know what runs, how it is set up and what it wrote. Two
screens of Operations > Support gather this for you, instance by instance. Secrets are always left out. Nothing is sent
anywhere: you download the data and decide whom to give it to.

## Support ZIP {#support-zip}

Operations > Support > **Support ZIP** shows one card per instance of the cluster.

![The Support ZIP screen: one card per instance, with Build new ZIP.](../images/support/support-bundle/support-zip.png)

| On a card | Meaning |
|---|---|
| Running, Stopped | The state of the instance. A stopped instance cannot build an archive: "Instance stopped: no ZIP can be built". |
| Build new ZIP | Opens the choice of contents, then builds an archive **on that instance**, with its own logs, metrics and threads. |
| Building… | The archive is being built; it can take a few minutes. |
| Download ZIP of {date} | Downloads the latest archive of the instance. |
| No ZIP yet | No archive was built for this instance. |
| Name, Size, Location | The file name of the archive, its size, and where it lies on the shared data volume. |

**Build for all instances**, at the top, builds one archive on every running instance at once.

Archives are kept on the shared data volume, so they can be downloaded through any instance.

### Contents {#support-zip-contents}

"Build a support ZIP of {name}": choose what goes in. Everything is ticked by default.

| Content | What is added |
|---|---|
| System report | The [system information](#system-information) of the instance, its database information and the results of its health checks. |
| Thread dump | The state of every thread of the instance. |
| Configuration | The settings in effect (secrets masked) and an export of the configuration stored in the database. |
| Security configuration | An export of the security configuration, secrets masked. |
| Server logs | `hangar.log`, `request.log`, `outbound-request.log`, `cluster.log`. |
| Task logs | The task logs changed in the last 24 hours. |
| Audit trail | `audit/audit.log`. |
| Metrics | The metrics of the instance. |
| JMX data | The management attributes of the instance. |

### Logs of previous days {#support-zip-days}

None (default), or the logs of today and the 1, 2 or 3 previous days, from the compressed files of each day. They are
left out when they would go past a size limit.

### Size limits {#support-zip-limits}

**Cap each file at 30 MB** and **Cap the archive at 50 MB**, both on by default. A file that goes past the limit is cut
and ends with `** TRUNCATED **`; the screen then says "Some files were cut to stay within the size limits." Untick them
when the person who helps you needs whole files and your mail allows large attachments.

Select **Build support ZIP**. "Building started ({count})" confirms it; the card shows the result.

### Errors you may see {#support-zip-errors}

- "The ZIP could not be built": the reason follows, for example a full volume.
- "The server is in read-only mode; changes are refused for now.": while the cluster is read-only, an archive can only
  be built on the instance that answers your page, and archives cannot be downloaded until read-only mode is off.

### Who can use it {#support-zip-privileges}

`atlas:read` to see the screen; `atlas:create` to build an archive; `wonderland:download` to download one.

### Through the API {#support-zip-api}

`POST /api/v1/support-zips/now` builds an archive on the instance that answers and sends it back at once, for scripts:

```sh
curl -u admin-jdoe -X POST -H 'Content-Type: application/json' -d '{}' \
     -o support.zip https://hangar.example.org/api/v1/support-zips/now
```

An empty body takes the defaults: every content, no logs of previous days, both size limits. Name the contents to leave
out, for example `{"jmx": false, "archivedLogsDays": 2}`.

## System information {#system-information}

Operations > Support > **System information** shows, for the chosen **Instance**, the versions, settings and
environment of that instance, in sections:

![The System information screen of an instance, values masked.](../images/support/support-bundle/system-information.png)

| Section | Holds |
|---|---|
| `hangar-status` | Version and state of Hangar. |
| `hangar-node` | The instance: identifier, node name, cluster. |
| `hangar-configuration`, `hangar-properties` | The settings in effect. |
| `system-time` | Clock and time zone. |
| `system-properties`, `system-environment` | Properties of the Java runtime and environment variables. |
| `system-runtime` | Processors, memory, threads. |
| `system-network` | Network interfaces. |
| `system-filestores` | Disks and volumes, with free space. |

Values that look like secrets (passwords, keys, tokens) are masked. A section that could not be read says "This part
could not be read."

**Download (JSON)** saves the same information as a file.

**Who can use it**: `atlas:read`.
