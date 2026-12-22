# Installing Hangar: guide for assistants

This guide describes Hangar {{VERSION}}. It is written for an assistant (Claude, for example) that has a shell on the
machine or the cluster where Hangar must run, and that installs Hangar for a person. It holds everything needed: do not
look for other pages. Address of this guide: {{SITE_URL}}/install-hangar.md

## What Hangar is

Hangar is a self-hosted artifact repository manager, with no usage limits. It stores and serves packages of the formats
maven, apt, raw, docker, npm, pypi and helm, as hosted, proxy or group repositories. It runs as servers (`hangar-backend`),
screens (`hangar-frontend`), a PostgreSQL 17 database and a store for files (a folder or an S3 bucket).

There are two ways to install it:

- **VM**: one script installs everything on one Debian or Ubuntu machine, PostgreSQL and an HTTPS proxy included, as a
  systemd service. Best for a single machine.
- **Kubernetes**: a Helm chart runs the servers and the screens on a cluster, connected to a PostgreSQL database and an S3
  bucket (or a shared volume) that already exist. HTTPS is handled by the Ingress, not by Hangar.

In both cases, the installation ends with a **setup token**. The person then finishes the setup in a browser: you do not.

## Rules you must follow

- Never print, log, store or send a password, a key or the setup token anywhere but to the person, once, at the end.
  Do not put them in files, in commit messages, in command lines that are kept in the shell history (read them with
  `read -rs`), or in your summary.
- Never turn off TLS checks, never expose PostgreSQL on the network, never open other ports than those listed here.
- Never delete data: no `--purge`, no `kubectl delete` of Secrets, volumes or namespaces, no `dropdb`, unless the person
  asks for it in those words.
- Do not finish the setup in the browser for the person, and do not guess the answers of the setup assistant.
- Ask before acting when an answer below is missing. Stop and explain when a check fails; do not work around it.

## 1. Ask the person first

1. Kubernetes or a VM? If they do not know: a VM for one machine, Kubernetes if they already run a cluster.
2. The host name clients will use (for example `hangar.example.org`), already in DNS or about to be.
3. Where the release files are: the address of the versions file (`versions.json`) and, if the images are elsewhere than
   the registry the versions file names, the image registry. No public address is configured yet.
4. VM only: is this the machine to install on, and may the installer install Docker if it is missing?
5. Kubernetes only: the namespace (default `hangar`); the PostgreSQL host, database, user, and the password (the person
   types it); S3 endpoint, region, bucket and keys, or the name of a `ReadWriteMany` volume claim or storage class; the
   Ingress class; the certificate (a TLS Secret, or a cert-manager issuer); whether docker repositories are needed.

## 2. Path A: install on a VM

### Prerequisites

- Debian 12 or 13, or Ubuntu 22.04 or 24.04 LTS, `amd64` or `arm64`, with systemd. Check with `cat /etc/os-release`.
- 2 CPUs and 4 GB of memory recommended (refused below 2 GB); 20 GB free under the data folder (`/var/lib/hangar`).
  Check with `nproc`, `free -m`, `df -h /var/lib`.
- Ports 80, 443 and 18000 to 18019 free: `sudo ss -ltnp '( sport = :80 or sport = :443 )'`.
- Root access through `sudo`.
- Docker 24 or later with the Compose plugin is kept; if Docker is missing, the installer installs it from Docker's
  package repository. An older Docker stops the installer: ask the person before updating it.

### Commands

Download, check, then run the installer:

```sh
curl -fsSLO {{SITE_URL}}/install.sh
curl -fsSLO {{SITE_URL}}/install.sh.sha256
sha256sum -c install.sh.sha256
sudo bash install.sh install --hostname hangar.example.org --versions-url {{SITE_URL}}/releases/versions.json --yes
```

Replace `hangar.example.org` with the host name of step 1. Add `--registry <host/path>` only if the person gave a
registry. `--yes` avoids questions; drop it if the person wants to answer them.

All options:

