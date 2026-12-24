---
title: Install on a VM
summary: One command installs Hangar on a Debian or Ubuntu machine, with its own PostgreSQL database and an HTTPS proxy, as a system service.
screens: []
order: 20
---

The installer is a single script. On a fresh Debian or Ubuntu machine it installs Docker if it is missing, then starts
Hangar, a PostgreSQL database and an HTTPS proxy, and registers them as the `hangar` system service. It ends by showing the
address of Hangar and the setup token. The same script updates, backs up, rolls back and uninstalls Hangar.

![The installer checks the system, installs Docker if needed, starts the server, the screens, PostgreSQL and the HTTPS proxy, enables the hangar service at boot, then shows the address and the setup token.](../animations/vm-installer.svg)

## 1. Check what you need {#prerequisites}

- Debian 12 or 13, or Ubuntu 22.04 or 24.04 LTS, on `amd64` or `arm64`, with systemd. Another system is refused; `--force`
  tries anyway, at your own risk.
- At least 2 CPUs and 4 GB of memory (the installer warns below that, and refuses below 2 GB), and 20 GB free for the
  data, under `/var/lib/hangar` by default.
- Ports 80 and 443 free, and the ports of the docker repositories (18000 to 18019 by default). This prints only its
  header line when they are all free: `sudo ss -ltnp '( sport = :80 or sport = :443 or ( sport >= :18000 and sport <= :18019 ) )'`.
- A host name that clients use to reach the machine, for example `hangar.example.org`, already in your DNS.
- Root access (`sudo`), and access to the versions file and to the image registries. The public versions file is
  {{SITE_URL}}/releases/versions.json (`--versions-url` for another one). The Hangar images come from the registry the
  versions file names (`ghcr.io/tgouverneur/hangar` for the public releases), unless you give another
  one with `--registry <host[:port]>/<path>`: the part of the image address before `hangar-backend` (for
  `registry.example.org/hangar/hangar-backend`, it is `registry.example.org/hangar`), the same value as `image.registry`
  of the Helm chart. PostgreSQL and nginx are the official images of Docker Hub (`docker.io/library/postgres`,
  `docker.io/library/nginx`), pulled by the digest the versions file gives, whatever `--registry` says. If the registry or the site use a private certificate authority, add it to the system's trusted
  authorities (`/usr/local/share/ca-certificates/`, then `update-ca-certificates`). Docker reads them when it starts:
  if Docker was already running when you added the authority, restart it, or copy the authority to
  `/etc/docker/certs.d/<host[:port]>/ca.crt` (read at each pull, no restart). When the installer installs Docker, the
  system's authorities are enough.

Docker 24 or later with the Compose plugin is kept if it is there; otherwise the installer installs it from Docker's package
repository. An older Docker is never updated for you: the installer stops and asks you to update it.

**Expected result:** `cat /etc/os-release` names a supported system, and `nproc` and `free -g` show enough room.

## 2. Run the installer {#install}

The short form downloads the installer and runs it at once:

```sh
curl -fsSL {{SITE_URL}}/install.sh | sudo bash -s -- install \
  --hostname hangar.example.org --versions-url {{SITE_URL}}/releases/versions.json
```

The checked form lets you read the installer and check its SHA-256 before you run it:

```sh
curl -fsSLO {{SITE_URL}}/install.sh
curl -fsSLO {{SITE_URL}}/install.sh.sha256
sha256sum -c install.sh.sha256
sudo bash install.sh install --hostname hangar.example.org --versions-url {{SITE_URL}}/releases/versions.json
```

Before it changes anything, the installer checks the system, the memory, the free space, the ports and any existing
installation. It lists every problem it finds at once, then stops without having changed anything.

**Expected result:** numbered steps, then:

```text
Hangar {{VERSION}} is running.
Open: https://hangar.example.org/
Setup token: <token> (single use)
The certificate is a temporary self-signed one: your browser will warn about it. Upload your own certificate in the setup.
Check: sudo /opt/hangar/bin/install.sh status
Done.
```

