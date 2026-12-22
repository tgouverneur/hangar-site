---
title: Ways to install Hangar
summary: Choose between a Kubernetes cluster and a single VM, see what each one sets up, and find the guides to install, upgrade and remove Hangar.
screens: []
order: 30
---

# Ways to install Hangar

Hangar runs in two ways. Both give the same Hangar, with the same screens, the same repositories and the same API.

| | On Kubernetes | On a VM |
|---|---|---|
| **How** | The official Helm chart: `helm install` | One command: the installer script |
| **For** | Teams that already run Kubernetes, and need several instances, high availability or autoscaling | A single machine (Debian or Ubuntu), the simplest way to start |
| **Database** | Your PostgreSQL, which you provide | A PostgreSQL installed and run by the installer |
| **Files** | Your S3 bucket, or a shared volume | The disk of the machine (or S3, chosen during the setup) |
| **HTTPS** | In front of Hangar: your Ingress and its certificate (cert-manager, for example) | An HTTPS proxy installed on the machine, with a temporary self-signed certificate or your own |
| **Instances** | Several servers and several screens, as many as you need | One |
| **Upgrade** | `helm upgrade`, by hand or with a tool that follows new versions | One click in Hangar, or the installer, with a backup and an automatic way back |
| **Guide** | [Install on Kubernetes](../install/kubernetes.md) | [Install on a VM](../install/vm.md) |

## After the installation {#after}

1. The installer (or the logs of the pod, on Kubernetes) gives the address of Hangar and a **setup token**.
2. Open the address in your browser: Hangar asks for the token, then walks you through its setup — public address,
   formats, storage, sign-in methods, the administrator account and the rest. Until the setup is finished, Hangar serves
   nothing else.
3. Create the repositories your teams need, or keep the default Maven repositories the setup offers, and connect your
   tools: [Formats and clients](formats.md).

## Keeping Hangar up to date {#upgrade}

- [Upgrade Hangar](../install/upgrade.md) — on a VM and on Kubernetes, with a backup first.
- [Uninstall Hangar](../install/uninstall.md) — your data is kept unless you ask for it to be deleted.
- [Troubleshooting](../install/troubleshooting.md) — what the installer and the chart answer when something is wrong.

## Installing with an assistant {#assistant}

The site of Hangar serves a guide written for AI assistants, at the address `/install-hangar.md` of the site (and listed
in `/llms.txt`). Give that address to your assistant: it holds everything needed to install Hangar on a VM or on
Kubernetes, check it, and fix the usual problems.
