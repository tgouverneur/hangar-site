# Documentation of Hangar: how to write it

This folder is the one source of the documentation of Hangar (X-015, D-033). The site shows it under `/docs/` (and the
installation guides under `/install/`); `hangar-frontend` embeds it, as a submodule, so that it can be read in Hangar
without an Internet connection. Write in English, for the people who use Hangar, in their words. Never name the
application Hangar replaces or its publisher, and never copy one of its texts.

## Pages

One page per file: `docs/<section>/<page>.md`. The sections and their pages are listed in the AIDE specification
(`getting-started`, `install`, `using`, `clients`, `repositories`, `storage`, `security`, `system`, `support`,
`reference`). `index.md` is the overview page of its section. This README is not a page.

Each page starts with this header:

```yaml
---
title: Install on Kubernetes        # title of the page
summary: One sentence that says what the page is for.
screens: []                          # identifiers of the screens the page describes (help links of the screens)
order: 10                            # place in its section, smallest first
---
```

## What a page may use

| Write | You get |
|---|---|
| `## Create a repository {#create-repository}` | A heading with a fixed anchor, used by the help links of the screens. Keep anchors stable: the help table of the screens (`src/app/shared/help/help-links.ts` and `field-help-links.ts` of hangar-frontend) points at them, and its tests refuse a link to a missing anchor. |
| `## 3. Install the chart` | In a guide, a numbered step. |
| `[Upgrade](../install/upgrade.md#vm)` | A link to another page: always the relative path of its `.md` file. |
| `![Text that says what it shows](../animations/vm-update.svg)` | An animation, alone in its paragraph (see below). |
| `![Text](../images/<page>/<anchor>.png)` | A screenshot (taken with Playwright by `npm run captures`, see the README of the repository). |
| `{{VERSION}}`, `{{KUBE_VERSION}}`, `{{SITE_URL}}` | The Hangar version the documentation describes (the release being published, `HANGAR_VERSION`; else the chart's `appVersion`), the lowest Kubernetes version of the chart, the address of the site. Replaced when the site and the embedded documentation are built. |
| ```` ```sh ```` blocks | A command, with a Copy button. |
| `<details><summary>…</summary> … </details>` | A part that opens on demand. |

## Generated blocks

Some blocks are copied from the other repositories when the site is built, so that the guides never drift from what they
describe:

```markdown
<!-- generated:chart-values -->
…
<!-- /generated:chart-values -->
```

| Block | Copied from |
|---|---|
| `chart-values` | `hangar-deploiement/chart/hangar/values.yaml` |
| `chart-errors` | the refusals (`fail`) of `hangar-deploiement/chart/hangar/templates/_helpers.tpl` |
| `token-command` | the command that reads the setup token, in `hangar-deploiement/chart/hangar/templates/NOTES.txt` |
| `installer-help` | the help of `hangar-deploiement/vm/install.sh` |
| `installer-errors` | the refusals of `hangar-deploiement/vm/install.sh` |

Never edit inside a block: run `npm run sync` (see the README of the repository). The same command checks that every chart
value (`database.existingSecret`, in a YAML example or after `--set`) and every option of the installer that a page names
exists in those files.

## Animations

`docs/animations/<name>.svg`: one SVG file, drawn by hand, with its CSS inside. Rules:

- colours only through the design system tokens, with the light value as fallback, and the dark values under
  `prefers-color-scheme: dark` (copy the header of an existing animation);
- every class and every `@keyframes` starts with the prefix of the file (`aupd-…`), so that several animations can share a
  page;
- the image without animation is complete and meaningful: under `prefers-reduced-motion: reduce` every animation is turned
  off and this image is shown;
- a `<title>` and a `<desc>` that say what it shows; the text of the Markdown image is its caption.
