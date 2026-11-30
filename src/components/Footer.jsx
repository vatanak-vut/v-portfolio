export function Footer() {
  return (
    <footer id="contact" className="site-footer" aria-label="Site footer">
      <div className="content-wrap site-footer__inner">
        <div className="site-footer__top">
          <div className="site-footer__brand">
            <a className="site-footer__mark" href="/" aria-label="Back to top">
              PORTFOLIO
            </a>
            <p className="site-footer__role">
              Java Backend Developer Portfolio · [Owner details pending]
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
                <li><a href="/games">Games</a></li>
              </ul>
            </div>

            <div className="site-footer__col">
              <h2>Profiles</h2>
              <ul>
                <li><span className="site-footer__pending">GitHub · [URL pending]</span></li>
                <li><span className="site-footer__pending">LinkedIn · [URL pending]</span></li>
                <li><span className="site-footer__pending">Resume · [Link pending]</span></li>
              </ul>
            </div>

            <div className="site-footer__col">
              <h2>Contact</h2>
              <ul>
                <li><span className="site-footer__pending">Email · [email pending]</span></li>
                <li><span className="site-footer__pending">Location · [city pending]</span></li>
                <li><span className="site-footer__pending">Availability · [status pending]</span></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="site-footer__notice">
          <span className="site-footer__badge">TEMPLATE STATUS</span>
          <p>
            Visual design structure adapted from reference layout. All personal details, dates, project entries, and contact destinations are placeholders awaiting owner confirmation.
          </p>
        </div>

        <div className="site-footer__bottom">
          <p>[Owner Name Placeholder] // Vite + React</p>
          <p>Phase 4 Homepage Implementation</p>
        </div>
      </div>
    </footer>
  )
}
