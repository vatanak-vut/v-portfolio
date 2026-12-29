import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { getPublishedProjects } from '../data/projectsContent.js'

const navLinks = [
  { href: '/', label: 'Home', page: 'home' },
  { href: '/#about', label: 'About', page: 'about' },
  { href: '/#technology', label: 'Stack', page: 'technology' },
  { href: '/#timeline', label: 'Experience & Education', page: 'timeline' },
  { href: '/projects', label: 'Projects', page: 'projects' },
  { href: '/#contact', label: 'Contact', page: 'contact' },
]

export function Navbar({ currentPage }) {
  const hasProjects = getPublishedProjects().length > 0
  const visibleLinks = navLinks.filter(({ page }) => page !== 'projects' || hasProjects)
  const [menuOpen, setMenuOpen] = useState(false)
  const headerRef = useRef(null)
  const toggleRef = useRef(null)
  const menuRef = useRef(null)

  useLayoutEffect(() => {
    const header = headerRef.current
    const menu = menuRef.current
    const root = document.documentElement
    const updateHeader = () => {
      const { height, bottom } = header.getBoundingClientRect()
      root.style.setProperty('--sticky-header-offset', `${height}px`)
      if (menuOpen) header.style.setProperty('--mobile-menu-top', `${Math.ceil(bottom)}px`)
    }

    const fitMenuToViewport = () => {
      const { top, bottom } = header.getBoundingClientRect()
      const toggleHeight = toggleRef.current.offsetHeight
      // Bring the header to its sticky position when the announcement leaves too little room for the menu.
      if (top > 0 && toggleHeight > 0 && window.innerHeight - bottom < toggleHeight) {
        window.scrollBy({ top, behavior: 'instant' })
      }
      updateHeader()
    }

    const handleMenuResize = () => {
      fitMenuToViewport()

      const focusedLink = document.activeElement
      if (!menu.contains(focusedLink)) return

      const visibleHeight = menu.clientHeight
      if (menu.scrollHeight <= visibleHeight) return

      const linkBounds = focusedLink.getBoundingClientRect()
      const visibleTop = menu.getBoundingClientRect().top + menu.clientTop
      const { scrollPaddingTop, scrollPaddingBottom } = getComputedStyle(menu)
      // Leave room for the whole link before reserving space for its focus outline.
      const maxPadding = Math.max(0, Math.floor((visibleHeight - linkBounds.height) / 2))
      const topPadding = Math.min(Number.parseFloat(scrollPaddingTop) || 0, maxPadding)
      const bottomPadding = Math.min(Number.parseFloat(scrollPaddingBottom) || 0, maxPadding)
      const topOffset = linkBounds.top - visibleTop - topPadding
      const bottomOffset = linkBounds.bottom - (visibleTop + visibleHeight - bottomPadding)
      const scrollOffset = topOffset < 0 ? Math.floor(topOffset) : Math.max(0, Math.ceil(bottomOffset))

      if (scrollOffset !== 0) menu.scrollBy({ top: scrollOffset, behavior: 'instant' })
    }

    const observer = new ResizeObserver(updateHeader)
    observer.observe(header)

    if (menuOpen) {
      fitMenuToViewport()
      const announcement = header.previousElementSibling
      if (announcement?.matches('.announcement-bar')) observer.observe(announcement)
      window.addEventListener('scroll', updateHeader, { passive: true })
      window.addEventListener('resize', handleMenuResize)
    } else {
      updateHeader()
    }

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', updateHeader)
      window.removeEventListener('resize', handleMenuResize)
      root.style.removeProperty('--sticky-header-offset')
      header.style.removeProperty('--mobile-menu-top')
    }
  }, [menuOpen])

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
    <header className="site-header" ref={headerRef}>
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
          ref={menuRef}
          id="primary-navigation-list"
          className={`site-nav__links ${menuOpen ? 'is-open' : ''}`.trim()}
        >
          {visibleLinks.map(({ href, label, page }) => {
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
