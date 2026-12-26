#!/usr/bin/env node
// Copies, at build time, what the site takes from the other Hangar repositories, so that nothing is copied by hand
// (RG-INSTALLATION-035, RG-INSTALLATION-037):
//   - from hangar-frontend/design-system: tokens, base styles, fonts, logo (X-011);
//   - from hangar-deploiement: the chart's values.yaml, Chart.yaml and NOTES.txt, and the VM installer when it exists.
// Then rewrites the generated blocks of the Markdown sources (<!-- generated:NAME --> … <!-- /generated:NAME -->)
// and checks that every chart value and installer option the guides mention exists in those files.
//
//   node outils/synchroniser.mjs           refresh the copies (when the sources are found) and the generated blocks
//   node outils/synchroniser.mjs --check   change nothing; fail if a copy or a block is not up to date
//
// Sources: HANGAR_FRONTEND_DIR and HANGAR_DEPLOIEMENT_DIR, else ../hangar-frontend and ../hangar-deploiement next to
// this repository. A source that is not found is not an error: the copies already committed are used, and checked
// against the generated blocks. With HANGAR_SITE_STRICT=1 (release pipeline), a missing source or installer fails.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';

const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const verifier = process.argv.includes('--check');
const strict = process.env.HANGAR_SITE_STRICT === '1';
const erreurs = [];
const avertissements = [];
const changes = [];

const rel = (p) => path.relative(racine, p) || '.';
const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');

function trouver(variable, voisin) {
  const candidats = [process.env[variable], path.resolve(racine, '..', voisin)].filter(Boolean);
  for (const c of candidats) if (fs.existsSync(c) && fs.statSync(c).isDirectory()) return path.resolve(c);
  return null;
}

function etatGit(dossier, chemins) {
  try {
    const git = (...a) => execFileSync('git', ['-C', dossier, ...a], { encoding: 'utf8' }).trim();
    const commit = git('rev-parse', '--short=10', 'HEAD');
    const branche = git('rev-parse', '--abbrev-ref', 'HEAD');
    const modifie = git('status', '--porcelain', '--', ...chemins) !== '';
    return { commit, branche, modifie };
  } catch {
    return { commit: null, branche: null, modifie: null };
  }
}

// Writes (or, with --check, compares) one destination file.
function ecrire(dest, contenu) {
  const buf = Buffer.isBuffer(contenu) ? contenu : Buffer.from(contenu);
  const actuel = fs.existsSync(dest) ? fs.readFileSync(dest) : null;
  if (actuel && actuel.equals(buf)) return;
  if (verifier) {
    erreurs.push(`${rel(dest)} is not up to date (run: npm run sync)`);
    return;
  }
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, buf);
  changes.push(rel(dest));
}

// ---------------------------------------------------------------------------------------------------------------
// 1. Design system (hangar-frontend/design-system)
// ---------------------------------------------------------------------------------------------------------------
const DS_FICHIERS = [
  ['tokens/tokens.css', 'src/styles/hangar/tokens.css'],
  ['styles/base.css', 'src/styles/hangar/base.css'],
  ['styles/fonts.css', 'src/styles/hangar/fonts.css', (t) => t.replaceAll("url('../fonts/", "url('/fonts/")],
  ['logo/hangar-logo.svg', 'public/logo/hangar-logo.svg'],
  ['logo/hangar-mark.svg', 'public/logo/hangar-mark.svg'],
  ['logo/favicon-16.svg', 'public/logo/favicon-16.svg'],
  ['logo/favicon-32.svg', 'public/logo/favicon-32.svg'],
];
const sources = {};
const frontend = trouver('HANGAR_FRONTEND_DIR', 'hangar-frontend');
const ds = frontend && fs.existsSync(path.join(frontend, 'design-system/tokens/tokens.css')) ? path.join(frontend, 'design-system') : null;
if (ds) {
  const polices = fs.readdirSync(path.join(ds, 'fonts')).filter((f) => /\.(woff2|txt)$/.test(f)).sort();
  const liste = [...DS_FICHIERS, ...polices.map((f) => [`fonts/${f}`, `public/fonts/${f}`])];
  const empreintes = {};
  for (const [src, dest, transformer] of liste) {
    let buf = fs.readFileSync(path.join(ds, src));
    if (transformer) buf = Buffer.from(transformer(buf.toString('utf8')));
    ecrire(path.join(racine, dest), buf);
    empreintes[src] = sha256(fs.readFileSync(path.join(ds, src)));
  }
  sources['hangar-frontend'] = { ...etatGit(frontend, ['design-system']), dossier: 'design-system', fichiers: empreintes };
} else {
  (strict ? erreurs : avertissements).push('hangar-frontend not found (HANGAR_FRONTEND_DIR): the committed copy of the design system is used');
}

