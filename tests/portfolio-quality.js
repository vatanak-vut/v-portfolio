import assert from 'node:assert/strict'
import { test } from 'node:test'

const viewports = [[390, 844], [390, 440], [768, 1024], [1440, 900], [2650, 1440]]
// Home with a published project: Featured projects renders and the menu has all six links.
const homeWithProjects = ['/', 'home', '/', true]
// The third value is the current navigation link; Projects is absent while nothing is published.
const routes = [
  ['/', 'home', '/', false],
  ['/projects', 'projects', null, false],
  ['/projects', 'projects', '/projects', true],
  ['/projects/fixture-published', 'project-detail', null, true],
  ['/games', 'projects', null, false],
  ['/unknown-route', 'not-found', null, false],
  ['/projects/missing', 'not-found', null, true],
  ['/projects/fixture-unpublished', 'not-found', null, true],
  ['/projects/fixture-unapproved', 'not-found', null, true],
  ['/projects/fixture-published', 'not-found', null, false],
  homeWithProjects,
  ['/', 'home', '/', 'production'],
  ['/projects', 'projects', '/projects', 'production'],
  ['/projects/room-booking-api', 'project-detail', null, 'production'],
]

async function visit(page, env, [path, layout, , useFixtures]) {
  const origin = useFixtures === 'production' ? env.productionOrigin : useFixtures ? env.origin : env.emptyOrigin
  await page.goto(origin + path)
  if (path === '/games') await page.waitForURL(origin + '/projects')
  await page.locator('.page--' + layout).waitFor()
  await page.evaluate(() => document.fonts.ready)
}

async function checkReflow(page) {
  const layout = await page.evaluate(async () => {
    const images = [...document.images]
    await Promise.all(images.map(async (image) => {
      image.loading = 'eager'
      await image.decode()
    }))

    const viewportWidth = document.documentElement.clientWidth
    const clipped = []
    for (const element of document.querySelectorAll('h1, h2, h3, h4, p, li, a, button, img, figcaption, .hero__frame-tag')) {
      if (element.closest('[aria-hidden=true], .visually-hidden, .skip-link') || !element.getClientRects().length) continue

      const rects = [element.getBoundingClientRect()]
      for (const text of element.childNodes) {
        if (text.nodeType !== Node.TEXT_NODE || !text.textContent.trim()) continue
        const range = document.createRange()
        range.selectNodeContents(text)
        rects.push(...range.getClientRects())
      }

      let left = 0
      let right = viewportWidth
      for (let parent = element.parentElement; parent; parent = parent.parentElement) {
        if (!/hidden|clip|auto|scroll/.test(getComputedStyle(parent).overflowX)) continue
        const bounds = parent.getBoundingClientRect()
        left = Math.max(left, bounds.left)
        right = Math.min(right, bounds.right)
      }
      if (rects.some((rect) => rect.left < left - 2 || rect.right > right + 2)) {
        clipped.push(element.textContent.trim().slice(0, 70) || element.className || element.tagName)
      }
    }

    const distorted = images.filter((image) => {
      const insideCard = image.closest('.project-card__media')
      const cropped = insideCard || image.closest('.hero__frame, .tech-card__media')
      const ratio = image.clientWidth / image.clientHeight
      if (cropped) {
        return getComputedStyle(image).objectFit !== 'cover' || Math.abs(ratio - (insideCard ? 4 / 3 : 16 / 10)) > 0.06
      }
      return Math.abs(ratio - image.naturalWidth / image.naturalHeight) > 0.03
    }).map((image) => image.alt)

    const overlaps = []
    for (const selector of ['.site-nav', '.hero__actions', '.hero__slider-nav', '.project-card__links', '.project-detail__links']) {
      const group = document.querySelector(selector)
      if (!group) continue
      const bounds = [...group.children].filter((element) => getComputedStyle(element).position !== 'absolute')
        .map((element) => element.getBoundingClientRect()).filter((rect) => rect.width && rect.height)
      if (bounds.some((a, index) => bounds.slice(index + 1).some((b) =>
        Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 &&
        Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2))) overlaps.push(selector)
    }
    return { viewportWidth, pageWidth: document.documentElement.scrollWidth, clipped, distorted, overlaps }
  })

  assert.equal(layout.pageWidth, layout.viewportWidth, 'page must reflow at ' + page.url())
  assert.deepEqual(layout.clipped, [], 'clipped content at ' + page.url())
  assert.deepEqual(layout.distorted, [], 'unexpected image proportions or crops at ' + page.url())
  assert.deepEqual(layout.overlaps, [], 'overlapping controls at ' + page.url())
}

