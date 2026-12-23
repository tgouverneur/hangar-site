---
title: Formats
summary: Turn each of the seven formats on or off after the setup; a format that is off has no repositories, screens or endpoints.
screens: [admin-formats]
order: 15
---

# Formats

Hangar serves seven formats: Maven 2, APT, Raw, Docker, npm, PyPI and Helm (see [Formats and clients](../getting-started/formats.md)).
Each one is either on or off, for the whole Hangar: every instance sees the change within five seconds. The
[setup wizard](../install/setup-wizard.md#formats) chooses them first; an installation that existed before the wizard has
all seven on. Afterwards, an administrator changes them on this screen.

A format that is off:

- has no repositories: creating one, from the screen or the API, is refused ("The *format* format is turned off. Turn it
  on first.");
- disappears from every list that names formats: kinds of repository, Browse and Search filters, Upload, cleanup
  policies, content selectors, tasks of that format, and new privileges of that format;
- serves nothing: no `/repository/…` address, no Docker port, no chart upload. Privileges and roles saved before keep
  their content.

## Formats {#admin-formats}

Administration > Repository > **Formats**.

### What it is for

"Choose which formats this Hangar serves." Under **Formats turned on**, one box per format, with the number of its
repositories below it ("No repositories", "1 repository", "*n* repositories"). Tick or untick the boxes, then **Save**;
**Cancel** puts back the saved state. "Formats saved." confirms the change.

### Rules

- "To turn off a format, delete its repositories first." Hangar refuses to turn off a format that still has repositories,
  and names them: "The *format* format still has repositories: *names*. Delete them first."
- "At least one format stays on." Unticking every box is refused with "Turn on at least one format."
- The formats ticked are turned on before the ones unticked are turned off, so that swapping one format for another never
  leaves none on. A change that is refused stays on the screen, with its reason, to correct or cancel; the others are
  saved.
- Leaving the screen with changes not saved asks for confirmation.

### Who can use it

Administrators (the `*` privilege). Without it, the screen is not in the menu.