// ---------------------------------------------------------------------------------------------------------------
// 2. Deployment (hangar-deploiement): chart and VM installer
// ---------------------------------------------------------------------------------------------------------------
const DEP_FICHIERS = [
  ['chart/hangar/Chart.yaml', 'vendor/deploiement/Chart.yaml'],
  ['chart/hangar/values.yaml', 'vendor/deploiement/values.yaml'],
  ['chart/hangar/templates/NOTES.txt', 'vendor/deploiement/NOTES.txt'],
  ['chart/hangar/templates/_helpers.tpl', 'vendor/deploiement/_helpers.tpl'],
  ['outils/mots-interdits.txt', 'vendor/deploiement/mots-interdits.txt'],
];
// The installer's place in hangar-deploiement is not fixed yet: the first one found is used.
const INSTALLEUR_CANDIDATS = ['installeur/install.sh', 'vm/install.sh', 'install/install.sh', 'install.sh'];
const deploiement = trouver('HANGAR_DEPLOIEMENT_DIR', 'hangar-deploiement');
const avecChart = deploiement && fs.existsSync(path.join(deploiement, DEP_FICHIERS[0][0]));
if (avecChart) {
  const empreintes = {};
  for (const [src, dest] of DEP_FICHIERS) {
    const buf = fs.readFileSync(path.join(deploiement, src));
    ecrire(path.join(racine, dest), buf);
    empreintes[src] = sha256(buf);
  }
  sources['hangar-deploiement'] = { ...etatGit(deploiement, DEP_FICHIERS.map(([s]) => s)), fichiers: empreintes };
} else {
  (strict ? erreurs : avertissements).push('hangar-deploiement (with chart/hangar) not found (HANGAR_DEPLOIEMENT_DIR): the committed copy of the chart is used');
}
// The installer may come from another checkout of hangar-deploiement while both are being built (HANGAR_INSTALLEUR_DIR).
const depotInstalleur = trouver('HANGAR_INSTALLEUR_DIR', 'hangar-deploiement') || deploiement;
const installeurSource = depotInstalleur && INSTALLEUR_CANDIDATS.find((c) => fs.existsSync(path.join(depotInstalleur, c)));
if (installeurSource) {
  const buf = fs.readFileSync(path.join(depotInstalleur, installeurSource));
  ecrire(path.join(racine, 'vendor/deploiement/install.sh'), buf);
  sources['hangar-deploiement (installer)'] = {
    ...etatGit(depotInstalleur, [installeurSource]),
    fichiers: { [installeurSource]: sha256(buf) },
  };
} else if (depotInstalleur) {
  (strict ? erreurs : avertissements).push('the VM installer is not in hangar-deploiement yet: the committed copy is used, if any');
} else if (strict) {
  erreurs.push('the VM installer was not found (HANGAR_INSTALLEUR_DIR)');
}

// SOURCES.json keeps what was copied from where (commit, uncommitted changes, SHA-256). Only rewritten after a refresh.
const fichierSources = path.join(racine, 'vendor/SOURCES.json');
const anciennes = fs.existsSync(fichierSources) ? JSON.parse(fs.readFileSync(fichierSources, 'utf8')) : {};
// Files as a list of { chemin, sha256 }: a path and its digest are never on the same line (a path such as
// tokens/tokens.css next to a digest looks like a secret to the confidentiality check).
for (const s of Object.values(sources)) {
  s.fichiers = Object.entries(s.fichiers).map(([chemin, empreinte]) => ({ chemin, sha256: empreinte }));
}
const nouvelles = { ...anciennes, ...sources };
const comparable = (o) => JSON.stringify(o, (k, v) => (k === 'commit' || k === 'branche' || k === 'modifie' ? undefined : v));
if (comparable(nouvelles) !== comparable(anciennes) || (!verifier && JSON.stringify(nouvelles) !== JSON.stringify(anciennes))) {
  ecrire(fichierSources, JSON.stringify(nouvelles, null, 2) + '\n');
}

// ---------------------------------------------------------------------------------------------------------------
// 3. Generated blocks of the Markdown sources
// ---------------------------------------------------------------------------------------------------------------
const lire = (p) => (fs.existsSync(path.join(racine, p)) ? fs.readFileSync(path.join(racine, p), 'utf8') : null);
const valeurs = lire('vendor/deploiement/values.yaml');
const notes = lire('vendor/deploiement/NOTES.txt');
const aides = lire('vendor/deploiement/_helpers.tpl');
const installeur = lire('vendor/deploiement/install.sh');
if (!valeurs || !notes) erreurs.push('vendor/deploiement has no chart copy: run npm run sync with hangar-deploiement');

