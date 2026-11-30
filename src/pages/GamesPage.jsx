export function GamesPage() {
  return (
    <main id="main-content" className="page page--games">
      <section className="page-intro content-wrap" aria-labelledby="games-title">
        <p className="eyebrow">Page scaffold</p>
        <h1 id="games-title">Games</h1>
        <p className="page-intro__note">No projects are shown until they are approved for this portfolio.</p>
      </section>
      <section className="games-scaffold content-wrap" aria-label="Games page structure">
        <div className="games-scaffold__slot" aria-hidden="true" />
        <div className="games-scaffold__slot" aria-hidden="true" />
        <div className="games-scaffold__slot" aria-hidden="true" />
      </section>
    </main>
  )
}