async function checkFooterAndCurrentPage(page, current) {
  const currentLinks = await page.locator('.site-nav [aria-current="page"]').evaluateAll((links) =>
    links.map((link) => link.getAttribute('href')))
  assert.deepEqual(currentLinks, current ? [current] : [], 'current page at ' + page.url())

  const { pathname, search } = new URL(page.url())
  const backToTop = page.getByRole('link', { name: 'Back to top' })
  await backToTop.focus()
  // Short pages can already fit in the viewport. Start at the bottom when scrolling is possible.
  const scroll = await page.evaluate(() => {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })
    return { position: scrollY, maximum: document.documentElement.scrollHeight - innerHeight }
  })
  assert.ok(Math.abs(scroll.position - scroll.maximum) <= 1)
  await page.keyboard.press('Enter')
  await page.waitForFunction(() => scrollY === 0)
  const destination = new URL(page.url())
  assert.equal(destination.pathname, pathname, 'Back to top must keep the current route')
  assert.equal(destination.search, search)
  assert.equal(destination.hash, '#top')
  assert.equal(await page.evaluate(() => document.activeElement.id), 'top')
  await page.keyboard.press('Tab')
  assert.ok(await page.getByRole('link', { name: 'Skip to content' }).evaluate((element) =>
    element === document.activeElement && element.matches(':focus-visible')))
}

async function checkOpenMenu(page, height, scrollable, linkCount = 6) {
  const toggle = page.locator('.site-nav__toggle')
  const panel = page.locator('#primary-navigation-list')
  assert.equal(await toggle.getAttribute('aria-expanded'), 'true')

  const geometry = await panel.evaluate((element) => {
    const { top, bottom } = element.getBoundingClientRect()
    return {
      top,
      bottom,
      headerBottom: element.closest('.site-header').getBoundingClientRect().bottom,
      columns: new Set([...element.querySelectorAll('a')].map((link) => Math.round(link.getBoundingClientRect().left))).size,
      scrollable: element.scrollHeight > element.clientHeight,
    }
  })
  assert.ok(geometry.top >= 0 && geometry.bottom > geometry.top && geometry.bottom <= height + 1,
    'menu bounds ' + geometry.top + '–' + geometry.bottom + ' must fit within a ' + height + ' px viewport')
  assert.ok(Math.abs(geometry.top - geometry.headerBottom) <= 2, 'menu must sit below the header')
  assert.equal(geometry.columns, 1)
  if (scrollable !== undefined) assert.equal(geometry.scrollable, scrollable)

  const links = await panel.getByRole('link').all()
  assert.equal(links.length, linkCount)
  for (const link of links) {
    await page.keyboard.press('Tab')
    assert.ok(await link.evaluate((element) => {
      const rect = element.getBoundingClientRect()
      const hit = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)
      return element === document.activeElement && element.matches(':focus-visible') && element.contains(hit)
    }), 'menu link must receive visible focus: ' + await link.innerText())
  }

  if (geometry.scrollable) assert.ok(await panel.evaluate((element) => element.scrollTop > 0))
  return geometry.bottom - geometry.top
}