function commandeJeton() {
  const ligne = (notes || '').split('\n').find((l) => l.includes('kubectl logs'));
  if (!ligne) return null;
  return ligne
    .trim()
    .replaceAll('{{ $ns }}', 'hangar')
    .replaceAll('{{ .Release.Name }}', 'hangar');
}

// Every refusal of the installer, in the order of the file: the message of each die "…", refuse_update "…",
// problems+=("…") and VERSIONS_ERROR="…" of the shell, and of each fail("…") / fail(f"…") of its Python blocks (the
// versions file is read in Python). Shell variables and Python {expressions} are shown as <…>. A call whose message is
// only variables relays a message listed where it is made, and is skipped; so are the messages of the internal action
// "render". Any other call whose message is not one literal string on its line is an error: a refusal of the installer
// is never missing from the lists of the guides (troubleshooting, /install-hangar.md).
function refusInstalleur() {
  const messages = [];
  const nonLus = [];
  const shell = (t) => {
    let r = t.replace(/\$\(\([^)]*\)\)/g, '<…>');
    while (/\$\{[^{}]*\}/.test(r)) r = r.replace(/\$\{[^{}]*\}/g, '<…>');
    return r.replace(/\$\([^)]*\)/g, '<…>').replace(/\$[A-Za-z_][A-Za-z0-9_]*/g, '<…>').replace(/\$[0-9]/g, '<…>');
  };
  const python = (t) => t.replace(/\{[^{}]*\}/g, '<…>');
  const APPEL = /(\bdie [0-9] |\brefuse_update |problems\+=\(|\bVERSIONS_ERROR=|\bfail\((f?))/g;
  (installeur || '').split('\n').forEach((ligne, i) => {
    if (/^\s*#/.test(ligne) || /^\s*def fail\(/.test(ligne) || /^\s*(die|refuse_update)\(\) \{/.test(ligne)) return;
    for (const m of ligne.matchAll(APPEL)) {
      const suite = ligne.slice(m.index + m[0].length);
      const lit = suite.match(/^"((?:[^"\\]|\\.)*)"/);
      if (m[1] === 'VERSIONS_ERROR=' && suite.startsWith('""')) continue; // reset
      if (!lit) {
        nonLus.push(`install.sh:${i + 1}: refusal whose message is not a literal string: ${ligne.trim().slice(0, 120)}`);
        continue;
      }
      const message = m[1].startsWith('fail(') && m[2] === 'f' ? python(lit[1]) : m[1].startsWith('fail(') ? lit[1] : shell(lit[1]);
      // Messages made only of variables relay another message; those of "render" say nothing to a reader.
      if (message.replace(/<…>/g, '').trim().length <= 2 || message.startsWith('render:')) continue;
      messages.push(message);
    }
  });
  return { messages: [...new Set(messages)], nonLus };
}
if (installeur) erreurs.push(...refusInstalleur().nonLus);

