// /install-hangar.md (F-INSTALLATION-032, RG-INSTALLATION-038): the installation guide for assistants, as Markdown.
import fs from 'node:fs';
import path from 'node:path';
import type { APIRoute } from 'astro';
import { RACINE } from '../lib/site.mjs';
import { markdownBrut } from '../lib/brut.mjs';

export const GET: APIRoute = () => {
  const source = fs.readFileSync(path.join(RACINE, 'src/llm/install-hangar.md'), 'utf8');
  return new Response(markdownBrut(source), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};
