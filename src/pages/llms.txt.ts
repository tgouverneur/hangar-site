// /llms.txt (F-INSTALLATION-033, RG-INSTALLATION-039): index of the site for language models. Only addresses of this site.
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE_URL, VERSION, GUIDES } from '../lib/site.mjs';

export const GET: APIRoute = async () => {
  const docs = (await getCollection('docs')).sort(
    (a, b) => a.id.split('/')[0].localeCompare(b.id.split('/')[0]) || a.data.order - b.data.order,
  );
  const guides = GUIDES.map((g) => docs.find((d) => d.id === g)).filter((d) => d !== undefined);
  const autres = docs.filter((d) => !GUIDES.includes(d.id));
  const ligne = (d: (typeof docs)[number]) => `- [${d.data.title}](${SITE_URL}/docs/${d.id}.md): ${d.data.summary}`;
  const texte = [
    '# Hangar',
    '',
    '> A self-hosted artifact repository manager, with no usage limits.',
    '',
    `This site describes Hangar ${VERSION}. Hangar runs on a Debian or Ubuntu VM (one installer script) or on Kubernetes (a Helm chart). The setup is finished by a person, in a browser, with a single-use setup token.`,
    '',
    '## Install',
    '',
    `- [Complete installation guide for assistants](${SITE_URL}/install-hangar.md): everything needed to install Hangar on a VM or on Kubernetes, in one page, with or without a person to answer (answers from a file or environment variables)`,
    '',
    '## Docs',
    '',
    ...guides.map(ligne),
    ...autres.map(ligne),
    '',
  ].join('\n');
  return new Response(texte, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
