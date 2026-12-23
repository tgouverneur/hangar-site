---
title: Privileges
summary: The smallest unit of permission in Hangar — what each type of privilege allows, how permissions are written, and how to create your own.
screens: [access-privileges, access-privileges-new, access-privilege]
order: 30
---

# Privileges

"The smallest unit of permission: an application action, a pattern, or a repository action."

A privilege gives one *permission*, written as segments separated by `:` — for example `users:read` (read the users)
or `repository-view:maven2:releases:read` (read the content of the maven2 repository `releases`). A privilege does
nothing on its own: put it in a [role](roles.md), and give the role to people.

A permission given with `*` covers every value of that segment, and a list separated by commas covers each value of the
list: `repository-view:*:*:browse,read` lets someone browse and read every repository of every format.

## Types of privilege {#privilege-types}

| Type | Fields | Permission it gives | What it governs |
|---|---|---|---|
| **Application** | Domain, Actions | `<domain>:<actions>` | An area of Hangar, such as `users`, `roles`, `tasks`, `settings` |
| **Wildcard** | Permission pattern | the pattern itself | Anything; for experienced administrators |
| **Repository content** | Format, Repository, Actions | `repository-view:<format>:<repository>:<actions>` | The content of repositories: browse, read (download), edit, add (upload), delete |
| **Repository settings** | Format, Repository, Actions | `repository-admin:<format>:<repository>:<actions>` | The settings of repositories: see them in the list, change them, create, delete |
| **Selected content** | Content selector, Format, Repository, Actions | `repository-content-selector:<selector>:<format>:<repository>:<actions>` | Only the part of a repository's content that a *content selector* ([Repositories › Rules › Content selectors](../repositories/content-selectors.md)) matches |

Hangar creates the repository privileges for you: for every repository, one *Repository content* privilege per action
and *Repository settings* privileges, removed again when the repository is deleted; plus privileges for all
repositories and for all repositories of each format.

## Privileges {#access-privileges}

![The list of privileges](../images/security/privileges/access-privileges.png)

### What it shows

One row per privilege: **Name**, **Description**, **Type**, **Permission**, and whether it is built in. Use **Filter
list** to find one. Click a row to open it. Empty: "No privileges yet".

### Actions

- **Create privilege** — opens the form below.

### Who can use it

Users with `privileges:read`; **Create privilege** also needs `privileges:create`.

## Create privilege {#access-privileges-new}

![Creating a privilege](../images/security/privileges/access-privileges-new.png)

### Fields

#### Type {#access-privilege-type}

One of the types above. The other fields depend on it. It cannot be changed afterwards.

#### Name {#access-privilege-name}

The identifier of the privilege: letters, digits, `_`, `-` and `.`, not starting with `_` or `.`. Required and unique
("A privilege named *name* already exists."). It cannot be changed afterwards.

#### Description {#access-privilege-description}

What the privilege is for, shown in lists and in the role form.

#### Domain {#access-privilege-domain}

*Application* type. "Domain of the permission, for example deploy": the area the permission is about. The built-in
privileges use domains such as `users`, `roles`, `privileges`, `settings`, `tasks`, `capabilities`; you can also use a
domain of your own that a client checks.

#### Actions {#access-privilege-actions}

*Application* type: one or more of `create`, `read`, `update`, `delete`, `start`, `stop`, `associate`, `disassociate`,
or `*` for all ("Choose at least one action").

*Repository* types: `browse` (see in lists), `read` (download, read), `edit` (change), `add` (upload, create),
`delete`, or `*`.

#### Permission pattern {#access-privilege-pattern}

*Wildcard* type. "Segments separated by :, lists by commas, * for any". For example `tasks:*` gives every right on
tasks, and `*:read` the right to read everything.

#### Format, Repository {#access-privilege-repository}

*Repository* types. **Format** is a format (maven2, apt, raw, docker, npm, pypi, helm) or every format; **Repository** is
one repository of that format, or every repository. The repository must exist and be of the chosen format.

#### Content selector {#access-privilege-selector}

*Selected content* type: the content selector that says which paths of the repository the privilege covers.

### Actions

- **Create privilege** — "Privilege *name* created". **Cancel** — back to the list.

### Errors you may see

- "A privilege named *name* already exists."
- "Use letters, digits, _ - or . only; do not start with _ or ."
- "Choose at least one action"
- "Unknown privilege type *type*."

## Privilege {#access-privilege}

![A privilege](../images/security/privileges/access-privilege.png)

The same fields, plus the **Permission** the privilege gives. The type and name cannot be changed. Built-in privileges
are shown without any way to edit them: "Built-in privilege: read only."

### Actions

- **Save** — "Privilege *name* saved".
- **Delete privilege** — "It is taken away from every role that gives it." Done: "Privilege *name* deleted".

### Errors you may see

- "This privilege was changed meanwhile. Reload it and try again."
- "Privilege *name* is built in and cannot be changed or deleted."

### Who can use it

Reading needs `privileges:read`; saving `privileges:update`; deleting `privileges:delete`.
