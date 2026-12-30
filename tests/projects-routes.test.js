import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { mkdir, mkdtemp, rm } from 'node:fs/promises'
import { createServer as createNetServer } from 'node:net'
import path from 'node:path'
import { setImmediate } from 'node:timers/promises'
import { after, before, test } from 'node:test'
import { chromium } from 'playwright'
import { createServer as createViteServer } from 'vite'
import { projects as fixtureProjects } from './fixtures/projectsContent.js'
import { findPublishedProject, projects as productionProjects, validateProjects } from '../src/data/projectsContent.js'
import { validateProjectAssets } from '../scripts/validate-project-assets.js'
import { registerPortfolioQualityTests } from './portfolio-quality.js'

const host = '127.0.0.1'
const identityPath = '/__projects-route-test-identity'
// Fixture server: vite.test.config.js aliases projectsContent.js to tests/fixtures.
let origin
// Empty server: projectsContent.js replaced by an empty collection.
let emptyOrigin
// Production-data server: the unmodified vite.config.js with the real project records.
let productionOrigin
const servers = new Set()
// Each server gets its own dependency cache, so parallel servers cannot rebuild one another's.
const cacheRoot = path.resolve(import.meta.dirname, '../node_modules/.vite-route-tests')
const cacheDirs = new Set()
let browser

/** Ask the OS for a currently free loopback port. */
function allocatePort() {
  return new Promise((resolvePort, reject) => {
    const probe = createNetServer()
    probe.unref()
    probe.on('error', reject)
    probe.listen(0, host, () => {
      const { port } = probe.address()
      probe.close((error) => (error ? reject(error) : resolvePort(port)))
    })
  })
}

/**
 * Start an in-process Vite dev server on an OS-allocated port with strictPort, so Vite
 * fails instead of silently moving to another port. A random token served only by this
 * server proves that the responding process is the one this test started. A port taken
 * between allocation and listen is retried with a fresh port.
 */
async function startServer(configFile, extraPlugins = []) {
  await mkdir(cacheRoot, { recursive: true })
  const cacheDir = await mkdtemp(path.join(cacheRoot, 'server-'))
  cacheDirs.add(cacheDir)
  let lastError
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const port = await allocatePort()
    const token = randomUUID()
    const server = await createViteServer({
      configFile,
      cacheDir,
      logLevel: 'error',
      server: { host, port, strictPort: true },
      plugins: [...extraPlugins, {
        name: 'route-test-server-identity',
        configureServer(viteServer) {
          viteServer.middlewares.use(identityPath, (_request, response) => {
            response.setHeader('Content-Type', 'text/plain')
            response.end(token)
          })
        },
      }],
    })
    servers.add(server)
    try {
      await server.listen()
    } catch (error) {
      lastError = error
      await server.close()
      servers.delete(server)
      if (error?.code === 'EADDRINUSE' || /already in use/i.test(error?.message)) continue
      throw error
    }
    const address = server.httpServer.address()
    assert.equal(address.port, port, `Vite bound ${address.port} instead of requested port ${port}`)
    const serverOrigin = `http://${host}:${port}`
    const response = await fetch(`${serverOrigin}${identityPath}`)
    assert.equal(response.status, 200, `${configFile} identity endpoint status`)
    assert.equal(await response.text(), token, `server on port ${port} is not the Vite server started for ${configFile}`)
    return serverOrigin
  }
  throw new Error(`Could not start Vite for ${configFile} on a free port: ${lastError?.message}`)
}

// Wait for every operation before propagating failures to the next lifecycle hook.
async function settleAll(tasks) {
  const results = await Promise.allSettled(tasks.map(async (task) => task()))
  const failures = results.filter((result) => result.status === 'rejected').map((result) => result.reason)
  if (failures.length === 1) throw failures[0]
  if (failures.length > 1) throw new AggregateError(failures, 'Multiple route-test lifecycle operations failed')
  return results.map((result) => result.value)
}

function closeResources(activeBrowser, activeServers) {
  return settleAll([
    () => activeBrowser?.close(),
    ...Array.from(activeServers, (server) => () => server.close()),
  ])
}

