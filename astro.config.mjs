// Hangar site (X-012, X-013, X-015, D-030): static pages, built by Astro, nothing loaded from another address.
import { defineConfig } from 'astro/config';
import { remarkHangar } from './src/lib/markdown.mjs';
import { SITE_URL } from './src/lib/site.mjs';

export default defineConfig({
  // HANGAR_SITE_URL: https://hangar.espix.net when published (D-040), local preview address by default.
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
  // the guide, with its section (src/pages/docs/install/[guide].astro).
});
