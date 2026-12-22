---
title: Encryption keys
summary: How Hangar encrypts the passwords and secrets it stores, where its key comes from, how to provide your own keys, and how to move every secret to a new key.
screens: []
order: 120
---

# Encryption keys

Hangar stores some secrets because it needs to use them later: the password of the email server, of an LDAP search
account, of a remote repository or an outbound proxy, the secret of a single sign-on client, the keys of an S3
storage, the pass codes of user tokens, the secret fields of capabilities. It never stores them in clear: each one is
encrypted (AES-256-GCM) with the *active key*, and the stored value remembers which key encrypted it.

People's own passwords are not secrets of this kind: they are hashed, never encrypted (see
[Sessions and passwords](sessions-and-passwords.md#passwords)).

**Keep a copy of the key in a safe place.** A database backup restored without the key that encrypted its secrets
cannot use them: every stored password would have to be typed again.

## Where the key comes from {#key-source}

#### A key file you provide (recommended) {#key-file}

Give Hangar a key file with the environment variable `HANGAR_SECRETS_KEY_FILE` (the path of the file, mounted read-only
into every instance). The file is JSON:

```json
{
  "active": "k2",
  "keys": [
    { "id": "k1", "key": "<a long random text>" },
    { "id": "k2", "key": "<another long random text>" }
  ]
}
```

- `keys` lists every key Hangar may need to *read* secrets: keep old keys there as long as secrets encrypted with them
  remain.
- `active` names the key used to encrypt new secrets.
- Make each `key` long and random, for example `head -c 32 /dev/urandom | base64`. Keep the file readable by Hangar only,
  and outside of the backups of the database.

Every instance of a cluster must receive the same file. The installer of the VM and the Kubernetes chart set this up for
you (see [Install on a VM](../install/vm.md#layout) and [Install on Kubernetes](../install/kubernetes.md#secrets)).

#### A key Hangar creates {#key-generated}

Without a key file, Hangar creates a random key once, for the whole cluster, the first time it starts, and keeps it in
`<HANGAR_DATA_DIR>/secrets.key`, in its shared data folder, readable by Hangar only. Every instance and every restart
reads it again. Back this file up with the data folder, separately from the database.

There is no built-in default key: two installations never share a key.

## Moving every secret to another key {#re-encrypt}

Change of key — because the key may have leaked, or by policy — takes two steps:

1. Add the new key to the key file (keep the old one) and give the file to every instance (restart them).
2. Ask Hangar to re-encrypt, through the API (no screen), as an administrator with every right:

```sh
curl -u <admin> -X POST https://hangar.example.org/api/v1/security/secrets/re-encryption \
  -H 'Content-Type: application/json' -d '{"keyId": "k2", "notifyEmail": "ops@example.org"}'
```

Hangar answers `202` with the ID of a task. From then on, the new key is the active key for every instance — it takes
precedence over `active` in the file, even after a restart — and a hidden task, **Re-encrypt secrets**, runs once for the
cluster and re-encrypts every stored secret with it. It resumes after a restart and can be cancelled between two
secrets. The audit trail records the change of key. Once it has finished, the old key can be removed from the file.

| Answer | Meaning |
|---|---|
| `202` | Started; the body gives the task ID. |
| `400` "Key *id* is not in the key file." | Add the key to the file and restart the instances first. |
| `409` "A re-encryption is already in progress." | Wait for the running one to finish. |

The API keys stored for users (tokens of formats such as npm) have their own call,
`POST /api/v1/security/api-keys/re-encryption`, which works the same way ("A key re-encryption is already in
progress." when one runs; Hangar only encrypts with AES-256-GCM, and refuses any other algorithm: "Hangar encrypts with
AES-256-GCM only.").

The full description of both calls is in the API reference of Hangar (Operations › Server settings › API).
