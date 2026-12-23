---
title: User tokens
summary: Let build tools sign in with a personal token instead of the person's password, require tokens on the repositories, make them expire, and reset them all.
screens: [access-user-tokens]
order: 60
---

# User tokens

"Build tools sign in with a personal token instead of the person's password."

A user token is a pair of random codes — a **name code** (8 characters) and a **pass code** (44 characters) — that a
build tool or a command-line client gives in place of a username and a password: Maven, npm, Docker, pip, Helm, curl.
It acts as the person, with their rights. Each person makes, shows and resets their own token in
[My account](../using/my-account.md#account-token).

Why use them:

- the person's real password never sits in a settings file or a CI variable;
- a leaked token is replaced without changing the password, and only the tools that used it need new settings;
- with **Repositories accept user tokens only**, a stolen password is not enough to download or upload.

A token is deleted when its owner is disabled or deleted.

## Turning user tokens on {#user-tokens-setup}

1. Here, turn **User tokens on** and save.
2. In [Realms](realms.md), put **User tokens** in use, before or after the other realms, and save. Without it, the
   codes are not accepted.
3. Tell people to get their token in **My account**.

## User tokens {#access-user-tokens}

![The User tokens page](../images/security/user-tokens/access-user-tokens.png)

### Fields

#### User tokens on {#access-user-tokens-enabled}

Turns user tokens on or off for everyone. When on, **My account** offers each person their token, and administrators can
reset a user's token on the [user's page](users.md#access-user-reset-token). Turning them on again starts from the
defaults: no expiry, 30 days, repositories accept passwords too.

#### Repositories accept user tokens only {#access-user-tokens-protect}

When on, a build tool that downloads or uploads with a person's real password is refused; only the codes of a user
token work on the repository addresses. The screens and the API still accept passwords.

#### Tokens expire {#access-user-tokens-expiration}

When on, a token stops working after the number of days below, counted from the day it was made. The person then sees
"Your token has expired: generate a new one." in My account.

#### Days before a token expires {#access-user-tokens-days}

"From 1 to 999 days." 30 by default. Active only when **Tokens expire** is on.

### Actions

- **Save** — "User token settings saved". If you change the expiry, Hangar asks first:
  - "The new duration applies to existing tokens: older ones expire now." when you turn expiry on or change the number
    of days;
  - "Without expiry, current tokens stay valid with no end date." when you turn it off.
- **Cancel** — puts back the saved values.

#### Reset every user token {#access-user-tokens-reset-all}

"No current token works any more: every person has to get a new one." Type **Reset all tokens** to confirm ("Type the
confirmation text exactly" otherwise). Done: "All user tokens reset". Use it after a leak whose extent you do not know.

### Errors you may see

- "1 or more", "999 or less" — the number of days is out of range.
- "User tokens are turned off." — resetting while tokens are off.

### Who can use it

Reading needs `usertoken-settings:read`; saving and resetting need `usertoken-settings:update`.
