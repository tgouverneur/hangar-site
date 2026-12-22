---
title: Signing in and out
summary: How to sign in to the screens of Hangar — with a local account, a directory account or your organisation's single sign-on — continue as a guest, and sign out.
screens: [signin]
order: 30
---

# Signing in and out

## Sign in to Hangar {#signin}

![The sign-in page](../images/using/sign-in/signin.png)

### What it is for

The sign-in page opens the screens of Hangar in your name. It always fills the whole window; it never appears as a
window over another page. You reach it:

- when you open Hangar and guest access is off (every address leads here first);
- when you click **Sign in** in the header;
- when you open a page that needs an account you have not signed in with.

After signing in, Hangar takes you back to the page you were trying to open, or to the home page. A message confirms
"Signed in as *user*." If you are already signed in, opening the sign-in page takes you to the home page.

### Fields

#### Username {#signin-username}

Your user ID: the one of your local Hangar account, or the one of your directory account if your administrator has
connected Hangar to a directory (LDAP). Hangar tries the sign-in methods in the order set by the administrator, and
signs you in with the first one that accepts your username and password (see [Realms](../security/realms.md)).

#### Password {#signin-password}

The password of that account. For a directory account, it is your directory password.

### Actions

- **Sign in** — signs in with the username and password.
- **Sign in with your organisation** — shown when single sign-on (SAML, or OAuth 2.0 / OpenID Connect) is set up. It
  takes you to your organisation's sign-in page ("Opening your organisation's sign-in…"), then back to Hangar. See
  [SAML](../security/saml.md) and [OAuth 2.0 / OpenID Connect](../security/oidc.md). When local accounts are not in use,
  this is the only way in and the username and password fields are not shown.
- **Continue as guest** — shown when guest access is on. You browse Hangar with the rights of the guest role, without
  signing in. See [Anonymous access](../security/anonymous-access.md).

### Errors you may see

| Message | Meaning |
|---|---|
| "Username must not be empty." / "Password must not be empty." | Fill in both fields. |
| "The username or password is not correct, or this account may not use the application." | No sign-in method accepted this username and password, or the account is disabled. Hangar does not say which, on purpose. The password field is emptied. |
| "Hangar cannot be reached. Check your network." | The browser could not reach the server. |
| "Sign-in failed" | Any other failure; the reason, if the server gave one, follows. |
| Page "Sign-in not completed" | After single sign-on: the identity provider's answer was refused (for example a signature that does not match, or an answer Hangar did not ask for). Nothing was signed in; start again or ask your administrator. |

### Who can use it

Everyone.

## Your session {#session}

Once you are signed in, your session is shared by every instance of Hangar: you can be served by any of them without
noticing. It ends:

- when you sign out (**Sign out** on [My account](my-account.md));
- after a period without activity (see [Still there?](working-in-hangar.md#inactivity));
- when the server has not seen a request of yours for 30 minutes;
- when an administrator disables or deletes your account, or resets the session secret (everyone signs in again).

When the session has ended, the next action takes you back to the sign-in page.

## Sign out {#signout}

**Sign out** on [My account](my-account.md) ends your session on every instance of Hangar at once; the old session
cookie can no longer be used. Hangar closes every open window, says "You are signed out." and shows the home page if
guest access is on, or the sign-in page otherwise. If you signed in through OpenID Connect, signing out also ends your
session at the identity provider, which then sends you back to Hangar.
