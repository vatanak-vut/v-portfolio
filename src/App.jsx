import './App.css'
import { AnnouncementBar } from './components/AnnouncementBar.jsx'
import { Footer } from './components/Footer.jsx'
import { Navbar } from './components/Navbar.jsx'
import { announcementData } from './data/homeContent.js'
import { ProjectsPage } from './pages/ProjectsPage.jsx'
import { HomePage } from './pages/HomePage.jsx'
import { ProjectDetailPage } from './pages/ProjectDetailPage.jsx'
import { findPublishedProject } from './data/projectsContent.js'
import { NotFoundPage } from './pages/NotFoundPage.jsx'

function App() {
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/'
  const isProjectsPage = pathname === '/projects'
  if (pathname === '/games') {
    window.location.replace('/projects')
    return null
  }
  const projectMatch = pathname.match(/^\/projects\/([^/]+)$/)
  const project = projectMatch ? findPublishedProject(decodeURIComponent(projectMatch[1])) : undefined
  const isNotFound = pathname !== '/' && !isProjectsPage && !projectMatch

  return (
    <div className="site-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <AnnouncementBar
        message={announcementData.message}
        href={announcementData.href}
        actionLabel={announcementData.actionLabel}
      />
      <Navbar currentPage={isProjectsPage || projectMatch ? 'projects' : 'home'} />
      {isProjectsPage ? <ProjectsPage /> : project ? <ProjectDetailPage project={project} /> : isNotFound || projectMatch ? <NotFoundPage /> : <HomePage />}
      <Footer />
    </div>
  )
}

export default App
