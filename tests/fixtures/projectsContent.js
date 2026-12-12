// Route-test fixture only (aliased in by vite.test.config.js). Not portfolio content.
// The route test validates this collection with the production validator and asset checker.
const projects = [
  {
    id: 'fixture-published',
    slug: 'fixture-published',
    title: 'Fixture Published Project',
    description: 'Temporary test fixture card description.',
    approved: true,
    published: true,
    overview: 'Fixture overview text.',
    problem: 'Fixture problem text.',
    solution: 'Fixture solution text.',
    features: ['Fixture feature one', 'Fixture feature two'],
    implementation: 'Fixture implementation text.',
    architecture: 'Fixture architecture text.',
    decisions: [{ title: 'Fixture decision', rationale: 'Fixture decision rationale.' }],
    technologies: ['Java', 'Fixture technology'],
    gallery: [
      { src: 'src/assets/illustrations/api-layers.svg', alt: 'Fixture architecture diagram', caption: 'Fixture architecture caption', category: 'architecture' },
      { src: 'src/assets/illustrations/data-modules.svg', alt: 'Fixture primary screenshot', caption: 'Fixture screenshot caption', category: 'screenshot' },
      { src: '/favic%6Fn.svg', alt: 'Fixture public screenshot', category: 'screenshot' },
    ],
    // Demo is listed first to prove the detail page orders repository links before demo links.
    links: [
      { type: 'demo', label: 'Fixture demo', href: 'https://example.com/fixture-demo' },
      { type: 'repository', label: 'Fixture repository', href: 'https://example.com/fixture-repository' },
    ],
    developmentStatus: 'Fixture status',
    timeline: { start: '0001-01-01', end: '0099-12-31' },
  },
  { id: 'fixture-unpublished', slug: 'fixture-unpublished', title: 'Fixture Unpublished Project', description: 'Temporary test fixture.', approved: true, published: false, features: [], technologies: [], gallery: [], links: [] },
  { id: 'fixture-unapproved', slug: 'fixture-unapproved', title: 'Fixture Unapproved Project', description: 'Temporary test fixture.', approved: false, published: true, features: [], technologies: [], gallery: [], links: [] },
]

export { projects }

export function getPublishedProjects(collection = projects) {
  return collection.filter((project) => project?.approved === true && project?.published === true)
}

export function findPublishedProject(slug, collection = projects) {
  return getPublishedProjects(collection).find((project) => project.slug === slug)
}
