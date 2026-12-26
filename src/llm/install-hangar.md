# Installing Hangar: guide for assistants

This guide describes Hangar {{VERSION}}. It is written for an assistant (Claude, for example) that has a shell on the
machine or the cluster where Hangar must run, and that installs Hangar for a person, or for an automation that gave it
the answers in advance. It holds everything needed: do not look for other pages. Address of this guide:
{{SITE_URL}}/install-hangar.md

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

- Never print, log, store or send a password, a key or the setup token anywhere but to the person, once, at the end (or
  to the token file named in the answers, see 1.2). Do not put them in files, in commit messages, in command lines that
  are kept in the shell history (read them with `read -rs`, or from the files named in the answers), or in your summary.
- Never turn off TLS checks (no `curl -k` except where this guide says so, no `--insecure`, no `insecure-registries`
  for the Hangar images), never expose PostgreSQL on the network, never open other ports than those listed here.
  A private certificate authority is made trusted instead (see "Private certificate authority").
- Never delete data: no `--purge`, no `kubectl delete` of Secrets, volumes or namespaces, no `dropdb`, unless the person
  asks for it in those words.
- Do not finish the setup in the browser for the person, and do not guess the answers of the setup assistant.
- Ask before acting when an answer below is missing. Stop and explain when a check fails; do not work around it.

## 1. Get the answers

### 1.1 From the person

