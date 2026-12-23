---
title: Realms
summary: Choose the ways people sign in to Hangar — local users, LDAP, single sign-on, user tokens, npm tokens, default role — and the order Hangar tries them in.
screens: [access-realms]
order: 40
---

# Realms

A *realm* is a way of signing in. Hangar tries the realms in use **in the order you set**, for the screens and for every
request of a build tool or of the API that gives a username and a password. The first realm that accepts them signs the
person in, with the rights given by that realm only.

![A sign-in tried against LDAP first, which does not know the password, then against the local users, which accept it](../animations/realms-order.svg)

A local user and a directory user with the same name are therefore two different people: whichever realm accepts the
password decides who signs in, and which roles apply.

## The realms {#realm-list}

| Realm | What it does | Set up in |
|---|---|---|
| **Local users** | Accounts kept in Hangar, with their password. | [Users](users.md) |
| **LDAP** | Accounts of your directories, checked against them; their groups become external roles. | [LDAP](ldap.md) |
| **SAML** | Single sign-on through a SAML 2.0 identity provider ("Sign in with your organisation"). | [SAML](saml.md) |
| **OAuth 2.0 / OpenID Connect** | Single sign-on through an OpenID Connect identity provider. | [OAuth 2.0 / OpenID Connect](oidc.md) |
| **User tokens** | Accepts the name code and pass code of a user token in place of a username and password. | [User tokens](user-tokens.md) |
| **npm tokens** | Accepts the token that `npm login` obtains from an npm repository. | [npm client guide](../clients/npm.md#login) |
| **Default role** | Gives every signed-in user an extra role, chosen in the capability "Default role". It signs no one in by itself. If that role does not exist, the [Status](../support/status.md) page shows a failing check: "Default role *role* does not exist." | [Capabilities](../system/capabilities.md) |

A realm whose part of Hangar is not available is not offered. A new installation uses **Local users** only.

## Realms {#access-realms}

![The Realms page](../images/security/realms/access-realms.png)

### What it is for

"The ways people sign in, tried in this order. The first one that accepts the username and password signs the person in,
with the rights given by that way only: a local user and a directory user with the same name are two different
people."

### Fields

#### Available {#access-realms-available}

The realms not in use. **Use** moves one to the end of the list in use. "Every realm is in use." when none is left.

#### In use, in order {#access-realms-active}

The realms in use, in the order Hangar tries them. Move one with the up and down arrows; the close button stops using
it. Put first the realm most people sign in with: a realm that does not know the person costs a little time, and a
directory that cannot be reached costs the wait of its connection rules (see [LDAP](ldap.md#ldap-connection-rules)).

### Actions

- **Save** — applies the new list on every instance within 5 seconds ("Realms saved"). **Cancel** puts back the saved
  list.

#### Stop signing in with local users {#access-realms-remove-local}

Removing **Local users** asks first: "Local users, the administrator among them, will no longer be able to sign in with
their password." Type **I understand** to go on. Make sure you can sign in another way first — for example with a
directory account that has an administrator role.

### Errors you may see

| Message | Meaning |
|---|---|
| "Keep at least one realm, including one that lets an administrator sign in" | The list is empty, or contains only realms that sign no one in by password (user tokens, default role). |
| "Only one single sign-on realm can be in use: saml, oauth2" | SAML and OpenID Connect cannot be in use together. |
| "Unknown realms: *ids*" | A realm that does not exist (through the API). |
| "Type the confirmation text exactly" | The text typed to stop using local users is not "I understand". |

### Who can use it

Reading needs `settings:read`; saving needs `settings:update`.
