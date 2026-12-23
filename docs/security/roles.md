---
title: Roles
summary: Group privileges and other roles into roles, give them to people, and map the groups of a directory or identity provider to Hangar roles.
screens: [access-roles, access-roles-new, access-role]
order: 20
---

# Roles

"A role groups privileges and other roles. People get roles; a group of a directory can be mapped to a role."

A person's rights are the union of everything their roles give, including the roles those roles contain. Two kinds of
role exist:

- **Hangar role** — defined here, with its own ID.
- **External role mapping** — a role whose ID is the name of a group (or role) of a directory or identity provider.
  Everyone who belongs to that group gets the privileges and roles you put in it. This is how you give rights to a
  whole team managed in your directory.

Built-in roles (`hangar-admin`, `hangar-anonymous`) are read-only.

## Roles {#access-roles}

![The list of roles](../images/security/roles/access-roles.png)

### What it shows

One row per role: **Role ID**, **Role name**, **Source** (Hangar, or the directory or identity provider of a mapping),
**Role description**, and **Kind** (built in or not). Use **Filter list** to find a role. Click a row to open it.
Empty: "No roles yet".

### Actions

- **Create role** — opens the form below.

### Who can use it

Users with `roles:read` and `privileges:read`; **Create role** also needs `roles:create`.

## Create role {#access-roles-new}

![Creating a role](../images/security/roles/access-roles-new.png)

### Fields

#### Type {#access-role-type}

**Hangar role** or **External role mapping**.

#### Source {#access-role-source}

For a mapping: the directory or identity provider the group comes from — one entry per sign-in source in use (LDAP,
SAML, OAuth 2.0 / OpenID Connect). **External role mapping** cannot be chosen while no such source is in use.

#### Search the external roles {#access-role-search-external}

For a mapping: type at least 3 characters of the group's name ("Type at least 3 characters"); Hangar searches the
source and lists what it finds under **External role**. Choosing one fills in the Role ID. If nothing is found ("No
external role found: the ID can still be typed below."), type the exact group name in **Role ID** — for example a group
that no one has signed in with yet.

#### Role ID {#access-role-id}

The identifier of the role; for a mapping, the exact name of the external group. Required, unique ("A role with ID
*ID* already exists."), without spaces at the start or end. It cannot be changed afterwards.

#### Role name, Role description {#access-role-name}

How the role is shown in lists. The name is required.

#### Privileges given {#access-role-privileges}

The privileges of the role. Pick them in the list; the filter field finds them by name. See [Privileges](privileges.md).

#### Roles contained {#access-role-roles}

Other roles whose privileges this role includes. A role cannot contain itself, even through other roles ("Role *a*
cannot include itself, even through other roles.").

### Actions

- **Create role** — creates the role ("Role *name* created"). **Cancel** — back to the list.

### Errors you may see

- "A role with ID *ID* already exists."
- "Remove the spaces at the start or end."
- "Role *ID* includes the unknown privilege *name*." / "Role *ID* includes the unknown role *name*." — deleted meanwhile.
- "Role *a* cannot include itself, even through other roles."

## Role {#access-role}

![A role](../images/security/roles/access-role.png)

The same fields; the type and ID cannot be changed. A built-in role is read-only: "Built-in role: read only."

### Actions

- **Save** — "Role *name* saved".
- **Delete role** — "It is taken away from every role that contains it and from every person who has it." Done: "Role
  *name* deleted".

### Errors you may see

- "This role was changed meanwhile. Reload it and try again."
- "Role *ID* is built in and cannot be changed or deleted."

### Who can use it

Reading needs `roles:read` and `privileges:read`; saving `roles:update`; deleting `roles:delete`.