1. Kubernetes or a VM? If they do not know: a VM for one machine, Kubernetes if they already run a cluster.
2. The host name clients will use (for example `hangar.example.org`), already in DNS or about to be.
3. Where the release files are: the address of the versions file (`versions.json`). It names the images and the chart.
   Ask for an image registry only if the one in the versions file cannot be reached from the target (see "Release
   files and registry" below). The public versions file is {{SITE_URL}}/releases/versions.json.
4. Whether the registry or the site use a private certificate authority: if so, its certificate file (PEM).
5. VM only: is this the machine to install on, and may the installer install Docker if it is missing?
6. Kubernetes only: the namespace (default `hangar`); the PostgreSQL host, port, database, user, and the password (the
   person types it); S3 endpoint, region, bucket and keys, or the name of a `ReadWriteMany` volume claim or storage
   class; the Ingress class; the certificate (a TLS Secret that exists, the certificate and key files to create it
   from, or a cert-manager issuer); whether docker repositories are needed.

### 1.2 Without a person (answers given in advance)

When you run without a person to ask (a script, a pipeline, a task with no one watching), take every answer from the
answers file named in your instructions, from environment variables with the same names, or from your instructions
themselves when they give the values in words ("install on a VM, host name hangar.example.org, versions file at …"):
match each value to its name in the table below and use it exactly as given, as if it came from the file. Never guess a
missing answer, and never take a default the table does not give: stop and report which names are missing. Secrets are never given as values: each one is the path of a file that
holds it (read it with `"$(cat "$FILE")"` inside the command that needs it; never print it).

| Name | Meaning | Needed |
|---|---|---|
| `HANGAR_INSTALL_TARGET` | `vm` or `kubernetes` | always |
| `HANGAR_INSTALL_HOSTNAME` | host name clients use | always |
| `HANGAR_INSTALL_VERSIONS_URL` | address of `versions.json` | always |
| `HANGAR_INSTALL_REGISTRY` | image registry, `<host[:port]>/<path>` (see below) | only to replace the one in the versions file |
| `HANGAR_INSTALL_CHART` | chart address, `oci://<host[:port]>/<path>/hangar` (see below) | Kubernetes, only to replace `chart.reference` of the versions file (the chart is not where the images are) |
| `HANGAR_INSTALL_CA_FILE` | private certificate authority of the registry and the site (PEM file) | if they use one |
| `HANGAR_INSTALL_TOKEN_FILE` | file where you write the setup token (mode 0600), instead of showing it | without a person |
| `HANGAR_INSTALL_ALLOW_DOCKER` | `yes`: the installer may install Docker | VM |
| `HANGAR_INSTALL_TIMEOUT` | seconds to wait for Hangar to be healthy (default 1800; 3600 on a slow or emulated machine) | VM, optional |
| `HANGAR_INSTALL_NAMESPACE` | namespace (default `hangar`) | Kubernetes |
| `HANGAR_INSTALL_DB_HOST`, `_DB_PORT`, `_DB_NAME`, `_DB_USER` | PostgreSQL (port 5432, database and user `hangar` by default) | Kubernetes |
| `HANGAR_INSTALL_DB_PASSWORD_FILE` | file holding the database password | Kubernetes |
| `HANGAR_INSTALL_STORAGE` | `s3` (default) or `file` | Kubernetes |
| `HANGAR_INSTALL_S3_ENDPOINT`, `_S3_REGION`, `_S3_BUCKET` | S3 service | Kubernetes, `s3` |
| `HANGAR_INSTALL_S3_ACCESS_KEY_FILE`, `_S3_SECRET_KEY_FILE` | files holding the S3 keys | Kubernetes, `s3` |
| `HANGAR_INSTALL_FILE_CLAIM` or `_FILE_STORAGE_CLASS` | shared volume | Kubernetes, `file` |
| `HANGAR_INSTALL_INGRESS_CLASS` | Ingress class | Kubernetes |
| `HANGAR_INSTALL_TLS_SECRET`, or `_TLS_CERT_FILE` and `_TLS_KEY_FILE`, or `_CLUSTER_ISSUER` | certificate of the host | Kubernetes |
| `HANGAR_INSTALL_DOCKER` | `yes`: publish the docker repository ports | Kubernetes, optional |

The answers file has one `NAME=value` per line. Read it without running it:

```sh
while IFS='=' read -r name value; do
  case "$name" in HANGAR_INSTALL_[A-Z_]*) export "$name=$value" ;; esac
done < answers.env
```

At the end, without a person: write the token to `HANGAR_INSTALL_TOKEN_FILE` (`umask 077` first) and report the address
and that file's path. If no token file is given, report the command that shows the token (`sudo /opt/hangar/bin/install.sh
token` on a VM, the `kubectl logs` command of "Read the setup token" on Kubernetes), never the token itself.

**The VM installer prints the setup token on its standard output when it succeeds** (`Setup token: <token> (single
use)`). Do not send that output to a file that is kept, a log, or a pipeline's console: run it on a terminal, or keep
only the lines you need, for example (without a person, writing the token file):

```sh
( umask 077; sudo bash install.sh install --hostname "$HANGAR_INSTALL_HOSTNAME" \
    --versions-url "$HANGAR_INSTALL_VERSIONS_URL" --yes > /tmp/hangar-install.out 2>&1; echo "exit code $?" )
sed -n 's/^Setup token: \([^ ]*\) .*/\1/p' /tmp/hangar-install.out > "$HANGAR_INSTALL_TOKEN_FILE"
grep -v '^Setup token:' /tmp/hangar-install.out; rm -f /tmp/hangar-install.out
```

If the token line is missing (exit code 5, or the token was not in the server log yet), write the token file later
with `sudo /opt/hangar/bin/install.sh token | sed -n 's/^Setup token: \([^ ]*\) .*/\1/p'`, which also prints the
token on its standard output only.

## 2. Release files and registry

The versions file lists each release with the address of its images and of its chart, for both paths (VM and
Kubernetes). Its address is the one the person (or the answers) gave; this site serves one at
{{SITE_URL}}/releases/versions.json. Read it before installing:

```sh
curl -fsS "$VERSIONS_URL" -o versions.json
python3 -c 'import json; d = json.load(open("versions.json")); r = next(x for x in d["releases"] if x["version"] == d["latest"])
print("version:", r["version"]); print("backend image:", r["images"]["backend"]["reference"])
print("chart:", r.get("chart", {}).get("reference"), r.get("chart", {}).get("version"))'
```

Two addresses, never mixed up:

- **The image registry**: what comes before the image name. For a backend image `registry.example.org/hangar/hangar-backend:{{VERSION}}`,
  the image registry is `registry.example.org/hangar`. This is the value of `--registry` (VM installer) and of
  `image.registry` (Helm chart): the same value, always `<host[:port]>/<path>`, without `https://` and without the image
  name. The VM and the chart pull `<registry>/hangar-backend` and `<registry>/hangar-frontend`, by tag and sha256
  digest (the chart carries the digests of its version: `image.backend.digest`, `image.frontend.digest`; set one to
  `""` only to pull by tag, a tag other than the chart's version is pulled by tag). The chart's TLS relay of the docker
  ports (`docker.relay.image`) is the official nginx image, also pinned by digest. The VM also runs
  PostgreSQL and nginx: those are the official images of Docker Hub (`docker.io/library/postgres`,
  `docker.io/library/nginx`), pulled by the sha256 digest the versions file gives; `--registry` does not change them, so
  a VM also needs to reach Docker Hub.
- **The chart**: `chart.reference` of the versions file, for example `oci://ghcr.io/tgouverneur/charts/hangar`, used as is
  by `helm install`, with `--version` = the Hangar version.

**Check that the target reaches the registry**, the way it will pull the images:

- **VM**, before installing (Docker may not be there yet): `curl` from the VM itself.

  ```sh
  curl -sS -o /dev/null -w '%{http_code}\n' https://registry.example.org/v2/    # 200 or 401: reachable
  ```

- **Kubernetes**: pull one image through the container runtime of a node, which is what the pods do (a `curl` from a
  node does not check the runtime's own certificate settings or mirrors). Use the backend image of the versions file:

  ```sh
  # on a node (ssh), as root:
  crictl pull registry.example.org/hangar/hangar-backend:{{VERSION}}
  # on kind, from the machine that runs it, for each node of `kind get nodes --name <cluster>`:
  docker exec <node> crictl pull registry.example.org/hangar/hangar-backend:{{VERSION}}
  ```

  It must end with `Image is up to date for …`. Without shell access to the nodes, run one pod with that image
  (`kubectl run hangar-pull-check --image=<image> --restart=Never --command -- true`, then `kubectl get pod
  hangar-pull-check`: `ErrImagePull` or `ImagePullBackOff` means not reachable or not trusted; delete that pod after).

If it does not answer, or answers with a certificate error: the registry is not reachable from the target (an address
that only works on the machine that published, a firewall, a private certificate authority). Do not try other
addresses at random. Ask the person (or report, without a person) for a registry the target can reach, holding the same
images (a mirror: the images are pulled by their sha256 digest, so a copy made with `docker pull`, `docker tag` and
`docker push`, or with `skopeo copy`, keeps them valid). Then give it with `--registry` / `image.registry`.

### Private certificate authority

When the site, the registry or the Ingress use a certificate signed by a private authority, make the authority trusted
(file `ca.pem`), never turn checks off:

- **VM**: system trust, always (for `curl` and the installer):

  ```sh
  sudo cp ca.pem /usr/local/share/ca-certificates/hangar-ca.crt && sudo update-ca-certificates
  ```

  Docker (for the images) trusts the system's authorities **as they were when Docker started**. So:
  - Docker is missing and the installer installs it, or the authority was already trusted by the system before Docker
    started (for example a company authority in the machine's image): nothing more to do.
  - Docker was already running when the authority was added: either restart Docker (`sudo systemctl restart docker`,
    which restarts the containers already on the machine), or give the authority to Docker for that registry only, read
    at each pull, no restart:

    ```sh
    sudo mkdir -p /etc/docker/certs.d/registry.example.org:5000
    sudo cp ca.pem /etc/docker/certs.d/registry.example.org:5000/ca.crt
    ```

    The folder name is the registry host and port exactly as in the image address (no port if it has none).

  When unsure, the copy into `/etc/docker/certs.d` is harmless.
- **Helm** (the chart is in an OCI registry): add `--ca-file ca.pem` to `helm install`, `helm upgrade` and `helm pull`.
- **Cluster nodes** (the images): each node's container runtime must trust the authority. With containerd, on each node
  (the containerd setting `config_path` must be `/etc/containerd/certs.d`):

  ```sh
  mkdir -p /etc/containerd/certs.d/registry.example.org:5000
  cp ca.pem /etc/containerd/certs.d/registry.example.org:5000/ca.crt
  cat > /etc/containerd/certs.d/registry.example.org:5000/hosts.toml <<'EOF'
  server = "https://registry.example.org:5000"
  [host."https://registry.example.org:5000"]
    ca = "/etc/containerd/certs.d/registry.example.org:5000/ca.crt"
  EOF
  ```

  On kind, create the cluster with this in its configuration, then copy the two files into every node
  (`kind get nodes --name <cluster>`, `docker exec <node> mkdir -p …`, `docker cp`):

  ```yaml
  containerdConfigPatches:
    - |-
      [plugins."io.containerd.grpc.v1.cri".registry]
        config_path = "/etc/containerd/certs.d"
  ```

  On a managed cluster, use the provider's way to add a registry authority to the nodes; ask the person.

## 3. Path A: install on a VM

### Prerequisites

- Debian 12 or 13, or Ubuntu 22.04 or 24.04 LTS, `amd64` or `arm64`, with systemd. Check with `cat /etc/os-release`.
- 2 CPUs and 4 GB of memory recommended (refused below 2 GB); 20 GB free under the data folder (`/var/lib/hangar`).
  Check with `nproc`, `free -m`, `df -h /var/lib`. On a small or slow machine the first start takes longer: the
  installer waits up to 1800 s by default, and about 40 minutes has been seen on an emulated machine (no hardware
  virtualization, `systemd-detect-virt` says `qemu`). **On a slow or emulated machine, add `--timeout 3600`.**
- Ports 80, 443 and 18000 to 18019 free. This must print only its header line:

  ```sh
  sudo ss -ltnp '( sport = :80 or sport = :443 or ( sport >= :18000 and sport <= :18019 ) )'
  ```
- Root access through `sudo`.
- Docker 24 or later with the Compose plugin is kept; if Docker is missing, the installer installs it from Docker's
  package repository. An older Docker stops the installer: ask the person before updating it.
- The image registry is reachable from this machine (section 2).

### Commands

Download, check, then run the installer:

```sh
curl -fsSLO {{SITE_URL}}/install.sh
curl -fsSLO {{SITE_URL}}/install.sh.sha256
sha256sum -c install.sh.sha256
sudo bash install.sh install --hostname hangar.example.org --versions-url {{SITE_URL}}/releases/versions.json --yes
```

Replace `hangar.example.org` with the host name of step 1. Add `--registry <host[:port]>/<path>` only when the images
must come from another registry than the one in the versions file (section 2), and `--timeout 3600` on a slow or
emulated machine (prerequisites). `--yes` avoids questions; drop it if the person wants to answer them.

The first start can take many minutes. Follow it from a second shell:

```sh
sudo docker compose -p hangar logs -f backend
```

It is ready when the server writes `Hangar <version> (…) is up` and then the setup token line.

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
  status      Show the installed version, the services, the health check and the setup state
  token       Show the setup token again, as long as the setup is not finished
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
  --registry <host[:port]/path>
                            Where the Hangar images are: <registry>/hangar-backend and <registry>/hangar-frontend
                            (default: as in the versions file). Same value as image.registry of the Helm chart,
                            e.g. registry.example.org/hangar. PostgreSQL and nginx always come from the address
                            the versions file gives (Docker Hub for the public releases).
  --versions-url <url>      Address of the versions file
  --proxy <url>             Outgoing HTTP proxy for the installer and for Hangar
  --timeout <seconds>       How long the installation waits for Hangar to be healthy (default: 1800; kept)
  --update-timeout <seconds>
                            How long an update or a rollback waits for Hangar to be healthy; a new version that is
                            not healthy by then is rolled back (default: 600; kept)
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

The token is on the standard output: see section 1.2 before redirecting it.

Exit codes: 0 done; 1 refused or failed (the message says exactly what was left on the machine: nothing, or only
Docker); 2 wrong usage; 3 update failed and the previous version was restored; 4 rollback failed and Hangar is stopped;
5 Hangar is installed but was not healthy within the time limit: it keeps starting (next section).

Everything the installer does is written in `/var/log/hangar/installer.log` (never a password or the token). Read it
first when something fails; every failure message ends with `Installer log: /var/log/hangar/installer.log`.

### When the time limit is reached (exit code 5)

```text
Hangar <version> is installed but was not healthy after 1800 s; it keeps starting in the background.
```

This is not a failure: do not uninstall and do not run `install` again. Follow the start
(`sudo docker compose -p hangar logs -f backend`), or check every minute or two:

```sh
sudo /opt/hangar/bin/install.sh status
```

When it says `Health: OK` (exit code 0), get the token and the address:

```sh
sudo /opt/hangar/bin/install.sh token
```

If it stays `STARTING` for more than an hour, or says `NOT OK`, read `sudo docker compose -p hangar logs backend` and
`/var/log/hangar/installer.log`, and report. Next time on that machine, use `--timeout 3600`.

### What `status` says

| Line | Value | Meaning | What to do |
|---|---|---|---|
| `Service:` | `active, enabled at boot` | The systemd service `hangar.service` started the containers, and starts them at boot. It does not wait for them to be healthy: read `Health`. | Nothing. |
| `Service:` | `activating` | The service is starting the containers (a few seconds). | Run `status` again. |
| `Service:` | `failed` | The containers could not be started (shown with `Health: NOT OK`). When Hangar is running anyway, `status` (with `sudo`) starts the service again and shows `active`. | Read `sudo journalctl -u hangar.service` and the server log; report. |
| `Service:` | `inactive` | Hangar was stopped (`sudo systemctl stop hangar`). | `sudo systemctl start hangar` if the person wants it running. |
| `Health:` | `OK` (exit code 0) | The four containers are healthy and the address answers. | Go on (token, checks). |
| `Health:` | `STARTING` (exit code 1) | Nothing failed; the server is still starting (first start, slow machine). | Wait and follow the log; do not restart anything. |
| `Health:` | `NOT OK` (exit code 1) | A container is stopped, missing or unhealthy. | Read the server log; `sudo systemctl restart hangar` once, then report if it stays. |
| `Setup:` | `not finished` | Shown with `Health: OK` until the person finishes the setup. | Give the address and the token. |

Never run `install` again on a machine where Hangar is installed: `status`, `token`, `update` and `uninstall` are the
commands to use.

### Checks

```sh
sudo /opt/hangar/bin/install.sh status
curl -sk -o /dev/null -w '%{http_code}\n' https://hangar.example.org/api/v1/setup
```

`status` must say `Health: OK` (exit code 0) and, until the setup is done, `Setup: not finished`. The address must
answer `200` (`-k` only for this check: the temporary certificate is self-signed until the person uploads theirs in
the setup; use `--resolve hangar.example.org:443:127.0.0.1` on the machine itself if the name is not in DNS yet).
Until the setup is finished, Hangar only serves the setup assistant: that is expected. `GET /api/v1/setup` then answers
`"required": true` and `"deploymentMode": null`: the deployment mode (`vm`) is only shown once the setup token is
entered; it is not a fault.

**Setup token shown again** (lost, or not shown because the installer stopped at the time limit), as long as the setup
is not finished:

```sh
sudo /opt/hangar/bin/install.sh token
```

It reads the token in the server log and shows it on the terminal only. After the setup, it answers that there is no
token any more.

## 4. Path B: install on Kubernetes

### Prerequisites

- Kubernetes {{KUBE_VERSION}} or later (`kubectl version`), Helm 3 (`helm version`).
- An Ingress controller (`kubectl get ingressclass`) and a certificate for the host name (TLS Secret or cert-manager).
- PostgreSQL 17 or later with an empty database and its owner. The chart creates neither.
- An S3 bucket and its keys, or a `ReadWriteMany` volume. `ReadWriteOnce` is refused with more than one server replica.
  S3: any S3-compatible service. Requests use path-style addresses (`<endpoint>/<bucket>/<key>`), which MinIO accepts;
  the endpoint may be `https://…`, or `http://…` for a service inside the cluster (MinIO, for example; the keys and
  files then travel unencrypted inside the cluster). Leave the endpoint empty for AWS S3.
- The chart and the image registry of section 2; the nodes reach the registry and trust its certificate.
- Each server replica asks for 1 CPU and 2 GiB of memory (limit 3 GiB); two servers and two screens by default.

### Secrets

The person types each secret (with a person), or each one is read from the files named in the answers (without one);
nothing is written in the values file:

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

Without a person: `kubectl -n hangar create secret generic hangar-db --from-file=password="$HANGAR_INSTALL_DB_PASSWORD_FILE"`,
and `--from-file=accessKey=…` `--from-file=secretKey=…` for S3 (the files must not end with a newline).

The certificate of the host, when there is no cert-manager: create a TLS Secret from the certificate chain and its
private key (PEM files):

```sh
kubectl -n hangar create secret tls hangar-tls --cert=fullchain.pem --key=privkey.pem
```

The chart creates the Secret `hangar-keys` (encryption keys of the secrets Hangar stores) once, and keeps it on upgrade and
uninstall. Tell the person to keep a copy of it in a safe place.

### Values

A minimal `values.yaml` with a TLS Secret you created (no cert-manager), S3 storage and ingress-nginx:

```yaml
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
    nginx.ingress.kubernetes.io/proxy-body-size: "0"
    nginx.ingress.kubernetes.io/proxy-read-timeout: "600"
    nginx.ingress.kubernetes.io/proxy-send-timeout: "600"
    nginx.ingress.kubernetes.io/proxy-request-buffering: "off"
  tls:
    secretName: hangar-tls
```

With cert-manager instead: add the annotation `cert-manager.io/cluster-issuer: <issuer>` under `ingress.annotations`
and keep `ingress.tls.secretName: hangar-tls`: cert-manager creates that Secret. With MinIO inside the cluster:
`storage.s3.endpoint: http://minio.<namespace>.svc.cluster.local:9000`. For a shared volume instead of S3:
`storage.type: file` and `storage.file.existingClaim` (or `storage.file.storageClass` and `storage.file.size`). For
docker repositories: `docker.enabled: true`, `docker.portRange`, and `docker.tls.secretName` for HTTPS on those ports.
With `docker.service.type: NodePort`, each node port is the port itself, so the node port range of the cluster
(`--service-node-port-range`, `30000-32767` by default) must hold `docker.portRange`.

The complete values file of the chart, with every value and its comment:

<!-- generated:chart-values -->
```yaml
# Hangar on Kubernetes. Every value is described below (types: values.schema.json). Hangar brings no database, no object
# storage and no ingress controller: you provide them. Secrets are never written here: each one is read from a
# Kubernetes Secret that you create.

image:
  # Where the images are, without the image name: the images are <registry>/hangar-backend:<version> and
  # <registry>/hangar-frontend:<version>. The default is where Hangar publishes its images; set your own registry
  # (a mirror, for example registry.example.org/hangar) if your cluster cannot reach ghcr.io.
  # This is not the address of the chart (oci://ghcr.io/tgouverneur/charts/hangar): both are given in the versions file.
  # A registry with a private certificate authority: the nodes' container runtime must trust it.
  registry: ghcr.io/tgouverneur/hangar
  # Each image is pulled as <registry>/<repository>:<tag>@<digest>. The published chart sets the sha256 digest of the
  # images published with it, so that the nodes run exactly those images; a mirror keeps the same digests. Set a digest
  # to "" to pull by tag only. Setting a tag other than the chart's version leaves the published digest out by itself.
  backend:
    repository: hangar-backend
    # Defaults to the chart's appVersion (the Hangar version).
    tag: ""
    # sha256:<64 hex digits>, or "" (pulled by tag).
    digest: ""
  frontend:
    repository: hangar-frontend
    tag: ""
    digest: ""
  pullPolicy: IfNotPresent
  # Names of existing image pull Secrets.
  pullSecrets: []

# PostgreSQL 17 or later, provided by you. The chart creates neither the database nor the user.
database:
  host: ""
  port: 5432
  name: hangar
  user: hangar
  # Secret holding the password under the key "password". Required. A password written here is refused.
  existingSecret: ""

# Where component files are stored. The setup assistant offers this choice as is.
storage:
  # s3 (default) or file
  type: s3
  s3:
    # Leave empty for AWS S3; for another S3 service, its address: https://s3.example.org, or http:// for a service
    # inside the cluster (MinIO for example; the keys then travel unencrypted). Requests use path-style addressing
    # (<endpoint>/<bucket>/<key>), which MinIO and most S3-compatible services accept.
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
  # Two replicas or more: Hangar runs as a cluster.
  replicas: 2
  resources:
    requests:
      cpu: "1"
      memory: 2Gi
    limits:
      memory: 3Gi
  # Java memory: heap and direct memory together stay below the memory limit.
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

# HTTPS is handled in front of Hangar, by the Ingress and its certificate (cert-manager, or a TLS Secret you create),
# never by Hangar.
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
    # Secret of type kubernetes.io/tls holding the certificate of the host: created by cert-manager, or by you with
    #   kubectl -n <namespace> create secret tls hangar-tls --cert=<certificate chain file> --key=<private key file>
    # Empty: no TLS on the Ingress.
    secretName: ""
  # Set to true when HTTPS is terminated before the Ingress (a load balancer in front of it) and tls.secretName is empty:
  # the session cookie is then marked Secure.
  httpsUpstream: false

# Ports of the docker repositories. Each docker repository answers on its own
# port, which an Ingress cannot route: when enabled, a Service publishes the port range and a relay in the screens' pods
# forwards it to the servers, with TLS when a certificate is given.
docker:
  enabled: false
  # First and last port, 100 ports at most.
  portRange: "18000-18019"
  service:
    # LoadBalancer or NodePort. With NodePort, each node port is the port itself (18000, 18001…), so that the address
    # <host>:<port> shown by Hangar is the one docker clients reach: the node port range of the cluster
    # (--service-node-port-range of the Kubernetes API server, 30000-32767 by default) must hold docker.portRange.
    type: LoadBalancer
    annotations: {}
  tls:
    # Secret of type kubernetes.io/tls for the docker ports. Empty: the ports answer in plain HTTP and docker clients
    # need "insecure-registries".
    secretName: ""
  relay:
    # Official nginx image. The published chart pins it by digest (docker.io/library/nginx:<tag>@sha256:…), the image
    # the VM installer uses as its proxy. Another address (a mirror, for example) can be set here, with or without a
    # digest.
    image: nginx:1.28.0
    resources:
      requests:
        cpu: 20m
        memory: 32Mi
      limits:
        memory: 64Mi

secrets:
  keys:
    # Secret holding "keys.json", the keys that encrypt the secrets Hangar stores. Empty: the chart creates
    # "<release>-keys" once, with a random 256-bit key, and keeps it on upgrade and on uninstall. Keep a copy of it in a
    # safe place.
    existingSecret: ""

# Address of the public versions file read by Hangar to warn the administrator of a new version.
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

The chart address and version come from the versions file (section 2: `chart.reference` and `chart.version` of the
release, here `oci://ghcr.io/tgouverneur/charts/hangar`; its address is the one given by the person, or
{{SITE_URL}}/releases/versions.json). Without a person, `HANGAR_INSTALL_CHART` replaces `chart.reference` when it is
set. Add `--ca-file ca.pem` if the registry of the chart uses a private certificate authority:

```sh
helm install hangar oci://ghcr.io/tgouverneur/charts/hangar --version {{VERSION}} --namespace hangar -f values.yaml
kubectl -n hangar rollout status deployment/hangar-backend --timeout=30m
kubectl -n hangar rollout status deployment/hangar-frontend
helm test hangar --namespace hangar --hide-notes
```

`helm test` must end with `Phase: Succeeded` (`--hide-notes` keeps the result at the end of the output instead of
under the installation notes; add `--logs` to see what the test pod printed when it fails).

### Check through the Ingress

```sh
curl -s -o /dev/null -w '%{http_code}\n' https://hangar.example.org/api/v1/setup
```

It must answer `200`. Add `--cacert ca.pem` when the certificate comes from a private authority.

The command above assumes the Ingress controller answers on port 443 of the host name. Do not assume it when it may not:
find the HTTPS port and address of the Ingress controller first, then use them.

```sh
kubectl get ingress -n hangar                       # ADDRESS: where the Ingress answers (may be empty on kind)
kubectl get svc -A -l app.kubernetes.io/component=controller   # ingress-nginx: type, EXTERNAL-IP, PORT(S)
```

- `LoadBalancer` with an external address and `443:…`: port 443 of that address.
- `NodePort` (`443:31443/TCP`): port `31443` of a node's address.
- kind: the host port mapped to the controller in the cluster configuration (`extraPortMappings`, `hostPort`), on
  `127.0.0.1`; ask the person who made the cluster, or read `docker port <cluster>-control-plane`.

Then, with that address and port (`PORT` and `ADDR` below), when the name is not in DNS yet:

```sh
curl -s -o /dev/null -w '%{http_code}\n' --resolve "hangar.example.org:$PORT:$ADDR" "https://hangar.example.org:$PORT/api/v1/setup"
```

`000` or a certificate error: the Ingress, its certificate or the DNS name is not ready; never switch to plain HTTP to
get around it. A port other than 443 is only for this check: clients and the setup use the public address
`https://<ingress.host>/`, which the person's network must route to the Ingress.

### Read the setup token

Read the setup token (to give to the person, not to keep):

<!-- generated:token-command -->
```sh
kubectl logs -n hangar -l app.kubernetes.io/instance=hangar,app.kubernetes.io/component=backend --tail=-1 | grep -i "setup token"
```
<!-- /generated:token-command -->

There is one line per server (two by default): it is **the same token** on every line; take any one. Each line reads
`Hangar is not set up yet. Open https://hangar.example.org/ in a browser and enter the setup token: <token>`, with the
public address of `ingress.host`.

If the chart refuses the values, nothing is created, and the message names the value to set:

<!-- generated:chart-errors -->
- `docker.portRange must be written first-last, for example 18000-18019.`
- `docker.portRange must be two ports between 1024 and 65535, the first not above the last.`
- `docker.portRange holds 100 ports at most.`
- `Set image.registry: the registry that holds the Hangar images.`
- `Put the database password in a Secret and set database.existingSecret.`
- `Set database.host: Hangar needs your PostgreSQL 17 database.`
- `Put the S3 keys in a Secret (keys accessKey and secretKey) and set storage.s3.existingSecret.`
- `Set storage.s3.bucket.`
- `A file blob store shared by several replicas needs a ReadWriteMany volume.`
- `Set ingress.host: the public host name of Hangar, for example hangar.example.org.`
<!-- /generated:chart-errors -->

## 5. Hand over to the person

Give the person, once: the address (`https://<host>/`) and the setup token (without a person: section 1.2). Tell them:

- to open the address in a browser (on a VM, the temporary self-signed certificate makes the browser warn the first time);
- that the setup assistant asks for the token, then the public address, the certificate (VM only), the encryption key, the
  formats to turn on, the sign-in sources, the storage, the default repositories, the administrator account, the password
  and session rules, and the email server;
- that there is no default account or password: the assistant creates the administrator;
- to keep a copy of the encryption keys (`/etc/hangar/keys.json` on a VM, the Secret `hangar-keys` on Kubernetes).

## 6. Known problems

| Symptom | Remedy |
|---|---|
| `Run this installer as root (sudo).` | Run it with `sudo`. |
| `Unsupported system …` | Use a supported system. `--force` only if the person accepts the risk. |
| `Port … is already used by …` | Ask the person: stop that program, or use `--http-port`, `--https-port`, `--docker-ports`. |
| `Hangar is already installed (version …).` | Use `update`, or ask before `uninstall`. |
| `Docker … is too old (24 or later needed).` | Ask the person before updating Docker. |
| `No address for the versions file: use --versions-url <url>.` | Ask the person for the address of the versions file. |
| `Cannot read the versions file at …` | Check the address; with a private authority, make it trusted (section 2). |
| `Cannot download the image <reference> of Hangar …: <Docker's answer>.` | The reference shown is what was pulled. Unknown host, timeout, connection refused: the registry is not reachable from this machine (for `docker.io/library/postgres` or `docker.io/library/nginx`: Docker Hub; `toomanyrequests`: wait, or sign Docker in to Docker Hub); certificate error: trust its authority (section 2); not found: wrong `--registry` (it is `<host[:port]>/<path>`, the part before `hangar-backend`). Then run `install` again. |
| `Docker … was installed and is kept; Hangar was not installed.` | Only Docker was added. Fix the cause shown above it, then run `install` again. |
| `Hangar … is installed but was not healthy after … s` (exit code 5) | Not a failure: wait (`sudo docker compose -p hangar logs -f backend`), `sudo /opt/hangar/bin/install.sh status` until `Health: OK`, then `sudo /opt/hangar/bin/install.sh token`. Next time on a slow machine: `--timeout 3600`. |
| `status`: `Service: failed` | See "What `status` says". With `Health: OK`, run `status` with `sudo`: it starts the service again. |
| `Hangar … did not become healthy in … s` (update, exit code 3) | The previous version was restored. Read `sudo docker compose -p hangar logs backend`; on a slow machine, run `update` again with `--update-timeout 3600`. |
| Kubernetes pods in `ImagePullBackOff` | `kubectl -n hangar describe pod <pod>` names the image: check `image.registry` (the part before `hangar-backend`) and that the nodes reach and trust the registry (section 2). |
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
- `--timeout: use a number of seconds between 60 and 86400.`
- `--update-timeout: use a number of seconds between 60 and 86400.`
- `--registry: use <host[:port]>/<path>, for example registry.example.org/hangar (no https://).`
- `--hostname: not a valid host name: <…>`
- `--http-port, --https-port: use a port number.`
- `--docker-ports: use a range of 1 to 100 ports, for example 18000-18019.`
- `--data-dir: use an absolute path.`
- `--version: use X.Y.Z.`
- `--to: use X.Y.Z.`
- `No address for the versions file: use --versions-url <url>.`
- `Cannot read the versions file at <…>: <…>.`
- `The versions file lists no stable version.`
- `Hangar <…> is not in the versions file.`
- `Hangar <…> is older than the installed version (<…>).`
- `Update to <…> first.`
- `The versions file has no image '<…>' with a sha256 digest for <…>.`
- `Invalid image reference in the versions file: <…>`
- `Invalid installer address in the versions file.`
- `Invalid installer checksum in the versions file.`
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
- `The installer of Hangar <…> could not be downloaded or its checksum is wrong.`
- `Hangar is installed but could not be started. See the server log: sudo docker compose -p <…> logs backend`
- `No update request.`
- `Refused update request: <…>.`
- `Hangar is not installed. Use 'install'.`
- `This version needs PostgreSQL <…>; see <…>.`
- `The installer of Hangar <…> could not be downloaded or its checksum is wrong. Nothing was changed.`
- `Backup failed: <…>. Nothing was changed.`
- `Hangar is not installed.`
- `Nothing to roll back to.`
- `Backup failed: <…>.`
- `The setup is already finished: there is no setup token any more. Sign in with the administrator account.`
- `No setup token in the server log yet: Hangar is still starting. Check with: sudo <…>/bin/install.sh status`
<!-- /generated:installer-errors -->

## 7. Later: upgrade and uninstall

VM: `sudo /opt/hangar/bin/install.sh update` (latest stable version) or `update --to X.Y.Z`. When Hangar already runs
that version, it says `Hangar <version> is already up to date.` (code 0) and changes nothing. Otherwise it backs up the database and
the configuration, updates, and rolls back by itself if the new version is not healthy within the time limit (600 s,
or the `--update-timeout` given at installation; exit code 3). `sudo /opt/hangar/bin/install.sh rollback` goes back to the
version before the last update, and loses what changed since. `sudo /opt/hangar/bin/install.sh backup` backs up at any
time. `sudo /opt/hangar/bin/install.sh uninstall` removes Hangar and keeps data, configuration and backups.

Kubernetes: back up the database (`pg_dump --format=custom`) before
`helm upgrade hangar oci://ghcr.io/tgouverneur/charts/hangar --version <new> --namespace hangar -f values.yaml`. Going
back needs that backup: the previous version refuses a migrated database. `helm uninstall hangar --namespace hangar` keeps
the database, the bucket and the Secret `hangar-keys`.
