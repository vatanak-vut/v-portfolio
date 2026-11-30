export function SectionDivider({ label, variant = 'grid' }) {
  const classes = `section-divider section-divider--${variant}`.trim()

  return (
    <div className={classes} role="separator" aria-label={label}>
      <span aria-hidden="true" />
    </div>
  )
}
