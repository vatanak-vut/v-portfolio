import { useEffect, useLayoutEffect } from 'react'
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
import { formatPageTitle, siteTitle } from './utils/siteMetadata.js'

function App() {
  useLayoutEffect(() => {
    const { hash } = window.location
    if (!hash) return

    let targetId
    try {
      targetId = decodeURIComponent(hash.slice(1))
    } catch (error) {
      if (!(error instanceof URIError)) throw error
      return
    }

    // A direct fragment can be resolved only after React has rendered its target.
    const target = document.getElementById(targetId)
    target?.focus({ preventScroll: true })
    target?.scrollIntoView({ behavior: 'instant' })
  }, [])

  const pathname = window.location.pathname.replace(/\/+$/, '') || '/'
  const isProjectsPage = pathname === '/projects'
  const projectMatch = pathname.match(/^\/projects\/([^/]+)$/)
  let slug
  if (projectMatch) {
    try {
      slug = decodeURIComponent(projectMatch[1])
    } catch (error) {
      if (!(error instanceof URIError)) throw error
    }
  }
  const project = slug === undefined ? undefined : findPublishedProject(slug)
  const isHome = pathname === '/'
  const currentPage = isHome ? 'home' : isProjectsPage ? 'projects' : undefined
  const pageTitle = isProjectsPage ? 'Projects' : project?.title ?? 'Page not found'

  useEffect(() => {
    if (isHome || pathname === '/games') return undefined

    document.title = formatPageTitle(pageTitle)
    return () => { document.title = siteTitle }
  }, [isHome, pathname, pageTitle])

  if (pathname === '/games') {
    window.location.replace('/projects')
    return null
  }

  return (
    <div id="top" tabIndex={-1} className="site-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <AnnouncementBar
        message={announcementData.message}
        href={announcementData.href}
        actionLabel={announcementData.actionLabel}
      />
      <Navbar currentPage={currentPage} />
      {isHome ? <HomePage /> : isProjectsPage ? <ProjectsPage /> : project ? <ProjectDetailPage project={project} /> : <NotFoundPage />}
      <Footer />
    </div>
  )
}

export default App
