export function TimelineSection({ data }) {
  return (
    <section
      id="timeline"
      className="timeline-section"
      aria-labelledby="timeline-heading"
    >
      <div className="timeline-section__blob" aria-hidden="true" />

      <div className="content-wrap timeline-section__inner">
        <h2 id="timeline-heading" className="timeline-section__heading">
          {data.heading}
        </h2>

        <ol className="timeline-grid">
          {data.items.map((item) => (
            <li key={item.step} className="timeline-item">
              <div className="timeline-item__track" aria-hidden="true">
                <span className={`timeline-item__num timeline-item__num--${item.tone}`}>
                  {item.step}
                </span>
                <span className="timeline-item__rule" />
              </div>

              <h3 className="timeline-item__period">{item.period}</h3>
              <p className="timeline-item__desc">{item.description}</p>
              <span className="timeline-item__tag">{item.tag}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
