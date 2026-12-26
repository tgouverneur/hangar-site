---
title: Troubleshooting
summary: What the installer and the chart answer when something is wrong, and what to do about it.
screens: []
order: 50
---

Every refusal of the installer and of the chart names what is wrong. Nothing is changed when the installer or the chart
refuses: fix the cause, then run the same command again.

## 1. On a VM {#vm}

The installer writes what it did in `/var/log/hangar/installer.log` (never a password or a token). Hangar runs in Docker
containers: read the log of the server with `docker compose`. The journal of the `hangar` service only shows when the
service started and stopped.

```sh
sudo tail -n 50 /var/log/hangar/installer.log
cd /opt/hangar/current && sudo docker compose -p hangar logs --since 1h backend
journalctl -u hangar --since "1 hour ago"
sudo /opt/hangar/bin/install.sh status
```

### The most frequent answers {#vm-frequent}

| The installer says | What to do |
|---|---|
| `Run this installer as root (sudo).` | Run it with `sudo`. |
| `Unsupported system …` | Use Debian 12 or 13, or Ubuntu 22.04 or 24.04. `--force` tries anyway. |
| `Port 443 is already used by …` | Stop the program it names, or choose other ports with `--http-port` and `--https-port`. |
| `Hangar is already installed (version …). Use 'update' or 'uninstall'.` | Hangar is there: [upgrade](upgrade.md#vm) it, or [uninstall](uninstall.md#vm) it first. |
| `Docker … is too old (24 or later needed).` | Update Docker yourself, then run the installer again. |
| `Hangar … is installed but was not healthy after … s; it keeps starting in the background.` (code 5) | Not a failure: wait, run `sudo /opt/hangar/bin/install.sh status` until `Health: OK`, then `sudo /opt/hangar/bin/install.sh token`. If it stays `NOT OK`, read the log of the server. A slow disk or too little memory are the usual causes; `--timeout` waits longer next time. |
| `Cannot download the image <reference> of Hangar …: <answer of Docker>.` | The reference is the image that was pulled. The registry is not reachable from this machine, or its certificate authority is not trusted (`/etc/docker/certs.d/<host[:port]>/ca.crt`), or `--registry` is wrong: it is `<host[:port]>/<path>`, the part before `hangar-backend`. PostgreSQL and nginx (`docker.io/library/…`) always come from Docker Hub: the machine must reach it (`toomanyrequests`: Docker Hub limits anonymous pulls; wait, or sign Docker in to Docker Hub). |
| `Docker … was installed and is kept; Hangar was not installed.` | Only Docker was added: fix the cause shown just before, then run the installer again. |
| `Another installer action is running (pid …).` | Wait for it to end. |
| `No address for the versions file: use --versions-url <url>.` | Give the address of the versions file with `--versions-url`. |
| `Cannot read the versions file at …` | Check the address (`--versions-url`) and the outbound proxy (`--proxy`). |

### Lost the setup token? {#vm-token}

The installer shows the token once. As long as the setup is not finished, this command shows it again (it reads it in
the log of the server):

```sh
sudo /opt/hangar/bin/install.sh token
```

### The browser warns about the certificate {#vm-certificate}

Until you upload your own certificate in the setup assistant, the proxy uses a temporary self-signed one, valid 30 days, and
browsers warn about it. Upload a certificate for your host name in the assistant, or later from the HTTPS settings of Hangar:
the proxy uses it within a few seconds, without cutting open connections. A certificate whose key does not match is
refused, and the previous one stays in place.

### Every message of the installer {#vm-messages}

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

## 2. On Kubernetes {#kubernetes}

```sh
kubectl -n hangar get pods
kubectl -n hangar describe pod -l app.kubernetes.io/component=backend
kubectl -n hangar logs -l app.kubernetes.io/component=backend --tail=100
```

### The chart refuses the values {#chart-refused}

`helm install` and `helm upgrade` stop before creating anything, with one of these messages. Each one names the value to set:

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

### Other cases {#kubernetes-frequent}

| What you see | What to do |
|---|---|
| The servers do not become ready, and their log says that the database is too old | Hangar needs PostgreSQL 17 or later. |
| `The database was written by a newer Hangar version.` | The database was migrated by a newer version: restore the backup taken before the upgrade ([going back](upgrade.md#kubernetes-rollback)). |
| No line with `setup token` in the logs | The pod that wrote it was replaced: as long as the setup is not finished, each server writes the token again when it starts. |
| The setup assistant warns that the address is not in HTTPS | Give the Ingress a certificate with `ingress.tls.secretName`, or set `ingress.httpsUpstream` when HTTPS ends on a load balancer in front of it. |
| Large uploads fail with error 413 | Allow large bodies on the Ingress: with ingress-nginx, the annotation `nginx.ingress.kubernetes.io/proxy-body-size: "0"`. |
| `docker push` says the server gave an HTTP response to an HTTPS client | The docker ports have no certificate: set `docker.tls.secretName`, or list them in `insecure-registries` of the docker client. |
| `helm test` fails | It names the check that failed: the home page of the screens, or the health check of the servers. Look at the pods of that part. |
