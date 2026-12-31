import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const base = './src/content';

// YAML reads a bare year as a number
const dates = z.union([z.string(), z.number()]).transform(String);

const site = defineCollection({
  loader: glob({ base, pattern: 'site.yaml' }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      fullName: z.string(),
      jobTitle: z.string(),
      location: z.object({ city: z.string(), countryCode: z.string().length(2) }),
      avatars: z.array(image()).min(1),
      roles: z.array(z.string()).min(1),
      catSays: z.array(z.string()).min(1),
      cauldronSays: z.array(z.string()).min(1),
      about: z.object({ title: z.string(), greeting: z.string(), text: z.string() }),
      links: z.array(z.object({ label: z.string(), icon: z.string(), url: z.url() })),
      contactEmail: z.email(),
      seo: z.object({
        title: z.string(),
        description: z.string(),
        analyticsId: z.string().optional(),
      }),
    }),
});

const passions = defineCollection({
  loader: glob({ base, pattern: 'passions.yaml' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      items: z.array(z.object({ name: z.string(), icon: image(), text: z.string() })),
    }),
});

const experience = defineCollection({
  loader: glob({ base, pattern: 'experience.yaml' }),
  schema: z.object({
    title: z.string(),
    items: z.array(
      z.object({
        dates,
        organization: z.string(),
        role: z.string(),
        type: z.enum(['work', 'education']).default('work'),
        current: z.boolean().default(false),
      }),
    ),
  }),
});

const courses = defineCollection({
  loader: glob({ base: `${base}/courses`, pattern: '*.yaml' }),
  schema: z.object({
    order: z.number(),
    name: z.string(),
    provider: z.string(),
    code: z.string().optional(),
    result: z.string().optional(),
    dates: dates.optional(),
    description: z.string(),
    seoDescription: z.string().optional(),
    details: z.string().optional(),
    url: z.url().optional(),
    works: z
      .array(
        z.object({
          title: z.string(),
          type: z.string().optional(),
          dates: dates.optional(),
          description: z.string(),
          topics: z.array(z.string()).default([]),
          url: z.url().optional(),
        }),
      )
      .default([]),
    note: z.string().optional(),
  }),
});

const projects = defineCollection({
  loader: glob({ base: `${base}/projects`, pattern: '*.yaml' }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      date: z.coerce.date(),
      description: z.string(),
      seoDescription: z.string().optional(),
      details: z.string().optional(),
      tags: z.array(z.string()).default([]),
      image: image().optional(),
      imageAlt: z.string().optional(),
      video: z.string().optional(),
      videoPoster: image().optional(),
      screenshots: z.array(z.object({ image: image(), alt: z.string() })).default([]),
      url: z.url().optional(),
      repo: z.url().optional(),
      contact: z.string().optional(),
      draft: z.boolean().default(false),
    }),
});

export const collections = { site, passions, experience, courses, projects };
