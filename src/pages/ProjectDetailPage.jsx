import './ProjectDetailPage.css'

export function ProjectDetailPage({ project }) {
  const { title, description, status, technologies = [], links = [], image, imageAlt } = project
  return (
    <main id="main-content" className="page page--project-detail">
      <header className="project-detail__hero content-wrap">
        <a className="project-detail__back" href="/projects">← Back to Projects</a>
        {status && <p className="project-detail__status">{status}</p>}
        <h1>{title}</h1>
        <p className="project-detail__overview">{description}</p>
        {links.length > 0 && <ul className="project-detail__links">{links.map(({ label, href }) => <li key={`${label}-${href}`}><a className="button button--outline" href={href} target="_blank" rel="noreferrer">{label}</a></li>)}</ul>}
      </header>
      <div className="project-detail__body content-wrap">
        {image && <figure className="project-detail__image"><img src={image} alt={imageAlt || ''} /></figure>}
        {technologies.length > 0 && <section className="project-detail__section"><h2>Technologies</h2><ul className="project-detail__tags">{technologies.map((item) => <li key={item}>{item}</li>)}</ul></section>}
      </div>
    </main>
  )
}
