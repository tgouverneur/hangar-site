---
title: Cleanup policies
summary: Delete components you no longer need — by age, by last download, by release type or by file name — with a preview and a CSV report before anything is removed.
screens: [admin-cleanup-policies, admin-cleanup-policies-new, admin-cleanup-policy]
order: 30
---

# Cleanup policies

A cleanup policy is a set of criteria. A repository applies the policies you choose in its form (section
[Cleanup policies](repositories.md#admin-repository-cleanup)); every night, the task **Repository cleanup** deletes from
each repository the components that meet **every** criterion of at least one of its policies.

![Every night, the cleanup task deletes the components that meet every criterion of a policy, and keeps the others](../animations/cleanup-run.svg)

## How the cleanup runs {#how-it-runs}

- The task **Repository cleanup** is created by Hangar, once for all instances, and runs every day at 1:00. You see it
  in Operations › Tasks (see [Tasks](../system/tasks.md)), where you can also run it at once. It runs on one instance
  only; if that instance stops, another one takes the repository over.
- Group repositories are never cleaned: clean their members.
- A component is deleted with all its files.
- What a policy would delete is shown by its [preview](#admin-cleanup-policy-preview) before anything is removed.

### Criteria {#criteria}

| Criterion | A component meets it when… | Formats |
|---|---|---|
| **Published more than (days) ago** | its most recent file was stored more than that many days ago. | every format |
| **Not downloaded for (days)** | none of its files was downloaded for that many days (or, if never downloaded, it was stored that long ago). The download date is updated at most every 12 hours by default (capability "Download date"). | every format |
| **Release type** | it is a release, or a pre-release (a Maven snapshot), or either: **Releases**, **Pre-releases and snapshots**, **Both**; **Not used** ignores it. | `maven2` |
| **File name pattern** | the path of at least one of its files matches the regular expression as a whole. | `maven2`, `apt`, `raw` |
| **Keep the latest versions** (under **Keep**) | never deleted if it is among the N latest versions of its component name, even if it meets the other criteria. | `maven2`, `docker` |

Days go from 1 to 24855. Give at least one criterion ("Choose at least one criterion."). A policy for **Every format**
offers only the two criteria that every format has, and can be applied to any repository.

## Cleanup policies {#admin-cleanup-policies}

![The list of cleanup policies](../images/repositories/cleanup-policies/admin-cleanup-policies.png)

### What it is for

"Rules that remove unused components." The list shows **Name**, **Format** (or "Every format") and **Description**;
filter it with "Search by name or description". "Assign a policy to repositories from the repository form." An empty
list says "No cleanup policy yet."

### Actions

- **New cleanup policy** — opens [New cleanup policy](#admin-cleanup-policies-new).
- Click a row — opens the [policy](#admin-cleanup-policy).

### Who can use it

Administrators (the `*` privilege).

## New cleanup policy {#admin-cleanup-policies-new}

![A new cleanup policy](../images/repositories/cleanup-policies/admin-cleanup-policies-new.png)

### What it is for

Creates a policy. **Create policy** saves it ("Cleanup policy *name* created."). The [Preview](#admin-cleanup-policy-preview)
section is available before saving: try the criteria on a repository first.

### Fields

#### Name {#admin-cleanup-policy-name}

Unique without regard to case ("This name is already taken (case is ignored)."); it cannot be changed later.

#### Format {#admin-cleanup-policy-format}

The format of the repositories the policy is for, or **Every format**. "Choose a format to see its criteria.": the
criteria shown depend on it (see [Criteria](#criteria)). The format of a policy that repositories use cannot be changed
("The format of a policy in use cannot be changed.").

#### Description {#admin-cleanup-policy-description}

Free text, shown in the list.

#### Criteria {#admin-cleanup-policy-criteria}

"A component is removed when it meets every selected criterion. Leave a criterion empty not to use it." See
[Criteria](#criteria).

#### File name pattern {#admin-cleanup-policy-file-name-pattern}

"A regular expression", matched against the whole path of each file of the component, for example `.*\.zip` or
`/nightly/.*`. An expression that is not valid is refused when you save.

#### Keep the latest versions {#admin-cleanup-policy-keep-latest}

"How many of the latest versions are never removed". For `maven2`, versions are ranked by their version number; for
`docker`, by age. With 3, the three latest versions of each component stay, whatever the other criteria say.

### Who can use it

Administrators.

## Cleanup policy {#admin-cleanup-policy}

![An existing cleanup policy with its preview](../images/repositories/cleanup-policies/admin-cleanup-policy.png)

### What it is for

The settings of one policy. At the top, Hangar says how many repositories apply it ("Applied by *n* repositories.") or
"No repository applies this policy."

### Actions

- **Save** — "Cleanup policy *name* saved.".
- **Delete** — asks "Delete cleanup policy *name*?" and says "It is used by *n* repositories." or "It is not used by any
  repository.". The policy is removed from those repositories at the same time.

#### Preview {#admin-cleanup-policy-preview}

"What the criteria as typed above would remove today from a repository." Choose a **Repository**, then **Preview**
(you need a repository and at least one criterion: "Choose a repository and at least one criterion."). Hangar shows up to
50 components, with **Name**, **Group** and **Version**, a filter ("Filter by name, group or version") and a count
("Showing *a* of *t* matching components." or "No component matches."). "This is a sample; the cleanup may remove
more." A preview that runs too long is stopped: "The preview took too long and was stopped. Narrow the criteria and try
again."

#### Download CSV report {#admin-cleanup-policy-csv}

Downloads, for the chosen repository, the full list of what the criteria would delete today, one line per file, with the
columns Namespace, Name, Version, Path, Storage, Size, Last downloaded (ISO 8601) and Published (ISO 8601). The file is
named `<policy>-<repository>-<date>.csv`.

### Who can use it

Administrators.
