// Markdown served as is (for assistants): /install-hangar.md, /docs/<page>.md. Values replaced, generated-block markers
// and anchors removed, links made absolute, animations replaced by their text.
import path from 'node:path';
import { SITE_URL, remplacerJetons } from './site.mjs';

/** @param {string} texte Markdown without front matter. @param {string} id entry id ("install/vm"), or null. */
export function markdownBrut(texte, id = null) {
  let t = remplacerJetons(texte);
  t = t.replace(/^<!-- \/?generated:[a-z0-9-]+ -->\n/gm, '');
  t = t.replace(/^(#{1,6} .*?)\s*\{#[A-Za-z0-9_-]+\}\s*$/gm, '$1');
  t = t.replace(/^!\[([^\]]*)\]\([^)]*animations\/[a-z0-9-]+\.svg\)$/gm, '*Figure: $1*');
  if (id) {
    const dossier = path.posix.dirname(id);
    t = t.replace(/\]\(([^):#]+)\.md(#[^)]*)?\)/g, (tout, cible, ancre) => {
      if (cible.startsWith('/')) return tout;
      const page = path.posix.normalize(path.posix.join(dossier, cible));
      return `](${SITE_URL}/docs/${page}.md${ancre || ''})`;
    });
  }
  return t.replace(/\n{3,}/g, '\n\n');
}