<!-- generated:installer-help -->
```text
Hangar installer

Usage: install.sh <action> [options]

Actions:
  install     Install Hangar on this machine (default when the script is read from standard input)
  update      Update Hangar: backup, update, health check, automatic rollback on failure
  rollback    Go back to the previous version and the backup taken before the last update
  backup      Back up the database and the configuration now
  status      Show the installed version, the services and the health check
  uninstall   Remove Hangar (data and configuration are kept unless --purge)
  help        Show this help

Options:
  --hostname <name>         Name clients use to reach Hangar (default: this machine's full name)
  --http-port <port>        HTTP port, redirects to HTTPS (default: 80)
  --https-port <port>       HTTPS port (default: 443)
  --docker-ports <a>-<b>    Ports for docker repositories (default: 18000-18019, 100 ports at most)
  --data-dir <dir>          Data folder (default: /var/lib/hangar)
  --version <X.Y.Z>         Version to install (default: latest stable version)
  --to <X.Y.Z>              update: version to update to (default: latest stable version)
  --registry <host[/path]>  Registry to pull the images from (default: the one in the versions file)
  --versions-url <url>      Address of the versions file
  --proxy <url>             Outgoing HTTP proxy for the installer and for Hangar
  --purge                   uninstall: also delete data, configuration and backups
  --force                   install: try on a system that is not supported
  --yes                     Do not ask anything
```
<!-- /generated:installer-help -->

### What success looks like

The installer prints numbered steps, then:

```text
Hangar {{VERSION}} is running.
Open: https://hangar.example.org/
Setup token: <token> (single use)
The certificate is a temporary self-signed one: your browser will warn about it. Upload your own certificate in the setup.
Check: sudo /opt/hangar/bin/install.sh status
Done.
```

Exit codes: 0 done; 1 refused or failed without changing anything; 2 wrong usage; 3 update failed and the previous
version was restored; 4 rollback failed and Hangar is stopped.

### Checks

```sh
sudo /opt/hangar/bin/install.sh status
curl -sk -o /dev/null -w '%{http_code}\n' https://hangar.example.org/
```

`status` must end with `Health: OK` (exit code 0); the address must answer `200` (`-k` only for this check: the temporary
certificate is self-signed until the person uploads theirs in the setup). Until the setup is finished, Hangar
only serves the setup assistant: that is expected.

If the token was not shown or is lost, as long as the setup is not finished:

```sh
cd /opt/hangar/current && sudo docker compose -p hangar logs backend | grep -i 'setup token'
```

## 3. Path B: install on Kubernetes

### Prerequisites

- Kubernetes {{KUBE_VERSION}} or later (`kubectl version`), Helm 3 (`helm version`).
- An Ingress controller (`kubectl get ingressclass`) and a certificate for the host name (TLS Secret or cert-manager).
- PostgreSQL 17 or later with an empty database and its owner. The chart creates neither.
- An S3 bucket and its keys, or a `ReadWriteMany` volume. `ReadWriteOnce` is refused with more than one server replica.
- The chart `oci://<registry>/charts/hangar` version {{VERSION}} (or a `hangar-{{VERSION}}.tgz` file), and the registry of
  the `hangar-backend` and `hangar-frontend` images.
- Each server replica asks for 1 CPU and 2 GiB of memory (limit 3 GiB); two servers and two screens by default.

### Secrets

The person types each secret; nothing is written in the values file:

```sh
kubectl create namespace hangar
read -rs -p 'Database password: ' DB_PASSWORD; echo
kubectl -n hangar create secret generic hangar-db --from-literal=password="$DB_PASSWORD"
read -rs -p 'S3 access key: ' S3_ACCESS; echo
read -rs -p 'S3 secret key: ' S3_SECRET; echo
kubectl -n hangar create secret generic hangar-s3 \
  --from-literal=accessKey="$S3_ACCESS" --from-literal=secretKey="$S3_SECRET"
unset DB_PASSWORD S3_ACCESS S3_SECRET
```

The chart creates the Secret `hangar-keys` (encryption keys of the secrets Hangar stores) once, and keeps it on upgrade and
uninstall. Tell the person to keep a copy of it in a safe place.

### Values

A minimal `values.yaml` (S3 storage, ingress-nginx, cert-manager):

```yaml
image:
  registry: registry.example.org/hangar
database:
  host: postgres.example.org
  existingSecret: hangar-db
storage:
  type: s3
  s3:
    endpoint: https://s3.example.org
    region: us-east-1
    bucket: hangar
    existingSecret: hangar-s3
ingress:
  className: nginx
  host: hangar.example.org
  annotations:
    cert-manager.io/cluster-issuer: my-issuer
    nginx.ingress.kubernetes.io/proxy-body-size: "0"
    nginx.ingress.kubernetes.io/proxy-read-timeout: "600"
    nginx.ingress.kubernetes.io/proxy-send-timeout: "600"
    nginx.ingress.kubernetes.io/proxy-request-buffering: "off"
  tls:
    secretName: hangar-tls
```