async function checkFocusedMenuLink(link) {
  const geometry = await link.evaluate((element) => {
    const panel = element.closest('#primary-navigation-list')
    const { top, bottom } = element.getBoundingClientRect()
    const panelTop = panel.getBoundingClientRect().top + panel.clientTop
    return {
      focused: element === document.activeElement && element.matches(':focus-visible'),
      top,
      bottom,
      visibleTop: Math.max(0, panelTop),
      visibleBottom: Math.min(innerHeight, panelTop + panel.clientHeight),
      columns: new Set([...panel.querySelectorAll('a')].map((item) => Math.round(item.getBoundingClientRect().left))).size,
      menuScroll: panel.scrollTop,
      pageScroll: scrollY,
    }
  })
  assert.ok(geometry.focused, 'the link keeps keyboard focus')
  assert.ok(geometry.top >= geometry.visibleTop && geometry.bottom <= geometry.visibleBottom,
    'focused link bounds ' + geometry.top + '–' + geometry.bottom +
    ' must fit inside the visible menu ' + geometry.visibleTop + '–' + geometry.visibleBottom)
  assert.equal(geometry.columns, 1)
  return geometry
}

async function closeMenuWithEscape(page) {
  const toggle = page.locator('.site-nav__toggle')
  await page.keyboard.press('Escape')
  assert.equal(await toggle.getAttribute('aria-expanded'), 'false')
  assert.equal(await page.locator('#primary-navigation-list').isVisible(), false)
  assert.ok(await toggle.evaluate((element) => element === document.activeElement))
}

async function checkMenu(page, height, scrollable = height <= 390, linkCount = 6) {
  await page.locator('.site-nav__toggle').focus()
  await page.keyboard.press('Space')
  await checkOpenMenu(page, height, scrollable, linkCount)
  await closeMenuWithEscape(page)
  await page.keyboard.press('Enter')
  await page.locator('#primary-navigation-list').getByRole('link', { name: 'Contact' }).focus()
  await page.keyboard.press('Enter')
  await page.waitForFunction(() => document.activeElement.id === 'contact')
  assert.equal(await page.locator('.site-nav__toggle').getAttribute('aria-expanded'), 'false')
}

