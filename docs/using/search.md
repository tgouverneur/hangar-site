---
title: Search for components
summary: Find components in every repository you may read — by keyword, by any criterion, or with the search screen of a format — and share a search by its address.
screens: [search, search-advanced, search-format]
order: 30
---

# Search for components

**Components › Search** finds components in every repository you may read. It has three kinds of screens, listed under
**Search** in the menu ("Kinds of search"):

- **Keyword** — one field, for everyday searches;
- **Advanced** — any combination of criteria;
- one screen per format (**Maven**, **Apt**, **Raw**, **Docker**, **npm**, **PyPI**, **Helm**), with the criteria of that
  format; each appears once a repository of its format exists.

The field **Search components** at the top of every page ("Search components: name, namespace, version…") opens the
keyword search with what you typed.

Searching never changes anything. The address of the page keeps the criteria: copy it to share a search.

## How criteria match {#matching}

- Words are separated by spaces; a component matches if it matches **any** of the words. Put words between double
  quotes to search an exact phrase. A `\` keeps the next character as it is.
- `*` and `?` are wildcards inside a word. A criterion cannot start with them ("A criterion cannot start with * or ?.",
  "A criterion cannot start with a symbol followed by * or ?."), and a trailing `*` needs at least three characters
  before it ("Give at least 3 characters before a trailing *.").
- Every criterion but the keyword is **exact**: `Name` = `lib-demo` finds `lib-demo` only, case included. Use a
  wildcard (`lib-*`) to widen it.
- The **keyword** looks in the namespace, the name, the version, the content types and the paths of the files of a
  component, without regard to case, and finds a word inside longer words ("lib" also finds "xlib"). Words are also cut
  at `.`, `-`, `/` and `\`.
- A keyword written as Maven coordinates, `group:artifact[:version[:extension[:classifier]]]` without spaces, looks for
  exactly those coordinates: `com.example:lib-demo:1.0`.
- The criterion **Repository** accepts several names separated by spaces, with `*` and `?`. A group stands for its
  members: the results name the member that holds each component.

You only get components of repositories you may browse or read, and, with a content selector, only those it selects.

## Keyword {#search}

![A keyword search and its results](../images/using/search/search.png)

### What it is for

Type one or more words and press Enter. Above the results: "Quote words to find an exact phrase. Otherwise words are
split at spaces, commas, dashes and slashes, and each word also matches longer words." Before any search: "Type a
criterion to search every repository you can read."

### Results {#search-results}

"Components found": **Name**, **Namespace**, **Updated** (the date of the most recent file), **Version**, **Format**
and **Repository**; sort them by clicking a column title. When more components match than the screen shows, it says
"Showing the first *shown* of *total* components.": add criteria. Nothing found: "No component matches these
criteria." Click a result to open the [component](component-details.md#component).

### Who can use it

Users with the privilege `search:read` (guests too, when guest access gives it).

## Advanced {#search-advanced}

![The advanced search with several criteria](../images/using/search/search-advanced.png)

### What it is for

Build a search from any criteria. **Add criterion** offers the common criteria — **Format**, **Keyword**, **Repository**,
**Version**, **Namespace**, **Name**, **Tag** (if you may read tags), **Checksum** (MD5, SHA-1, SHA-256 or SHA-512 of a
file) — and the criteria of each format (listed below), grouped by format. Remove a criterion with its cross. Every
change runs the search again. An empty field reads "Any".

"Give at least one criterion besides the format. A trailing * needs at least three characters before it; a criterion
cannot start with *." A search with the format alone is not run ("Add a criterion besides the format.").

### Who can use it

Users with `search:read`.

## Search screens of the formats {#search-format}

![The Maven search screen](../images/using/search/search-format.png)

### What it is for

The same search, with the format fixed and its own criteria ready to fill:

| Screen | Criteria |
|---|---|
| **Maven** ("Find Maven components") | Group ID, Artifact ID, Base version (the version without the snapshot timestamp), Classifier, Extension |
| **Apt** ("Find Debian packages") | the common criteria |
| **Raw** ("Find raw files") | the common criteria |
| **Docker** | Image name, Image tag, Layer ID, Content digest |
| **npm** | Scope, Author, Description, Keywords, License |
| **PyPI** | Classifiers, Description, Keywords, Summary |
| **Helm** | Name, Version |

A screen without any criterion filled in searches nothing.

### Who can use it

Users with `search:read`. A format screen is listed once a repository of its format exists.

## Through the API {#api}

The API of Hangar searches components and files with the same criteria, and can download the single file that a search
finds ("No file matches these criteria."; "Several files match; refine the criteria or give a sort order to get the
first one."). See the **API** screen (Operations › Server settings › API).

## Keeping the index right {#maintenance}

The search index follows every upload and deletion on every instance. Should it ever be wrong for a repository, use
**Rebuild index** in the [form of the repository](../repositories/repositories.md#admin-repository-rebuild), or the task
**Rebuild search index** in Operations › Tasks.
