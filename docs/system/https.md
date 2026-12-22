---
title: HTTPS
summary: Where HTTPS is handled in each kind of installation, what Hangar adds to it, and what to check behind a reverse proxy.
screens: []
order: 70
---

# HTTPS

Hangar's servers speak plain HTTP on the internal network of the installation. HTTPS — the certificate browsers and
build tools see — is handled **in front of them**, by a proxy:

| Installation | Who handles HTTPS | Where to set the certificate |
|---|---|---|
| On a VM (installer) | The HTTPS proxy the installer sets up next to Hangar | The setup assistant, at the first visit: upload your certificate, or keep a temporary self-signed one. See [Install on a VM](../install/vm.md#setup). |
| On Kubernetes (chart) | Your Ingress controller (and cert-manager, if you use it) | Your Ingress, not Hangar. See [Install on Kubernetes](../install/kubernetes.md#values). |
| Behind your own reverse proxy | Your proxy | Your proxy. |

Whatever the installation, people and build tools should reach Hangar over HTTPS only: passwords and tokens travel in
every request.

## What the proxy in front of Hangar does {#front-proxy}

The proxy of the VM installation accepts TLS 1.2 and TLS 1.3 and redirects plain HTTP to HTTPS. Once your own
certificate is in place — not while the temporary self-signed one is — it adds `Strict-Transport-Security` (HSTS) to its
answers, so that browsers come back over HTTPS only. On Kubernetes, set HSTS in your Ingress if you want it.

## Behind a reverse proxy of your own {#reverse-proxy}

Hangar builds the links it gives out (in emails, in API answers, in the metadata of single sign-on) from the address the
request was sent to. Behind a proxy, that is the address of the proxy: make sure it passes it on.

- Send `X-Forwarded-Proto` (`https`), `X-Forwarded-Host` (the public host name) and `X-Forwarded-Port` (the public
  port), or the standard `Forwarded` header. Hangar refuses a request whose `Host` or `X-Forwarded-Proto` header is
  malformed (`400`, without a body).
- Or fix the public address once and for all: see [Public address](base-url.md).
- Set `HANGAR_COOKIE_SECURE=true` so that the session cookie is only sent over HTTPS
  ([Environment variables](../reference/environment-variables.md#security)).
- Allow large uploads (container image layers, archives) and long downloads in the proxy: Hangar itself sets no size
  limit on uploads.

## Certificates Hangar trusts {#trusted}

This page is about the certificate Hangar *presents*. The certificates Hangar *accepts* when it connects to other
servers (remote repositories, directories, email server) are set in [SSL certificates](../security/certificates.md).
