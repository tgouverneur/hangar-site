---
title: Public address
summary: Tell Hangar the address its users reach it at, so that links in its answers and emails are right.
screens: []
order: 80
---

# Public address

Hangar writes its own address in several places: the links of the emails it sends, the addresses in the answers of
its API and of some clients (repository indexes, Docker and npm answers), the metadata and return addresses of single
sign-on, the snippets of the screens. That address is the *public address*.

## Detected from each request {#detected}

By default, Hangar takes the public address from each request: the scheme, host and port the client used, as passed on
by the proxy in front of Hangar (`X-Forwarded-Proto`, `X-Forwarded-Host`, `X-Forwarded-Port`, or `Forwarded`). People
who reach Hangar under two names each get links with the name they used. Behind a reverse proxy or a load balancer
that shows Hangar under another name, that guess can be wrong; the **public address** fixes it.

## Set during the setup {#setup}

The [setup wizard](../install/setup-wizard.md#public-address) asks for the public address and creates the **Public
address** capability with it. On a VM or Kubernetes, it must start with `https://`.

## Fixed by an administrator {#forced}

When the proxy in front of Hangar cannot pass the public address on, or when Hangar must use one address whatever the
request, fix it with the capability **Public address**.

### Public address capability {#capability}

Operations > Server settings > [Capabilities](capabilities.md), kind **Public address** (group Core). Only one can exist.

#### Address {#base-url-address}

Required: the address of Hangar as its users see it, for example `https://hangar.example.org`. Use a full address
(scheme and host, an optional port and path), without `?` or `#`.

While the capability is on, every instance uses this address for every link, whatever the request (within 5 seconds of
a change). Turned off or deleted, Hangar goes back to taking the address from each request. Outside of a request (a
scheduled task that sends an email, for example), Hangar uses the address of the capability.

The setting of the server `HANGAR_BASE_URL_FORCE` (default `false`) gives the initial state of this choice at the first
start ([Environment variables](../reference/environment-variables.md#server)).

## When to change it {#when}

- You moved Hangar to a new name: change the address here, then update the clients (Maven settings, npm
  configuration, Docker daemon…).
- Links in emails or in client answers point to an internal name or to plain `http://`: set the address seen by your
  users.

The address does not change how Hangar listens: the reverse proxy, the ingress or the HTTPS proxy of the VM still decide
which name and port reach it.
