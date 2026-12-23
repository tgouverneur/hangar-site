---
title: Tags
summary: Labels attached to components by your build pipelines, for example to mark what went to production — list them, read them, and find the components that carry one.
screens: [tags, tag]
order: 70
---

# Tags

A **tag** is a label with a name and free properties (any JSON object), attached to components. Pipelines use them to
mark components: `release-2026-12`, `approved`, `deployed-production` with the build number and the date in its
properties. The screens show tags and let you find their components; tags are **created, attached, detached and
deleted through the API** only, by a pipeline or a script.

## Tags {#tags}

![The list of tags](../images/using/tags/tags.png)

### What it is for

"Labels attached to components". The list shows **Name**, **Created** and **Updated**, 25 per page; filter it with
"Filter by name". An empty list says "No tag yet." Click a tag to open it.

### Who can use it

Users with the privilege `tags:read`.

## Tag {#tag}

![The details of a tag](../images/using/tags/tag.png)

### What it is for

"Tag *name*": when it was **Created** and **Updated**, and its **Properties** as JSON, with **Copy** ("Properties
copied."). An unknown tag says "Tag not found."

### Actions

- **Find components with this tag** — opens the [advanced search](search.md#search-advanced) with the criterion
  **Tag**.
- **Back to tags**.

The details of a component list its tags (see [Component](component-details.md#browse-component)).

### Who can use it

Users with `tags:read`.

## Managing tags through the API {#api}

These operations need the privilege `tags:write` (`tags:*` gives both reading and writing). See the **API** screen
(Operations › Server settings › API) for the exact requests.

| Operation | What it does | Messages |
|---|---|---|
| **Create a tag** | A `name` (letters, digits, `_`, `-`, `.`; at most 200 characters) and optional `attributes` (the properties). A tag cannot be changed afterwards. | "This name is already taken (case is ignored)." |
| **Attach a tag** | Attaches the tag to every component that a search finds, with the same criteria as the search API (format, repository, name, version…). The answer says how many components were found and changed. | "Give at least one search criterion." — a request without a criterion is refused, so that a mistake never tags everything. |
| **Detach a tag** | The same, the other way round. | idem |
| **Delete a tag** | Deletes the tag and all its attachments; the components stay. | "Tag not found." |

For example, a pipeline that has just deployed version 1.4.0 of `lib-demo` to production could create the tag
`deployed-production-1.4.0`, then attach it to the components found with `format=maven2`, `name=lib-demo`,
`version=1.4.0`.
