import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const tags = z.array(z.string()).default([]);

/**
 * Optional fields left blank in Pages CMS can be saved as `''` or `null`;
 * treat both as absent so they don't become an empty meta description,
 * a 1970 date, or a failed URL check.
 */
const blank = <T extends z.ZodType>(schema: T) =>
  z.preprocess((v) => (v === '' || v === null ? undefined : v), schema.optional());

/** Dated long-form writing. Ordered by publication date. */
const essays = defineCollection({
  loader: glob({ base: './src/content/essays', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: blank(z.coerce.date()),
    tags,
    draft: z.boolean().default(false),
  }),
});

/** Evergreen notes. Organised by topic and maturity rather than date. */
const notes = defineCollection({
  loader: glob({ base: './src/content/notes', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    description: blank(z.string()),
    started: z.coerce.date(),
    updated: z.coerce.date(),
    maturity: z.enum(['seedling', 'growing', 'evergreen']).default('seedling'),
    tags,
    draft: z.boolean().default(false),
  }),
});

/** Projects, each linking out to where it lives. */
const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    url: z.url(),
    repo: blank(z.url()),
    draft: z.boolean().default(false),
  }),
});

const linkList = z.array(z.object({ href: z.string(), label: z.string() }));

/** Editable prose for the standalone pages: home, section intros, about, projects, 404. */
const pages = defineCollection({
  loader: glob({ base: './src/content/pages', pattern: '*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    description: blank(z.string()),
  }),
});

/** Site-wide settings, so the chrome is editable without touching components. */
const settings = defineCollection({
  loader: glob({ base: './src/content', pattern: 'site.md' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    author: z.string(),
    nav: linkList,
    links: linkList,
  }),
});

export const collections = { essays, notes, projects, pages, settings };
