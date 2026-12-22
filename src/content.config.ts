// Product documentation (AIDE, D-033): one Markdown source in docs/, shown on the site and embedded in the screens.
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const docs = defineCollection({
  loader: glob({ base: './docs', pattern: ['**/*.md', '!README.md', '!animations/**', '!images/**'] }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    // Identifiers of the screens a page describes (help links of hangar-frontend).
    screens: z.array(z.string()).default([]),
    order: z.number().default(100),
  }),
});

// Notes of each version (releases/notes/<X.Y.Z>.md), shown at /releases/<X.Y.Z>.
const notes = defineCollection({
  loader: glob({ base: './releases/notes', pattern: '*.md' }),
  schema: z.object({}).passthrough(),
});

export const collections = { docs, notes };
