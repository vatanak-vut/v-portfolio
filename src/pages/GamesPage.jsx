import './GamesPage.css'
import { ProjectCard } from '../components/ProjectCard.jsx'
import { getPublishedProjects, projects } from '../data/projectsContent.js'

export function GamesPage() {
  const publishedProjects = getPublishedProjects(projects)

  return (
    <main id="main-content" className="page page--games">
      <section className="page-intro content-wrap" aria-labelledby="games-title">
        <p className="eyebrow">Selected work</p>
        <h1 id="games-title">Games</h1>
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
