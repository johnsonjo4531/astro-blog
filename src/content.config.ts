import { glob } from "astro/loaders";
import { z } from "astro/zod";
// 1. Import utilities from `astro:content`
import { defineCollection } from "astro:content";
// 2. Define a schema for each collection you'd like to validate.
const blogCollection = defineCollection({
  loader: glob({ pattern: "**/[^_]*.{md,mdx}", base: "./src/data/blog" }),
  schema: z.object({
    title: z.string(),
    date: z.date(),
    description: z.string(),
    published: z.boolean(),
    tags: z.array(z.string()),
    image: z.string().optional(),
  }),
});

const experimentCollection = defineCollection({
  loader: glob({
    pattern: "**/[^_]*.{yaml,yml,md}",
    base: "./src/data/experiment",
  }),
  schema: z.object({
    title: z.string(),
    aiUse: z.string(),
    contentSlug: z.string(),
    description: z.string(),
    timetext: z.string(),
    href: z.string(),
    image: z.string().optional(),
    tags: z.array(z.string()),
  }),
});
// 3. Export a single `collections` object to register your collection(s)
export const collections = {
  blog: blogCollection,
  experiment: experimentCollection,
} as const;
