#!/usr/bin/env node
// Puts the release files the site serves into public/ before the build (RG-INSTALLATION-031, RG-INSTALLATION-040):
//   /install.sh, /install.sh.sha256   the VM installer of the published version and its SHA-256
//   /releases/versions.json           the public versions file
// They come from the output folder of the release pipeline (HANGAR_PUBLICATION_DIR, for example
// ../.publication/0.9.0/ written by hangar-deploiement/outils/publication-locale.sh), else from releases/ in this
// repository (versions.json and notes only). Nothing found: the site is built without them, and says so on its pages.
// These copies are never committed (.gitignore).
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pub = path.join(racine, 'public');
const cibles = ['install.sh', 'install.sh.sha256', 'releases'];
for (const c of cibles) fs.rmSync(path.join(pub, c), { recursive: true, force: true });

const publication = process.env.HANGAR_PUBLICATION_DIR ? path.resolve(process.env.HANGAR_PUBLICATION_DIR) : null;
if (publication && !fs.existsSync(publication)) {
  console.error(`error: HANGAR_PUBLICATION_DIR does not exist: ${publication}`);
  process.exit(1);
}
const servis = [];

function copier(src, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
  servis.push('/' + path.relative(pub, dest).split(path.sep).join('/'));
}

if (publication && fs.existsSync(path.join(publication, 'install.sh'))) {
  const script = path.join(publication, 'install.sh');
  const somme = path.join(publication, 'install.sh.sha256');
  if (!fs.existsSync(somme)) {
    console.error('error: install.sh has no install.sh.sha256 next to it');
    process.exit(1);
  }
  const attendue = fs.readFileSync(somme, 'utf8').trim().split(/\s+/)[0];
  const reelle = createHash('sha256').update(fs.readFileSync(script)).digest('hex');
  if (attendue !== reelle) {
    console.error('error: install.sh does not match install.sh.sha256');
    process.exit(1);
  }
  copier(script, path.join(pub, 'install.sh'));
  copier(somme, path.join(pub, 'install.sh.sha256'));
}

// The versions file sits in the release folder (publication/site.sh) or one level up, next to the folders of every version
// (hangar-deploiement/outils/publication-locale.sh writes <output>/versions.json and <output>/<X.Y.Z>/).
const versions = [
  publication && path.join(publication, 'versions.json'),
  publication && path.join(path.dirname(publication), 'versions.json'),
  path.join(racine, 'releases/versions.json'),
]
  .filter(Boolean)
  .find((p) => fs.existsSync(p));
if (versions) {
  const contenu = JSON.parse(fs.readFileSync(versions, 'utf8'));
  if (contenu.schemaVersion !== 1 || !Array.isArray(contenu.releases)) {
    console.error(`error: ${versions} is not a versions file (schemaVersion 1, releases)`);
    process.exit(1);
  }
  copier(versions, path.join(pub, 'releases/versions.json'));
}

console.log(servis.length ? `release files served: ${servis.join(', ')}` : 'release files served: none (no release output given)');