const emptyProjects = {
  name: 'route-test-empty-projects',
  enforce: 'pre',
  resolveId: (source) => (source.includes('projectsContent.js') ? path.resolve(import.meta.dirname, 'fixtures/emptyProjectsContent.js') : null),
}

before(async () => {
  const origins = await settleAll([
    () => startServer('vite.test.config.js'),
    () => startServer('vite.config.js', [emptyProjects]),
    () => startServer('vite.config.js'),
  ])
  ;[origin, emptyOrigin, productionOrigin] = origins
  assert.equal(new Set(origins).size, 3)
  browser = await chromium.launch({ channel: 'msedge', headless: true })
})

// node:test runs after hooks even when before hooks or tests fail.
after(async () => {
  try {
    await closeResources(browser, servers)
  } finally {
    await Promise.all(Array.from(cacheDirs, (directory) => rm(directory, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })))
  }
})

test('waits for a late server before cleaning up after another startup fails', async () => {
  const startupError = new Error('Controlled startup failure')
  const activeServers = new Set()
  let releaseStartup
  const delayedStartup = new Promise((resolve) => { releaseStartup = resolve })
  let closed = false
  const lifecycle = async () => {
    try {
      await settleAll([
        () => { throw startupError },
        async () => {
          await delayedStartup
          activeServers.add({ close: () => { closed = true } })
        },
      ])
    } finally {
      await closeResources(undefined, activeServers)
    }
  }

  const rejection = assert.rejects(lifecycle(), startupError)
  await setImmediate()
  releaseStartup()
  await rejection
  assert.equal(closed, true)
})

test('closes every server even if the browser and one server fail to close', async () => {
  const browserError = new Error('Controlled browser close failure')
  const serverError = new Error('Controlled server close failure')
  const activeBrowser = { close: () => { throw browserError } }
  let closed = false
  const activeServers = [
    { close: async () => { throw serverError } },
    { close: () => { closed = true } },
  ]

  await assert.rejects(closeResources(activeBrowser, activeServers), (error) => {
    assert.ok(error instanceof AggregateError)
    assert.deepEqual(error.errors, [browserError, serverError])
    return true
  })
  assert.equal(closed, true)
})

async function checkRoute(path, expectedHeading, viewport, { base = origin, inspect } = {}) {
  const page = await browser.newPage({ viewport: { width: viewport, height: 950 } })
  const errors = []
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto(`${base}${path}`)
  if (path === '/games') await page.waitForURL(`${base}/projects`)
  await page.getByRole('heading', { name: expectedHeading, level: 1 }).waitFor()
  if (inspect) await inspect(page)
  const result = await page.evaluate(() => ({
    url: window.location.pathname,
    width: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
    headings: [...document.querySelectorAll('h1,h2,h3')].map((el) => `${el.tagName}:${el.innerText}`),
    links: [...document.querySelectorAll('a')].map((el) => ({ name: el.innerText.trim() || el.getAttribute('aria-label'), href: el.getAttribute('href') })),
    ids: [...document.querySelectorAll('[id]')].map((el) => el.id),
    danglingLabels: [...document.querySelectorAll('[aria-labelledby]')].map((el) => el.getAttribute('aria-labelledby')).filter((id) => !document.getElementById(id)),
  }))
  assert.ok(result.width <= result.client, `${path} overflows at ${viewport}px: ${result.width}px`)
  assert.ok(result.links.every((link) => link.name), `${path} contains an unnamed link`)
  assert.equal(new Set(result.ids).size, result.ids.length, `${path} has duplicate element IDs`)
  assert.deepEqual(result.danglingLabels, [], `${path} has aria-labelledby references without targets`)
  assert.deepEqual(errors, [], `${path} browser console errors`)
  if (path === '/projects') {
    await page.keyboard.press('Tab')
    await assert.doesNotReject(() => page.locator(':focus').evaluate((el) => el.tagName))
  }
  await page.close()
  return result
}

