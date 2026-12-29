import { useState } from 'react'
import { getCardImage } from '../utils/projectAssets.js'
import './ProjectCard.css'

export function ProjectCard({ project, headingLevel = 2 }) {
  const { title, description, gallery, technologies = [], developmentStatus, links = [], slug } = project
  const Heading = `h${headingLevel}`
  const cardImage = getCardImage(gallery)
  const [failedSrc, setFailedSrc] = useState()
  const showImage = cardImage && failedSrc !== cardImage.url

  return (
    <article className="project-card">
      {showImage && <div className="project-card__media"><img src={cardImage.url} alt={cardImage.alt} loading="lazy" onError={() => setFailedSrc(cardImage.url)} /></div>}
      <div className="project-card__body">
        <div className="project-card__heading">
          <Heading className="project-card__title">{title}</Heading>
          {developmentStatus && <p className="project-card__status">{developmentStatus}</p>}
        </div>
        <p className="project-card__description">{description}</p>
        {technologies.length > 0 && (
          <ul className="project-card__tags" aria-label={`${title} technologies`}>
            {technologies.map((technology) => <li key={technology}>{technology}</li>)}
          </ul>
        )}
        {links.length > 0 && (
          <ul className="project-card__links" aria-label={`${title} links`}>
            {links.map(({ label, href }) => (
              <li key={`${label}-${href}`}>
                <a href={href} target="_blank" rel="noopener noreferrer">
                  {label}<span className="visually-hidden"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        )}
        {slug && <a className="project-card__detail-link" href={`/projects/${encodeURIComponent(slug)}`}>View project</a>}
      </div>
    </article>
  )
}