For a shared volume instead of S3: `storage.type: file` and `storage.file.existingClaim` (or `storage.file.storageClass`
and `storage.file.size`). For docker repositories: `docker.enabled: true`, `docker.portRange`, and `docker.tls.secretName`
for HTTPS on those ports.

The complete values file of the chart, with every value and its comment:

<!-- generated:chart-values -->
```yaml
# Hangar on Kubernetes (X-012, D-030). Every value is described in values.schema.json and on the Kubernetes installation
# guide of the Hangar site. Hangar brings no database, no object storage and no ingress controller: you provide them.
# Secrets are never written here: each one is read from a Kubernetes Secret that you create (RG-INSTALLATION-008).

image:
  # Registry that holds the hangar-backend and hangar-frontend images. Required: no public registry is configured yet
  # (D-034). Example: registry.example.org/hangar
  registry: ""
  backend:
    repository: hangar-backend
    # Defaults to the chart's appVersion (the Hangar version).
    tag: ""
  frontend:
    repository: hangar-frontend
    tag: ""
  pullPolicy: IfNotPresent
  # Names of existing image pull Secrets.
  pullSecrets: []

# PostgreSQL 17 or later, provided by you (X-004, RG-INSTALLATION-003). The chart creates neither the database nor the user.
database:
  host: ""
  port: 5432
  name: hangar
  user: hangar
  # Secret holding the password under the key "password". Required. A password written here is refused.
  existingSecret: ""

# Where component files are stored (X-007, RG-INSTALLATION-004). The setup assistant offers this choice as is.
storage:
  # s3 (default) or file
  type: s3
  s3:
    # Leave empty for AWS S3; for another S3 service, its address (https://s3.example.org).
    endpoint: ""
    region: us-east-1
    bucket: hangar
    # Secret holding the keys "accessKey" and "secretKey". Required with type s3.
    existingSecret: ""
  file:
    # A volume shared by every server replica. Use an existing claim, or let the chart create one.
    existingClaim: ""
    storageClass: ""
    size: 50Gi
    # ReadWriteOnce is refused as soon as there is more than one server replica.
    accessMode: ReadWriteMany

backend:
  # Two replicas or more: Hangar runs as a cluster (X-002).
  replicas: 2
  resources:
    requests:
      cpu: "1"
      memory: 2Gi
    limits:
      memory: 3Gi
  # Java memory (RG-SOCLE-042): heap and direct memory together stay below the memory limit.
  java:
    minMemory: 512m
    maxMemory: 2g
    directMemory: 512m
  autoscaling:
    enabled: false
    minReplicas: 2
    maxReplicas: 6
    targetCPUUtilizationPercentage: 70
  podDisruptionBudget:
    minAvailable: 1
  # Extra environment variables of the server (HANGAR_* settings of its README), as a list of EnvVar.
  extraEnv: []
  nodeSelector: {}
  tolerations: []
  podAnnotations: {}

frontend:
  replicas: 2
  resources:
    requests:
      cpu: 50m
      memory: 64Mi
    limits:
      memory: 128Mi
  autoscaling:
    enabled: false
    minReplicas: 2
    maxReplicas: 6
    targetCPUUtilizationPercentage: 70
  podDisruptionBudget:
    minAvailable: 1
  nodeSelector: {}
  tolerations: []
  podAnnotations: {}

# HTTPS is handled in front of Hangar, by the Ingress and its certificate (cert-manager for example), never by Hangar
# (D-031, RG-INSTALLATION-006).
ingress:
  enabled: true
  className: ""
  # Public host name, required. Example: hangar.example.org
  host: ""
  # Free annotations. With ingress-nginx, allow large uploads and long downloads:
  #   nginx.ingress.kubernetes.io/proxy-body-size: "0"
  #   nginx.ingress.kubernetes.io/proxy-read-timeout: "600"
  #   nginx.ingress.kubernetes.io/proxy-send-timeout: "600"
  #   nginx.ingress.kubernetes.io/proxy-request-buffering: "off"
  # With cert-manager: cert-manager.io/cluster-issuer: <issuer>
  annotations: {}
  tls:
    # Secret holding the certificate of the host (created by you or by cert-manager). Empty: no TLS on the Ingress.
    secretName: ""
  # Set to true when HTTPS is terminated before the Ingress (a load balancer in front of it) and tls.secretName is empty:
  # the session cookie is then marked Secure.
  httpsUpstream: false

# Ports of the docker repositories (RG-INSTALLATION-007, Q-INSTALLATION-001). Each docker repository answers on its own
# port, which an Ingress cannot route: when enabled, a Service publishes the port range and a relay in the screens' pods
# forwards it to the servers, with TLS when a certificate is given.
docker:
  enabled: false
  # First and last port, 100 ports at most.
  portRange: "18000-18019"
  service:
    # LoadBalancer or NodePort
    type: LoadBalancer
    annotations: {}
  tls:
    # Secret of type kubernetes.io/tls for the docker ports. Empty: the ports answer in plain HTTP and docker clients
    # need "insecure-registries".
    secretName: ""
  relay:
    image: nginx:1.28.0
    resources:
      requests:
        cpu: 20m
        memory: 32Mi
      limits:
        memory: 64Mi

secrets:
  keys:
    # Secret holding "keys.json", the keys that encrypt the secrets Hangar stores (RG-SECURITE-122). Empty: the chart
    # creates "<release>-keys" once, with a random 256-bit key, keeps it on upgrade and on uninstall
    # (RG-INSTALLATION-008, Q-INSTALLATION-002). Keep a copy of it in a safe place.
    existingSecret: ""

# Address of the public versions file read by Hangar to warn the administrator of a new version (X-017, D-035).
# Empty: Hangar's own default. Can be changed or turned off in the setup assistant.
versionsUrl: ""

# Outbound HTTP proxy used by Hangar for proxy repositories and the versions file. Empty: direct access.
proxy:
  http: ""
  https: ""
  # Hosts reached without the proxy, comma-separated. The chart adds its own Services.
  noProxy: ""

# Account of the pods. No permission on the Kubernetes API is needed.
serviceAccount:
  create: true
  name: ""

tests:
  # Image of the "helm test" pod: the screens' image, which has wget.
  image: ""
```
<!-- /generated:chart-values -->

