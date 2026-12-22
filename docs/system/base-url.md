---
title: Public address
summary: How Hangar knows the address people reach it at, and when to fix that address once and for all.
screens: []
order: 50
---

# Public address

Hangar writes its own address in several places: the links of the emails it sends, the addresses in the answers of
its API and of some clients (repository indexes, Docker and npm answers), the metadata and return addresses of single
sign-on, the snippets of the screens. That address is the *public address*.

## Detected from each request {#detected}

By default, Hangar takes the public address from each request: the scheme, host and port the client used, as passed on
by the proxy in front of Hangar (`X-Forwarded-Proto`, `X-Forwarded-Host`, `X-Forwarded-Port`, or `Forwarded`). People
who reach Hangar under two names each get links with the name they used.

## Fixed by an administrator {#forced}

When the proxy in front of Hangar cannot pass the public address on, or when Hangar must use one address whatever the
request, fix it with the capability **Public address** (Operations › Server settings › Capabilities): "Use only behind a
reverse proxy that shows Hangar under another address. Used in emails."

#### Address {#base-url-address}

"Address of Hangar as seen by its users, behind the reverse proxy." A full web address, for example
`https://hangar.example.org`. Required.

While the capability is active, Hangar uses this address for every link, whatever the request; once it is disabled or
deleted, the address is detected from each request again. The change applies on every instance within 5 seconds.

Outside of a request (a scheduled task that sends an email, for example), Hangar uses the address of the capability.

The setting of the server `HANGAR_BASE_URL_FORCE` (default `false`) gives the initial state of this choice at the first
start ([Environment variables](../reference/environment-variables.md#server)).
