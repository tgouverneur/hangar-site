---
title: Updates
summary: Know when a new version of Hangar is out, and update a VM installation in one click with an automatic rollback.
screens: [updates, new-version-banner]
order: 90
---

# Updates

Hangar can tell its administrators that a new version is out. It reads a public file that lists the versions of
Hangar; it sends nothing about your installation. On a VM, it can then update itself in one click: it backs up, updates,
checks its health and goes back to the previous version if anything fails.

## Updates screen {#updates}

Operations > **Updates**.

### Versions {#updates-versions}

| Field | Meaning |
|---|---|
| Installed version | The version of Hangar in service. |
| Latest version | The highest version listed in the version file, with **Security update** when it fixes security issues, and a **What's new** link when the file gives one. "Not known yet" before the first successful check. |
| Last check | When the file was last read, and the result: see below. |

The result of a check is one of:

- **Up to date**: you run the latest version.
- **New version available**: a higher version exists.
- **Check failed: {reason}**: the file could not be read ("The version file could not be read." when it is not a
  valid version file). The latest version of the previous successful check is kept.
- **Not comparable**: the installed version is a development build, not a released version: nothing is compared.
- **No version file address is set.**: the check is on but has no address; nothing is read.

**Check now** reads the file at once. It is disabled while the check is off: "Turn on the version check first."

### Version check {#updates-settings}

#### Check for new Hangar versions {#updates-enabled}

On by default. Hangar reads the version file 10 minutes after it starts, then every 24 hours, once for the whole
cluster. Off: Hangar never reads the file and never shows a notice.

#### Version file address {#updates-url}

The address of the public version file. The hint under the field gives the default address of your version of
Hangar, when it has one. Leave the default unless you keep your own copy of the file, for example on a server inside
your network when Hangar cannot reach the Internet.

Select **Save**: "Update settings saved." The settings can also be set by the [setup wizard](../install/setup-wizard.md#updates).

### Update this server {#updates-server}

What this part shows depends on how Hangar was installed:

- **VM** (installed with the VM installer): the one-click update, below.
- **Kubernetes**: "Hangar runs on Kubernetes. Update it with helm upgrade, as described in the documentation." See
  [Upgrade](../install/upgrade.md).
- **Other installations**: "Update this installation with the tools that deployed it."

### Who can use it {#updates-privileges}

`settings:read` to see the screen; `settings:update` to change the settings and select Check now; every privilege (`*`)
to update.

## One-click update on a VM {#one-click-update}

When a new version is available, **Update to {version}** appears.

1. Confirm your password.
2. Read the warning: "Hangar will stop for a few minutes while it updates. A backup is taken first; if anything goes
   wrong, the previous version is restored." Select **Update**.
3. Follow the progress on the screen: "Waiting for the update service", "Backing up", "Updating to {version}",
   "Checking". While Hangar is stopped, the page says "Hangar is stopped for the update. This page reloads when it
   answers again."
4. The result stays under **Last update** (from and to versions, who asked and when, the result, when it ended):
   - "Updated to {version}." Everything went well.
   - "Update failed. Hangar was restored to {version}." Something failed; the backup was put back and the previous
     version runs again. Read the update log on the server to know why.
   - "Update failed and Hangar could not be restored. See the update log on the server."

Hangar does not replace itself: it leaves a request that the update service of the VM installer picks up on the host.
That service backs up the database and the configuration (settings, key file, certificate), installs the new version,
lets it upgrade the database at start-up, and waits up to 10 minutes for it to be healthy. If no service picks up the
request within 60 seconds: "Update failed: the update service did not answer. Check that it runs on the server."

The same update can be run on the VM with the installer; see [Upgrade](../install/upgrade.md).

### Errors you may see {#one-click-update-errors}

| Message | Meaning |
|---|---|
| One-click update is only available on a VM installation. | This installation is not a VM installed by the installer. |
| Hangar is already up to date. | No higher version is known. |
| An update is already running. | Wait for it to end. |

Every update is written to the [audit trail](../support/audit.md) when it is on.

## New version notice {#new-version-banner}

When a new version is available, users who have every privilege see, under the header of every page: "Hangar {version}
is available. You are running {installed}." (or "… is available and fixes security issues. …"), with **What's new**,
**Update** (opens the Updates screen) and **Dismiss**. Dismiss hides the notice in this browser until a still higher
version comes out. Nobody else sees it, and Hangar sends no email about it.

## What is sent, what is read {#privacy}

The check is a plain `GET` of the version file address, with the header `User-Agent: Hangar` and nothing else: no
cookie, no credentials, no version number, no identifier of your installation. It goes through the outbound proxy set in
Operations > Server settings > HTTP and proxy, and must be allowed by the outbound network settings. It waits 10 seconds
at most and follows at most 3 redirections.

## The version file {#version-file}

A JSON file of at most 1 MB:

```json
{
  "format": 1,
  "versions": [
    { "version": "1.4.0", "released": "2027-01-15", "notes": "https://hangar.example.org/releases/1.4.0", "security": false }
  ]
}
```

`version` is three numbers (`1.4.0`); pre-release versions (with a `-`) are ignored. `released`, `notes` and
`security` are optional. The latest version is the highest number (`1.10.0` is higher than `1.9.2`). To serve your own
copy, put this file on a web server that Hangar can reach and set its address above.
