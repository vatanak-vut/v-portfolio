import { useState } from 'react'
import { Button } from '../Button.jsx'

function StarburstOrange() {
  return (
    <svg className="hero__starburst" viewBox="0 0 80 80" aria-hidden="true">
      <path
        fill="currentColor"
        d="M36 4h8l-2 26 19-18 6 6-20 17 26-2v8l-26-2 20 18-6 6-19-19 2 26h-8l2-26-19 19-6-6 20-18-26 2v-8l26 2-20-17 6-6 19 18z"
      />
    </svg>
  )
}

export function HeroSection({ data, projectHref }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const slides = data.slides
  const totalSlides = slides.length
  const activeSlide = slides[activeIndex]

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + totalSlides) % totalSlides)
  }

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % totalSlides)
  }

  const handleSliderKeyDown = (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      goPrev()
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      goNext()
    }
  }

  return (
    <section className="hero paper-surface" aria-labelledby="hero-title">
      <div className="content-wrap hero__layout">
        <div className="hero__content">
          <h1 id="hero-title" className="hero__title">
            {data.headingLines.map((line) => (
              <span key={line} className="hero__title-line">
                {line}
              </span>
            ))}
          </h1>

          <p className="hero__subtitle">{data.subtitle}</p>

          <p className="hero__intro">
            {data.introSegments.map((segment, idx) =>
              segment.highlight ? (
                <mark key={idx} className="highlight-lime">
                  {segment.text}
                </mark>
              ) : (
                <span key={idx}>{segment.text}</span>
              ),
            )}
          </p>

          <div className="hero__actions">
            <Button href={data.primaryCta.href} variant="lime" target="_blank" rel="noopener noreferrer">
              <span>{data.primaryCta.label}</span>
              <span aria-hidden="true">↗</span>
              <span className="visually-hidden"> (opens in a new tab)</span>
            </Button>
            <Button href={data.secondaryCta.href} variant="outline">
              <span>{data.secondaryCta.label}</span>
            </Button>
          </div>
        </div>

        <div className="hero__visual" aria-label="Portfolio introduction">
          <div className="hero__blob" aria-hidden="true" />
          <StarburstOrange />
          <div className="hero__tape" aria-hidden="true" />
          <div className="hero__checker" aria-hidden="true" />

          <div className="hero__collage">
            {slides.map((slide, index) => {
              const isActive = index === activeIndex
              return (
                <button
                  key={slide.id}
                  type="button"
                  className={`hero__frame hero__frame--${index + 1} ${isActive ? 'is-active' : ''}`.trim()}
                  onClick={() => setActiveIndex(index)}
                  aria-pressed={isActive}
                  aria-label={`Select highlight ${slide.id}: ${slide.tag}`}
                >
                  <img src={slide.image} alt={slide.alt} />
                  <span className="hero__frame-tag">{slide.tag}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <div
        className="content-wrap hero__controls"
        role="region"
        aria-label="Hero showcase controls"
        onKeyDown={handleSliderKeyDown}
      >
        <div className="hero__slider-nav">
          <button
            type="button"
            className="slider-arrow"
            onClick={goPrev}
            aria-label="Previous highlight"
          >
            ←
          </button>

          <div className="slider-bars" role="group" aria-label="Select slide">
            {slides.map((slide, index) => (
              <button
                key={slide.id}
                type="button"
                className={`slider-bar ${index === activeIndex ? 'is-active' : ''}`.trim()}
                onClick={() => setActiveIndex(index)}
                aria-label={`Slide ${slide.id}`}
                aria-current={index === activeIndex ? 'true' : undefined}
              />
            ))}
          </div>

          <button
            type="button"
            className="slider-arrow"
            onClick={goNext}
            aria-label="Next highlight"
          >
            →
          </button>
        </div>

        <div className="hero__slider-info">
          <p className="hero__slider-meta" aria-live="polite">
            <span className="hero__slider-caption">{activeSlide.caption}</span>
            <span className="hero__slider-counter">
              {activeSlide.id} / {String(totalSlides).padStart(2, '0')}
            </span>
          </p>
          {projectHref ? (
            <a className="hero__project-link" href={projectHref}>
              {data.projectLinkLabel} <span aria-hidden="true">→</span>
            </a>
          ) : null}
        </div>
      </div>
    </section>
  )
}
