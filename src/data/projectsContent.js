import { parseProjectDate } from '../utils/projectDates.js'

/** @typedef {'repository'|'demo'} ProjectLinkType */
/** @typedef {{type: ProjectLinkType, label: string, href: string}} ProjectLink */
/** @typedef {{src: string, alt: string, caption?: string, category: 'screenshot'|'architecture'}} ProjectGalleryItem */
/** @typedef {{title: string, rationale: string}} ProjectDecision */
/** @typedef {{start: string, end: string}} ProjectTimeline */

/**
 * Portfolio project record. Identity, card copy, flags, features, technologies,
 * gallery, and links are required. Detail prose, decisions, status, and timeline
 * are optional. Gallery paths are checked by the Node-only asset validator.
 *
 * @typedef {Object} PortfolioProject
 * @property {string} id
 * @property {string} slug Lowercase ASCII alphanumeric segments joined by single hyphens.
 * @property {string} title
 * @property {string} description
 * @property {boolean} approved
 * @property {boolean} published
 * @property {string=} overview
 * @property {string=} problem
 * @property {string=} solution
 * @property {string[]} features
 * @property {string=} implementation
 * @property {string=} architecture
 * @property {ProjectDecision[]=} decisions
 * @property {string[]} technologies
 * @property {ProjectGalleryItem[]} gallery
 * @property {ProjectLink[]} links
 * @property {string=} developmentStatus
 * @property {ProjectTimeline=} timeline
 */

/** @type {PortfolioProject[]} */
export const projects = []

const nonEmpty = (value) => typeof value === 'string' && value.trim().length > 0

function isAbsoluteHttpsUrl(href) {
  // An explicit authority keeps the rendered href independent of the page URL.
  if (typeof href !== 'string' || /[\\\t\r\n]/.test(href)) return false
  if (!/^https:\/\/[^/?#\s]/i.test(href)) return false

  try {
    const { hostname } = new URL(href)
    // The URL parser has already validated the syntax of bracketed IPv6 addresses.
    if (hostname.startsWith('[')) return true

    const domain = hostname.replace(/\.$/, '')
    return domain.length <= 253 && domain.split('.').every((label) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label))
  } catch {
    return false
  }
}

/** Return validation errors for project records; filesystem checks live in Node-only tooling. */
export function validateProjects(projectCollection) {
  if (!Array.isArray(projectCollection)) return ['Projects must be an array.']
  const errors = []
  const ids = new Set()
  const slugs = new Set()
  projectCollection.forEach((project, index) => {
    const prefix = `Project at index ${index}`
    if (!project || typeof project !== 'object' || Array.isArray(project)) {
      errors.push(`${prefix} must be an object.`)
      return
    }
    for (const flag of ['approved', 'published']) {
      if (typeof project[flag] !== 'boolean') errors.push(`${prefix}: ${flag} must be a boolean.`)
    }
    for (const [field, seen] of [['id', ids], ['slug', slugs]]) {
      if (project[field] !== undefined && nonEmpty(project[field])) {
        if (seen.has(project[field])) errors.push(`${prefix}: duplicate ${field} "${project[field]}".`)
        seen.add(project[field])
      }
    }
    if (project.approved !== true || project.published !== true) return
    const required = ['id', 'title', 'description']
    for (const field of required) if (!nonEmpty(project[field])) errors.push(`${prefix}: ${field} must be a non-empty string.`)
    if (typeof project.slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.slug)) {
      errors.push(`${prefix}: slug must use lowercase ASCII letters and digits separated by single hyphens.`)
    }
    for (const field of ['overview', 'problem', 'solution', 'implementation', 'architecture', 'developmentStatus']) {
      if (project[field] !== undefined && !nonEmpty(project[field])) errors.push(`${prefix}: ${field} must be a non-empty string when provided.`)
    }
    for (const field of ['features', 'technologies']) {
      if (!Array.isArray(project[field]) || project[field].some((value) => !nonEmpty(value))) errors.push(`${prefix}: ${field} must be an array of non-empty strings.`)
    }
    if (project.decisions !== undefined && (!Array.isArray(project.decisions) || project.decisions.some((decision) => !decision || !nonEmpty(decision.title) || !nonEmpty(decision.rationale)))) errors.push(`${prefix}: decisions must be an array of { title, rationale } strings.`)
    if (!Array.isArray(project.gallery) || project.gallery.some((image) => !image || !nonEmpty(image.src) || !nonEmpty(image.alt) || (image.caption !== undefined && !nonEmpty(image.caption)) || !['screenshot', 'architecture'].includes(image.category))) errors.push(`${prefix}: gallery must contain src, explicit alt text, optional caption, and a valid category.`)
    if (!Array.isArray(project.links) || project.links.some((link) => !link || !['repository', 'demo'].includes(link.type) || !nonEmpty(link.label) || !isAbsoluteHttpsUrl(link.href))) errors.push(`${prefix}: links must contain repository/demo entries with labels and absolute HTTPS URLs.`)
    if (project.timeline !== undefined) {
      const { start, end } = project.timeline || {}
      if (!parseProjectDate(start) || !parseProjectDate(end) || start > end) errors.push(`${prefix}: timeline requires valid YYYY-MM-DD dates with start no later than end.`)
    }
  })
  return errors
}

/** Throw instead of hiding invalid records that claim publication approval. */
export function assertValidProjects(projectCollection) {
  const errors = validateProjects(projectCollection)
  if (errors.length) throw new Error(`Invalid project content:\n- ${errors.join('\n- ')}`)
  return projectCollection
}

/**
 * Return only records explicitly approved and published; invalid published
 * records throw, while non-published records remain inaccessible.
 * @param {PortfolioProject[]} projectCollection
 * @returns {PortfolioProject[]}
 */
export function getPublishedProjects(projectCollection = projects) {
  assertValidProjects(projectCollection)
  return projectCollection.filter((project) => project.approved === true && project.published === true)
}

export function findPublishedProject(slug, projectCollection = projects) {
  return getPublishedProjects(projectCollection).find((project) => project.slug === slug)
}