export function registerPortfolioQualityTests(getEnvironment) {
  for (const [width, height] of viewports) {
    test('Phase 11 routes and footer at ' + width + ' × ' + height, async () => {
      const env = getEnvironment()
      const page = await env.browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
      const errors = []
      page.on('pageerror', (error) => errors.push(error.message))
      page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
      page.on('response', (response) => { if (response.status() >= 400) errors.push(response.status() + ' ' + response.url()) })
      page.on('requestfailed', (request) => {
        const reason = request.failure()?.errorText
        // Edge can cancel its optional favicon request while changing routes.
        if (!(request.url().endsWith('/favicon.svg') && reason === 'net::ERR_ABORTED')) errors.push(reason + ' ' + request.url())
      })

      try {
        for (const route of routes) {
          await visit(page, env, route)
          await checkReflow(page)
          if (width === 390 && route[0] === '/projects' && route[3]) {
            assert.ok(await page.locator('.project-card').evaluate((card) => card.offsetWidth >= 300))
          }
          await checkFooterAndCurrentPage(page, route[2])
        }

        // Start from Vite's app shell and set the malformed path before React mounts.
        const malformed = '/projects/%E0%A4'
        const query = '?phase11=malformed'
        await page.addInitScript(({ path, search }) => {
          if (location.search === search) window.history.replaceState(null, '', path)
        }, { path: malformed, search: query })
        await visit(page, env, ['/projects' + query, 'not-found', null, true])
        assert.equal(new URL(page.url()).pathname, malformed)
        await checkReflow(page)
        await checkFooterAndCurrentPage(page, null)
        assert.deepEqual(errors, [])
      } finally {
        await page.close()
      }
    })
  }

  test('Phase 11 Back to top cancels a pending smooth focus scroll', async () => {
    const env = getEnvironment()
    const page = await env.browser.newPage({ viewport: { width: 390, height: 440 }, reducedMotion: 'no-preference' })
    try {
      await visit(page, env, ['/projects?quality=phase11', 'projects', '/projects', true])
      const top = page.getByRole('link', { name: 'Back to top' })
      const positions = await top.evaluate(async (link) => {
        link.focus()
        link.click()

        const frames = []
        for (let index = 0; index < 8; index += 1) {
          await new Promise(requestAnimationFrame)
          frames.push(scrollY)
        }
        return frames
      })
      assert.ok(positions.every((position) => position === 0), positions.join(', '))
      assert.equal(new URL(page.url()).search, '?quality=phase11')
      assert.equal(new URL(page.url()).hash, '#top')
      assert.equal(await page.evaluate(() => document.activeElement.id), 'top')
    } finally {
      await page.close()
    }
  })

  for (const scale of [150, 200]) {
    test('Phase 11 text reflow at ' + scale + '%', async () => {
      const env = getEnvironment()
      const page = await env.browser.newPage({ viewport: { width: 390, height: 440 }, reducedMotion: 'reduce' })
      try {
        for (const route of routes.filter(([path]) => path !== '/games')) {
          await visit(page, env, route)
          await page.addStyleTag({ content: 'html { font-size: ' + scale + '%; }' })
          await checkReflow(page)
          if (route === homeWithProjects) await checkMenu(page, 440, true)
          if (route[3] && (route[1] === 'projects' || route[1] === 'project-detail')) {
            // Stress unbroken content at the rendered fixture surface without changing fixture records.
            const stressText = 'LongUnbrokenFixtureText'.repeat(4)
            await page.locator('.project-card h2, .page--project-detail h1').evaluate((heading, value) => {
              heading.textContent = value
            }, stressText)
            await checkReflow(page)
          }
        }
      } finally {
        await page.close()
      }
    })
  }

  for (const height of [320, 375, 390, 440]) {
    test('Phase 11 short menu at 390 × ' + height, async () => {
      const env = getEnvironment()
      const page = await env.browser.newPage({ viewport: { width: 390, height }, reducedMotion: 'reduce' })
      try {
        await visit(page, env, homeWithProjects)
        await checkMenu(page, height)
      } finally {
        await page.close()
      }
    })
  }

  for (const height of [320, 375, 390, 440]) {
    test('Phase 11 open menu resizes between 844 and ' + height + ' px at 200% text size', async () => {
      const env = getEnvironment()
      const page = await env.browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
      try {
        await visit(page, env, homeWithProjects)
        await page.addStyleTag({ content: 'html { font-size: 200%; }' })
        const toggle = page.locator('.site-nav__toggle')
        await toggle.focus()
        await page.keyboard.press('Space')
        assert.equal(await toggle.getAttribute('aria-expanded'), 'true')

        await page.setViewportSize({ width: 390, height })
        await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(resolve)))
        const shortMenuHeight = await checkOpenMenu(page, height, true)
        await closeMenuWithEscape(page)

        await page.keyboard.press('Space')
        assert.equal(await toggle.getAttribute('aria-expanded'), 'true')
        await page.setViewportSize({ width: 390, height: 844 })
        await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(resolve)))
        const tallMenuHeight = await checkOpenMenu(page, 844)
        assert.ok(tallMenuHeight > shortMenuHeight, 'the open menu grows with the viewport')
        await closeMenuWithEscape(page)
      } finally {
        await page.close()
      }
    })
  }

  for (const [height, scale] of [[320, 100], [375, 100], [390, 100], [440, 100], [320, 200], [578, 200], [580, 200]]) {
    test('Phase 11 focused menu link survives resizing between 844 and ' + height + ' px at ' + scale + '% text size', async () => {
      const env = getEnvironment()
      const page = await env.browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
      try {
        await visit(page, env, homeWithProjects)
        if (scale === 200) await page.addStyleTag({ content: 'html { font-size: 200%; }' })

        const toggle = page.locator('.site-nav__toggle')
        const panel = page.locator('#primary-navigation-list')
        const projects = panel.getByRole('link', { name: 'Projects' })
        const contact = panel.getByRole('link', { name: 'Contact' })
        await toggle.focus()
        await page.keyboard.press('Space')
        const linkCount = await panel.getByRole('link').count()
        assert.equal(linkCount, 6)
        for (let index = 0; index < linkCount; index += 1) await page.keyboard.press('Tab')
        const startWithStickyHeader = scale === 200 && height === 320
        if (startWithStickyHeader) {
          // Isolate panel scrolling at 320 px, where the announcement leaves too little room.
          await page.evaluate(() => window.scrollTo({
            top: Math.ceil(document.querySelector('.site-header').getBoundingClientRect().top + scrollY),
            behavior: 'instant',
          }))
        }
        const before = await checkFocusedMenuLink(contact)
        if (startWithStickyHeader) assert.ok(before.pageScroll > 0, 'the header must start at its sticky position')
        else assert.equal(before.pageScroll, 0, 'the announcement must be visible before resizing')

        await page.setViewportSize({ width: 390, height })
        await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(resolve)))
        assert.equal(await toggle.getAttribute('aria-expanded'), 'true')
        const afterShrink = await checkFocusedMenuLink(contact)
        assert.equal(afterShrink.pageScroll, before.pageScroll, 'resize must preserve the document scroll position')
        if (height === 440) assert.equal(afterShrink.menuScroll, before.menuScroll, 'a visible link needs no scrolling')
        else assert.ok(afterShrink.menuScroll > before.menuScroll, 'a clipped link is revealed by scrolling the menu')

        await page.keyboard.press('Shift+Tab')
        await checkFocusedMenuLink(projects)
        await page.keyboard.press('Tab')
        const beforeGrow = await checkFocusedMenuLink(contact)

        await page.setViewportSize({ width: 390, height: 844 })
        await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(resolve)))
        assert.equal(await toggle.getAttribute('aria-expanded'), 'true')
        const afterGrow = await checkFocusedMenuLink(contact)
        assert.equal(afterGrow.pageScroll, beforeGrow.pageScroll, 'growing the viewport must preserve document scroll')
        await closeMenuWithEscape(page)
      } finally {
        await page.close()
      }
    })
  }

  test('Phase 11 short menu without published projects', async () => {
    const env = getEnvironment()
    const page = await env.browser.newPage({ viewport: { width: 390, height: 320 }, reducedMotion: 'reduce' })
    try {
      await visit(page, env, routes[0])
      await checkMenu(page, 320, true, 5)
    } finally {
      await page.close()
    }
  })

  test('Phase 11 hero selection in forced colors', async () => {
    const env = getEnvironment()
    const page = await env.browser.newPage({ forcedColors: 'active' })
    try {
      await visit(page, env, routes[0])
      const bars = page.getByRole('group', { name: 'Select slide' }).getByRole('button')
      const fill = (bar) => bar.evaluate((element) => {
        const style = getComputedStyle(element, '::before')
        return [style.backgroundColor, style.borderTopWidth, style.borderTopColor]
      })
      assert.notDeepEqual(await fill(bars.nth(0)), await fill(bars.nth(1)))
      await bars.nth(0).focus()
      await page.keyboard.press('ArrowRight')
      assert.equal(await bars.nth(1).getAttribute('aria-current'), 'true')
      assert.equal(await bars.nth(0).getAttribute('aria-current'), null)
      assert.notDeepEqual(await fill(bars.nth(1)), await fill(bars.nth(0)))
    } finally {
      await page.close()
    }
  })

  test('Phase 11 project and profile links announce new tabs', async () => {
    const env = getEnvironment()
    const page = await env.browser.newPage()
    try {
      for (const route of routes.slice(2, 4)) {
        await visit(page, env, route)
        const newTabs = page.getByRole('link', { name: /\(opens in a new tab\)$/ })
        assert.equal(await newTabs.count(), 4)
        for (const link of await newTabs.all()) assert.equal(await link.getAttribute('target'), '_blank')
      }
    } finally {
      await page.close()
    }
  })

  test('Phase 11 metadata uses portfolio and route titles', async () => {
    const env = getEnvironment()
    const page = await env.browser.newPage()
    try {
      for (const [route, prefix] of [[routes[0], ''], [routes[1], 'Projects | '], [routes[3], 'Fixture Published Project | '], [routes[5], 'Page not found | ']]) {
        await visit(page, env, route)
        await page.waitForFunction((title) => document.title === title, prefix + 'Vatanak Vut | Backend Developer Portfolio')
        assert.match(await page.locator('meta[name="description"]').getAttribute('content'), /Vatanak Vut.*Java backend development/i)
      }
    } finally {
      await page.close()
    }
  })
}
