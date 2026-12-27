import { getCollection, getEntry } from 'astro:content';

type Section = 'site' | 'passions' | 'experience';

async function load<S extends Section>(section: S) {
  const entry = await getEntry(section, section);
  if (!entry) throw new Error(`src/content/${section}.yaml is missing`);
  return entry.data;
}

export const site = await load('site');
export const passions = await load('passions');
export const experience = await load('experience');

export const courses = (await getCollection('courses'))
  .map(({ id, data }) => ({ slug: id, ...data }))
  .sort((a, b) => a.order - b.order);

// Drafts show up in the dev server only.
export const projects = (await getCollection('projects', ({ data }) => import.meta.env.DEV || !data.draft))
  .map(({ id, data }) => ({ slug: id, ...data }))
  .sort((a, b) => b.date.getTime() - a.date.getTime());

export type Course = (typeof courses)[number];
export type Project = (typeof projects)[number];
