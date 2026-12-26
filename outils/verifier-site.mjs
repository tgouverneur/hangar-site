#!/usr/bin/env node
// Checks the built site (dist/), after every build (npm run build):
//   - every link and every resource of a page leads to a file of the site, and every #anchor exists on its page;
//   - nothing is loaded from another address (RG-INSTALLATION-035): no src, href or url() outside the site;
//   - no forbidden word in what the pages show (hangar-deploiement/outils/mots-interdits.txt: names of the replaced
//     application and of its publisher, placeholder text, French words);
//   - /install-hangar.md and /llms.txt are there and well formed (RG-INSTALLATION-038, -039);
//   - .nojekyll is there, so that a static host serves the .md files as they are.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE_URL, SOURCE_URL, VERSION } from '../src/lib/site.mjs';

const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.resolve(process.argv[2] || path.join(racine, 'dist'));
const erreurs = [];
const lister = (d) =>
  fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? lister(path.join(d, e.name)) : [path.join(d, e.name)]));
const fichiers = lister(dist);
const rel = (f) => '/' + path.relative(dist, f).split(path.sep).join('/');

function cible(url, depuis) {
  const sans = url.split('#')[0].split('?')[0];
  const absolu = sans.startsWith('/') ? sans : path.posix.join(path.posix.dirname(rel(depuis)), sans);
  const p = path.join(dist, decodeURIComponent(absolu));
  for (const c of [p, path.join(p, 'index.html'), p + '.html']) if (fs.existsSync(c) && fs.statSync(c).isFile()) return c;
  return null;
}
const ids = new Map();
function ancres(f) {
  if (!ids.has(f)) ids.set(f, new Set([...fs.readFileSync(f, 'utf8').matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  return ids.get(f);
}

const mots = fs
  .readFileSync(path.join(racine, 'vendor/deploiement/mots-interdits.txt'), 'utf8')
  .split('\n')
  .map((l) => l.trim())
  .filter((l) => l && !l.startsWith('#'));
const motif = new RegExp(`(?<![\\p{L}\\p{N}_])(${mots.map((m) => m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?![\\p{L}\\p{N}_])`, 'iu');

for (const f of fichiers) {
  const ext = path.extname(f);
  if (!['.html', '.css', '.md', '.txt', '.svg', '.json', '.xml'].includes(ext)) continue;
  let texte = fs.readFileSync(f, 'utf8');
  if (ext === '.txt' && /OFL/.test(path.basename(f))) continue; // font licences
  if (ext === '.html') {
    for (const m of texte.matchAll(/\s(href|src|srcset|action|poster)="([^"]*)"/g)) {
      const url = m[2].trim();
      if (!url || url.startsWith('data:') || url.startsWith('mailto:')) continue;
      if (/^[a-z][a-z0-9+.-]*:/i.test(url) || url.startsWith('//')) {
        const source = url.startsWith(SOURCE_URL + '/hangar-'); // published repositories (D-040)
        if (!source && !url.startsWith(SITE_URL + '/') && url !== SITE_URL) erreurs.push(`${rel(f)}: address outside the site: ${url}`);
        continue;
      }
      if (url.startsWith('#')) {
        if (url.length > 1 && !ancres(f).has(decodeURIComponent(url.slice(1)))) erreurs.push(`${rel(f)}: anchor not found: ${url}`);
        continue;
      }
      const t = cible(url, f);
      if (!t) erreurs.push(`${rel(f)}: broken link: ${url}`);
      else if (url.includes('#') && t.endsWith('.html')) {
        const a = decodeURIComponent(url.split('#')[1]);
        if (a && !ancres(t).has(a)) erreurs.push(`${rel(f)}: anchor not found: ${url}`);
      }
    }
  }
  if (ext === '.css' || ext === '.html' || ext === '.svg') {
    for (const m of texte.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) {
      if (/^(https?:)?\/\//.test(m[1])) erreurs.push(`${rel(f)}: resource outside the site: ${m[1]}`);
    }
    for (const m of texte.matchAll(/@import\s+(?:url\()?['"]?(https?:)?\/\//g)) erreurs.push(`${rel(f)}: import outside the site: ${m[0]}`);
  }
  // Forbidden words: in what is shown (text of the pages, Markdown, text files), not in the code of the page.
  const montre =
    ext === '.html'
      ? texte.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ')
      : ext === '.md' || ext === '.txt'
        ? texte
        : '';
  const lignes = montre.split('\n');
  lignes.forEach((l, i) => {
    const m = l.match(motif);
    if (m) erreurs.push(`${rel(f)}:${i + 1}: forbidden word "${m[1]}"`);
  });
}

function exiger(chemin, verif, message) {
  const f = path.join(dist, chemin);
  if (!fs.existsSync(f)) return erreurs.push(`${chemin} is missing`);
  const t = fs.readFileSync(f, 'utf8');
  if (verif && !verif(t)) erreurs.push(`${chemin}: ${message}`);
}
exiger('.nojekyll');
exiger('index.html');
exiger('404.html');
exiger(
  'install-hangar.md',
  (t) =>
    !/<!-- \/?generated:/.test(t) &&
    !/\{\{[A-Z_]+\}\}/.test(t) &&
    ['## What Hangar is', '## Rules you must follow', '## 1. Get the answers', '## 2. Release files and registry', '## 3. Path A: install on a VM', '## 4. Path B: install on Kubernetes', '## 5. Hand over to the person', '## 6. Known problems', '## 7. Later: upgrade and uninstall'].every((s) => t.includes(s)),
  'a section is missing, or a value or a generated-block marker was left',
);
// What the reader gets (the guide for assistants, the index for language models) names nothing internal to the project:
// no requirement, decision, rule or question number.
const INTERNE = /\b(X|D|RG-[A-Z]+|Q-[A-Z]+|F-[A-Z]+|E-[A-Z]+|R-I)-\d{2,3}\b/;
for (const f of ['install-hangar.md', 'llms.txt']) {
  exiger(f, (t) => !INTERNE.test(t), `names an internal reference (${(fs.existsSync(path.join(dist, f)) && fs.readFileSync(path.join(dist, f), 'utf8').match(INTERNE)?.[0]) || ''})`);
}
// The same for every page and file the site serves (documentation pages, their Markdown copies, scripts, styles), and
// the checklist of the guide for what the second trial of the guide showed missing.
{
  const servis = [];
  const parcourir = (d) => {
    for (const n of fs.readdirSync(d)) {
      const p = path.join(d, n);
      if (fs.statSync(p).isDirectory()) parcourir(p);
      else if (/\.(html?|md|txt|xml|json|js|mjs|css|svg|sh|map|webmanifest)$/i.test(n)) servis.push(p);
    }
  };
  parcourir(dist);
  for (const p of servis) {
    const m = fs.readFileSync(p, 'utf8').match(INTERNE);
    if (m) erreurs.push(`${path.relative(dist, p)}: names an internal reference (${m[0]})`);
  }
}
exiger(
  'install-hangar.md',
  (t) =>
    [
      "sport >= :18000 and sport <= :18019",
      '--timeout 3600',
      'docker compose -p hangar logs -f backend',
      '### What `status` says',
      'Health:` | `STARTING`',
      '/etc/docker/certs.d',
      'as they were when Docker started',
      'standard output',
      'from your instructions',
      'HANGAR_INSTALL_CHART',
      'crictl pull',
      '/releases/versions.json',
      'helm test hangar --namespace hangar --hide-notes',
      'extraPortMappings',
    ].every((x) => t.includes(x)),
  'the guide lacks a point of the second trial (ports 18000-18019, --timeout 3600, logs -f, status states, Docker trust, token on standard output, answers from the instructions, chart address, crictl, versions file, helm test --hide-notes, Ingress port)',
);
// The guide names the version it was built for: the release's when a release is given (HANGAR_VERSION or the X.Y.Z folder
// of HANGAR_PUBLICATION_DIR), so that a session that follows it installs a chart that exists.
exiger(
  'install-hangar.md',
  (t) => t.includes(`This guide describes Hangar ${VERSION}.`) && t.includes(`--version ${VERSION} `),
  `the guide does not name Hangar ${VERSION} (version of this build) in its text and in its helm install command`,
);
if (process.env.HANGAR_VERSION) {
  const attendue = process.env.HANGAR_VERSION.trim();
  if (VERSION !== attendue) erreurs.push(`site built for ${VERSION}, HANGAR_VERSION asks for ${attendue}`);
}
exiger(
  'llms.txt',
  (t) => {
    const install = t.split('## Install')[1];
    const premier = install && install.match(/\]\(([^)]+)\)/);
    return t.startsWith('# Hangar\n') && premier && premier[1] === `${SITE_URL}/install-hangar.md` && t.includes('\n## Docs\n');
  },
  'the first link of "Install" must be /install-hangar.md, then a "Docs" section',
);

if (erreurs.length) {
  for (const e of erreurs) console.error(`error: ${e}`);
  console.error(`site check: ${erreurs.length} problem(s) in ${dist}`);
  process.exit(1);
}
console.log(`site check: ${fichiers.length} files, links, anchors, addresses and words OK`);