const GENERATEURS = {
  'chart-values': () => (valeurs ? '```yaml\n' + valeurs.replace(/\n*$/, '\n') + '```' : null),
  // Refusals of the chart (fail "…" of its templates), in the order of the templates.
  'chart-errors': () => {
    if (!aides) return null;
    const messages = [...new Set([...aides.matchAll(/fail "((?:[^"\\]|\\.)*)"/g)].map((m) => m[1]))];
    return messages.map((m) => `- \`${m}\``).join('\n');
  },
  // Help of the installer (its usage text), as "install.sh help" prints it.
  'installer-help': () => {
    const m = (installeur || '').match(/usage\(\) \{\n\s*cat <<'EOF'\n([\s\S]*?)\nEOF/);
    return m ? '```text\n' + m[1] + '\n```' : null;
  },
  // Refusals and failures of the installer, variables as <…> (refusInstalleur below).
  'installer-errors': () => (installeur ? refusInstalleur().messages.map((m) => `- \`${m}\``).join('\n') : null),
  'token-command': () => {
    const c = commandeJeton();
    return c ? '```sh\n' + c + '\n```' : null;
  },
};

function markdowns(dossier) {
  const out = [];
  if (!fs.existsSync(dossier)) return out;
  for (const e of fs.readdirSync(dossier, { withFileTypes: true })) {
    const p = path.join(dossier, e.name);
    if (e.isDirectory()) out.push(...markdowns(p));
    else if (e.name.endsWith('.md') && e.name !== 'README.md') out.push(p);
  }
  return out;
}
const fichiersMd = [...markdowns(path.join(racine, 'docs')), ...markdowns(path.join(racine, 'src/llm'))];
const BLOC = /<!-- generated:([a-z0-9-]+) -->\n([\s\S]*?)<!-- \/generated:\1 -->/g;
for (const f of fichiersMd) {
  const texte = fs.readFileSync(f, 'utf8');
  const nouveau = texte.replace(BLOC, (tout, nom) => {
    const gen = GENERATEURS[nom];
    if (!gen) {
      erreurs.push(`${rel(f)}: unknown generated block "${nom}"`);
      return tout;
    }
    const contenu = gen();
    if (contenu == null) {
      erreurs.push(`${rel(f)}: block "${nom}" cannot be generated (source missing)`);
      return tout;
    }
    return `<!-- generated:${nom} -->\n${contenu}\n<!-- /generated:${nom} -->`;
  });
  if (nouveau !== texte) ecrire(f, nouveau);
}

// ---------------------------------------------------------------------------------------------------------------
// 4. The guides only name chart values and installer options that exist (RG-INSTALLATION-037)
// ---------------------------------------------------------------------------------------------------------------
const valeursObjet = valeurs ? YAML.parse(valeurs) : {};
const RACINES_VALEURS = Object.keys(valeursObjet);
function existe(chemin) {
  let o = valeursObjet;
  for (const morceau of chemin.split('.')) {
    if (o == null || typeof o !== 'object' || !(morceau in o)) return false;
    o = o[morceau];
  }
  return true;
}
// Options of the installer named by the rules (RG-INSTALLATION-013, -017, -023, -024, -028, -030).
const ACTIONS = ['install', 'update', 'rollback', 'backup', 'status', 'token', 'uninstall'];
const sansBlocsGeneres = (t) => t.replace(BLOC, '');
for (const f of fichiersMd) {
  // Lines continued with "\" are read as one (line numbers then point at the end of the command).
  const texte = sansBlocsGeneres(fs.readFileSync(f, 'utf8')).replace(/\\\n[ \t]*/g, ' ');
  // YAML examples of chart values: every key must exist in values.yaml (free maps such as annotations excepted).
  for (const m of texte.matchAll(/```yaml\n([\s\S]*?)```/g)) {
    let exemple;
    try {
      exemple = YAML.parse(m[1]);
    } catch {
      continue;
    }
    if (!exemple || typeof exemple !== 'object' || !Object.keys(exemple).every((k) => RACINES_VALEURS.includes(k))) continue;
    const ligne = texte.slice(0, m.index).split('\n').length;
    const descendre = (o, prefixe) => {
      for (const [k, v] of Object.entries(o)) {
        const chemin = prefixe ? `${prefixe}.${k}` : k;
        if (!existe(chemin)) {
          erreurs.push(`${rel(f)}:${ligne}: chart value "${chemin}" (YAML example) is not in the chart's values.yaml`);
          continue;
        }
        const reference = chemin.split('.').reduce((a, c) => a[c], valeursObjet);
        const libre = reference && typeof reference === 'object' && Object.keys(reference).length === 0;
        if (v && typeof v === 'object' && !Array.isArray(v) && !libre) descendre(v, chemin);
      }
    };
    descendre(exemple, '');
  }
  const lignes = texte.split('\n');
  lignes.forEach((ligne, i) => {
    // Chart values in inline code (`database.existingSecret`) and in --set options.
    for (const m of ligne.matchAll(/`([a-zA-Z]+(?:\.[a-zA-Z0-9]+)+)(?:[:=][^`]*)?`|--set(?:-string)?\s+([a-zA-Z]+(?:\.[a-zA-Z0-9]+)+)=/g)) {
      const chemin = m[1] || m[2];
      const tete = chemin.split('.')[0];
      if (!RACINES_VALEURS.includes(tete)) continue;
      if (!existe(chemin)) erreurs.push(`${rel(f)}:${i + 1}: chart value "${chemin}" is not in the chart's values.yaml`);
    }
    // Installer options, on lines that call the installer.
    if (/install\.sh|\| sudo bash/.test(ligne)) {
      for (const m of ligne.matchAll(/(?:^|\s)(--[a-z][a-z-]*)/g)) {
        const option = m[1];
        if (['--fail', '--silent', '--show-error', '--location', '-fsSL'].includes(option)) continue;
        if (installeur && !installeur.includes(option)) {
          erreurs.push(`${rel(f)}:${i + 1}: installer option "${option}" is not in install.sh`);
        }
      }
      for (const m of ligne.matchAll(/install\.sh\s+([a-z]+)/g)) {
        if (!ACTIONS.includes(m[1])) erreurs.push(`${rel(f)}:${i + 1}: installer action "${m[1]}" is unknown`);
      }
    }
  });
}

for (const a of avertissements) console.warn(`warning: ${a}`);
if (changes.length) console.log(`updated: ${changes.join(', ')}`);
if (erreurs.length) {
  for (const e of erreurs) console.error(`error: ${e}`);
  process.exit(1);
}
console.log(verifier ? 'sources: up to date' : 'sources: synchronised');
