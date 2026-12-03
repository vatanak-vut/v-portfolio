import './ProjectCard.css'

export function ProjectCard({ project }) {
  const { title, description, image, imageAlt, technologies = [], status, links = [] } = project

  return (
    <article className="project-card">
      <div className="project-card__media">
        <img src={image} alt={imageAlt} loading="lazy" />
      </div>
      <div className="project-card__body">
        <div className="project-card__heading">
          <h2 className="project-card__title">{title}</h2>
          {status && <p className="project-card__status">{status}</p>}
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
              <li key={`${label}-${href}`}><a href={href}>{label}</a></li>
            ))}
          </ul>
        )}
      </div>
    </article>
  )
}
