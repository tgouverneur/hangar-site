---
title: SAML
summary: Let people sign in to Hangar through your organisation's SAML 2.0 identity provider, and turn its groups into Hangar roles.
screens: [access-saml]
order: 80
---

# SAML

"Single sign-on through an identity provider that speaks SAML 2.0."

With SAML set up, the sign-in page shows **Sign in with your organisation**: people sign in at your identity provider
(Keycloak, Entra ID, ADFS, Okta…) and come back to Hangar signed in. Hangar keeps a local copy of each person (name,
email, groups), made at their first sign-in and updated at each one; the groups sent by the provider become external
roles, which you map to Hangar roles in [Roles](roles.md).

SAML is for people using the screens. Build tools cannot follow a browser sign-in: give them [user tokens](user-tokens.md).

## Setting up SAML {#saml-setup}

1. In your identity provider, declare Hangar as a service provider. Hangar describes itself at
   `https://<your Hangar address>/saml/metadata` (XML): give that address, or its content, to the provider. The address
   that receives the answers is `https://<your Hangar address>/saml`.
2. Here, paste the provider's metadata, set Hangar's entity ID and the attribute names, and save.
3. In [Realms](realms.md), put **SAML** in use (not together with OpenID Connect).
4. In [Roles](roles.md), map the provider's groups to Hangar roles.

The public address of Hangar must be right for the provider to send people back: see
[Public address](../system/base-url.md).

## SAML {#access-saml}

![The SAML page](../images/security/saml/access-saml.png)

### Fields

#### Identity provider metadata (XML) {#access-saml-idp-metadata}

The metadata document of your identity provider, pasted as XML: its identifier, its sign-in address and its signing
certificate. Required. Most providers publish it at an address; open it and copy the whole document.

#### Hangar entity ID (URI) {#access-saml-entity-id}

The name under which the provider knows Hangar, for example `https://hangar.example.org/saml`. It must be a URI ("Enter
a URI") and match what you declared in the provider.

#### Check the response signature, Check the assertion signature {#access-saml-signatures}

Whether Hangar requires the provider to sign the whole response and the assertion inside it: **As the metadata says**
(default), **Yes** or **No**. Whatever you choose, Hangar never accepts an answer in which no valid signature covers the
assertion, an answer it did not ask for (a sign-in started at the provider), or an encrypted assertion: the person sees
"Sign-in not completed".

#### Role when no group matches {#access-saml-default-role}

A Hangar role given to people whose groups match no role. Empty: such people are signed in without any right. It must
exist ("Unknown role *role*.").

#### Attributes of the identity provider {#access-saml-attributes}

The names of the SAML attributes that carry each piece of information, as your provider sends them:

- **Username attribute** — the user ID in Hangar. Required.
- **First name attribute**, **Last name attribute**, **Email attribute** — optional.
- **Groups attribute** — the attribute that lists the person's groups; each value becomes an external role.

Spaces around the names are removed.

### Actions

- **Save** — applies on every instance within 5 seconds ("Identity provider settings saved"). **Cancel** puts back the
  saved values.

### Errors you may see

- "This is not valid identity provider metadata."
- "Enter a URI"
- "Unknown role *role*."
- "Required"

### Who can use it

Administrators with every right (`*`).
