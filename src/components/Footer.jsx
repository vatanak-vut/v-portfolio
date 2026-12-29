import { contactData } from '../data/contactContent.js'
import { getPublishedProjects } from '../data/projectsContent.js'

function returnToTop(event) {
  if (event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return

  // After native fragment navigation moves focus, finish at the top even during a focus scroll.
  window.requestAnimationFrame(() => {
    if (window.location.hash === '#top') window.scrollTo({ top: 0, behavior: 'instant' })
  })
}

export function Footer() {
  const hasProjects = getPublishedProjects().length > 0

  return (
    <footer className="site-footer" aria-label="Site footer">
      <div className="content-wrap site-footer__inner">
        <section id="contact" tabIndex={-1} className="contact-panel" aria-labelledby="contact-heading">
          <div className="contact-panel__intro">
            <p className="contact-panel__label">{contactData.label}</p>
            <h2 id="contact-heading" className="contact-panel__heading">
              {contactData.heading}
            </h2>
            <p className="contact-panel__text">{contactData.intro}</p>
          </div>

          <ul className="contact-panel__links">
            {contactData.links.map((link) => (
              <li key={link.id}>
                <a
                  className={`contact-link contact-link--${link.tone}`}
                  href={link.href}
                  download={link.download}
                  {...(link.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                >
                  <span className="contact-link__label">{link.label}</span>{' '}
                  <span className="contact-link__value">{link.value}</span>
                  <span className="contact-link__icon" aria-hidden="true">
                    {link.external ? '↗' : link.download ? '↓' : '→'}
                  </span>
                  {link.external ? <span className="visually-hidden"> (opens in a new tab)</span> : null}
                </a>
              </li>
            ))}
          </ul>
        </section>

        <div className="site-footer__top">
          <div className="site-footer__brand">
            <a className="site-footer__mark" href="#top" aria-label="Portfolio, back to top" onClick={returnToTop}>
              PORTFOLIO
            </a>
            <p className="site-footer__role">
              Backend Developer Portfolio
            </p>
          </div>

          <div className="site-footer__columns">
            <div className="site-footer__col">
              <h2>Sections</h2>
              <ul>
                <li><a href="/">Home</a></li>
                <li><a href="/#about">About</a></li>
                <li><a href="/#technology">Stack</a></li>
                <li><a href="/#timeline">Timeline</a></li>
                {hasProjects ? <li><a href="/projects">Projects</a></li> : null}
              </ul>
            </div>
          </div>
        </div>

        <div className="site-footer__bottom">
          <p>© 2026 Vatanak Vut. Built with React and Vite.</p>
        </div>
      </div>
    </footer>
  )
}
