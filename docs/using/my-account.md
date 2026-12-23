---
title: My account
summary: Your own page in Hangar — your profile, your password, your user token for build tools, and signing out.
screens: [account]
order: 40
---

# My account

## My account {#account}

![My account, with the profile and the user token](../images/using/my-account/account.png)

### What it is for

Your own page: check your user ID, keep your name and email address up to date, change your password, get the user
token your build tools sign in with, and sign out. Open it with the **My account: *your user ID*** button at the right
of the header.

### What it shows

- **User ID**: the name you sign in with. It cannot be changed.
- **Profile**: your first name, last name and email address (see below).
- **User token**: shown only when an administrator has turned user tokens on and your roles let you read your token.
- **Sign out** at the top right (see [Signing in and out](sign-in.md#signout)).

## Profile {#account-profile}

#### First name, Last name {#account-profile-name}

How Hangar shows your name to administrators. Both are required.

#### Email {#account-profile-email}

Your email address, as administrators see it in the list of users. Required; it must be a valid email address ("This
is not an email address.").

### Actions

- **Save** — saves the profile ("Your account was saved"). **Cancel** puts back the saved values.
- **Change password** — opens the window below. Shown for a local Hangar account, when your roles allow you to change
  your own password.

If your account comes from a directory or from single sign-on, the profile is read-only: "Your account is managed by
an external directory." Change your name, email or password there.

## Change password {#account-password}

"Type the new password twice. Before it is sent, you confirm your current password."

#### New password {#account-password-new}

The new password. If your administrator has set a password policy, a password that does not meet it is refused with the
message of that policy, or "This password does not meet the password policy".

#### Confirm password {#account-password-again}

The same password again: "The two passwords differ" otherwise.

**Change password** then asks for your current password in [Confirm your password](working-in-hangar.md#confirm-password),
and saves: "Password updated". Your session stays open.

## User token {#account-token}

"Build tools (Maven, npm, Docker, pip, Helm) sign in with this token instead of your password. Reset it if it leaks."

A user token is a pair of codes that act as a username and a password for build tools and command-line clients: Maven,
npm, Docker, pip, Helm, curl. Using it instead of your real password means that your password never sits in a
settings file, and that a leaked token can be replaced without changing your password. The token has your rights.

### What it shows

- Whether you have a token, when it was made ("Made on *date*."), and until when it is valid if tokens expire
  ("Valid until *date*.").
- "Your token has expired: generate a new one." when it has expired.

### Actions

Each action first asks for your password ([Confirm your password](working-in-hangar.md#confirm-password)): the token acts
as you.

- **Generate user token** (no token yet) or **Access user token** (a token exists) — shows the window **Your user
  token** with:
  - **Name code** — use it as the username in your build tool;
  - **Pass code** — use it as the password.

  The window closes by itself after one minute; **Done** closes it sooner. Copy the two codes into the settings of your
  tool before it closes. The codes can be shown again later with **Access user token**.
- **Reset user token** — replaces your token by a new one ("User token reset"). Tools that use the old codes stop
  working: update their settings.

### Errors you may see

- "User tokens are turned off." — an administrator has turned user tokens off meanwhile.
- "Your confirmation has expired, please confirm again" — you waited too long after confirming your password.

### Who can use it

Every signed-in user. The user token needs the `usertoken-current:read` privilege, and user tokens turned on by an
administrator ([User tokens](../security/user-tokens.md)). Changing your own password needs `userschangepw:create`.
