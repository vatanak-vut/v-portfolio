export function TechnologyCard({ card }) {
  return (
    <article className="tech-card">
      <div className="tech-card__media">
        <img src={card.image} alt={card.alt} loading="lazy" />
      </div>
      <div className={`tech-card__body tech-card__body--${card.tone}`}>
        <h3 className="tech-card__title">{card.title}</h3>
        <p className="tech-card__subtitle">{card.subtitle}</p>
        <p className="tech-card__desc">{card.description}</p>
        <a className="tech-card__link" href={card.href}>
          <span>{card.ctaLabel}</span>
          <span aria-hidden="true">→</span>
        </a>
      </div>
    </article>
  )
}

export function TechnologySection({ data }) {
  return (
    <section
      id="technology"
      className="technology-section paper-surface"
      aria-labelledby="technology-heading"
    >
      <div className="content-wrap">
        <div className="technology-section__header">
          <h2 id="technology-heading" className="technology-section__heading">
            {data.heading}
          </h2>
          <span className="pill-badge pill-badge--lime">{data.badge}</span>
        </div>

        <div className="technology-grid">
          {data.cards.map((card) => (
            <TechnologyCard key={card.id} card={card} />
          ))}
        </div>
      </div>
    </section>
  )
}
