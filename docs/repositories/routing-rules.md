---
title: Routing rules
summary: Choose which paths a proxy may serve — for example, never ask a public registry for your internal package names — and test a path against every repository.
screens: [admin-routing-rules, admin-routing-rules-new, admin-routing-rule, admin-routing-preview]
order: 40
---

# Routing rules

A routing rule is a list of path patterns and a mode. A proxy repository that applies the rule (section
[Routing rule](repositories.md#admin-repository-routing-rule) of its form) refuses the requests the rule does not allow:
the client gets HTTP 403 "This path is blocked by the routing rule of the repository.", and the remote is never asked.

Typical uses:

- **Keep your names private**: a proxy of a public registry with a rule **Block matching paths** on
  `^/com/example/.*` never sends the names of your internal components to the public registry, even when a build asks
  for them through a group.
- **Make a proxy faster**: a proxy with a rule **Allow only matching paths** on `^/org/example/.*` answers at once for
  everything else, without waiting for the remote.

### How a rule decides {#how-it-decides}

The path tested is the path of the request in the repository, starting with `/`, followed by its parameters if it has
some (`?name=value&…`). A pattern is a regular expression that must cover the **whole** path: `^/com/example/.*`
matches `/com/example/lib/1.0/lib-1.0.jar`, but `/com/example` alone does not match it.

| Mode | The request is allowed when… |
|---|---|
| **Allow only matching paths** | at least one pattern matches. |
| **Block matching paths** | no pattern matches. |

A repository without a rule serves every path. Every instance applies a new or changed rule within 5 seconds.

## Routing rules {#admin-routing-rules}

![The list of routing rules](../images/repositories/routing-rules/admin-routing-rules.png)

### What it is for

"Choose which paths a proxy may serve." The list shows **Name**, **Description** and **Used by** ("Not used yet", "1
repository", "*n* repositories"). Filter it with "Search by name or description". An empty list says "No routing rule
yet."

### Actions

- **New routing rule** — opens [New routing rule](#admin-routing-rules-new).
- **Test all repositories** — opens [Test all repositories](#admin-routing-preview).
- Click a row — opens the [rule](#admin-routing-rule).

### Who can use it

Administrators (the `*` privilege).

## New routing rule {#admin-routing-rules-new}

![A new routing rule](../images/repositories/routing-rules/admin-routing-rules-new.png)

### What it is for

Creates a rule. **Create rule** saves it ("Routing rule *name* created."). The [Test a path](#admin-routing-rule-test)
section works before saving.

### Fields

#### Name {#admin-routing-rule-name}

Required and unique ("Name is required.", "A routing rule with this name already exists."). "None" is not allowed ("A
rule cannot be called None."), because it would be mistaken for the absence of a rule.

#### Description {#admin-routing-rule-description}

Required ("Description is missing."): say what the rule protects.

#### Mode {#admin-routing-rule-mode}

**Allow only matching paths** or **Block matching paths** ("Choose a mode."). See [How a rule decides](#how-it-decides).

#### Path patterns {#admin-routing-rule-patterns}

"Regular expressions that must cover the whole path." One per line (**Add a pattern**, **Remove**). At least one
("Add at least one pattern."), none empty ("A pattern cannot be empty."), no duplicate ("This pattern is already in the
list."), each a valid expression ("Pattern is not a valid regular expression: *detail*").

### Who can use it

Administrators.

## Routing rule {#admin-routing-rule}

![An existing routing rule and the path test](../images/repositories/routing-rules/admin-routing-rule.png)

### What it is for

The settings of one rule. Under the fields, Hangar lists the repositories that use it ("This rule is used by *n*
repositories:", each a link to its form), or "No repository uses this rule yet; choose it in the form of a proxy."

### Actions

- **Save** — "Routing rule *name* saved.".
- **Delete** — asks "Delete routing rule *name*?" ("Proxies can no longer use it. This cannot be undone."). A rule that
  repositories use cannot be deleted: "Routing rule *name* is used by *n* repositories and cannot be deleted."

#### Test a path {#admin-routing-rule-test}

Type a **Path to test** ("Paths start with a slash") and click **Test**: **Allowed** or **Blocked**, according to the
mode and the patterns as they are typed, saved or not.

### Who can use it

Administrators.

## Test all repositories {#admin-routing-preview}

![Testing a path on every group and proxy](../images/repositories/routing-rules/admin-routing-preview.png)

### What it is for

"Try a path on every group and proxy you may see, with the routing rule each one applies." Choose **Repositories**
(**All**, **Groups only**, **Proxies only**), type a **Path** and click **Test**. The table shows, for each repository,
its **Kind**, its **Format**, its **Rule** ("No rule" when it has none) and the **Result**, **Allowed** or **Blocked**.
Click a row to see what its rule says (mode, patterns, description), with **Open the rule**. Before a test, the table
says "Nothing to show yet."; without any group or proxy, "No group or proxy to test."

Use it to check, before you change a rule, which repositories it would affect.

### Who can use it

Administrators.
