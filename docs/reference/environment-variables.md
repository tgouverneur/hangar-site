---
title: Environment variables
summary: The settings of the Hangar server, given as HANGAR_* environment variables, with their default values.
screens: []
order: 30
---

# Environment variables

The server of Hangar reads its settings from environment variables named `HANGAR_*`, once, when it starts. Change a
value and restart the instances for it to apply. Every instance of a cluster must receive the same values, except
`HANGAR_NOEUD`.

The VM installer and the Kubernetes chart set the variables you need; change them through their own options (see
[Install on a VM](../install/vm.md) and [Install on Kubernetes](../install/kubernetes.md#values)). This page is for
operators who need to know what a variable does, or who run Hangar in another way.

A value can refer to another variable: `HANGAR_STORAGE_DIR=${HANGAR_DATA_DIR}/blobs`. At start-up, each instance writes
the settings it uses to its log; a secret (a password, a key) is shown as `(set)` or `(empty)`, never with its value. A required
setting that is missing stops the start: "Required setting is missing: *name*".

Settings that Hangar no longer uses are ignored, and those of the setup are described with the setup assistant.

## Server {#server}

| Variable | Default | What it does |
|---|---|---|
| `HANGAR_PORT` | `8080` | The port each instance listens on, inside the installation (behind the proxy). |
| `HANGAR_CONTEXT_PATH` | `/` | The path under which the whole application is served, if Hangar shares a host name with other applications. |
| `HANGAR_DATA_DIR` | `/var/lib/hangar` | The data folder, **shared by every instance** of a cluster: logs, the generated encryption key, file storage by default. |
| `HANGAR_TMP_DIR` | the system's temporary folder, `/hangar` | A temporary folder, **local** to each instance. |
| `HANGAR_NOEUD` | the host name of the machine or container | The name of the instance, written in its logs and its measures, and the name of its log folder. Must differ between instances. |
| `HANGAR_HTTP_MAX_THREADS` | `400` | How many requests an instance serves at the same time at most. |
| `HANGAR_HTTP_IDLE_TIMEOUT` | `30000ms` | How long an idle connection is kept open. |
| `HANGAR_SHUTDOWN_TIMEOUT` | `30s` | When an instance stops, how long requests in progress may take to finish before they are cut. |
| `HANGAR_DEPLOYMENT_MODE` | `compose` | How Hangar is deployed: `vm` (set by the VM installer), `kubernetes` (set by the Helm chart) or `compose`. It decides whether the [setup wizard](../install/setup-wizard.md) offers the HTTPS certificate step and whether Hangar can update itself in one click ([One-click update on a VM](../system/updates.md#one-click-update)). Any other value stops the start: "HANGAR_DEPLOYMENT_MODE must be one of: vm, kubernetes, compose." Shown in the system information of each instance. |
| `HANGAR_SETUP_TOKEN` | (empty: generated) | The one-time token the [setup wizard](../install/setup-wizard.md#token) asks for, 32 characters at least (a shorter one stops the start). Empty: Hangar generates one and writes it to its log at start-up. Not used once the setup is finished. |
| `HANGAR_BASE_URL_FORCE` | `false` | Initial state of the fixed public address ([Public address](../system/base-url.md)). |
| `HANGAR_LIFECYCLE_STARTUP_PHASE` | (empty) | Stops the start-up at a phase, to investigate a problem: `KERNEL`, `STORAGE`, `RESTORE`, `UPGRADE`, `SCHEMAS`, `EVENTS`, `SECURITY`, `SERVICES`, `REPOSITORIES`, `CAPABILITIES`, `TASKS`. Empty: every phase. See [The server](server.md#startup). |
| `HANGAR_STARTUP_TASK_DELAY_SECONDS` | `0` | Waits this many seconds before starting the scheduled tasks after a start. |
| `HANGAR_HTTP_DENY_FRAME` | `true` | `true`: no page of Hangar may be shown inside a frame of another page (`X-Frame-Options: DENY`). `false`: only pages of the same site may (`SAMEORIGIN`). |
| `HANGAR_HTTP_SERVER_HEADER` | `true` | `true`: answers carry `Server: Hangar/<version>` (not given to visitors who have not signed in while guest access is off). `false`: never. |
| `HANGAR_HTTP_BUFFER_SIZE` | `0` | Size of the buffer used to send a file; `0` lets the server choose. |

## Database {#database}

| Variable | Default | What it does |
|---|---|---|
| `HANGAR_DB_URL` | (required) | The JDBC address of the PostgreSQL database, for example `jdbc:postgresql://db.example.org:5432/hangar`. |
| `HANGAR_DB_USER` | `hangar` | The database account. |
| `HANGAR_DB_PASSWORD` | (empty) | Its password. |
| `HANGAR_DB_CONNECTION_TIMEOUT` | `10000` | How long, in milliseconds, a request waits for a database connection before failing. |

Hangar creates and upgrades its tables itself, once for the whole cluster, and refuses to start on a database of another
version than its own.

## Storage {#storage}

Where the files of the components are kept (see the Storage section).

| Variable | Default | What it does |
|---|---|---|
| `HANGAR_STORAGE_TYPE` | `fichier` | `fichier`: a folder shared by every instance; `s3`: an S3 bucket. |
| `HANGAR_STORAGE_DIR` | `${HANGAR_DATA_DIR}/blobs` | The folder, for `fichier`. |
| `HANGAR_S3_ENDPOINT` | (empty) | The address of the S3 service, for `s3`. |
| `HANGAR_S3_REGION` | `us-east-1` | Its region. |
| `HANGAR_S3_BUCKET` | `hangar` | The bucket. |
| `HANGAR_S3_ACCESS_KEY`, `HANGAR_S3_SECRET_KEY` | (empty) | The credentials. |

## Security {#security}

| Variable | Default | What it does |
|---|---|---|
| `HANGAR_SECRETS_KEY_FILE` | (empty) | The key file that encrypts stored secrets ([Encryption keys](../security/encryption-keys.md)). Empty: Hangar creates its own key in the data folder. |
| `HANGAR_COOKIE_SECURE` | `false` | `true`: the session cookie is only sent over HTTPS. Set it when Hangar is reached over HTTPS. |
| `HANGAR_PASSWORD_POLICY` | (empty) | A regular expression every new password of a local user must contain ([Password policy](../security/sessions-and-passwords.md#password-policy)). |
| `HANGAR_PASSWORD_POLICY_MESSAGE` | (empty) | The message shown when a password does not meet the policy. |
| `HANGAR_LDAP_CACHE_TTL` | `2m` | How long Hangar keeps what it read about a directory user before reading it again ([LDAP](../security/ldap.md)). |
| `HANGAR_CONFIRMATION_TICKET_TTL` | `20s` | How long a password confirmation stays valid ([Confirm your password](../using/working-in-hangar.md#confirm-password)). |

## Outbound connections {#outbound}

| Variable | Default | What it does |
|---|---|---|
| `HANGAR_PROXY_ALLOW_PRIVATE_NETWORKS` | `true` | `false`: remote addresses of proxy repositories and S3 storages may not point to a private or local network ([Permitted remote hosts](../system/remote-hosts.md#private-networks)). |
| `HANGAR_PROXY_PRIVATE_NETWORKS_ALLOWED_IPS` | (empty) | With the above: addresses still allowed, separated by commas. |
| `HANGAR_PROXY_PRIVATE_NETWORKS_ALLOWED_DOMAINS` | (empty) | With the above: host names still allowed, separated by commas. |
| `HANGAR_PROXY_PRIVATE_NETWORKS_CACHE_SIZE` | `1000` | How many host checks are remembered. |
| `HANGAR_PROXY_PRIVATE_NETWORKS_CACHE_EXPIRATION` | `10m` | For how long. |
| `HANGAR_PROXY_REMOTE_HOSTS_FILE` | (empty) | A file where each instance writes the hosts added to the permitted remote hosts, one per line, for an outbound proxy of the installation to read. Empty: not written. |
| `HANGAR_UPDATES_DEFAULT_URL` | `https://hangar.espix.net/releases/versions.json` | The default address of the [version file](../system/updates.md#version-file), offered by the setup wizard and the Updates screen. The VM installer sets it to the versions file it was installed from (`--versions-url`); the Helm chart to `versionsUrl` when set. Empty: no default address. |

## Logs and screens {#logs}

| Variable | Default | What it does |
|---|---|---|
| `HANGAR_LOG_LEVEL` | `INFO` | The level of the main log: `ERROR`, `WARN`, `INFO`, `DEBUG`, `TRACE`. Levels can also be changed while Hangar runs (Operations › Logs › Log levels). |
| `HANGAR_LOG_DRY_RUN_PREFIX` | `[dry run] ` | The prefix of the log messages of a task that runs without changing anything. |
| `HANGAR_UI_LOG_RECORDING` | `false` | `true`: messages the screens send are written to the server's log. |
| `HANGAR_HEALTHCHECK_INTERVAL` | `15s` | How often each instance runs its health checks (the System health indicator of the header). |

See [Log files](log-files.md) for where the logs are written.

## Checksums {#checksums}

| Variable | Default | What it does |
|---|---|---|
| `HANGAR_HASHING_PARALLELISM` | `true` | Computes the checksums of an uploaded file in parallel. |
| `HANGAR_HASHING_THRESHOLD` | `-1` | Above this many waiting computations, the next ones run one after the other; `-1`: no threshold. |
| `HANGAR_CHECKSUMS_BUFFER_SIZE` | `32768` | Size, in bytes, of the buffer the checksum tasks read files with; at least 4096 is used. It must be positive ("Checksum buffer size must be positive: *n*"). |

## Other parts of Hangar {#other}

The settings of repositories, formats, tasks and webhooks are described with those parts of Hangar.