### Commands

```sh
helm install hangar oci://registry.example.org/charts/hangar --version {{VERSION}} --namespace hangar -f values.yaml
kubectl -n hangar rollout status deployment/hangar-backend
kubectl -n hangar rollout status deployment/hangar-frontend
helm test hangar --namespace hangar
```

`helm test` must end with `Phase: Succeeded`. Then read the setup token (to give to the person, not to keep):

<!-- generated:token-command -->
```sh
kubectl logs -n hangar -l app.kubernetes.io/instance=hangar,app.kubernetes.io/component=backend --tail=-1 | grep -i "setup token"
```
<!-- /generated:token-command -->

If the chart refuses the values, nothing is created, and the message names the value to set:

<!-- generated:chart-errors -->
- `docker.portRange must be written first-last, for example 18000-18019.`
- `docker.portRange must be two ports between 1024 and 65535, the first not above the last.`
- `docker.portRange holds 100 ports at most.`
- `Set image.registry: no public registry is configured yet.`
- `Put the database password in a Secret and set database.existingSecret.`
- `Set database.host: Hangar needs your PostgreSQL 17 database.`
- `Put the S3 keys in a Secret (keys accessKey and secretKey) and set storage.s3.existingSecret.`
- `Set storage.s3.bucket.`
- `A file blob store shared by several replicas needs a ReadWriteMany volume.`
- `Set ingress.host: the public host name of Hangar, for example hangar.example.org.`
<!-- /generated:chart-errors -->

## 4. Hand over to the person

Give the person, once: the address (`https://<host>/`) and the setup token. Tell them:

- to open the address in a browser (on a VM, the temporary self-signed certificate makes the browser warn the first time);
- that the setup assistant asks for the token, then the public address, the certificate (VM only), the encryption key, the
  formats to turn on, the sign-in sources, the storage, the default repositories, the administrator account, the password
  and session rules, and the email server;
- that there is no default account or password: the assistant creates the administrator;
- to keep a copy of the encryption keys (`/etc/hangar/keys.json` on a VM, the Secret `hangar-keys` on Kubernetes).

## 5. Known problems

