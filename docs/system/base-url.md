---
title: Public address
summary: Tell Hangar the address its users reach it at, so that links in its answers and emails are right.
screens: []
order: 80
---

# Public address

Hangar writes its own address in several places, such as the links in its emails and some addresses in its answers.
By default it takes this address from each request it receives (scheme, host and port, as given by the reverse proxy
headers). Behind a reverse proxy or a load balancer that shows Hangar under
another name, that guess can be wrong; the **public address** fixes it.

## Set during the setup {#setup}

The [setup wizard](../install/setup-wizard.md#public-address) asks for the public address and creates the **Public
address** capability with it. On a VM or Kubernetes, it must start with `https://`.

## Public address capability {#capability}

Operations > Server settings > [Capabilities](capabilities.md), kind **Public address** (group Core). Only one can exist.

### Address {#capability-address}

Required: the address of Hangar as its users see it, for example `https://hangar.example.org`. Use a full address
(scheme and host, an optional port and path), without `?` or `#`.

While the capability is on, every instance uses this address (within 5 seconds of a change). Turned off or deleted, Hangar goes back to taking the
address from each request.

## When to change it {#when}

- You moved Hangar to a new name: change the address here, then update the clients (Maven settings, npm
  configuration, Docker daemon…).
- Links in emails or in client answers point to an internal name or to plain `http://`: set the address seen by your
  users.

The address does not change how Hangar listens: the reverse proxy, the ingress or the HTTPS proxy of the VM still decide
which name and port reach it.
