import { experience, site, type Course, type Project } from './content';

// Structured data for search engines, as schema.org graphs. The pages refer to each other's nodes by @id.

const link = (id: string) => ({ '@id': id });

export function homeGraph(home: string, avatar: string) {
  const employer = experience.items.find(({ type, current }) => type === 'work' && current);
  const schools = experience.items.filter(({ type }) => type === 'education');

  return [
    {
      '@type': 'WebSite',
      '@id': `${home}#website`,
      url: home,
      name: site.name,
      inLanguage: 'en',
      publisher: link(`${home}#person`),
    },
    {
      '@type': 'ProfilePage',
      '@id': `${home}#page`,
      url: home,
      name: site.seo.title,
      description: site.seo.description,
      isPartOf: link(`${home}#website`),
      mainEntity: link(`${home}#person`),
    },
    {
      '@type': 'Person',
      '@id': `${home}#person`,
      name: site.name,
      alternateName: site.fullName,
      url: home,
      image: avatar,
      jobTitle: site.jobTitle,
      address: {
        '@type': 'PostalAddress',
        addressLocality: site.location.city,
        addressCountry: site.location.countryCode,
      },
      ...(employer && { worksFor: { '@type': 'Organization', name: employer.organization } }),
      alumniOf: schools.map(({ organization }) => ({ '@type': 'CollegeOrUniversity', name: organization })),
      sameAs: site.links.map(({ url }) => url),
    },
  ];
}

const person = (home: string) => ({ '@type': 'Person', '@id': `${home}#person`, name: site.name, url: home });

function pageNodes(home: string, page: string, name: string, description: string) {
  return [
    {
      '@type': 'WebPage',
      '@id': `${page}#page`,
      url: page,
      name,
      description,
      isPartOf: { '@type': 'WebSite', '@id': `${home}#website`, url: home, name: site.name },
      breadcrumb: link(`${page}#breadcrumb`),
      mainEntity: link(`${page}#main`),
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${page}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: site.name, item: home },
        { '@type': 'ListItem', position: 2, name, item: page },
      ],
    },
  ];
}

export function projectGraph(home: string, page: string, project: Project, image?: string) {
  const { name, description, seoDescription, url, tags } = project;

  return [
    ...pageNodes(home, page, name, seoDescription ?? description),
    {
      '@type': 'CreativeWork',
      '@id': `${page}#main`,
      name,
      description,
      url: url ?? page,
      ...(image && { image }),
      ...(tags.length > 0 && { keywords: tags.join(', ') }),
      creator: person(home),
    },
  ];
}

export function courseGraph(home: string, page: string, course: Course) {
  const { name, code, provider, description, seoDescription, url, works } = course;
  const about = {
    '@type': 'Course',
    '@id': `${page}#main`,
    name,
    description,
    ...(code && { courseCode: code }),
    ...(url && { url }),
    provider: { '@type': 'CollegeOrUniversity', name: provider },
  };

  return [
    ...pageNodes(home, page, name, seoDescription ?? description),
    about,
    ...works.map((work) => ({
      '@type': 'CreativeWork',
      name: work.title,
      description: work.description,
      ...(work.type && { genre: work.type }),
      ...(work.topics.length > 0 && { keywords: work.topics.join(', ') }),
      ...(work.url && { url: work.url }),
      author: person(home),
      about: link(`${page}#main`),
      isPartOf: link(`${page}#page`),
    })),
  ];
}
