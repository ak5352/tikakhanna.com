import { execSync } from 'node:child_process';
import type { APIRoute } from 'astro';
import { courses, projects } from '../content';

// Routes with [params] are left out here and need their paths added below.
const staticPaths = Object.keys(import.meta.glob('./**/*.astro'))
  .filter((file) => !file.includes('[') && file !== './404.astro')
  .map((file) => file.replace(/^\.\//, '/').replace(/(index)?\.astro$/, ''))
  .map((path) => (path.endsWith('/') ? path : `${path}/`));

const paths = [
  ...staticPaths,
  ...courses.map(({ slug }) => `/courses/${slug}/`),
  ...projects.map(({ slug }) => `/projects/${slug}/`),
];

function lastCommitDate() {
  try {
    return execSync('git log -1 --format=%cI -- src', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return '';
  }
}

export const GET: APIRoute = ({ site }) => {
  const lastmod = lastCommitDate();
  const urls = paths.map((path) => {
    const loc = `<loc>${new URL(path, site)}</loc>`;
    return `  <url>${loc}${lastmod && `<lastmod>${lastmod}</lastmod>`}</url>`;
  });

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
