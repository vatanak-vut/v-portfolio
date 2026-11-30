import { useState } from 'react'
import { SectionDivider } from '../SectionDivider.jsx'

export function VideoSection({ data }) {
  const [showDetails, setShowDetails] = useState(false)

  return (
    <section className="video-section paper-surface" aria-labelledby="video-title">
      <SectionDivider variant="checkerboard" label={data.dividerLabel} />

      <div className="content-wrap video-section__inner">
        <div className="video-frame">
          <div className="video-frame__tape" aria-hidden="true" />

          {data.videoUrl ? (
            <video className="video-frame__media" controls src={data.videoUrl}>
              <track kind="captions" />
            </video>
          ) : (
            <div className="video-frame__placeholder">
              <p className="video-frame__eyebrow">VIDEO SHOWCASE · OPTIONAL MEDIA SLOT</p>
              <h2 id="video-title" className="video-frame__title">
                {data.title}
              </h2>
              <p className="video-frame__caption">{data.caption}</p>
              <button
                type="button"
                className="button button--lime video-frame__btn"
                aria-expanded={showDetails}
                aria-controls="video-slot-details"
                onClick={() => setShowDetails((prev) => !prev)}
              >
                {showDetails ? 'Hide Media Slot Info' : 'Media Slot Requirements'}
              </button>
              {showDetails ? (
                <p id="video-slot-details" className="video-frame__details">
                  Ready for a portfolio-owned MP4, WebM, or privacy-enhanced embed URL once supplied and approved.
                </p>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
