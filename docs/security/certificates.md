---
title: SSL certificates
summary: The certificates Hangar trusts when it connects to another server over TLS — add one from a server or as PEM text, check it, remove it.
screens: [access-ssl, access-ssl-add, access-ssl-certificate]
order: 100
---

# SSL certificates

"Certificates Hangar trusts when it connects to another server (proxy, directory, mail)."

When Hangar connects to another server over TLS — a remote repository behind a proxy repository, an LDAP directory
over `ldaps`, the email server, an outbound HTTP proxy — it checks the server's certificate. Certificates signed by the
usual public authorities are accepted. A certificate signed by your own company authority, or a self-signed one, is
not: add it here, then turn on **Trusted certificates** in the form of that connection
([Trusted certificates option](../using/working-in-hangar.md#trusted-certificates-option)). That connection then accepts
both the public authorities and the certificates of this list.

These certificates are shared by every instance of Hangar: an addition or a removal applies everywhere within
5 seconds.

These are the certificates Hangar *trusts*. The certificate Hangar itself *presents* to browsers is set where HTTPS is
handled: see [HTTPS](../system/https.md).

## SSL certificates {#access-ssl}

![The list of trusted certificates](../images/security/certificates/access-ssl.png)

### What it shows

One row per trusted certificate: **Subject** (the common name of the certificate), **Issuer**, **Valid from**, **Valid
until** and **SHA-1 fingerprint**. Click a row to open it. Empty: "No certificate trusted yet".

Watch **Valid until**: once a certificate has expired, connections that rely on it fail.

### Actions

- **Add certificate** — opens the page below.

### Who can use it

Reading needs `ssl-truststore:read`; adding `ssl-truststore:create`.

## Add certificate {#access-ssl-add}

![Adding a certificate](../images/security/certificates/access-ssl-add.png)

### Fields

#### Read the certificate {#access-ssl-add-from}

- **From a server** — Hangar connects to the server and reads the certificate it presents.
- **From pasted PEM text** — you paste the certificate, for example one your security team sent you.

#### Host or URL {#access-ssl-add-host}

"`For example repo.example.org or https://repo.example.org:8443`". A host name, or an address whose host and port Hangar
takes. Any host Hangar can reach is accepted, internal ones included.

#### Port {#access-ssl-add-port}

"Empty: the port of the URL, else 443." For an `ldaps://` address without a port, Hangar reads port 636.

#### Certificate (PEM) {#access-ssl-add-pem}

The certificate as text, from `-----BEGIN CERTIFICATE-----` to `-----END CERTIFICATE-----`.

### Actions

1. **Read certificate** — shows the **Certificate read**: subject, issuer, validity dates, serial number and fingerprint.
   Compare the fingerprint with the one your server administrator gives you before going on. If Hangar already trusts it:
   "This certificate is already trusted."
2. **Add to trusted certificates** — "Certificate *name* trusted".

### Errors you may see

| Message | Meaning |
|---|---|
| "Enter a valid host name or IP address" | The host is not a host name. |
| "Host *host* not found" | The name does not resolve. |
| "No certificate received from *host*:*port*" | The server answered without TLS, or not at all, on that port. |
| "This is not a valid PEM certificate" | The pasted text is not a certificate. |
| "This certificate is already trusted." | Nothing to add. |
| "Hangar is read-only for now: the certificate cannot be added." | Hangar is in read-only mode. |

## Certificate {#access-ssl-certificate}

![A trusted certificate](../images/security/certificates/access-ssl-certificate.png)

### What it shows

**Subject**, **Issuer**, **Serial number**, **Valid from**, **Valid until**, **SHA-1 fingerprint**.

### Actions

- **Remove certificate** — "Connections to servers that use it fail again until it is added back." Done: "Certificate
  *name* no longer trusted".

### Errors you may see

- "Hangar is read-only for now: the certificate cannot be removed."

### Who can use it

Reading needs `ssl-truststore:read`; removing `ssl-truststore:delete`.
