// /docs/<page>.md: every documentation page as Markdown, for assistants (listed in /llms.txt).
import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import { markdownBrut } from '../../lib/brut.mjs';

export const getStaticPaths: GetStaticPaths = async () => {
  const docs = await getCollection('docs');
  return docs.map((e) => ({ params: { slug: e.id }, props: { entry: e } }));
};

export const GET: APIRoute = ({ props }) => {
  const { entry } = props as { entry: Awaited<ReturnType<typeof getCollection<'docs'>>>[number] };
  const texte = `# ${entry.data.title}\n\n> ${entry.data.summary}\n\n${markdownBrut(entry.body ?? '', entry.id)}`;
  return new Response(texte, { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};
