/**
 * @typedef {Object} ProjectLink
 * @property {string} label
 * @property {string} href
 */

/**
 * Portfolio project record. `status` is optional; all other fields describe
 * the existing project card and the publication gate.
 *
 * @typedef {Object} PortfolioProject
 * @property {string} slug
 * @property {string} title
 * @property {string} description
 * @property {string=} status
 * @property {string[]} technologies
 * @property {string} image
 * @property {string} imageAlt
 * @property {ProjectLink[]} links
 * @property {boolean} approved
 * @property {boolean} published
 */

/** @type {PortfolioProject[]} */
export const projects = []

/**
 * Return only valid project records explicitly approved and published.
 * Missing, false, or non-boolean gate values remain unpublished.
 *
 * @param {PortfolioProject[]} projectCollection
 * @returns {PortfolioProject[]}
 */
export function getPublishedProjects(projectCollection = projects) {
  if (!Array.isArray(projectCollection)) return []

  return projectCollection.filter((project) => (
    project !== null
    && typeof project === 'object'
    && project.approved === true
    && project.published === true
  ))
}

export function findPublishedProject(slug, projectCollection = projects) {
  return getPublishedProjects(projectCollection).find((project) => project.slug === slug)
}
