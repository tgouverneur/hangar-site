---
title: Outbound HTTP
summary: How Hangar reaches remote registries — User-Agent, timeout, retries, and the HTTP and HTTPS proxy servers of your network.
screens: [settings-http]
order: 50
---

# Outbound HTTP

Proxy repositories and webhooks make requests to other sites. These
settings apply to every such request; a proxy repository can override the timeout, the retries and the User-Agent
suffix in its own form (section [Outbound HTTP](repositories.md#admin-repository-outbound)). There is one setting for
all the instances of Hangar; a change reaches every instance within 5 seconds.

Every outbound request carries the header `User-Agent: Hangar/*version* (*system*; *version of the system*;
*architecture*; <Java version>)`, followed by the suffix you set.

## Outbound HTTP {#settings-http}

![The Outbound HTTP settings](../images/repositories/outbound-http/settings-http.png)

Open **Operations › Server settings › HTTP and proxy**.

### What it is for

"How the server reaches remote sites." Set it when Hangar must go through your company's proxy server to reach the
Internet, or when remote registries are slow.

### Fields

#### Requests {#settings-http-requests}

- **User-Agent suffix** — "Added at the end of the User-Agent header of every outbound request". Some registries ask to
  identify heavy users; put a contact or a name here.
- **Timeout (seconds)** — how long to wait for an answer, 1 to 3600.
- **Retries** — how many times a failed request is tried again, 0 to 10.
- **Trust the certificates stored in this server** — also accept the certificates added in Access › SSL certificates
  (see [SSL certificates](../security/certificates.md)), for remotes whose certificate is signed by an internal
  authority.

#### HTTP proxy and HTTPS proxy {#settings-http-proxy}

Check **Use an HTTP proxy** (and, if your HTTPS traffic goes through another server, **Use an HTTPS proxy**), then give:

- **Proxy host** — "A host name or an IP address, not an address with http://", for example `webproxy.example.org`.
- **Proxy port** — for example `3128`.
- **Proxy sign-in** — check it if the proxy server asks for a **User name** and a **Password** (basic authentication).
  The password is stored encrypted, never shown again, and kept when you leave the field as it is.

When only the HTTP proxy is on, it is used for HTTPS requests too.

#### Hosts reached without proxy {#settings-http-non-proxy-hosts}

"One per line; * only at the start or the end", for example `*.example.org` or `10.0.*`. Requests to these hosts go
straight to them. A value Hangar cannot use is refused: "Use letters, digits, -, _, ., :, [ and ] only, with * only at
the start or the end, and no |."

### Actions

- **Save** — "Outbound HTTP settings saved.".
- **See the permitted remote hosts.** — opens [Permitted remote hosts](../system/remote-hosts.md#settings-http-remote-hosts).

### Who can use it

Reading needs `settings:read`; saving needs `settings:update`. Without it, the page is read-only: "Read-only view:
fields left at their default value and disabled sign-in are not shown. Ask an administrator to change these settings."

## Permitted remote hosts {#remote-hosts}

On top of these settings, proxy repositories may only reach the hosts of a list: the public registries Hangar
supports, and the hosts an administrator adds when creating a Helm proxy. See
[Permitted remote hosts](../system/remote-hosts.md#settings-http-remote-hosts).
