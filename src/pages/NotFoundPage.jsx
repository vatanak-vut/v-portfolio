import { getPublishedProjects } from '../data/projectsContent.js'

export function NotFoundPage() {
  const [href, label] = getPublishedProjects().length > 0 ? ['/projects', 'Back to Projects'] : ['/', 'Back to Home']
  return <main id="main-content" tabIndex={-1} className="page page--not-found"><section className="page-intro content-wrap"><p className="eyebrow">404 · Not found</p><h1>Page not found</h1><p className="page-intro__note">This page is unavailable.</p><a className="button button--outline" href={href}>{label}</a></section></main>
}
