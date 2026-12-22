---
title: Users
summary: Create and manage local users, give roles to people from a directory or single sign-on, change passwords and reset user tokens.
screens: [access-users, access-users-new, access-user]
order: 10
---

# Users

A *user* is a person, or a service account used by a build server. Hangar knows two kinds:

- **Local users** live in Hangar: their name, email address, password, status and roles are kept here.
- **External users** come from a *source* outside Hangar — an LDAP directory, a SAML or an OpenID Connect identity
  provider. Their identity, password and the roles their directory gives them stay there; in Hangar you only add
  **Hangar roles** to them.

A local user and a directory user with the same ID are two different people for Hangar, each with their own roles.

## Users {#access-users}

![The list of users](../images/security/users/access-users.png)

### What it is for

"Local accounts, and people from a directory or single sign-on, found by the start of their ID." Find a user to change
their details or roles, or create a local user.

### Fields

#### Source {#access-users-source}

Where to look: **Local** (the default), then one entry per sign-in source in use — LDAP, SAML, OAuth 2.0 / OpenID
Connect. SAML and OpenID Connect users appear here once they have signed in at least once.

#### User ID starts with {#access-users-search}

Narrows the list to the users whose ID starts with what you type, without regard to case. For a local source, an empty
field lists every user. For a directory, Hangar never lists the whole directory: "Type the start of a user ID: a
directory is never listed whole." At most 100 users of an external source are shown.

### What it shows

One row per user: **User ID**, **Source**, **First name**, **Last name**, **Email** and **Status** (Active, Disabled,
Locked, Must change password). Click a row to open the user. Empty: "No users yet"; nothing found: "No user ID starts
with “*text*”" or "No *source* user found".

### Actions

- **Create local user** — opens the form below.

### Who can use it

Users with the privileges to read users and roles (`users:read` and `roles:read`); **Create local user** also needs
`users:create`.

## Create local user {#access-users-new}

![Creating a local user](../images/security/users/access-users-new.png)

### Fields

#### User ID {#access-user-user-id}

The name the person signs in with. Required and unique ("This user ID is already taken"); it cannot be changed
afterwards.

#### First name, Last name, Email {#access-user-name}

Required. The email address must be valid.

#### Status {#access-user-status}

- **Active** — the person can sign in.
- **Disabled** — the person cannot sign in, and their user token and API keys are deleted. Their open sessions are
  closed on every instance within 5 seconds.

Hangar may also show **Must change password** (the account must change its password at the next sign-in) and
**Locked**; you cannot choose them.

#### Password, Confirm password {#access-user-password}

The first password of the account, typed twice ("The two passwords differ" otherwise). It must meet the password
policy, if one is set ([Sessions and passwords](sessions-and-passwords.md#password-policy)). Give it to the person by a
safe channel; they can change it in [My account](../using/my-account.md#account-password).

#### Roles {#access-user-roles}

The roles of the user; at least one. Pick them in the list; use the filter field to find a role by name. A user who
should only browse can get `hangar-anonymous`; an administrator gets `hangar-admin`.

#### Default role {#access-user-default-role}

If an administrator has set a default role (capability "Default role" and realm **Default role** in use), the form
says "Default role — Every signed-in user also gets this role:" followed by the role. You do not need to give it.

### Actions

- **Create user** — creates the user ("User *ID* created").
- **Cancel** — back to the list.

### Errors you may see

- "This user ID is already taken"
- "Unknown roles: *roles*" — a role was deleted meanwhile.
- "This password does not meet the password policy" (or the message of your policy)
- "Required", "This is not an email address."

## User {#access-user}

![A local user](../images/security/users/access-user.png)

### What it is for

Change the details, status and roles of a user, change a local user's password, reset their user token, or delete them.
The source of the user is shown next to the name.

### Local user

The same fields as [Create local user](#access-users-new), without the password; the user ID cannot be changed.
**Save** saves them ("User *ID* saved").

### External user {#access-user-external}

For a user from a directory or an identity provider, "Roles from the external directory are managed there.": the name,
email and status are read-only, and **Roles from the directory** lists the roles the directory gives (its groups). You
can only add **Hangar roles**, which the user gets in addition. **Save** saves them ("Local roles of *ID* saved").

If you cannot change the user at all, the form says "You cannot edit this user: permission missing or user managed by
an external directory".

### Actions

#### Change password {#access-user-change-password}

For a local user. Opens **Change password**: "New password for *user*. Before it is sent, you confirm your own
password." Type the new password twice, then confirm **your own** password in
[Confirm your password](../using/working-in-hangar.md#confirm-password). Done: "Password updated".

Changing the password of another user needs every right (`*`): an administrator. Users change their own password in
[My account](../using/my-account.md).

#### Reset user token {#access-user-reset-token}

Shown when user tokens are on. "Build tools using the current token stop working. A new token is made at the next
request." Use it when a token has leaked. Done: "User token of *ID* reset".

#### Delete user {#access-user-delete}

"This person can no longer sign in, and their keys and token stop working." Done: "User *ID* deleted".

You cannot delete:

- your own account ("You cannot delete your own account");
- the user that guests act as ("The anonymous user cannot be deleted");
- a directory (LDAP) user ("This user comes from an external directory and cannot be deleted here.") — remove them
  from the directory instead.

SAML and OpenID Connect users can be deleted: Hangar forgets its local copy, which is made again at their next
sign-in.

### Errors you may see

- "This user was changed meanwhile. Reload it and try again."
- "You are not allowed to change this user's password"
- "Your confirmation has expired, please confirm again"
- "User *ID* not found." — the user was deleted meanwhile.

### Related task {#access-user-api-keys-task}

Deleting or disabling a user deletes their user token and the API keys of formats (such as an npm token) at once. If
users disappear another way, the task **Delete API keys of removed users** (Operations › Tasks) removes the keys left
behind; schedule it if your users come and go through a directory.

### Who can use it

Reading needs `users:read` and `roles:read`; saving `users:update`; deleting `users:delete`; resetting a token
`usertoken-settings:update`; changing another user's password, every right.
