---
title: Access and security
summary: Who may sign in to Hangar and what each person may do there — users, roles, privileges, sign-in methods, guest access, user tokens and trusted certificates.
screens: [access]
order: 1
---

# Access and security

Hangar decides two things for every request, whether it comes from the screens, the API or a build tool:

1. **Who is asking** (authentication): a local account, a directory account (LDAP), a person signed in through single
   sign-on (SAML or OpenID Connect), a user token, or a guest who did not sign in.
2. **What they may do** (authorisation): the privileges given by their roles.

## The notions {#concepts}

![A user, or a directory group, gets roles; roles give privileges and contain other roles; the rights of the person are the union of every permission reached](../animations/access-model.svg)

| Notion | What it is | Page |
|---|---|---|
| **User** | A person or a service account. Local users live in Hangar; others come from a directory or an identity provider and only receive extra roles in Hangar. | [Users](users.md) |
| **Privilege** | The smallest permission: an action on something, such as reading the content of a repository. | [Privileges](privileges.md) |
| **Role** | A named set of privileges and of other roles. People get roles, never privileges directly. A group of a directory can be mapped to a role. | [Roles](roles.md) |
| **Realm** | A way of signing in (local users, LDAP, SAML, OpenID Connect, user tokens, npm tokens, default role), tried in the order the administrator sets. | [Realms](realms.md) |
| **Guest (anonymous) access** | What visitors who do not sign in may do: they act as a dedicated user and its roles. | [Anonymous access](anonymous-access.md) |
| **User token** | A pair of codes that build tools use instead of a person's password. | [User tokens](user-tokens.md) |
| **Trusted certificate** | A certificate Hangar accepts when it connects to another server over TLS. | [SSL certificates](certificates.md) |

How sessions, passwords and the protection against forged requests work is described in
[Sessions and passwords](sessions-and-passwords.md); how Hangar protects the passwords and secrets it stores, in
[Encryption keys](encryption-keys.md).

### Built-in roles and privileges

Hangar comes with built-in privileges for every screen and API (for example `hangar-users-read`) and two built-in
roles: `hangar-admin`, which has every right, and `hangar-anonymous`, the role of guests. Built-in roles and privileges
are read-only: they cannot be changed or deleted ("Role hangar-admin is built in and cannot be changed or deleted.").
Create your own roles that contain them.

### A change is seen everywhere within 5 seconds

Every change of users, roles, privileges, realms, guest access, certificates or token settings is applied by every
instance of Hangar within 5 seconds. Disabling or deleting an account closes its open sessions on every instance.

### Audit

When the audit trail is on (capability "Audit trail"), every change made on these screens is recorded, as well as
failed sign-ins, with who made it and when.

## Access {#access}

![The Access page](../images/security/index/access.png)

### What it is for

The entry point of the access screens: "Who may sign in to Hangar, and what each person may do there." It lists, as
links, the access screens you may open, in the order of the Access section of the menu. If none is open to you, it says
"No access screen is open to you".

### Who can use it

Every signed-in user; each entry follows the rights of its screen.

## Typical tasks {#tasks}

#### Give a team access to its repositories {#task-team-access}

1. In [Privileges](privileges.md), check that a privilege gives the access you want (for example the built-in
   privileges of the repositories, or a *Repository content* privilege for one repository).
2. In [Roles](roles.md), create a role that gives those privileges.
3. In [Users](users.md), give the role to each person — or, with a directory, map the directory group of the team to
   the role.

#### Let people sign in with their company account {#task-directory}

1. In [LDAP](ldap.md), add the directory, verify the connection, then the user and group mapping.
2. In [Realms](realms.md), put **LDAP** in use.
3. In [Roles](roles.md), map the directory groups to Hangar roles.

#### Reach a server whose certificate is signed by an internal authority {#task-internal-certificate}

1. In [SSL certificates](certificates.md), add the certificate, read from the server or pasted.
2. In the form that connects to that server (proxy repository, directory, email server…), turn on
   **Trusted certificates**.

#### When someone leaves {#task-leaver}

Set the user's status to **Disabled**, or delete the user. Their user token and API keys stop working at once, and
their open sessions are closed on every instance within 5 seconds.
