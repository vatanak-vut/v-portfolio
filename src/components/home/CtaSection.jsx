import { Button } from '../Button.jsx'

export function CtaSection({ data }) {
  return (
    <section className="cta-section paper-surface" aria-labelledby="cta-heading">
      <div className="content-wrap">
        <div className="cta-box">
          <svg className="cta-box__starburst" viewBox="0 0 80 80" aria-hidden="true">
            <path
              fill="currentColor"
              d="M36 4h8l-2 26 19-18 6 6-20 17 26-2v8l-26-2 20 18-6 6-19-19 2 26h-8l2-26-19 19-6-6 20-18-26 2v-8l26 2-20-17 6-6 19 18z"
            />
          </svg>

          <h2 id="cta-heading" className="cta-box__heading">
            {data.headingLines.map((line) => (
              // Trailing space keeps the lines separated in the accessible name.
              <span key={line} className="cta-box__line">
                {line}{' '}
              </span>
            ))}
          </h2>

          <div className="cta-box__actions">
            <Button href={data.primaryAction.href} variant="primary">
              <span>{data.primaryAction.label}</span>
              <span aria-hidden="true">↓</span>
            </Button>
            {data.secondaryAction ? (
              <Button href={data.secondaryAction.href} variant="lime">
                <span>{data.secondaryAction.label}</span>
                <span aria-hidden="true">→</span>
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}
