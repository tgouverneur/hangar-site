// Hangar site (X-012, X-013, X-015, D-030): static pages, built by Astro, nothing loaded from another address.
import { defineConfig } from 'astro/config';
import { remarkHangar } from './src/lib/markdown.mjs';
import { SITE_URL, GUIDES } from './src/lib/site.mjs';

export default defineConfig({
  // Domain not decided yet (D-030, D-034): HANGAR_SITE_URL, local preview address by default.
  site: SITE_URL,
  output: 'static',
  trailingSlash: 'ignore',
  devToolbar: { enabled: false },
  build: { format: 'directory' },
  markdown: {
    syntaxHighlight: false,
    remarkPlugins: [remarkHangar],
  },
  // The installation guides are also documentation pages (one source, docs/install/): their /docs address leads to
  // the guide.
  redirects: Object.fromEntries(GUIDES.map((g) => [`/docs/${g}`, `/${g}`])),
});
