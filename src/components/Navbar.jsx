import { useEffect, useRef, useState } from 'react'

const navLinks = [
  { href: '/', label: 'Home', page: 'home' },
  { href: '/#about', label: 'About', page: 'about' },
  { href: '/#technology', label: 'Stack', page: 'technology' },
  { href: '/#timeline', label: 'Experience & Education', page: 'timeline' },
  { href: '/projects', label: 'Projects', page: 'projects' },
  { href: '/#contact', label: 'Contact', page: 'contact' },
]

export function Navbar({ currentPage = 'home' }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const toggleRef = useRef(null)

  useEffect(() => {
    if (!menuOpen) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        // Return focus to the toggle so keyboard users are not left inside a hidden list.
        toggleRef.current?.focus()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [menuOpen])

  const handleNavBlur = (event) => {
    if (menuOpen && !event.currentTarget.contains(event.relatedTarget)) {
      setMenuOpen(false)
    }
  }

  const handleNavLinkClick = (event) => {
    if (!menuOpen || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return

    setMenuOpen(false)

    const { hash, pathname, search } = event.currentTarget
    if (!hash || pathname !== window.location.pathname || search !== window.location.search) return

    const target = document.getElementById(hash.slice(1))
    if (!target) return

    // Wait for native hash navigation and the menu close before aligning with the sticky header.
    window.requestAnimationFrame(() => {
      if (window.location.hash !== hash) return
      target.focus({ preventScroll: true })
      target.scrollIntoView({ behavior: 'instant' })
    })
  }

  return (
    <header className="site-header">
      <nav className="site-nav content-wrap" aria-label="Main navigation" onBlur={handleNavBlur}>
        <a className="site-mark" href="/" aria-label="Portfolio home">
          <span className="site-mark__badge" aria-hidden="true">DEV</span>
          <span className="site-mark__text">PORTFOLIO</span>
        </a>

        <button
          ref={toggleRef}
          type="button"
          className="site-nav__toggle"
          aria-expanded={menuOpen}
          aria-controls="primary-navigation-list"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span className="site-nav__toggle-label">{menuOpen ? 'CLOSE' : 'MENU'}</span>
          <span className="site-nav__toggle-bars" aria-hidden="true">
            <span />
            <span />
          </span>
        </button>

        <ul
          id="primary-navigation-list"
          className={`site-nav__links ${menuOpen ? 'is-open' : ''}`.trim()}
        >
          {navLinks.map(({ href, label, page }) => {
            const isActive = currentPage === page
            return (
              <li key={page}>
                <a
                  href={href}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={handleNavLinkClick}
                >
                  {label}
                </a>
              </li>
            )
          })}
        </ul>
      </nav>
    </header>
  )
}
