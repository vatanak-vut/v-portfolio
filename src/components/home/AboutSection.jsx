function StarburstMagenta() {
  return (
    <svg className="about-section__starburst" viewBox="0 0 80 80" aria-hidden="true">
      <path
        fill="currentColor"
        d="M36 4h8l-2 26 19-18 6 6-20 17 26-2v8l-26-2 20 18-6 6-19-19 2 26h-8l2-26-19 19-6-6 20-18-26 2v-8l26 2-20-17 6-6 19 18z"
      />
    </svg>
  )
}

export function AboutSection({ data }) {
  return (
    <section id="about" tabIndex={-1} className="about-section" aria-labelledby="about-badge">
      <div className="content-wrap about-section__inner">
        <div className="about-section__top">
          <span id="about-badge" className="pill-badge pill-badge--lime">
            {data.badge}
          </span>
          <StarburstMagenta />
        </div>

        <h2 className="about-section__statement">
          {data.statementStart}
          <mark className="highlight-lime">{data.statementHighlight}</mark>
        </h2>

        <svg className="about-section__scribble" viewBox="0 0 360 36" aria-hidden="true">
          <path
            d="M8 14 Q 170 4 348 12 M 24 28 Q 160 18 300 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </svg>

        <div className="about-section__grid">
          <div className="about-section__bio">
            <p>{data.bioParagraph}</p>
          </div>

          <ul className="about-stats" aria-label="Profile highlights">
            {data.stats.map((stat) => (
              <li key={stat.number} className={`stat-banner stat-banner--${stat.tone}`}>
                <span className="stat-banner__num" aria-hidden="true">{stat.number}</span>
                <div className="stat-banner__body">
                  <h3 className="stat-banner__label">{stat.label}</h3>
                  {stat.detail ? <p className="stat-banner__detail">{stat.detail}</p> : null}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="about-section__blob" aria-hidden="true" />
    </section>
  )
}
