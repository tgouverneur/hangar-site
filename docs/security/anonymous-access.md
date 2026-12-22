---
title: Anonymous access
summary: Let visitors use Hangar without signing in — what they can do, which user and roles they act as, and how to turn it on or off.
screens: [access-anonymous]
order: 50
---

# Anonymous access

With anonymous (guest) access on, people and build tools that do not sign in can still use Hangar: they act as a
dedicated user — `anonymous` by default — and get the rights of that user's roles. The built-in role `hangar-anonymous`
lets them search, browse and download; change the roles of the anonymous user to give more, or less.

With guest access off (the default of a new installation), every request without a valid account is refused: the
screens show the [sign-in page](../using/sign-in.md), and a build tool or API call receives a `401` answer.

| | Guest access on | Guest access off |
|---|---|---|
| Opening Hangar | the home page | the sign-in page |
| Sign-in page | also offers **Continue as guest** | username and password only |
| `curl` / build tool without credentials | answered with the rights of the anonymous user | `401` |
| About page | visible to everyone | after signing in |

## Anonymous access {#access-anonymous}

![The Anonymous access page](../images/security/anonymous-access/access-anonymous.png)

### What it is for

"Visitors who do not sign in act as this user, with its roles."

### Fields

#### Let visitors use Hangar without signing in {#access-anonymous-enabled}

Turns guest access on or off. Off for a new installation.

#### Username {#access-anonymous-user}

The user that visitors act as. Required. It must exist in the chosen realm; its roles are the rights of every visitor.
Give it as few rights as you can: everything it may read is readable by anyone who can reach Hangar.

#### Realm {#access-anonymous-realm}

Where that user is found — normally **Local users**.

### Actions

- **Save** — applies on every instance within 5 seconds ("Guest access settings saved"). **Cancel** puts back the saved
  values.

### Errors you may see

- "Required" — the username is empty.
- "Unknown realm." — the realm is not one that knows users.

### Who can use it

Reading needs `settings:read`; saving needs `settings:update`.
