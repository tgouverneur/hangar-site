---
title: Sessions and passwords
summary: How Hangar keeps people signed in, how it stores and checks passwords, how it rejects forged requests, and the settings an operator can change.
screens: []
order: 110
---

# Sessions and passwords

This page explains what Hangar does behind the sign-in, for administrators and operators. People using Hangar find what
they need in [Signing in and out](../using/sign-in.md).

## Sessions {#sessions}

Signing in to the screens opens a *session*, kept in the database and shared by every instance of Hangar: a person can
be served by any instance, and an instance can stop, without anyone being signed out. The browser holds it in the
cookie `HANGAR_SESSION` (not readable by scripts).

A session ends:

- when the person signs out — on every instance at once, and the old cookie can no longer be used;
- after 30 minutes without any request from the browser;
- earlier, if the screens' **Inactivity before sign-out** is shorter (30 minutes by default; see
  [Interface settings](../system/interface-settings.md#ui-settings-inactivity)): the screens warn 30 seconds before;
- when the account is disabled or deleted: its sessions close on every instance within 5 seconds;
- when an administrator resets the session secret (below): every session closes.

Build tools and API clients do not need a session: they send a username and password, or a user token, with each
request (HTTP Basic authentication).

#### Secure cookie {#sessions-secure-cookie}

Behind HTTPS, set `HANGAR_COOKIE_SECURE=true` so that browsers send the session cookie over HTTPS only (see
[Environment variables](../reference/environment-variables.md#security)).

#### Reset the session secret {#sessions-reset-secret}

If you suspect that sessions have been stolen, an administrator can make every session invalid at once through the API
(no screen): `POST /api/v1/security/session-secret/reset`, with the privilege `settings:update`. Everyone, the caller
included, signs in again; it applies on every instance within 5 seconds.

## Protection against forged requests {#csrf}

A malicious web page could try to make a signed-in person's browser send a request to Hangar. Hangar refuses such
requests:

- every request of the screens that changes something (anything but GET and HEAD) must carry the header `X-XSRF-TOKEN`
  with the value of the cookie `XSRF-TOKEN`, which only pages of Hangar can read; otherwise it is refused (`403`) with
  "This page is out of date. Reload it and try again.";
- a changing request that the browser marks as coming from another site (`Sec-Fetch-Site`) is refused.

Requests with HTTP Basic credentials and no session (build tools, scripts) do not need the token. The protection cannot
be turned off. If you write a script that uses a session, read the cookie after signing in and send it back in the
header.

## Passwords {#passwords}

Hangar never stores a password: it stores a salted, deliberately slow hash of it (bcrypt), and compares the hash at each sign-in. Nobody,
administrators included, can read a password back; a forgotten password is replaced by an administrator
([Users](users.md#access-user-change-password)).

Passwords of directory and single sign-on users are not handled by Hangar at all: they stay in the directory or at the
identity provider.

Changing a password always asks for confirmation of the current password of the person who changes it
([Confirm your password](../using/working-in-hangar.md#confirm-password)).

#### Password policy {#password-policy}

By default any non-empty password is accepted. An operator can require a pattern with two settings of the server
([Environment variables](../reference/environment-variables.md#security)):

- `HANGAR_PASSWORD_POLICY` — a regular expression that every new password (created or changed) must contain. The
  expression is *searched* in the password: to constrain the whole password, anchor it with `^` and `$`. For example
  `^(?=.*[0-9]).{12,}$` asks for at least 12 characters with a digit.
- `HANGAR_PASSWORD_POLICY_MESSAGE` — the message people see when a password is refused, for example "Use at least 12
  characters, with a digit." Without it: "This password does not meet the password policy".

The policy applies to local users only, on every instance, from the next start.

## Failed sign-ins {#failed-sign-ins}

A refused sign-in answers the same message whatever the reason (unknown user, wrong password, disabled account), so
that nobody can find out which accounts exist. Every sign-in, successful or not, is written to the main log of the
instance; with the audit trail on, failed sign-ins are recorded in the audit too.
