import './App.css'
import { AnnouncementBar } from './components/AnnouncementBar.jsx'
import { Footer } from './components/Footer.jsx'
import { Navbar } from './components/Navbar.jsx'
import { announcementData } from './data/homeContent.js'
import { GamesPage } from './pages/GamesPage.jsx'
import { HomePage } from './pages/HomePage.jsx'

function App() {
  const isGamesPage = window.location.pathname.replace(/\/+$/, '') === '/games'

  return (
    <div className="site-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <AnnouncementBar
        message={announcementData.message}
        href={announcementData.href}
        actionLabel={announcementData.actionLabel}
      />
      <Navbar currentPage={isGamesPage ? 'games' : 'home'} />
      {isGamesPage ? <GamesPage /> : <HomePage />}
      <Footer />
    </div>
  )
}

export default App