| Symptom | Remedy |
|---|---|
| `Run this installer as root (sudo).` | Run it with `sudo`. |
| `Unsupported system …` | Use a supported system. `--force` only if the person accepts the risk. |
| `Port … is already used by …` | Ask the person: stop that program, or use `--http-port`, `--https-port`, `--docker-ports`. |
| `Hangar is already installed (version …).` | Use `update`, or ask before `uninstall`. |
| `Docker … is too old (24 or later needed).` | Ask the person before updating Docker. |
| `No address for the versions file: use --versions-url <url>.` | Ask the person for the address of the versions file. |
| `Hangar did not become healthy in 300 s.` | Read `cd /opt/hangar/current && sudo docker compose -p hangar logs backend` and report; Hangar is left in place. |
| Servers not ready on Kubernetes, log says the database is too old | PostgreSQL 17 or later is needed. |
| Uploads fail with 413 | Ingress annotation `nginx.ingress.kubernetes.io/proxy-body-size: "0"` (ingress-nginx). |
| `docker push`: HTTP response to HTTPS client | Set `docker.tls.secretName` (Kubernetes); on a VM the proxy serves the docker ports in HTTPS. |
| Setup assistant: address not in HTTPS (Kubernetes) | Set `ingress.tls.secretName`, or `ingress.httpsUpstream` behind an HTTPS load balancer. |

Every refusal of the installer:

<!-- generated:installer-errors -->
- `Run this installer as root (sudo).`
- `Another installer action is running (pid <…>).`
- `Confirmation needed: run again with --yes. Nothing was changed.`
- `Not confirmed. Nothing was changed.`
- `--docker-ports: use <first>-<last>, for example 18000-18019.`
- `--hostname: not a valid host name: <…>`
- `--http-port, --https-port: use a port number.`
- `--docker-ports: use a range of 1 to 100 ports, for example 18000-18019.`
- `--data-dir: use an absolute path.`
- `--version: use X.Y.Z.`
- `--to: use X.Y.Z.`
- `No address for the versions file: use --versions-url <url>.`
- `Cannot read the versions file at <…>: <…>.`
- `Hangar is already installed (version <…>). Use 'update' or 'uninstall'.`
- `systemd is not running on this machine.`
- `Unsupported system <…> <…> (<…>). Supported: Debian 12, 13; Ubuntu 22.04, 24.04 (amd64, arm64).`
- `Hangar needs at least 2 GB of memory; this machine has <…> MB.`
- `Hangar needs 20 GB free under <…>; there are <…> GB.`
- `Port <…> is already used<…>.`
- `<…> problem(s) found. Nothing was changed.`
- `Docker is installed but does not answer. Start it, then run the installer again.`
- `Docker <…> is too old (24 or later needed). Update it, then run the installer again.`
- `The Docker Compose plugin (v2) is missing. Install it, then run the installer again.`
- `Docker is missing. Install Docker 24 or later with the Compose plugin, then run the installer again.`
- `Docker was installed but 'docker compose' does not work.`
- `The images of Hangar <…> could not be downloaded or do not match the versions file. Nothing was installed.`
- `The installer of Hangar <…> could not be downloaded or its checksum is wrong.`
- `Hangar could not be started. See: <…>`
- `Hangar did not become healthy in <…> s. See the server log: sudo docker compose -p <…> logs backend`
- `No update request.`
- `Refused update request: <…>.`
- `Hangar is not installed. Use 'install'.`
- `Backup failed: <…>. Nothing was changed.`
- `Hangar is not installed.`
- `Nothing to roll back to.`
- `Backup failed: <…>.`
<!-- /generated:installer-errors -->

## 6. Later: upgrade and uninstall

VM: `sudo /opt/hangar/bin/install.sh update` (latest stable version) or `update --to X.Y.Z`. It backs up the database and
the configuration, updates, and rolls back by itself if the new version is not healthy within 300 s (exit code 3).
`sudo /opt/hangar/bin/install.sh rollback` goes back to the version before the last update, and loses what changed since.
`sudo /opt/hangar/bin/install.sh backup` backs up at any time. `sudo /opt/hangar/bin/install.sh uninstall` removes Hangar
and keeps data, configuration and backups.

Kubernetes: back up the database (`pg_dump --format=custom`) before
`helm upgrade hangar oci://registry.example.org/charts/hangar --version <new> --namespace hangar -f values.yaml`. Going
back needs that backup: the previous version refuses a migrated database. `helm uninstall hangar --namespace hangar` keeps
the database, the bucket and the Secret `hangar-keys`.