/** Scroll a lazy image into view and assert that the browser decoded it. */
async function assertImageLoaded(image, expectedAlt) {
  assert.equal(await image.getAttribute('alt'), expectedAlt)
  assert.doesNotMatch(await image.getAttribute('src'), /^src\/assets\//, 'gallery path must resolve to a served URL')
  await image.scrollIntoViewIfNeeded()
  await image.evaluate((el) => (el.complete && el.naturalWidth > 0) || new Promise((resolve, reject) => {
    el.addEventListener('load', resolve, { once: true })
    el.addEventListener('error', () => reject(new Error(`Image failed to load: ${el.src}`)), { once: true })
  }))
  assert.ok(await image.evaluate((el) => el.naturalWidth > 0), `${expectedAlt} did not load`)
}

async function inspectListing(page) {
  const card = page.locator('article.project-card', { has: page.getByRole('heading', { name: 'Fixture Published Project', level: 2 }) })
  assert.equal(await card.count(), 1)
  const images = card.locator('.project-card__media img')
  assert.equal(await images.count(), 1, 'card should render exactly one screenshot')
  await assertImageLoaded(images.first(), 'Fixture primary screenshot')
  assert.equal((await card.locator('.project-card__status').textContent()).trim(), 'Fixture status')
  assert.equal(await card.getByRole('link', { name: 'View project' }).getAttribute('href'), '/projects/fixture-published')
}

async function inspectDetail(page) {
  const region = (name) => page.getByRole('region', { name, exact: true })
  const text = async (locator) => (await locator.textContent()).replace(/\s+/g, ' ').trim()

  assert.equal(await text(page.locator('.project-detail__status')), 'Fixture status')
  assert.equal(await text(page.locator('.project-detail__overview')), 'Temporary test fixture card description.')

  const h2s = await page.locator('main h2').allInnerTexts()
  assert.deepEqual(h2s.map((heading) => heading.trim()), ['Overview', 'Problem', 'Solution', 'Features', 'Implementation', 'Architecture', 'Key decisions', 'Technologies', 'Gallery'])
  for (const [name, body] of [['Overview', 'Fixture overview text.'], ['Problem', 'Fixture problem text.'], ['Solution', 'Fixture solution text.'], ['Implementation', 'Fixture implementation text.'], ['Architecture', 'Fixture architecture text.']]) {
    assert.equal(await text(region(name).locator('p')), body, `${name} section`)
  }
  assert.deepEqual(await region('Features').locator('li').allInnerTexts(), ['Fixture feature one', 'Fixture feature two'])
  assert.equal(await text(region('Key decisions').getByRole('heading', { level: 3 })), 'Fixture decision')
  assert.equal(await text(region('Key decisions').locator('li p')), 'Fixture decision rationale.')
  assert.deepEqual(await region('Technologies').locator('li').allInnerTexts(), ['Java', 'Fixture technology'])

  const gallery = region('Gallery')
  assert.deepEqual((await gallery.getByRole('heading', { level: 3 }).allInnerTexts()).map((h) => h.trim()), ['Screenshots', 'Architecture diagrams'])
  const screenshots = region('Screenshots').locator('img')
  assert.equal(await screenshots.count(), 2)
  await assertImageLoaded(screenshots.nth(0), 'Fixture primary screenshot')
  await assertImageLoaded(screenshots.nth(1), 'Fixture public screenshot')
  assert.equal(await screenshots.nth(1).getAttribute('src'), '/favic%6Fn.svg')
  assert.deepEqual(await region('Screenshots').locator('figcaption').allInnerTexts(), ['Fixture screenshot caption'])
  const diagrams = region('Architecture diagrams').locator('img')
  assert.equal(await diagrams.count(), 1)
  await assertImageLoaded(diagrams.first(), 'Fixture architecture diagram')
  assert.deepEqual(await region('Architecture diagrams').locator('figcaption').allInnerTexts(), ['Fixture architecture caption'])

  const links = page.getByRole('list', { name: 'Project links' }).getByRole('link')
  assert.match(await links.nth(0).ariaSnapshot(), /Fixture repository \(opens in a new tab\)/)
  assert.match(await links.nth(1).ariaSnapshot(), /Fixture demo \(opens in a new tab\)/)
  const linkData = await links.evaluateAll((anchors) => anchors.map((a) => ({ href: a.getAttribute('href'), target: a.target, rel: a.rel, type: [...a.classList].find((c) => c.startsWith('project-detail__link--')) })))
  assert.deepEqual(linkData, [
    { href: 'https://example.com/fixture-repository', target: '_blank', rel: 'noopener noreferrer', type: 'project-detail__link--repository' },
    { href: 'https://example.com/fixture-demo', target: '_blank', rel: 'noopener noreferrer', type: 'project-detail__link--demo' },
  ])

  const times = await page.locator('.project-detail__timeline time').evaluateAll((els) => els.map((el) => ({ dateTime: el.getAttribute('datetime'), text: el.innerText.trim() })))
  assert.deepEqual(times, [{ dateTime: '0001-01-01', text: 'Jan 1, 1' }, { dateTime: '0099-12-31', text: 'Dec 31, 99' }])
}

async function inspectEmptyState(page) {
  assert.equal(await page.locator('article.project-card').count(), 0)
  assert.equal((await page.locator('.project-grid__empty').innerText()).trim(), 'No projects are published here yet.')
}

test('route fixture satisfies the approved schema and asset validation', async () => {
  assert.deepEqual(validateProjects(fixtureProjects), [])
  assert.deepEqual(await validateProjectAssets(fixtureProjects), [])
  const hidden = fixtureProjects.filter((project) => project.slug !== 'fixture-published')
  assert.ok(hidden.every((project) => project.approved === false || project.published === false), 'hidden fixtures must use explicit false flags')
  assert.ok(hidden.every((project) => typeof project.approved === 'boolean' && typeof project.published === 'boolean'))
})

test('dot-segment slugs cannot become published project detail routes', async () => {
  const published = fixtureProjects.find(({ slug }) => slug === 'fixture-published')
  const page = await browser.newPage()
  try {
    for (const [slug, destination] of [['.', '/projects/'], ['..', '/']]) {
      assert.throws(() => findPublishedProject(slug, [{ ...published, slug }]), /slug must use lowercase ASCII/)
      await page.goto(`${origin}/projects/${encodeURIComponent(slug)}`)
      await page.locator('main').waitFor()
      assert.equal(new URL(page.url()).pathname, destination)
      assert.equal(await page.locator('.page--project-detail').count(), 0)
    }
  } finally {
    await page.close()
  }
})

test('project route percent encoding renders the correct page', async () => {
  for (const path of ['/projects/%', '/projects/%ZZ', '/projects/%E0%A4']) {
    const page = await browser.newPage()
    try {
      const errors = []
      page.on('pageerror', (error) => errors.push(error.message))
      // Load the app document before testing a path Vite's HTML fallback may reject.
      await page.addInitScript((pathname) => {
        window.history.replaceState(null, '', pathname)
      }, path)
      await page.goto(`${origin}/projects`)
      assert.equal(new URL(page.url()).pathname, path)
      await page.getByRole('heading', { name: 'Page not found', level: 1 }).waitFor()
      assert.equal(await page.locator('.page--project-detail').count(), 0, path)
      assert.deepEqual(errors, [], `${path} page errors`)
    } finally {
      await page.close()
    }
  }

  await checkRoute('/projects/%66ixture-published', 'Fixture Published Project', 768, {
    inspect: async (page) => {
      assert.equal(await page.locator('.page--project-detail').count(), 1)
    },
  })
})

for (const width of [390, 768, 1440, 2650]) {
  test(`route matrix and accessibility at ${width}px`, async () => {
    const listing = await checkRoute('/projects', 'Projects', width, { inspect: inspectListing })
    assert.ok(listing.headings.some((heading) => heading.includes('Fixture Published Project')))
    assert.ok(!listing.headings.some((heading) => heading.includes('Fixture Unpublished Project')))
    assert.ok(!listing.headings.some((heading) => heading.includes('Fixture Unapproved Project')))
    const redirected = await checkRoute('/games', 'Projects', width)
    assert.equal(redirected.url, '/projects')
    await checkRoute('/projects/fixture-published', 'Fixture Published Project', width, { inspect: inspectDetail })
    for (const slug of ['missing', 'fixture-unpublished', 'fixture-unapproved']) {
      const result = await checkRoute(`/projects/${slug}`, 'Page not found', width)
      assert.ok(!result.headings.some((heading) => /Fixture (Unpublished|Unapproved) Project/.test(heading)), `${slug} leaked project content`)
    }
    await checkRoute('/unknown-route', 'Page not found', width)
    await checkRoute('/projects', 'Projects', width, { base: emptyOrigin, inspect: inspectEmptyState })
    await checkRoute('/projects/fixture-published', 'Page not found', width, { base: emptyOrigin })
  })
}

for (const width of [390, 768, 1440, 2650]) {
  test(`homepage features projects only when published at ${width}px`, async () => {
    const projectLinks = (page) => page.locator('a[href="/projects"]').evaluateAll((links) => links.map((link) => (
      link.closest('.site-nav') ? 'nav' : link.closest('footer') ? 'footer' : link.closest('.hero') ? 'hero' : link.closest('.cta-section') ? 'cta' : 'other'
    )))
    await checkRoute('/', /VATANAK VUT/, width, {
      inspect: async (page) => {
        const section = page.getByRole('region', { name: 'Featured projects' })
        assert.deepEqual(await section.getByRole('heading', { level: 3 }).allInnerTexts(), ['Fixture Published Project'])
        assert.equal(await section.getByRole('link', { name: 'View project' }).getAttribute('href'), '/projects/fixture-published')
        assert.equal(await page.locator('#about + #projects + #technology').count(), 1)
        assert.deepEqual(await projectLinks(page), ['nav', 'hero', 'cta', 'footer'])
        await page.evaluate(() => document.fonts.ready)
        assert.ok(await page.evaluate(() => [...document.fonts].some((font) => font.family === 'Anton' && font.status === 'loaded')), 'heading font loads')
      },
    })
    for (const path of ['/', '/projects', '/unknown-route']) {
      await checkRoute(path, path === '/' ? /VATANAK VUT/ : path === '/projects' ? 'Projects' : 'Page not found', width, {
        base: emptyOrigin,
        inspect: async (page) => {
          assert.equal(await page.locator('.featured-projects').count(), 0)
          assert.equal(await page.locator('a[href^="/projects/"]').count(), 0, 'no links to unpublished projects')
          assert.deepEqual(await projectLinks(page), [], `${path} links to an empty Projects page`)
          if (path === '/') assert.equal(await page.locator('.hero__actions a[href="#timeline"]').count(), 1)
          if (path === '/unknown-route') assert.equal(await page.getByRole('link', { name: 'Back to Home' }).getAttribute('href'), '/')
        },
      })
    }
  })
}

for (const width of [390, 768, 1440, 2650]) {
  test(`production projects render at ${width}px`, async () => {
    const published = productionProjects.filter((project) => project.approved && project.published)
    for (const base of ['/', '/projects']) {
      await checkRoute(base, base === '/' ? /VATANAK VUT/ : 'Projects', width, {
        base: productionOrigin,
        inspect: async (page) => {
          if (base === '/') {
            const link = page.locator('.hero').getByRole('link', { name: 'See the project' })
            assert.equal(await link.getAttribute('href'), '/projects/room-booking-api')
            assert.match(await page.locator('.hero__actions').getByRole('link', { name: 'View resume' }).getAttribute('href'), /\.pdf$/)
            assert.equal(await page.locator('#technology + #timeline + .cta-section').count(), 1)
          }
          for (const { title, slug, gallery } of published) {
            const card = page.locator('article.project-card', { has: page.getByRole('heading', { name: title }) })
            await assertImageLoaded(card.locator('img'), gallery.find((item) => item.category === 'screenshot').alt)
            assert.equal(await card.getByRole('link', { name: 'View project' }).getAttribute('href'), `/projects/${slug}`)
          }
        },
      })
    }
    for (const { title, slug, gallery, links } of published) {
      await checkRoute(`/projects/${slug}`, title, width, {
        base: productionOrigin,
        inspect: async (page) => {
          assert.equal(await page.locator('.project-detail__image img').count(), gallery.length)
          for (const { alt } of gallery) await assertImageLoaded(page.getByRole('img', { name: alt, exact: true }), alt)
          assert.deepEqual(await page.locator('.project-detail__links a').evaluateAll((anchors) => anchors.map((a) => a.getAttribute('href'))), links.map(({ href }) => href))
        },
      })
    }
  })
}

registerPortfolioQualityTests(() => ({ browser, origin, emptyOrigin, productionOrigin }))
