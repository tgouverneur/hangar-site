// What every page of the site needs to know, read at build time from the copies of outils/synchroniser.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';

export const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const DOCS = path.join(RACINE, 'docs');

const chart = YAML.parse(fs.readFileSync(path.join(RACINE, 'vendor/deploiement/Chart.yaml'), 'utf8'));

/**
 * Hangar version the site describes. A release build gives it (HANGAR_VERSION, set by hangar-deploiement
 * publication/site.sh to the version it publishes; else the X.Y.Z name of HANGAR_PUBLICATION_DIR), so that the guides name
 * the chart and images of that release (chart version = Hangar version, RG-INSTALLATION-001). Without a release, the
 * chart's appVersion in this repository.
 */
function versionDeLaPublication() {
  const donnee = (process.env.HANGAR_VERSION || '').trim();
  if (donnee) {
    if (!/^\d+\.\d+\.\d+$/.test(donnee)) throw new Error(`HANGAR_VERSION is not a version (X.Y.Z): ${donnee}`);
    return donnee;
  }
  const dossier = process.env.HANGAR_PUBLICATION_DIR ? path.basename(path.resolve(process.env.HANGAR_PUBLICATION_DIR)) : '';
  return /^\d+\.\d+\.\d+$/.test(dossier) ? dossier : null;
}
export const VERSION = versionDeLaPublication() ?? String(chart.appVersion ?? chart.version);
/** Lowest Kubernetes version the chart accepts, as "1.29". */
export const KUBE_VERSION = (String(chart.kubeVersion ?? '').match(/(\d+\.\d+)/) || [, '?'])[1];
/** Address of the site: HANGAR_SITE_URL (https://hangar.espix.net when published, D-040), local preview address by default. */
export const SITE_URL = (process.env.HANGAR_SITE_URL || 'http://127.0.0.1:4321').replace(/\/+$/, '');

/** Where the source code is published (D-040): HANGAR_SOURCE_URL, the GitHub account by default. Links to its hangar-*
 * repositories are the only addresses outside the site that the site may link to (outils/verifier-site.mjs). */
export const SOURCE_URL = (process.env.HANGAR_SOURCE_URL || 'https://github.com/tgouverneur').replace(/\/+$/, '');
/** The published repositories, in reading order. */
export const SOURCES = [
  { nom: 'hangar-backend', texte: 'The server: Java, Spring Boot, PostgreSQL.' },
  { nom: 'hangar-frontend', texte: 'The web interface: Angular.' },
  { nom: 'hangar-contrats', texte: 'The API contracts (OpenAPI) shared by the server and the interface.' },
  { nom: 'hangar-deploiement', texte: 'Docker Compose, the Helm chart, the VM installer and the release workflow.' },
  { nom: 'hangar-site', texte: 'This site and the documentation.' },
].map((d) => ({ ...d, url: `${SOURCE_URL}/${d.nom}` }));

/** Release files present in this build (outils/preparer.mjs). */
export const INSTALLER_SERVED = fs.existsSync(path.join(RACINE, 'public/install.sh'));
export const VERSIONS_FILE = (() => {
  const p = path.join(RACINE, 'public/releases/versions.json');
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null;
})();

/** Documentation pages that are the installation guides: served at /install/<name> (one source, docs/install/). */
export const GUIDES = ['install/kubernetes', 'install/vm', 'install/upgrade', 'install/uninstall', 'install/troubleshooting'];

/** Values replaced in the Markdown sources at build time (docs/README.md). */
export const JETONS = {
  '{{VERSION}}': VERSION,
  '{{KUBE_VERSION}}': KUBE_VERSION,
  '{{SITE_URL}}': SITE_URL,
};
export function remplacerJetons(texte) {
  let t = texte;
  for (const [k, v] of Object.entries(JETONS)) t = t.replaceAll(k, v);
  return t;
}

/** Site address of a documentation entry id ("install/vm", "security/index", "getting-started/index"). */
export function adresseDoc(id) {
  const propre = id.replace(/(^|\/)index$/, '');
  if (GUIDES.includes(propre)) return `/${propre}`;
  return propre ? `/docs/${propre}` : '/docs';
}
