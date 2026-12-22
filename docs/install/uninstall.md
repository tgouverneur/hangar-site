---
title: Uninstall Hangar
summary: Remove Hangar from a VM or a Kubernetes cluster. Your data is kept unless you ask for it to be deleted.
screens: []
order: 40
---

Uninstalling Hangar keeps its data by default, so that installing it again finds everything as it was, setup included.

## 1. On a VM {#vm}

```sh
sudo /opt/hangar/bin/install.sh uninstall
```

It stops Hangar and removes the service, `/opt/hangar` and the Docker images of Hangar. It keeps the data, the
configuration and the backups, and says where they are.

**Expected result:** `Data kept in /var/lib/hangar, configuration in /etc/hangar, backups in /var/backups/hangar.` then
`Done.`

Running the installer again with `install` finds the database, the keys and the setup: it ends with
`Setup was already completed.` instead of a token.

To delete everything, data, configuration and backups included:

```sh
sudo /opt/hangar/bin/install.sh uninstall --purge
```

It asks you to type the host name first (or takes `--yes`), and ends with
`Hangar, its data, configuration and backups were removed. Docker was kept.` Docker is never removed.

## 2. On Kubernetes {#kubernetes}

```sh
helm uninstall hangar --namespace hangar
```

It removes the servers, the screens, their Services, the Ingress, the autoscalers and the disruption budgets.
Your database and your bucket are not touched. The Secret of the encryption keys (`hangar-keys`) and a volume created by
the chart for the files are kept: installing again with the same database and the same Secret finds Hangar as it was.

To delete everything, delete them yourself, then your database and your bucket:

```sh
kubectl -n hangar delete secret hangar-keys
kubectl -n hangar delete pvc -l app.kubernetes.io/instance=hangar
```

Without the Secret of the keys, the secrets stored in the database (passwords of remote repositories, for example) can no
longer be read: delete it only with the database.
