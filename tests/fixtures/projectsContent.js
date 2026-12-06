const projects = [
  { id: 'fixture-published', slug: 'fixture-published', title: 'Fixture Published Project', description: 'Temporary test fixture.', approved: true, published: true, technologies: ['Java'], links: [] },
  { id: 'fixture-unpublished', slug: 'fixture-unpublished', title: 'Fixture Unpublished Project', description: 'Temporary test fixture.', approved: true, published: false, technologies: [], links: [] },
  { id: 'fixture-unapproved', slug: 'fixture-unapproved', title: 'Fixture Unapproved Project', description: 'Temporary test fixture.', approved: false, published: true, technologies: [], links: [] },
]

export { projects }

export function getPublishedProjects(collection = projects) {
  return collection.filter((project) => project?.approved === true && project?.published === true)
}

export function findPublishedProject(slug, collection = projects) {
  return getPublishedProjects(collection).find((project) => project.slug === slug)
}
