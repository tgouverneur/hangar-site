# hangar-site

The web site of Hangar (X-012, X-013, X-015, D-030): a static site built by Astro, in English, on the Hangar design
system, light and dark. Published at <https://hangar.espix.net/> (GitHub Pages, D-040), by the release workflow of
`hangar-deploiement`.

```sh
git clone https://github.com/tgouverneur/hangar-site.git
```

| Address | What |
|---|---|
| `/` | Home: what Hangar is, its formats, Kubernetes or VM |
| `/install/kubernetes`, `/install/vm` | Installation guides, step by step, with animations |
| `/install/upgrade`, `/install/uninstall`, `/install/troubleshooting` | Upgrade (VM one click or command, `helm upgrade`), uninstall, troubleshooting |
| `/install-hangar.md` | Everything an assistant (Claude) needs to install Hangar, in one Markdown page (X-013) |
| `/llms.txt` | Index for language models; its first "Install" link is `/install-hangar.md` |
| `/docs`, `/docs/<section>/<page>`, `/docs/<section>/<page>.md` | Product documentation (written by the AIDE lots), as pages and as Markdown |
| `/releases`, `/releases/<X.Y.Z>`, `/releases/versions.json` | Releases and the public versions file, when the build has one |
| `/install.sh`, `/install.sh.sha256` | The VM installer of the release, when the build has one |

## Build and preview

Node 20.3 or later (22 in the release pipeline).

```sh
npm ci
npm run build       # sync of the copies, release files, astro build, then checks of dist/
npm run preview     # http://127.0.0.1:4321/
```

`npm run build` fails if a link, an anchor, a forbidden word or an address outside the site is found in `dist/`
(`outils/verifier-site.mjs`), or if a generated block is out of date.

Build variables:

| Variable | Default | Use |
|---|---|---|
| `HANGAR_SITE_URL` | `http://127.0.0.1:4321` | Address of the site, used in the commands of the guides, `/install-hangar.md` and `/llms.txt`. The published site uses `https://hangar.espix.net`. |
| `HANGAR_PUBLICATION_DIR` | (none) | Output folder of a release (`install.sh`, `install.sh.sha256`, `versions.json`): served at `/install.sh` and `/releases/versions.json`. |
| `HANGAR_FRONTEND_DIR` | `../hangar-frontend` | Source of the design system (tokens, fonts, logo). |
| `HANGAR_DEPLOIEMENT_DIR` | `../hangar-deploiement` | Source of the chart (values, notes, refusals) and of the list of forbidden words. |
| `HANGAR_INSTALLEUR_DIR` | `HANGAR_DEPLOIEMENT_DIR` | Checkout of `hangar-deploiement` that holds the VM installer (`vm/install.sh`). |
| `HANGAR_SITE_STRICT` | (none) | `1`: a missing source fails the build instead of using the committed copy. |

## What comes from the other repositories

Nothing is copied by hand (RG-INSTALLATION-037). `npm run sync` (also run by `npm run build`) copies:

- from `hangar-frontend/design-system`: `src/styles/hangar/` (tokens, base styles, fonts declaration), `public/fonts/`,
  `public/logo/`;
- from `hangar-deploiement`: `vendor/deploiement/` (chart `Chart.yaml`, `values.yaml`, `NOTES.txt`, `_helpers.tpl`, the
  VM installer, the forbidden words);

then rewrites the generated blocks of the Markdown sources (`docs/README.md` lists them), and checks that every chart value
and installer option the pages name exists. `vendor/SOURCES.json` records the commit and SHA-256 of what was copied.
When a source is not found (a build from an archive), the committed copies are used. `npm run sync:check` changes nothing
and fails if a copy or a block is out of date.

## Tests

Playwright, against the preview, every request outside 127.0.0.1 refused and recorded (desktop and phone):

```sh
docker run --rm --network host -u "$(id -u):$(id -g)" -e HOME=/tmp -v "$PWD:/site" -w /site \
  mcr.microsoft.com/playwright:v1.66.1-noble npx playwright test
```

Screenshots of every page, light and dark, for review: add `-e HANGAR_SITE_CAPTURES=1` and `tests/captures.spec.ts`
(written to `test-results/captures/`).

## Screenshots of the documentation

The screenshots under `docs/images/` (1280 × 800, light theme, changing values masked) are taken again by the team when
a screen changes, never at each build:

```sh
npm run captures                       # every spec of outils/captures/
npm run captures -- depots-contenu     # one spec; PW_GREP=<title> for some screenshots only
```

`outils/captures/capturer.sh` takes the stack lock `pile-1` or `pile-2` of `hangar-deploiement` (3600 s at most),
builds a throw-away stack `captures`, loads the demo data (fictitious range only), plays the specs
(`securite-coquille-socle`, `admin-traitements-stockage`, `depots-contenu`), then removes the stack and gives the lock
back. The commits it installs are set by `HANGAR_CAPTURES_DEPLOIEMENT`, `HANGAR_CAPTURES_BACKEND` and
`HANGAR_CAPTURES_FRONTEND`. Review the images (`git diff --stat docs/images`) before committing them.

## Publication (D-040, D-041)

`.github/workflows/site.yml` only checks the site: it builds with `outils/construire-pages.sh` and runs the tests; it
publishes nothing. The site is published by the release pipeline of `hangar-deploiement` (`.github/workflows/release.yml`,
step `publication/site.sh`), which builds it with the chart and the installer of the release (`HANGAR_SITE_STRICT=1`),
adds the installer and the versions file of the release, and deploys it to GitHub Pages (`https://hangar.espix.net`,
Pages of `hangar-deploiement`) only when the repository variable `HANGAR_PUBLIER` is `oui` (otherwise
`Publishing is disabled (D-034).`). `.nojekyll` makes Pages serve the `.md` files as they are.

## Where things are

| Path | What |
|---|---|
| `docs/` | Markdown source of the documentation and of the guides (`docs/README.md`: how to write it), `docs/animations/` (SVG + CSS) |
| `src/llm/install-hangar.md` | Source of `/install-hangar.md` |
| `src/pages/` | Pages and Markdown endpoints |
| `src/styles/site.css` | Styles of the site, semantic tokens only |
| `releases/` | Place of `versions.json` and of the release notes (`releases/README.md`) |
| `outils/` | Sync, release files, checks of `dist/`, Pages build |
| `tests/` | Playwright tests |
