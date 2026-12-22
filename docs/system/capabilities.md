---
title: Capabilities
summary: Turn optional server features on and off, and set them up, from Operations > Server settings > Capabilities.
screens: [capabilities, capability-new, capability]
order: 20
---

# Capabilities

A capability is an optional feature of the server, with its own settings and its own state: the public address behind a
reverse proxy, a webhook, the audit trail, the task scheduler… Each one is of a **kind**. Some kinds allow a single
capability (there is one public address); others allow several (you may send webhooks to several systems).

## Capabilities list {#capabilities}

Operations > Server settings > **Capabilities** lists every capability of the server.

![The Capabilities list with the kind, state, group and summary of each capability.](../images/system/capabilities/capabilities.png)

| Column | What it shows |
|---|---|
| Kind | The kind of capability, for example "Global webhook". |
| State | **Active**: the capability works. **Waiting**: it is on, but something it needs is missing (the reason is on its page). **Failed**: it is on but broke; its page says why. **Off**: it was turned off. |
| Group | The family of the kind: Core, Webhook, Audit, Scheduling, Storage, Repository… |
| Repository | For a kind tied to a repository (a repository webhook), the repository. |
| Summary | A short description of its settings, for example the events a webhook sends. |
| Notes | Your own notes. |

Sort by clicking a column heading; type in the filter to keep the rows that contain a text. Click a row to open the
capability. **New capability** is shown to users with the `capabilities:create` privilege.

When the list is empty: "No capability yet."

**Who can use it**: `capabilities:read`.

## New capability {#capability-new}

1. Choose the **Kind of capability**. Its description and its settings appear below.
2. Fill in the settings. Required ones are marked.
3. Select **Create capability**. The capability is turned on at once.

![The New capability screen: choose the kind, then fill in its settings.](../images/system/capabilities/capability-new.png)

### Errors you may see {#capability-new-errors}

- "A capability of kind '{kind}' already exists. Only one is allowed." The kind allows a single capability: open the
  existing one instead.
- A message under a setting: the value is missing or not valid (an address that is not a full `https://…` or
  `http://…` address, for example).

**Who can use it**: `capabilities:create` and `capabilities:read`.

## Capability page {#capability}

The heading reads "{kind} - {summary}". The page has two parts.

![The page of the Audit trail capability: overview and settings.](../images/system/capabilities/capability.png)

**Overview** shows the kind, the summary, the state, the group, the **Status** text (what the capability is doing now, or
why it waits) and **About** (what the kind is for). "Not set" means the value is empty.

**Settings** shows the switch **On**, the settings of the kind and **Notes**. Select **Save** to apply; "{kind} saved"
confirms it. A secret (a signing key, for example) is never shown again once saved: leave its field empty to keep it.

### On {#capability-on}

Turns the capability on or off without losing its settings. Turning off a kind that other features rely on, such as the
task scheduler, first asks "Turn this capability off?" and says what will stop; choose **Turn off** or **Keep it on**.

### Notes {#capability-notes}

Free text for your colleagues, up to 400 characters, shown in the list. It changes nothing in how the capability works.

### Delete capability {#capability-delete}

**Delete capability** removes the capability and its settings for good, after "Delete capability?". The capabilities
that are part of the server (the task scheduler, for example) cannot be deleted: "This capability is part of the server
and cannot be deleted: {kind}". Turn them off instead.

### Who can use it {#capability-privileges}

`capabilities:read` to look; `capabilities:update` to change; `capabilities:delete` to delete.

## Kinds of capability {#kinds}

| Kind | Group | One or many | What it does | Page |
|---|---|---|---|---|
| Public address | Core | one | The address of Hangar as its users see it, behind a reverse proxy. | [Public address](base-url.md) |
| Instance identity | Core | one, created by Hangar | Shows the identifier of the cluster and of each instance. No settings. | [Nodes](nodes.md#instance-identity) |
| Interface settings | Core | one | Title of the pages, refresh intervals, sign-out after inactivity, request time limit. | |
| Page banners | Core | one | An HTML banner at the top and at the bottom of every page. | |
| Audit trail | Audit | one, created by Hangar, on | Records every change made to the configuration and to security. No settings. | [Audit trail](../support/audit.md) |
| Global webhook | Webhook | many | Sends an HTTP request to another system for audit or repository events. | [Webhooks](webhooks.md#global-webhook) |
| Repository webhook | Webhooks | many | Sends an HTTP request for component and asset events of one repository. | [Webhooks](webhooks.md#repository-webhook) |
| Task scheduler | Scheduling | one, part of the server | Starts the scheduled tasks. Turned off, no task starts on any instance. | [Scheduled tasks](tasks.md#scheduler) |
| Custom S3 regions | Storage | one | Replaces the list of regions offered for S3 storage. | [Blob stores](../storage/blob-stores.md#custom-s3-regions) |
| Download date | Repository | one | How often the last download date of a file is updated. | |
| Browse tree pruning | Repository | one | Removes the folders left empty in the browse tree after a deletion. | |

### Interface settings {#interface-settings}

| Setting | Meaning |
|---|---|
| Page title | Title shown in the browser tab. "Hangar" by default. |
| Allow debug mode | Lets developers turn on the debugging aids of the screens. On by default. |
| Refresh interval, signed in (s) / anonymous (s) | How often the screens ask the server for its state: 5 and 60 seconds by default. |
| Inactivity before sign-out (min) | A signed-in user who does nothing for this long is signed out; 30 by default, 0 means never. The setup wizard sets it too. |
| Request time limit (s) | How long the screens wait for an answer: 60 seconds by default, 30 at least. |

### Page banners {#page-banners}

**Show top banner**, **Top banner (HTML)**, **Show bottom banner**, **Bottom banner (HTML)**. Write `$baseUrl` in the
HTML for the address of Hangar, for example to show an image it serves.

### Download date {#download-date}

**Update the last download date at most every (hours)**: 12 by default, 1 at least. Cleanup policies that look at the
last download use this date; a lower value is more precise and writes more often to the database.

### Browse tree pruning {#browse-tree-pruning}

**Remove empty folders** (on by default) and **Group removals**, which batches the removals (at most every 2 seconds or
100 removals) when many files are deleted at once.
