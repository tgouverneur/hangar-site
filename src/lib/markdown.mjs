// Markdown of docs/ as the site shows it (docs/README.md says what the sources may use):
//   - "## Title {#anchor}": the heading gets that id (anchors used by the help links of the screens, AIDE);
//   - {{VERSION}}, {{KUBE_VERSION}}, {{SITE_URL}}: replaced by their value (src/lib/site.mjs);
//   - ![text](../animations/<name>.svg): the animation is inlined, so that it follows the page's theme, and keeps
//     its text as a caption and its accessible name;
//   - links to another page (../install/vm.md#anchor): the page's address on the site.
import fs from 'node:fs';
import path from 'node:path';
import { DOCS, adresseDoc, remplacerJetons } from './site.mjs';

function parcourir(noeud, visite, parent = null, index = null) {
  visite(noeud, parent, index);
  if (Array.isArray(noeud.children)) {
    for (let i = 0; i < noeud.children.length; i++) parcourir(noeud.children[i], visite, noeud, i);
  }
}

const ANCRE = /\s*\{#([A-Za-z0-9][A-Za-z0-9_-]*)\}\s*$/;
const ANIMATION = /(?:^|\/)animations\/([a-z0-9-]+)\.svg$/;

function echapper(t) {
  return t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
}

/** Inline SVG of an animation, ready to be put in a page. */
export function svgAnimation(nom, texte) {
  const fichier = path.join(DOCS, 'animations', `${nom}.svg`);
  if (!fs.existsSync(fichier)) throw new Error(`animation not found: docs/animations/${nom}.svg`);
  let svg = fs.readFileSync(fichier, 'utf8').replace(/<\?xml[^>]*>\s*/, '').trim();
  // The caption is the accessible name: the <title> of the file is kept for the image when it is used alone.
  svg = svg.replace('<svg ', `<svg aria-label="${echapper(texte)}" `);
  return `<figure class="hds-animation" data-animation="${nom}">${svg}<figcaption>${echapper(texte)}</figcaption></figure>`;
}

export function remarkHangar() {
  return (arbre, fichier) => {
    const source = fichier?.path ? path.resolve(fichier.path) : null;
    parcourir(arbre, (n, parent, i) => {
      if (n.type === 'heading' && n.children?.length) {
        const dernier = n.children[n.children.length - 1];
        if (dernier.type === 'text') {
          const m = dernier.value.match(ANCRE);
          if (m) {
            dernier.value = dernier.value.replace(ANCRE, '');
            n.data = { ...(n.data || {}), hProperties: { ...(n.data?.hProperties || {}), id: m[1] } };
          }
        }
        // "## 3. Install the chart": a step of a guide; the number becomes the step marker (site.css).
        const premier = n.children[0];
        if (n.depth === 2 && premier.type === 'text') {
          const e = premier.value.match(/^(\d+)\.\s+/);
          if (e) {
            premier.value = premier.value.slice(e[0].length);
            n.data = { ...(n.data || {}), hProperties: { ...(n.data?.hProperties || {}), 'data-step': e[1] } };
          }
        }
      }
      if (n.type === 'text' || n.type === 'inlineCode' || n.type === 'code' || n.type === 'html') {
        n.value = remplacerJetons(n.value);
      }
      if (n.type === 'link' && n.url) {
        n.url = remplacerJetons(n.url);
        const m = n.url.match(/^([^:#?]+)\.md(#.*)?$/);
        if (m && source && !n.url.startsWith('/')) {
          const cible = path.resolve(path.dirname(source), `${m[1]}.md`);
          const id = path.relative(DOCS, cible).split(path.sep).join('/').replace(/\.md$/, '');
          if (!id.startsWith('..')) n.url = adresseDoc(id) + (m[2] || '');
        }
      }
      if (n.type === 'paragraph' && n.children?.length === 1 && n.children[0].type === 'image' && parent) {
        const image = n.children[0];
        const m = image.url.match(ANIMATION);
        if (m) parent.children[i] = { type: 'html', value: svgAnimation(m[1], image.alt || '') };
      }
    });
  };
}