The token is shown on your terminal only: it is written in no file and in no log of the installer. Keep it to yourself.
`sudo /opt/hangar/bin/install.sh token` shows it again as long as the setup is not finished.

The installer waits up to 1800 seconds for Hangar to be healthy (`--timeout` changes it). On a slow machine the first start
can take longer (about 40 minutes on an emulated machine): use `--timeout 3600` there. Follow the start with
`sudo docker compose -p hangar logs -f backend`. If the time runs out, the installer ends with code 5 and says that Hangar
keeps starting. Wait, run `sudo /opt/hangar/bin/install.sh status` until it says `Health: OK`, then
`sudo /opt/hangar/bin/install.sh token`.

Updates have their own, shorter limit: 600 seconds by default, `--update-timeout` to change it (kept for the next
updates). A new version that is not healthy by then is rolled back ([Upgrade](upgrade.md#vm)).

The token is printed on the installer's standard output: do not redirect that output to a file or a log that is kept.

### Options {#options}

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

The options you choose are kept in `/etc/hangar/install.conf` and reused by the other actions.

## 3. Finish the setup in your browser {#setup}

Open the address the installer gave you. Your browser warns about the temporary self-signed certificate: accept it for
this first visit. The setup assistant asks for the token, then for the public address, the certificate (upload yours, or
keep the temporary one for now and change it later), the encryption key, the formats to turn on, the sign-in sources, the
storage, the default repositories, the administrator account, the password and session rules, and the email server.

**Expected result:** the assistant ends on the sign-in page. There is no default account and no default password, the token
no longer works, and the proxy serves the certificate you chose within a few seconds.

## 4. Check that Hangar is healthy {#check}

```sh
sudo /opt/hangar/bin/install.sh status
```

**Expected result:** the version, the address, `Service: active, enabled at boot`, the state of each service (proxy, server,
screens, PostgreSQL) and `Health: OK`. The command ends with code 0 when Hangar is healthy, 1 otherwise.

| Line | Meaning |
|---|---|
| `Service: active` | The system service started the containers, and starts them at boot. It does not wait for them to be healthy. |
| `Service: failed` | The containers could not be started. If Hangar is running anyway, `status` (with `sudo`) starts the service again. |
| `Service: inactive` | Hangar was stopped with `systemctl stop hangar`. |
| `Health: OK` | Every container is healthy and the address answers. |
| `Health: STARTING` | Nothing failed; Hangar is still starting. Wait; do not restart anything. |
| `Health: NOT OK` | A container is stopped or unhealthy: read the server log, then `sudo systemctl restart hangar` once. |

Hangar is a system service: it starts again by itself when the machine restarts. The journal of the service shows when
it started and stopped; the log of the server is read with `docker compose`.

```sh
sudo systemctl stop hangar
sudo systemctl start hangar
journalctl -u hangar
cd /opt/hangar/current && sudo docker compose -p hangar logs backend
```

## What the installer puts on the machine {#layout}

| Where | What |
|---|---|
| `/opt/hangar/` | The installed versions, the current and the previous one, and the HTTPS proxy. |
| `/opt/hangar/bin/install.sh` | The installer of the version in service. |
| `/etc/hangar/` | `install.conf` (your options), `hangar.env` (generated passwords), `keys.json` (encryption keys). Closed to other users. |
| `/var/lib/hangar/` | The data: PostgreSQL, the files of the components, the certificate, the update requests. |
| `/var/backups/hangar/` | The backups: one before each update, and one each time you run `backup`. Each successful update keeps the three most recent. |
| `/var/log/hangar/installer.log` | What the installer did. It holds no password and no token. |

PostgreSQL has a random password, written only in `/etc/hangar/hangar.env`, and no port open on the machine. Only the proxy
publishes ports: 80 (redirects to HTTPS), 443, and the ports of the docker repositories, in HTTPS with the same certificate.

## Next steps {#next}

- [Upgrade Hangar](upgrade.md#vm): one click in Hangar, or one command.
- [Uninstall Hangar](uninstall.md#vm).
- [Troubleshooting](troubleshooting.md#vm).
