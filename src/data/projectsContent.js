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
export const projects = [
  {
    id: 'room-booking-api',
    slug: 'room-booking-api',
    title: 'Room Booking API',
    description: 'Spring Boot API and phone-first web page for booking meeting rooms at Scholarar, with database-level protection against double bookings.',
    approved: true,
    published: true,
    overview: 'A meeting room booking system for Scholarar, designed to replace booking rooms in a Telegram group chat. Staff see every room\'s free times on a phone, book in a short form, and the Telegram group is updated automatically. The API, the Telegram posts, and the web page work, and a test server is running. The demo is the next step.',
    problem: 'Rooms were booked by posting in a Telegram group. It was hard to see which rooms were free, and nothing stopped two people from booking the same room at the same time.',
    solution: 'A REST API holds the booking rules and the schedule, and a mobile web page shows free and booked times for each room. A Telegram bot posts every new, changed, or cancelled booking, plus the day\'s schedule at 8:00 AM on open days, so the team can keep following along in the group.',
    features: [
      'Home page with the rooms free now, your bookings today, and the next 7 days',
      'Day view of free and booked times for every room, with a search by time, length, and number of people',
      'Create, edit, and cancel bookings, with ownership rules for members and admins',
      'Booking rules for office hours, public holidays, 15-minute steps, a 2-hour limit, 30 days ahead, and room capacity',
      'JWT login with member and admin roles, a limit on wrong logins, and new accounts approved by an admin',
      'Telegram posts for booking changes and a daily morning schedule',
    ],
    implementation: 'Built with Java 21 and Spring Boot. Flyway manages the PostgreSQL schema, and Hibernate only validates it. Booking rules live in plain Java classes with settings in one configuration file, so they can be tested without a database. Integration tests run against a real PostgreSQL database in Testcontainers, and GitHub Actions runs the full test suite on every push to main.',
    architecture: 'One Spring Boot application serves both the web page and the API. Code is grouped by feature: auth, booking, room, user, and notification. Each request is authenticated with a JWT, checked against the booking rules, and saved in PostgreSQL. Notifications run separately after the transaction commits.',
    decisions: [
      { title: 'Let the database have the final say on double bookings', rationale: 'The service checks for overlaps first to give a helpful message, but two requests can pass that check at the same moment. A PostgreSQL exclusion constraint on the room and time range refuses the second one, and the API returns a clear "already booked" error.' },
      { title: 'Send Telegram messages only after the commit', rationale: 'Messages are sent in the background once the booking is saved. A refused booking is never announced, and a Telegram failure never blocks a booking.' },
      { title: 'Read the user\'s role from the database on every request', rationale: 'Login tokens last 30 days. Looking up the user each time means a role change or a deactivated account takes effect immediately, at the cost of one extra query.' },
      { title: 'Detect edits made from an old copy', rationale: 'Each booking has a version number that the client sends back. If someone else changed the booking first, the API refuses the edit instead of overwriting their change.' },
    ],
    technologies: ['Java 21', 'Spring Boot', 'Spring Security', 'JWT', 'Spring Data JPA', 'PostgreSQL', 'Flyway', 'Docker Compose', 'JUnit', 'Testcontainers', 'GitHub Actions', 'Telegram Bot API'],
    gallery: [
      { src: 'src/assets/projects/room-booking-api/day-view.png', alt: 'Day view on a phone with search fields for time, length, and people, and free and booked times for each room with Book buttons', caption: 'Day view: free and booked times for each room. Names and bookings are made up.', category: 'screenshot' },
      { src: 'src/assets/projects/room-booking-api/booking-form.png', alt: 'Booking form on a phone showing times already booked, start and end times, purpose, number of people, and who the booking is for', caption: 'Booking form for a free time.', category: 'screenshot' },
      { src: 'src/assets/projects/room-booking-api/home.png', alt: 'Home page on a phone with a clock, two rooms free now, a Book a room button, and today\'s bookings', caption: 'Home: rooms free now and your bookings today.', category: 'screenshot' },
      { src: 'src/assets/projects/room-booking-api/architecture.svg', alt: 'Architecture diagram: a phone web page calls the Spring Boot API, which checks the JWT, applies booking rules, and saves to PostgreSQL. After the commit, notifications go to a Telegram group.', caption: 'How a booking moves through the system.', category: 'architecture' },
    ],
    links: [
      { type: 'repository', label: 'View code on GitHub', href: 'https://github.com/vatanak-vut/room-booking-api' },
    ],
    developmentStatus: 'On a test server, demo next',
  },
]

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
