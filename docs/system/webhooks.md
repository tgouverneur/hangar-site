---
title: Webhooks
summary: Let Hangar notify another system by an HTTP request when configuration, repositories or their content change.
screens: []
order: 50
---

# Webhooks

A webhook is an HTTP `POST` request that Hangar sends to an address of your choice when something happens: a change of
configuration, a repository created, a component uploaded… Use it to feed a chat channel, a security scanner, a
deployment pipeline or an audit store.

Webhooks are set up as [capabilities](capabilities.md): Operations > Server settings > Capabilities > **New capability**.
The events each kind can send are listed by `GET /api/v1/webhooks?scope=global` or `?scope=repository`
(`settings:read`).

## Global webhook {#global-webhook}

Kind **Global webhook**. You may create several.

### Events {#global-webhook-events}

Required; one or both:

- **audit**: every record of the [audit trail](../support/audit.md): a setting changed, a user created, a task removed…
  Nothing is sent while the Audit trail capability is off.
- **repository**: a repository was created, changed or deleted.

### Address {#global-webhook-address}

Required: the full address Hangar posts to, for example `https://hooks.example.org/hangar`. Hangar does not follow
redirections.

### Signing key {#global-webhook-signing-key}

Optional. When set, every request carries a signature computed with this key, so that the receiver can check that the
request comes from your Hangar and was not changed. Once saved, the key is never shown again.

## Repository webhook {#repository-webhook}

Kind **Repository webhook**: events of the content of one repository. One capability per repository and address.

| Setting | Meaning |
|---|---|
| Repository | The repository to watch (not a group). |
| Events | **component** (a component was created, updated, deleted or purged) and/or **asset** (the same for a single file). |
| Address | Where Hangar posts. |
| Signing secret | Optional, as the signing key above. |

The status of the capability says when the repository does not exist any more ("No repository is named {name}.") or
is not serving ("Repository {name} is not serving."); nothing is sent then.

## What Hangar sends {#request}

A `POST` with a JSON body, and these headers:

| Header | Value |
|---|---|
| `Content-Type` | `application/json; charset=UTF-8` |
| `X-Hangar-Webhook-ID` | Which webhook: `rm:global:audit`, `rm:global:repository`, `rm:repository:component` or `rm:repository:asset`. |
| `X-Hangar-Webhook-Delivery` | A new random identifier for each request. |
| `X-Hangar-Webhook-Signature` | Only with a key: the HMAC-SHA1 of the raw body with the key, in lower-case hexadecimal. |

Every body has `timestamp` (UTC, ISO 8601), `nodeId` (the instance that sent it) and `initiator` (`<user>/<IP address>`,
or `*SYSTEM` for Hangar itself), then the fields of the event. Empty fields are left out.

```json
{
  "timestamp": "2026-12-19T10:15:30Z",
  "nodeId": "a1b2c3d4e5f6",
  "initiator": "jdoe/192.0.2.10",
  "repositoryName": "maven-releases",
  "action": "CREATED",
  "component": {
    "id": "42",
    "componentId": "bWF2ZW4tcmVsZWFzZXM6NDI",
    "format": "maven2",
    "name": "demo-app",
    "group": "org.example",
    "version": "1.0.0"
  }
}
```

| Webhook | Event fields |
|---|---|
| audit | `audit`: `domain`, `type`, `context`, `attributes` (see [Audit trail](../support/audit.md#record)). |
| repository | `action` (`CREATED`, `UPDATED`, `DELETED`) and `repository`: `format`, `name`, `type`. |
| component | `repositoryName`, `action` (`CREATED`, `UPDATED`, `DELETED`, `PURGED`) and `component` (as above); a purge lists `components`. |
| asset | `repositoryName`, `action` and `asset`: `id`, `assetId`, `format`, `name` (its path); a purge lists `assets`. |

## Check the signature {#check-signature}

Compute the HMAC-SHA1 of the body **exactly as received** (before any JSON parsing) with the shared key, and compare it
with the header. For example, in Python:

```python
import hashlib, hmac

def is_from_hangar(body: bytes, header: str, key: str) -> bool:
    expected = hmac.new(key.encode("utf-8"), body, hashlib.sha1).hexdigest()
    return hmac.compare_digest(expected, header)
```

## Delivery {#delivery}

- Requests are sent in the background, many at a time; a slow receiver does not slow Hangar down.
- An answer with a status of 300 or more, or no answer within 30 seconds, is a failure. Hangar writes it to the log of
  the sending instance and **does not try again**: the receiver should not depend on getting every event.
- The address must be allowed by the outbound network settings of Hangar; a refused address is written to the log and
  nothing is sent.
- While the setup is not finished, no webhook is sent.
