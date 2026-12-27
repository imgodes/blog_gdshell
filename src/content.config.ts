import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { docId } from './lib/paths.mjs';

const docs = defineCollection({
  loader: glob({ base: './docs', pattern: '**/*.{md,mdx}', generateId: ({ entry }) => docId(entry) }),
  schema: z.object({
    title: z.string().optional(),
    description: z.string().optional(),
    sidebar_label: z.string().optional(),
    sidebar_position: z.number().optional(),
    draft: z.boolean().default(false),
  }),
});

const blog = defineCollection({
  loader: glob({
    base: './blog',
    pattern: '**/*.{md,mdx}',
    generateId: ({ entry, data }) =>
      String(data.slug ?? entry.replace(/(\/index)?\.mdx?$/, '').replace(/^\d{4}-\d{2}-\d{2}-/, '')),
  }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    date: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    image: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

const tags = defineCollection({
  loader: file('blog/tags.yml'),
  schema: z.object({ label: z.string(), permalink: z.string(), description: z.string() }),
});

const desenhos = defineCollection({
  loader: file('src/data/desenhos.yml'),
  schema: z.object({ ordem: z.number(), alt: z.string(), titulo: z.string().optional() }),
});

export const collections = { docs, blog, tags, desenhos };
