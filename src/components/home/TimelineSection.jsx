import { Button } from '../Button.jsx'

export function TimelineSection({ data }) {
  return (
    <section
      id="timeline"
      tabIndex={-1}
      className="timeline-section"
      aria-labelledby="timeline-heading"
    >
      <div className="timeline-section__blob" aria-hidden="true" />

      <div className="content-wrap timeline-section__inner">
        <h2 id="timeline-heading" className="timeline-section__heading">
          {data.heading}
        </h2>

        <Button className="timeline-section__resume" href={data.resumeAction.href} variant="lime" target="_blank" rel="noopener noreferrer">
          <span>{data.resumeAction.label}</span>
          <span aria-hidden="true">↗</span>
          <span className="visually-hidden"> (opens in a new tab)</span>
        </Button>

        <div className="timeline-section__group">
          <h3 className="timeline-section__subheading">{data.experienceHeading}</h3>
          <ol className="timeline-grid">
            {data.experience.map((item, index) => (
              <li key={item.id} className="timeline-item">
                <div className="timeline-item__track" aria-hidden="true">
                  <span className={`timeline-item__num timeline-item__num--${item.tone}`}>
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="timeline-item__rule" />
                </div>
                <span className="timeline-item__status">{item.status}</span>
                <h4 className="timeline-item__organization">{item.organization}</h4>
                <p className="timeline-item__role">{item.role}</p>
                {item.period ? <p className="timeline-item__period">{item.period}</p> : null}
                {item.description ? <p className="timeline-item__desc">{item.description}</p> : null}
              </li>
            ))}
          </ol>
        </div>

        <div className="timeline-section__group timeline-section__education">
          <h3 className="timeline-section__subheading">{data.educationHeading}</h3>
          <ul className="timeline-education-list">
            {data.education.map((item) => (
              <li key={item.id} className="timeline-education-card">
                <span className={`timeline-item__num timeline-item__num--${item.tone}`} aria-hidden="true">ED</span>
                <div>
                  <h4 className="timeline-item__organization">{item.institution}</h4>
                  <p className="timeline-item__role">{item.program}</p>
                  {item.period ? <p className="timeline-item__period">{item.period}</p> : null}
                  <span className="timeline-item__status">{item.status}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {data.learning.length > 0 ? (
          <div className="timeline-section__group">
            <h3 className="timeline-section__subheading">{data.learningHeading}</h3>
            <ul className="timeline-education-list">
              {data.learning.map((item) => (
                <li key={item.id} className="timeline-education-card">
                  <div>
                    <h4 className="timeline-item__organization">{item.name}</h4>
                    {item.provider ? <p className="timeline-item__role">{item.provider}</p> : null}
                    {item.status ? <span className="timeline-item__status">{item.status}</span> : null}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  )
}
