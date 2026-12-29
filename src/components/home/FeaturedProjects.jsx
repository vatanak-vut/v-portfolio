import { Button } from '../Button.jsx'
import { ProjectCard } from '../ProjectCard.jsx'
import './FeaturedProjects.css'

const FEATURED_LIMIT = 3

export function FeaturedProjects({ projects, data }) {
  if (projects.length === 0) return null

  return (
    <section id="projects" tabIndex={-1} className="featured-projects paper-surface" aria-labelledby="featured-projects-heading">
      <div className="content-wrap">
        <h2 id="featured-projects-heading" className="featured-projects__heading">{data.heading}</h2>
        <div className="featured-projects__grid">
          {projects.slice(0, FEATURED_LIMIT).map((project) => (
            <ProjectCard key={project.slug} project={project} headingLevel={3} />
          ))}
        </div>
        {projects.length > FEATURED_LIMIT ? (
          <Button href="/projects" variant="outline">{data.allProjectsLabel}</Button>
        ) : null}
      </div>
    </section>
  )
}
