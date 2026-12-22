---
title: Nodes
summary: See the instances of your Hangar cluster, give them a readable name, and switch the cluster to read-only mode.
screens: [nodes]
order: 60
---

# Nodes

Hangar runs as a cluster of one or more **instances** (also called nodes). They share the database and the storage, and
each one runs the whole application behind the load balancer. When an instance stops, the others keep serving.

## Nodes screen {#nodes}

Operations > **Nodes** shows, at the top, the [read-only mode](read-only-mode.md) of the cluster, then one card per
instance.

![The Nodes screen: read-only mode at the top, then one card per instance.](../images/system/nodes/nodes.png)

| Field | Meaning |
|---|---|
| Name | The name shown everywhere in Hangar for this instance: its instance name if you gave one, else its node name. |
| Running / Stopped | Running: the instance sent a heartbeat recently. Stopped: it stopped cleanly, or sent no heartbeat for 90 seconds. |
| This instance | The instance that answered your page. |
| Instance ID | A stable identifier, used in the logs, the support ZIP, the webhooks and the API. |
| Node name | The name the instance got at start-up: the `HANGAR_NODE_NAME` setting of the deployment, else its host name. |
| Address | Address and port of the instance in the network of the cluster. |
| Version | The version of Hangar it runs. |
| Last heartbeat | When it last told the cluster it is alive. |

When no instance is known yet: "No instance is known yet."

### Rename {#nodes-rename}

**Rename** opens "Name shown for {node name}". **Instance name**: the name shown for this instance in Hangar; leave it
empty to show its node name again. Useful when node names are generated, as with Kubernetes pods. "Instance renamed to
{name}." confirms it. The node name itself does not change.

### Who can use it {#nodes-privileges}

The Nodes screen needs every privilege (`*`), like the read-only mode it shows. Renaming an instance needs
`nodes:update`.

## Instance identity {#instance-identity}

The **Instance identity** capability (Operations > Server settings > [Capabilities](capabilities.md)) is created by
Hangar. Its status lists the identifier of the cluster and the identifier of each instance. It has no settings.

## Through the API {#api}

| Operation | Use |
|---|---|
| `GET /api/v1/instances` | The instances and their state (`nodes:read`). |
| `PUT /api/v1/instances/{instanceId}/display-name` | Rename one (`nodes:update`). |
| `GET /api/v1/node-identity` | The identifier and node name of the instance that answers, and the identifier of the cluster (`*`). |

See [Using the API](../reference/api.md).
