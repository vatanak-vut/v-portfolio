import './ProjectsPage.css'
import { ProjectCard } from '../components/ProjectCard.jsx'
import { getPublishedProjects, projects } from '../data/projectsContent.js'

export function ProjectsPage() {
  const publishedProjects = getPublishedProjects(projects)

  return (
    <main id="main-content" tabIndex={-1} className="page page--projects">
      <section className="page-intro content-wrap" aria-labelledby="projects-title">
        <p className="eyebrow">Selected work</p>
        <h1 id="projects-title">Projects</h1>
        <p className="page-intro__note">Projects will appear here as they are approved for this portfolio.</p>
      </section>
      <section className="project-grid content-wrap" aria-label="Selected projects">
        {publishedProjects.length > 0 ? publishedProjects.map((project) => (
          <ProjectCard key={project.slug} project={project} />
        )) : (
          <p className="project-grid__empty">No projects are published here yet.</p>
        )}
      </section>
    </main>
  )
}
