---
title: Read-only mode
summary: Freeze the whole cluster so that nothing changes while you back up, move or inspect it.
screens: []
order: 70
---

# Read-only mode

In read-only mode, Hangar keeps serving what it has but refuses every change: no new component, no deletion, no
configuration change. Use it while you take a consistent backup of the database and the storage, move the storage, or
investigate a problem without the content moving under you.

Read-only mode applies to **the whole cluster**: turned on from any instance, every instance is read-only within 5
seconds. It stays on until someone turns it off, even when instances restart; an instance that starts meanwhile starts
read-only.

## Read-only mode on the Nodes screen {#read-only-mode}

At the top of Operations > [Nodes](nodes.md), the **Read-only mode** card shows **On** or **Off**, with a sentence:

- Off: "Hangar accepts new components and configuration changes."
- On: when, and by whom, it was turned on ("Read-only since {time}, set by an administrator"), or "Hangar refuses new
  components and configuration changes on every instance."

### Turn on read-only mode {#read-only-mode-on}

Asks "Turn on read-only mode?": new components and configuration changes will be refused until you turn it off. Select
**Turn on read-only mode** to confirm; the button says "Turning on…" while Hangar applies it, then "Read-only mode is
on".

### Turn off read-only mode {#read-only-mode-off}

Asks "Turn off read-only mode?" and puts Hangar back to normal ("Read-only mode is off"). Any user with the privilege can
turn it off, not only the one who turned it on.

### Force read-only mode off {#read-only-mode-force}

Shown only when read-only mode was set by running system tasks rather than by a person. Turning it off before they
finish can make them fail or lose data. Hangar's own tasks do not set read-only mode today, so you should not see this
button; the same action exists in the API.

### Who can use it {#read-only-mode-privileges}

Every privilege (`*`).

## What changes while it is on {#effects}

| | While read-only |
|---|---|
| Downloads of what Hangar already stores, browsing, search | Work as usual. |
| Uploads (`mvn deploy`, `docker push`, `npm publish`…) | Refused. |
| Changes in the screens and the API | Refused with "The server is in read-only mode; changes are refused for now." |
| Scheduled tasks | Paused: running tasks are asked to stop; none starts. Their state is still recorded. |
| Support ZIP | Can be built on the instance that answers, but downloaded only after read-only mode is off. |
| Sign-in | Works. |
| Load balancer probe `GET /api/v1/status/writable` | Answers 503, so that tools can tell. `GET /api/v1/status` still answers 200. |

The **Read-only mode** health check (Operations > [Status](../support/status.md)) shows "Attention" while it is on, with
who set it and when. Every change of read-only mode, and every refused attempt, is written to the
[audit trail](../support/audit.md).

## Through the API {#api}

| Operation | Effect |
|---|---|
| `GET /api/v1/read-only` | The state: `frozen`, and the reason for users with `settings:read`. |
| `POST /api/v1/read-only/freeze` | Turn it on. Already on: 409 "Read-only mode is already on." |
| `POST /api/v1/read-only/release` | Turn it off. Not on: 409 "Read-only mode is not on." |
| `POST /api/v1/read-only/force-release` | Turn it off whatever set it. |

The three changes need every privilege (`*`).

```sh
curl -u admin-jdoe -X POST https://hangar.example.org/api/v1/read-only/freeze
# … back up the database and the storage …
curl -u admin-jdoe -X POST https://hangar.example.org/api/v1/read-only/release
```
