---
title: System administration
summary: What the Operations and Server settings screens are for, who may use them, and how they behave in a cluster.
screens: []
order: 1
---

# System administration

This part of the documentation is for the people who run Hangar: they keep it healthy, configure the server-wide
features and plan the background work. Developers who only use repositories do not need it.

## Where the screens are {#where}

Every screen described here is in the **Operations** section of the menu:

| Menu entry | Screen | Page |
|---|---|---|
| Status | Health of each instance | [Status](../support/status.md) |
| Nodes | Instances of the cluster, read-only mode | [Nodes](nodes.md), [Read-only mode](read-only-mode.md) |
| Updates | Installed and latest version, version check, one-click update | [Updates](updates.md) |
| Tasks | Scheduled tasks | [Scheduled tasks](tasks.md) |
| Logs > Log files, Log levels | Log files of each instance, levels of the loggers | [Logs](../support/logs.md) |
| Support > System information, Support ZIP | Diagnostic data for a support case | [Support ZIP and system information](../support/support-bundle.md) |
| Server settings > Email server | Outgoing mail | [Email server](email.md) |
| Server settings > Capabilities | Optional server features: public address, webhooks, audit trail… | [Capabilities](capabilities.md) |
| Server settings > API | Interactive reference of the API | [Using the API](../reference/api.md) |

The storage screens (**Repositories > Storage**) are described in [Storage](../storage/index.md).

## Who can use them {#privileges}

Each screen needs a privilege; a user who does not have it does not see the menu entry. The administrator role has all
of them. To give part of the work to someone else, create a role with only the privileges below.

| Privilege | Lets you |
|---|---|
| `settings:read` | see Email server, Updates and the API reference |
| `settings:update` | change the email settings, send a test email, change the version check and run it now |
| `capabilities:read`, `create`, `update`, `delete` | see, create, change and delete capabilities |
| `tasks:read`, `create`, `update`, `delete`, `start`, `stop` | see, create, change, remove, start and stop scheduled tasks |
| `metrics:read` | see Status, read the metrics and the thread dump through the API |
| `logging:read`, `create`, `update` | read log files, add a marker line, change log levels |
| `atlas:read`, `create` | see System information and Support ZIP, build a support ZIP |
| `wonderland:download` | download a support ZIP |
| `nodes:read`, `update` | list the instances, rename one |
| every privilege (`*`) | the Nodes screen, read-only mode, the one-click update and the new-version notice |

## One Hangar, several instances {#cluster}

Hangar always runs as a cluster: one or more instances that share the same database and the same storage. Each instance
runs the whole application, so the cluster keeps serving when one of them stops.

What this means for administration:

- **Settings are shared.** A change made on any instance (email, capabilities, log levels, read-only mode, tasks) is
  applied by every instance within 5 seconds.
- **Some screens show one instance at a time.** Status, Log files, System information and Support ZIP let you choose
  the instance; the one that answered your page is chosen first and is marked "(this instance)".
- **A scheduled task runs once for the whole cluster**, on one instance, unless its kind works on files local to each
  instance.

## Before the setup is finished {#before-setup}

Right after installation, Hangar serves only the [setup wizard](../install/setup-wizard.md). Every other screen, the API
and the repositories answer "Hangar is not set up yet. Complete the setup wizard first." until the wizard ends. No task,
webhook or version check runs during that time.
