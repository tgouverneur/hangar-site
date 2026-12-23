---
title: Permitted remote hosts
summary: The only hosts proxy repositories may reach, how a host is added when you create a Helm proxy repository, and how Hangar refuses private and local addresses.
screens: [settings-http-remote-hosts]
order: 60
---

# Permitted remote hosts

A proxy repository downloads from a remote registry on behalf of its clients. To keep Hangar from being used to reach
anything else — an internal service, the metadata service of a cloud machine — Hangar checks every remote address two
ways:

1. the host must be in the list of **permitted remote hosts**;
2. the address must not point to a forbidden network (see [Private and local addresses](#private-networks)).

## The list {#remote-hosts-list}

**Permitted by default**, and impossible to remove: the public registries of the formats Hangar supports, and the hosts
they serve their files from.

| Format | Hosts |
|---|---|
| maven2 | `repo1.maven.org`, `repo.maven.apache.org` |
| apt | `deb.debian.org`, `security.debian.org`, `archive.ubuntu.com`, `security.ubuntu.com`, `ports.ubuntu.com` |
| npm | `registry.npmjs.org` |
| pypi | `pypi.org`, `files.pythonhosted.org` |
| docker | `registry-1.docker.io`, `auth.docker.io`, `production.cloudflare.docker.com`, `production.cloudfront.docker.com` |
| helm | `charts.helm.sh` |

**Added**: Helm charts are published on many hosts. When you create a Helm proxy repository whose remote address is on
a host not in the list, the creation form offers "Add *host* to the permitted remote hosts" ("Proxy repositories reach
only permitted hosts. Without it, the repository is refused."). Tick it and the host is added with the repository;
without it, the creation is refused: "Host *host* is not in the list of permitted remote hosts." An added host covers
that exact name only, not its subdomains.

The list is shared by every instance of Hangar, and a change applies everywhere within 5 seconds.

## Permitted remote hosts {#settings-http-remote-hosts}

![The list of permitted remote hosts](../images/system/remote-hosts/settings-http-remote-hosts.png)

Open it from **Operations › Server settings › HTTP and proxy**, link "See the permitted remote hosts."

### What it shows

"Proxy repositories reach only these hosts. Hosts permitted by default cannot be removed; a host is added when a Helm
proxy repository is created for it."

One row per host: **Host**, **Origin** (**By default** or **Added**), **Added by** and **Added on (UTC)** for an added
host. Empty: "No host is permitted."

### Actions

#### Remove {#settings-http-remote-hosts-remove}

Shown for an added host. "Proxy repositories that use this host keep their settings, but can no longer reach it." Done:
"*host* is no longer a permitted remote host." Their requests to that host fail from then on.

**Back to outbound HTTP** returns to the HTTP and proxy settings.

### Errors you may see

| Message | Meaning |
|---|---|
| "*host* is permitted by default and cannot be removed." | Default hosts stay. |
| "Host *host* is not in the list." | Already removed. |
| "Host *host* is already permitted." | Adding a host twice (API). |
| "Enter a host name such as charts.example.org, without scheme, port or path." | Adding something that is not a host name (API). |
| "The server is in read-only mode; changes are refused for now." | Hangar is in read-only mode. |

### Who can use it

Reading the list needs `settings:read`. Adding a host needs the right to create a Helm repository; removing one, the
right to delete a Helm repository.

## Private and local addresses {#private-networks}

Whatever the list says, Hangar refuses a remote address of a proxy repository or of an S3 storage whose host is empty
("Host must not be empty.") or resolves to the metadata service of cloud machines, `169.254.169.254` ("Host points to a
private or local address: 169.254.169.254 (blocked address)").

By default, other private and local addresses are allowed, so that a proxy can point to a registry of your own network.
To forbid them, set these settings of the server ([Environment variables](../reference/environment-variables.md#outbound)):

| Setting | Effect |
|---|---|
| `HANGAR_PROXY_ALLOW_PRIVATE_NETWORKS=false` | Refuse hosts that resolve to a loopback, link-local or private network address ("Host points to a private or local address: *ip* (*reason*)"), and hosts that do not resolve ("Host *host* cannot be resolved."). |
| `HANGAR_PROXY_PRIVATE_NETWORKS_ALLOWED_IPS` | With the above: addresses still allowed, separated by commas, for example `10.0.0.5`. |
| `HANGAR_PROXY_PRIVATE_NETWORKS_ALLOWED_DOMAINS` | With the above: host names still allowed, separated by commas, for example `registry.internal.example.org`. |
| `HANGAR_PROXY_PRIVATE_NETWORKS_CACHE_SIZE`, `…_CACHE_EXPIRATION` | How many host checks Hangar remembers (1000) and for how long (`10m`). |

The two lists have no effect while private networks are allowed; Hangar says so in its log at start-up ("Allowed
addresses have no effect while private networks are allowed").
