export function AnnouncementBar({ message, href, actionLabel }) {
  if (!message) return null

  return (
    <aside className="announcement-bar" aria-label="Announcement">
      <div className="announcement-bar__inner content-wrap">
        <div className="announcement-bar__status">
          <span className="announcement-bar__dot" aria-hidden="true" />
          <p>{message}</p>
        </div>
        {href && actionLabel ? (
          <a className="announcement-bar__cta" href={href}>
            <span>{actionLabel}</span>
            <span aria-hidden="true">↗</span>
          </a>
        ) : null}
      </div>
    </aside>
  )
}
