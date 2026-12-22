---
title: LDAP
summary: Connect Hangar to one or more LDAP directories, map their users and groups, verify the settings, and order the directories.
screens: [access-ldap, access-ldap-new, access-ldap-server]
order: 70
---

# LDAP

"Directories people sign in with, tried in this order."

Connect Hangar to your company directory (OpenLDAP, Active Directory, or any LDAP v3 server) and people sign in to the
screens, the API and their build tools with their directory account. Hangar checks their password against the
directory and reads their groups, which become *external roles*: map a group to a Hangar role in [Roles](roles.md) to give
the whole group its rights.

Directory users are not copied into Hangar. Their name, email and password stay in the directory; in Hangar you can only
give them extra roles ([Users](users.md#access-user-external)).

## Setting up a directory {#ldap-setup}

1. **Add directory**, fill in the **Directory connection** tab, and **Verify connection**.
2. On **Users and groups**, choose the **Configuration template** that matches your directory, adapt the fields, and
   **Verify user mapping**: the users Hangar finds are listed with their roles.
3. **Verify login** with a real account of the directory.
4. Save, then put **LDAP** in use in [Realms](realms.md).
5. In [Roles](roles.md), create an **External role mapping** for each group that needs rights.

With several directories, Hangar asks them in the order of the list; the first that knows the user decides.

## LDAP {#access-ldap}

![The list of directories](../images/security/ldap/access-ldap.png)

### What it shows

One row per directory: **Order**, **Name** and **Address** (for example `ldap://ldap.example.org:389/dc=example,dc=org`).
Click a row to open it. Empty: "No directory yet".

### Actions

- **Add directory** — opens the form below.
- **Reorder** — change the order in which the directories are asked; save it ("Directory order saved").
- **Clear directory cache** — "Hangar forgets the users and groups it read, and reads them again from the directories."
  Use it after a change in the directory that must apply at once; otherwise Hangar reads a user again after a short
  time (2 minutes by default). Done: "Directory cache cleared".

### Who can use it

Reading needs `ldap:read`; adding `ldap:create`; reordering `ldap:update`; clearing the cache `ldap:delete`.

## Add directory {#access-ldap-new}

![Adding a directory, Directory connection tab](../images/security/ldap/access-ldap-new.png)

The form has two tabs. Nothing is saved until **Create directory**.

### Directory connection {#ldap-connection}

#### Name {#access-ldap-name}

A name of your choice, unique ("A directory named *name* already exists.").

#### Protocol, Host, Port {#access-ldap-address}

`ldap` (plain, port 389 usually) or `ldaps` (TLS, port 636 usually); the host name or address of the directory; its
port, 1 to 65535. With `ldaps`, the **Trusted certificates** option lets Hangar accept a certificate signed by an
internal authority (see [SSL certificates](certificates.md)).

#### Search base {#access-ldap-search-base}

The part of the directory Hangar searches, as a distinguished name: for example `dc=example,dc=org`. Required.

#### Authentication method {#access-ldap-auth-scheme}

How Hangar itself signs in to the directory to search it:

- **Simple authentication** — with the username and password below (the usual choice);
- **Anonymous** — without credentials, if your directory allows anonymous searches;
- **DIGEST-MD5**, **CRAM-MD5** — SASL methods, with the **SASL realm** if your directory needs one.

#### Username or DN, Password {#access-ldap-bind}

The account Hangar searches the directory with, for example `cn=hangar-reader,ou=services,dc=example,dc=org`. Give it
read access only. Required except with **Anonymous**. The password is stored encrypted
([Encryption keys](encryption-keys.md)) and never shown again: "Leave empty to keep the saved password."

#### Connection rules {#ldap-connection-rules}

- **Wait before giving up (seconds)** — how long each attempt waits for the directory: 30 by default.
- **Failures before the directory is set aside** — after this many failures in a row (3 by default), Hangar stops asking
  this directory for a while, so that sign-ins do not all wait for an unreachable server.
- **Wait before trying again (seconds)** — how long the directory stays set aside: 300 by default.

Local users and other directories keep working while a directory is unreachable.

**Verify connection** tries the connection with the values of the form, without saving: "Directory *address* reached",
or the reason it failed ("Directory *host*:*port* cannot be reached.", "Search base *base* not found in the directory.",
a refused account…).

### Users and groups {#ldap-users-and-groups}

![Users and groups tab](../images/security/ldap/access-ldap-server-users-and-groups.png)

#### Configuration template {#access-ldap-template}

Fills in the fields below with the usual values of a kind of directory: **Active Directory**, **POSIX, static groups**,
**POSIX, dynamic groups**, **Generic Ldap Server**. Every field can then be changed.

#### User relative DN, Users are in subtrees {#access-ldap-user-base}

Where the users are, relative to the search base (for example `ou=people`); empty for the search base itself. Turn on
**Users are in subtrees** if users are spread in branches below it.

#### Object class, User filter {#access-ldap-user-filter}

The object class of user entries (for example `inetOrgPerson`, or `user` in Active Directory), required; and an
optional LDAP filter that keeps only some of them, for example `(memberOf=cn=hangar-users,ou=groups,dc=example,dc=org)`.

#### Username attribute, Real name attribute, Email attribute {#access-ldap-user-attributes}

The attributes that hold the user ID people sign in with (`uid`, or `sAMAccountName` in Active Directory), their full
name (`cn`) and their email (`mail`). Required.

#### Password attribute {#access-ldap-password-attribute}

"Empty: people are checked by signing in to the directory with their password." Leave it empty unless your directory
needs Hangar to compare a stored password attribute.

#### Map directory groups as roles {#access-ldap-groups-as-roles}

When on, the groups of a user become their external roles. Then choose the **Group type**:

- **Static groups** — groups that list their members. Fill in **Group relative DN**, **Groups are in subtrees**,
  **Group object class** (for example `groupOfNames`), **Group ID attribute** (`cn`), **Group member attribute**
  (`member` or `memberUid`) and **Group member format** — how a member is written in the group, for example
  `uid=${username},ou=people,dc=example,dc=org` or `${username}`, or `${dn}` for the full distinguished name.
- **Dynamic groups** — each user entry lists its groups. Fill in **Member of attribute** (`memberOf`).

### Verifications

All three use the values of the form and save nothing.

- **Verify connection** — see above.
- **Verify user mapping** — lists the **Users found** with their user ID, name, email and roles ("*n* users found"):
  check that the right people and groups come out.
- **Verify login** — "Sign in to the directory with these settings, to check them. Nothing is saved." Give a
  **Directory username** and **Directory password**: "Sign-in test passed on *address*", or "The directory refused this
  user name or password."

### Actions

- **Create directory** — "Directory *name* created". **Cancel** — back to the list.

### Errors you may see

- "A directory named *name* already exists."
- "Enter a port from 1 to 65535.", "This is not a valid host name.", "Required".

## Directory {#access-ldap-server}

![A directory, Directory connection tab](../images/security/ldap/access-ldap-server.png)

The same two tabs and verifications, with **Save** ("Directory *name* saved").

#### Delete directory {#access-ldap-delete}

"Its people can no longer sign in; the Hangar roles given to them are kept." Done: "Directory *name* deleted".

### Who can use it

Reading needs `ldap:read`; saving `ldap:update`; deleting `ldap:delete`.
