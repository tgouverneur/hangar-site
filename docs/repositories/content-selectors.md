---
title: Content selectors
summary: Pick out part of the content of repositories with an expression, then grant access to that part only through a privilege of kind Selected content.
screens: [admin-content-selectors, admin-content-selectors-new, admin-content-selector]
order: 20
---

# Content selectors

A content selector is an expression that names a part of the content of repositories, by its **format** and its
**path**. On its own it grants nothing: a privilege of kind **Selected content** (Access › Privileges, see
[Privileges](../security/privileges.md)) gives the actions you choose on the files that the selector picks out, in one
repository or in all the repositories of a format.

Typical use: let a team read only the `/docs/` folder of a raw repository, or let a partner download only the
components under `/com/example/public/` of a Maven repository.

## Writing an expression {#expression-language}

| Write | Means |
|---|---|
| `format == "raw"` | The format is `raw`. |
| `path == "/docs/readme.txt"` | The path is exactly this one. |
| `path =^ "/docs/"` | The path starts with `/docs/`. |
| `path =~ "/docs/.*\.pdf"` | The path matches the regular expression, as a whole. |
| `format != "docker"` | The format is not `docker`. |
| `and`, `or`, `( … )` | Combine conditions. |

Only two names exist: `format` and `path`. Paths start with `/` and are those of the files in the repository (for
Maven, `/com/example/lib-demo/1.0/lib-demo-1.0.jar`). Texts are written between double quotes and must not contain
quotes themselves.

```text
format == "raw" and path =^ "/docs/"
format == "maven2" and (path =^ "/com/example/public/" or path =^ "/org/example/")
```

A folder is judged on its path with its final slash: with `path =^ "/docs/"`, the folder `docs` itself is visible in
the browse tree, and every file below it.

## Content selectors {#admin-content-selectors}

![The list of content selectors](../images/repositories/content-selectors/admin-content-selectors.png)

### What it is for

"Rules that pick out repository content for permissions." The list shows **Name**, **Type** (always `CSEL`, the
expression language above) and **Description**. Filter it with "Search by name or description". An empty list says "No
content selector yet."; the section **About content selectors** recalls the operators, with an example.

### Actions

- **New selector** — opens [New selector](#admin-content-selectors-new).
- Click a row — opens the [selector](#admin-content-selector).

### Who can use it

Users with the privilege `selectors:read`; **New selector** needs `selectors:create` too.

## New selector {#admin-content-selectors-new}

![A new content selector](../images/repositories/content-selectors/admin-content-selectors-new.png)

### What it is for

Creates a selector. **Create selector** saves it ("Content selector *name* created.") and goes back to the list.

### Fields

#### Name {#admin-content-selector-name}

Unique; it cannot be changed later. A name already in use is refused: "A content selector with this name already
exists."

#### Description {#admin-content-selector-description}

Free text, shown in the list.

#### Expression {#admin-content-selector-expression}

"Expression that selects the content" (see [Writing an expression](#expression-language)). An expression Hangar cannot
read is refused with "This expression is not valid: *detail*", where the detail says what is wrong, for example
"Unknown name *x*; use format or path.", "This construction is not allowed." or "Text '*s*' must not contain quotes."

### Who can use it

Users with `selectors:create` and `selectors:read`. The **Try the selector** section described
[below](#admin-content-selector-try) is offered here too, to check the expression before creating the selector.

## Content selector {#admin-content-selector}

![An existing content selector, with the Try section](../images/repositories/content-selectors/admin-content-selector.png)

### What it is for

The settings of one selector. Under the expression, Hangar says which privileges use it ("Used by *n* privileges:" and
their names), or "No privilege uses this selector."

### Actions

- **Save** — saves the description and the expression ("Content selector *name* saved."). Every instance applies the
  change within 5 seconds.
- **Delete** — asks "Delete content selector *name*?" ("The privileges can no longer use it. This cannot be undone."). A
  selector that a privilege still uses cannot be deleted: "Content selector *name* is used by a privilege and cannot be
  deleted." Remove it from the privileges first.

#### Try the selector {#admin-content-selector-try}

"The expression as typed above, saved or not; ten files at most." Choose a **Repository** and click **Try**: Hangar lists
up to ten files of that repository that the expression selects ("*repository*: *path*"), or "No content matches this
expression." Use it to check an expression before saving it.

### Who can use it

Reading needs `selectors:read`; **Save** needs `selectors:update`; **Delete** needs `selectors:delete`; **Try the
selector** needs `selectors:create` or `selectors:update`. Without `selectors:update`, the form is read-only: "You are
not allowed to change content selectors."
