import { useId, useState } from 'react'
import { resolveProjectAsset } from '../utils/projectAssets.js'
import { parseProjectDate } from '../utils/projectDates.js'
import './ProjectDetailPage.css'

const dateFormatter = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' })

function formatDate(value) {
  const date = parseProjectDate(value)
  return date ? dateFormatter.format(date) : value
}

const GALLERY_GROUPS = [
  { category: 'screenshot', heading: 'Screenshots' },
  { category: 'architecture', heading: 'Architecture diagrams' },
]

const LINK_TYPES = ['repository', 'demo']

// Drop the whole figure (image and caption) if the browser cannot load the asset.
function GalleryFigure({ url, alt, caption }) {
  const [failed, setFailed] = useState(false)
  if (failed) return null
  return (
    <figure className="project-detail__image">
      <img src={url} alt={alt} loading="lazy" onError={() => setFailed(true)} />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}

function DetailSection({ id, heading, children }) {
  return (
    <section className="project-detail__section" aria-labelledby={id}>
      <h2 id={id}>{heading}</h2>
      {children}
    </section>
  )
}

export function ProjectDetailPage({ project }) {
  const {
    title, description, overview, problem, solution, implementation, architecture,
    features = [], technologies = [], decisions = [], gallery = [], links = [],
    developmentStatus, timeline,
  } = project
  const idPrefix = useId()
  const headingId = (name) => `${idPrefix}-${name}`

  const orderedLinks = LINK_TYPES.flatMap((type) => links.filter((link) => link.type === type))
  const galleryGroups = GALLERY_GROUPS
    .map((group) => ({
      ...group,
      items: gallery
        .filter((item) => item.category === group.category)
        .map((item) => ({ ...item, url: resolveProjectAsset(item.src) }))
        .filter((item) => item.url),
    }))
    .filter((group) => group.items.length > 0)

  const renderProse = ([name, heading, text]) => text && (
    <DetailSection key={name} id={headingId(name)} heading={heading}>
      <p className="project-detail__prose">{text}</p>
    </DetailSection>
  )

  return (
    <main id="main-content" tabIndex={-1} className="page page--project-detail">
      <header className="project-detail__hero content-wrap">
        <a className="project-detail__back" href="/projects">← Back to Projects</a>
        {developmentStatus && <p className="project-detail__status">{developmentStatus}</p>}
        <h1>{title}</h1>
        <p className="project-detail__overview">{description}</p>
        {timeline && (
          <p className="project-detail__timeline">
            <span className="visually-hidden">Timeline: </span>
            <time dateTime={timeline.start}>{formatDate(timeline.start)}</time>
            {' – '}
            <time dateTime={timeline.end}>{formatDate(timeline.end)}</time>
          </p>
        )}
        {orderedLinks.length > 0 && (
          <ul className="project-detail__links" aria-label="Project links">
            {orderedLinks.map(({ type, label, href }) => (
              <li key={`${type}-${href}`}>
                <a className={`button ${type === 'demo' ? 'button--primary' : 'button--outline'} project-detail__link--${type}`} href={href} target="_blank" rel="noopener noreferrer">
                  {label}<span className="visually-hidden"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </header>
      <div className="project-detail__body content-wrap">
        {[['overview', 'Overview', overview], ['problem', 'Problem', problem], ['solution', 'Solution', solution]].map(renderProse)}
        {features.length > 0 && (
          <DetailSection id={headingId('features')} heading="Features">
            <ul className="project-detail__list">{features.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}</ul>
          </DetailSection>
        )}
        {[['implementation', 'Implementation', implementation], ['architecture', 'Architecture', architecture]].map(renderProse)}
        {decisions.length > 0 && (
          <DetailSection id={headingId('decisions')} heading="Key decisions">
            <ul className="project-detail__decisions">
              {decisions.map(({ title: decisionTitle, rationale }, index) => (
                <li key={`${index}-${decisionTitle}`}>
                  <h3>{decisionTitle}</h3>
                  <p>{rationale}</p>
                </li>
              ))}
            </ul>
          </DetailSection>
        )}
        {technologies.length > 0 && (
          <DetailSection id={headingId('technologies')} heading="Technologies">
            <ul className="project-detail__tags">{technologies.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}</ul>
          </DetailSection>
        )}
        {galleryGroups.length > 0 && (
          <DetailSection id={headingId('gallery')} heading="Gallery">
            {galleryGroups.map(({ category, heading, items }) => (
              <section key={category} className="project-detail__gallery-group" aria-labelledby={headingId(`gallery-${category}`)}>
                <h3 id={headingId(`gallery-${category}`)}>{heading}</h3>
                <div className="project-detail__gallery">
                  {items.map(({ src, url, alt, caption }, index) => (
                    <GalleryFigure key={`${index}-${src}`} url={url} alt={alt} caption={caption} />
                  ))}
                </div>
              </section>
            ))}
          </DetailSection>
        )}
      </div>
    </main>
  )
}
