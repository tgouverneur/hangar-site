---
title: Audit trail
summary: Keep a record of every change made to the configuration and security of Hangar, and send it to another system.
screens: []
order: 50
---

# Audit trail

The audit trail records who changed what, and when: a setting saved, a user or a role created, a repository deleted, a
capability turned off, read-only mode turned on, a component uploaded or removed… It answers the questions of a security
review or of an investigation after an incident.

## Turn it on or off {#capability}

The **Audit trail** capability (Operations > Server settings > [Capabilities](../system/capabilities.md), group Audit)
is created by Hangar and is **on** from the start. It has no settings. Its summary says "On" or "Off". Turned off,
nothing is recorded any more, and the audit webhook sends nothing.

## Where to read it {#where}

- Operations > Logs > [Log files](logs.md#log-files): choose an instance, open `audit/audit.log`. Each instance
  records the changes it handled; to see everything, look at every instance. Files of previous days are kept 90 days as
  `audit/audit-<date>.log.gz`.
- In a [support ZIP](support-bundle.md#support-zip-contents), with "Audit trail" ticked.
- In another system, live, with a [global webhook](../system/webhooks.md#global-webhook) on the **audit** event.

## What a record holds {#record}

One line of JSON per change:

```json
{"timestamp":"2026-12-19 10:15:30,123+0000","nodeId":"a1b2c3d4e5f6","initiator":"jdoe/192.0.2.10","domain":"email","type":"changed","context":"system","thread":"worker-4","attributes":{"enabled":true,"host":"smtp.example.org","port":587,"fromAddress":"hangar@example.org"}}
```

| Field | Meaning |
|---|---|
| `timestamp` | When, in UTC. |
| `nodeId` | The instance that handled the change. |
| `initiator` | Who: `<user>/<IP address>` for a request, the user alone otherwise, or `*SYSTEM` for Hangar itself. |
| `domain` | What kind of thing changed: `email`, `capability`, `logging`, `freeze` (read-only mode), `repository`, `repository.component`, `repository.asset`, `blobstore`, `security.user`, `security.role`, `security.privilege`, `security.realm`, `security.anonymous`, `security.sslcertificate`, `cleanupPolicy`, `ContentSelector`, `RoutingRule`, `outbound-http`… |
| `type` | What happened: `created`, `updated`, `deleted`, `purged`, `changed`, or a word of the domain (`freeze`, `release`, `forceRelease`, `reset`…). |
| `context` | The object concerned (a repository name, a user id…), or `system`. |
| `thread` | The thread of the instance, for the support team. |
| `attributes` | Details of the change. Secrets never appear: passwords and keys are masked. |

A change that could not be recorded is written to `hangar.log`; the change itself is not refused.
