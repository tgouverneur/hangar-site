---
title: OAuth 2.0 / OpenID Connect
summary: Let people sign in to Hangar through your organisation's OpenID Connect identity provider, and turn its groups into Hangar roles.
screens: [access-oauth2]
order: 90
---

# OAuth 2.0 / OpenID Connect

"Single sign-on through an identity provider that speaks OpenID Connect."

With OpenID Connect set up, the sign-in page shows **Sign in with your organisation**: people sign in at your identity
provider (Keycloak, Entra ID, Okta, Google Workspace…) and come back to Hangar signed in. Hangar keeps a local copy of
each person (name, email, groups), made at their first sign-in and updated at each one; the groups the provider sends
become external roles, which you map to Hangar roles in [Roles](roles.md). Signing out of Hangar also signs out at the
provider.

OpenID Connect is for people using the screens. Build tools cannot follow a browser sign-in: give them
[user tokens](user-tokens.md).

## Setting up OpenID Connect {#oidc-setup}

1. In your identity provider, create a confidential client for Hangar (authorization code flow). Its redirect address is
   `https://<your Hangar address>/oidc/callback`; allow `https://<your Hangar address>/` after sign-out.
2. Here, fill in the client and the provider's addresses (your provider lists them in its discovery document,
   `.well-known/openid-configuration`), then the claim names, and save.
3. In [Realms](realms.md), put **OAuth 2.0 / OpenID Connect** in use (not together with SAML).
4. In [Roles](roles.md), map the provider's groups to Hangar roles.

The public address of Hangar must be right for the provider to send people back: see
[Public address](../system/base-url.md).

## OAuth 2.0 / OIDC {#access-oauth2}

![The OAuth 2.0 / OIDC page](../images/security/oidc/access-oauth2.png)

### Fields

#### Client ID, Client secret {#access-oauth2-client}

The identifier and the secret of the client you created for Hangar in the provider. Both required. The secret is stored
encrypted and never shown again: "A secret is saved: leave empty to keep it."

#### Authorization address, Token address, Key set (JWKS) address, Sign-out address {#access-oauth2-addresses}

The provider's addresses: where people sign in (`authorization_endpoint`), where Hangar exchanges the code for tokens
(`token_endpoint`), where it reads the keys that sign the tokens (`jwks_uri`), and where it sends people to sign out
(`end_session_endpoint`). All required; each must be a web address ("`Enter a web address such as https://repo.example.org`").

#### Signature algorithm {#access-oauth2-algorithm}

The algorithm the provider signs identity tokens with: one of RS256, RS384, RS512, PS256, PS384, PS512, ES256, ES384,
ES512, HS256, HS384, HS512. RS256 is the most common.

#### Claims of the identity provider {#access-oauth2-claims}

The names of the claims of the identity token that carry each piece of information:

- **Username claim** — the user ID in Hangar, for example `preferred_username`;
- **First name claim**, **Last name claim**, **Email claim** — for example `given_name`, `family_name`, `email`;
- **Groups claim** — the claim that lists the person's groups, for example `groups`; each value becomes an external
  role. Your provider may need to be told to put the groups in the token.

#### Claims that must match exactly {#access-oauth2-exact-claims}

Optional. "One name=value per line." A person is signed in only if each of these claims has exactly this value, for
example `department=it`. Otherwise the sign-in is refused.

#### Extra authorization parameters, Extra token request parameters {#access-oauth2-extra-parameters}

Optional, one `name=value` per line: parameters added to the sign-in request sent to the provider, or to the token
request — when your provider needs them.

### Actions

- **Save** — applies on every instance within 5 seconds ("OAuth 2.0 settings saved"). **Cancel** puts back the saved
  values.

### Errors you may see

- "`Enter a web address such as https://repo.example.org`"
- "Use one of RS256, RS384, RS512, PS256, PS384, PS512, ES256, ES384, ES512, HS256, HS384, HS512."
- "Required"

### Who can use it

Administrators with every right (`*`).
