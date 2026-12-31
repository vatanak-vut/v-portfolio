import assert from 'node:assert/strict'
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { after, before, test } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import react from '@vitejs/plugin-react'
import { build, createServer } from 'vite'
import { routeShellPaths, staticRouteShells } from '../scripts/static-route-shells.js'
import { projects as fixtureProjects } from './fixtures/projectsContent.js'

const root = path.resolve(import.meta.dirname, '..')
const productionUrl = 'https://vatanak-backend.vercel.app/'
const vercel = JSON.parse(await readFile(path.join(root, 'vercel.json'), 'utf8'))
const packageJson = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'))
const packageLock = JSON.parse(await readFile(path.join(root, 'package-lock.json'), 'utf8'))
const templateAssets = /^(?:icons\.svg|react-.*\.svg|vite-.*\.svg|hero-.*\.png)$/
const tempDirs = []
let productionDist
let fixtureDist

async function buildInto(options) {
  const outDir = await mkdtemp(path.join(tmpdir(), 'v-portfolio-deploy-'))
  tempDirs.push(outDir)
  await build({ root, logLevel: 'error', ...options, build: { outDir, emptyOutDir: true } })
  return outDir
}

async function listFiles(directory, prefix = '') {
  const entries = await readdir(directory, { withFileTypes: true })
  const files = await Promise.all(entries.map((entry) => entry.isDirectory()
    ? listFiles(path.join(directory, entry.name), `${prefix}${entry.name}/`)
    : [`${prefix}${entry.name}`]))
  return files.flat().sort()
}

const header = (source, key) => vercel.headers.find((rule) => rule.source === source)
  ?.headers.find((entry) => entry.key === key)?.value

before(async () => {
  productionDist = await buildInto({ configFile: path.join(root, 'vite.config.js') })
  // Fixture-only build proves published slugs receive shells; it never touches production data.
  fixtureDist = await buildInto({ configFile: false, plugins: [react(), staticRouteShells(fixtureProjects)] })
})

after(async () => {
  await Promise.all(tempDirs.map((directory) => rm(directory, { recursive: true, force: true })))
})

test('Vercel uses the approved Vite build settings', () => {
  assert.equal(vercel.framework, 'vite')
  assert.equal(vercel.installCommand, 'npm ci')
  assert.equal(vercel.buildCommand, 'npm run build')
  assert.equal(vercel.outputDirectory, 'dist')
  assert.equal(vercel.trailingSlash, false)
  assert.equal(packageJson.scripts.build, 'vite build')
})

test('Node 24.x is declared in package.json and the lockfile root', () => {
  assert.deepEqual(packageJson.engines, { node: '24.x' })
  assert.deepEqual(packageLock.packages[''].engines, packageJson.engines)
})

test('routing has no catch-all rewrite and redirects /games permanently', () => {
  assert.equal(vercel.rewrites, undefined, 'static route shells replace rewrites so unknown paths return 404')
  assert.deepEqual(vercel.redirects, [{ source: '/games', destination: '/projects', permanent: true }])
})

test('security headers apply to every path', () => {
  assert.equal(header('/(.*)', 'Content-Security-Policy'),
    "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; " +
    "object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests")
  assert.equal(header('/(.*)', 'X-Content-Type-Options'), 'nosniff')
  assert.equal(header('/(.*)', 'Referrer-Policy'), 'strict-origin-when-cross-origin')
  assert.equal(header('/(.*)', 'Permissions-Policy'), 'camera=(), microphone=(), geolocation=(), payment=(), usb=()')
  assert.equal(header('/(.*)', 'X-Frame-Options'), 'DENY')
  assert.equal(header('/(.*)', 'Cross-Origin-Opener-Policy'), 'same-origin')
})

test('only content-hashed assets are cached long term', () => {
  const cacheRules = vercel.headers.filter((rule) => rule.headers.some((entry) => entry.key === 'Cache-Control'))
  assert.deepEqual(cacheRules.map((rule) => rule.source), ['/assets/(.*)'])
  assert.equal(header('/assets/(.*)', 'Cache-Control'), 'public, max-age=31536000, immutable')
})

test('route shell paths cover 404, Projects, and only published slugs', () => {
  assert.deepEqual(routeShellPaths([]), ['404.html', 'projects/index.html'])
  assert.deepEqual(routeShellPaths(fixtureProjects), ['404.html', 'projects/index.html', 'projects/fixture-published/index.html'])
  assert.throws(() => routeShellPaths([{ id: 'x', slug: '../x', title: 'x', description: 'x', approved: true, published: true }]))
})

test('production build emits route shells and no template assets', async () => {
  const files = await listFiles(productionDist)
  const index = await readFile(path.join(productionDist, 'index.html'), 'utf8')
  assert.ok(files.includes('404.html'))
  assert.ok(files.includes('projects/index.html'))
  assert.deepEqual(files.filter((file) => file.startsWith('projects/') && file !== 'projects/index.html'), ['projects/room-booking-api/index.html'],
    'only approved and published projects emit detail shells')
  const assetTags = (html) => html.match(/^\s*<(?:script|link)\b[^>]*"\/assets\/[^>]+>.*$/gm)
  for (const shell of ['404.html', 'projects/index.html', 'projects/room-booking-api/index.html']) {
    const html = await readFile(path.join(productionDist, shell), 'utf8')
    assert.deepEqual(assetTags(html), assetTags(index), `${shell} uses the same bundle as Home`)
  }
  assert.deepEqual(files.filter((file) => templateAssets.test(path.basename(file))), [])
  assert.ok(files.every((file) => !file.startsWith('assets/') || /-[\w-]{8}\.\w+$/.test(file)), 'files under /assets must be content-hashed')

  const fixtureFiles = await listFiles(fixtureDist)
  assert.ok(fixtureFiles.includes('projects/fixture-published/index.html'))
  assert.ok(!fixtureFiles.some((file) => /fixture-un(published|approved)/.test(file)))
})

test('indexable shells have matching canonical and Open Graph URLs', async () => {
  for (const [directory, file, pathname] of [
    [productionDist, 'index.html', '/'],
    [productionDist, 'projects/index.html', '/projects'],
    [productionDist, 'projects/room-booking-api/index.html', '/projects/room-booking-api'],
    [fixtureDist, 'projects/fixture-published/index.html', '/projects/fixture-published'],
  ]) {
    const html = await readFile(path.join(directory, file), 'utf8')
    const url = new URL(pathname, productionUrl).href
    assert.deepEqual([...html.matchAll(/rel="canonical" href="([^"]+)"/g)].map((match) => match[1]), [url])
    assert.deepEqual([...html.matchAll(/property="og:url" content="([^"]+)"/g)].map((match) => match[1]), [url])
  }
  const notFound = await readFile(path.join(productionDist, '404.html'), 'utf8')
  assert.doesNotMatch(notFound, /rel="canonical"|property="og:url"/)
})

test('each route shell has its own title and description', async () => {
  const siteTitle = 'Vatanak Vut | Backend Developer Portfolio'
  const special = 'A "quoted" <tag> & $& text'
  const specialDist = await buildInto({
    configFile: false,
    plugins: [react(), staticRouteShells([{ ...fixtureProjects[0], title: special, description: special }])],
  })
  const escaped = 'A &quot;quoted&quot; &lt;tag&gt; &amp; $&amp; text'
  for (const [directory, file, title, description] of [
    [productionDist, 'projects/index.html', 'Projects', /^Projects by Vatanak Vut/],
    [productionDist, '404.html', 'Page not found', /^Portfolio of Vatanak Vut/],
    [productionDist, 'projects/room-booking-api/index.html', 'Room Booking API', /^Spring Boot API and phone-first web page/],
    [fixtureDist, 'projects/fixture-published/index.html', 'Fixture Published Project', /^Temporary test fixture card description\.$/],
    [specialDist, 'projects/fixture-published/index.html', escaped, { test: (value) => value === escaped }],
  ]) {
    const html = await readFile(path.join(directory, file), 'utf8')
    const content = (name) => [...html.matchAll(new RegExp(`<meta (?:name|property)="${name}" content="([^"]*)"`, 'g'))].map((match) => match[1])
    assert.deepEqual([...html.matchAll(/<title>([^<]*)<\/title>/g)].map((match) => match[1]), [`${title} | ${siteTitle}`], file)
    for (const name of ['og:title', 'twitter:title']) assert.deepEqual(content(name), [`${title} | ${siteTitle}`], `${file} ${name}`)
    for (const name of ['description', 'og:description', 'twitter:description']) {
      assert.equal(content(name).length, 1, `${file} ${name}`)
      assert.ok(description.test(content(name)[0]), `${file} ${name}`)
    }
  }
})

test('crawler files reference only canonical indexable routes', async () => {
  for (const [directory, routePaths] of [
    [productionDist, ['/', '/projects', '/projects/room-booking-api']],
    [fixtureDist, ['/', '/projects', '/projects/fixture-published']],
  ]) {
    const robots = await readFile(path.join(directory, 'robots.txt'), 'utf8')
    assert.equal(robots, `User-agent: *\nAllow: /\nSitemap: ${new URL('sitemap.xml', productionUrl).href}\n`)
    const sitemap = await readFile(path.join(directory, 'sitemap.xml'), 'utf8')
    assert.match(sitemap, /^<\?xml version="1\.0" encoding="UTF-8"\?>\n<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">\n/)
    assert.match(sitemap, /<\/urlset>\n$/)
    const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1])
    assert.deepEqual(urls, routePaths.map((route) => new URL(route, productionUrl).href))
  }
})

test('production build emits the approved PNG assets at the declared sizes', async () => {
  for (const [file, width, height] of [
    ['social-card.png', 1200, 630],
    ['apple-touch-icon.png', 180, 180],
  ]) {
    const png = await readFile(path.join(productionDist, file))
    assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', file)
    assert.equal(png.subarray(12, 16).toString('ascii'), 'IHDR', file)
    assert.equal(png.readUInt32BE(16), width, file)
    assert.equal(png.readUInt32BE(20), height, file)
    assert.deepEqual(png, await readFile(path.join(root, 'public', file)))
  }
})

test('built homepage carries the approved branding and sharing metadata', async () => {
  const index = await readFile(path.join(productionDist, 'index.html'), 'utf8')
  const title = 'Vatanak Vut | Backend Developer Portfolio'
  const description = 'Portfolio of Vatanak Vut, a Computer Science and Engineering student at RUPP focused on Java backend development.'
  const image = new URL('social-card.png', productionUrl).href
  const imageAlt = 'Lowercase v beside Vatanak Vut | Backend Developer Portfolio'
  assert.match(index, /<link rel="apple-touch-icon" sizes="180x180" href="\/apple-touch-icon\.png" \/>/)
  assert.match(index, /<link rel="icon" type="image\/svg\+xml" href="\/favicon\.svg" sizes="any" \/>/)
  assert.match(index, /<meta name="theme-color" content="#f3f2ea" \/>/)
  for (const [attribute, name, value] of [
    ['name', 'description', description], ['property', 'og:type', 'website'], ['property', 'og:site_name', title],
    ['property', 'og:title', title], ['property', 'og:description', description], ['name', 'twitter:card', 'summary_large_image'],
    ['name', 'twitter:title', title], ['name', 'twitter:description', description],
    ['property', 'og:image', image], ['property', 'og:image:type', 'image/png'],
    ['property', 'og:image:width', '1200'], ['property', 'og:image:height', '630'],
    ['property', 'og:image:alt', imageAlt], ['name', 'twitter:image', image], ['name', 'twitter:image:alt', imageAlt],
  ]) assert.ok(index.includes(`<meta ${attribute}="${name}" content="${value}" />`), `${name} metadata`)

  const favicon = await readFile(path.join(productionDist, 'favicon.svg'), 'utf8')
  assert.match(favicon, /viewBox="0 0 32 32"/)
  assert.doesNotMatch(favicon, /863bff|<text|<image/, 'favicon is the path-based lowercase v, not the Vite logo')
})

test('built HTML and CSS stay within the Content Security Policy', async () => {
  const files = await listFiles(productionDist)
  const htmlFiles = files.filter((file) => file.endsWith('.html'))
  for (const file of htmlFiles) {
    const html = await readFile(path.join(productionDist, file), 'utf8')
    assert.deepEqual([...html.matchAll(/<script\b[^>]*>/g)].map(([tag]) => /\bsrc="\/assets\//.test(tag)), [true], `${file} has one bundled module script`)
    assert.doesNotMatch(html, /<style\b|\sstyle=|\son[a-z]+=/, `${file} has no inline styles or event handlers`)
    const resources = html.replace(/<link rel="canonical"[^>]*>/g, '')
    for (const [, resource] of resources.matchAll(/\b(?:src|href)="([^"]+)"/g)) {
      assert.match(resource, /^\/(?!\/)/, `${file} loads only same-origin resources`)
    }
  }
  for (const file of files.filter((name) => name.endsWith('.css'))) {
    const css = await readFile(path.join(productionDist, file), 'utf8')
    assert.doesNotMatch(css, /@import/)
    for (const [fontFace] of css.matchAll(/@font-face\s*\{[^}]*\}/g)) {
      assert.match(fontFace, /url\(\s*["']?\/assets\/[^"')]+\.woff2/, 'fonts are self-hosted WOFF2 files')
    }
    for (const [, target] of css.matchAll(/url\(\s*["']?([^"')]+)/g)) {
      assert.ok(target.startsWith('data:') || target.startsWith('/') || target.startsWith('#') || target.startsWith('%23'), `CSS url ${target.slice(0, 40)}`)
    }
  }
})

test('resume links open the published one-page PDF in a new tab', async () => {
  const server = await createServer({ root, configFile: path.join(root, 'vite.config.js'), server: { middlewareMode: true, hmr: false, ws: false }, logLevel: 'error' })
  try {
    const [{ resumeHref }, { timelineData }, { TimelineSection }, { Footer }] = await Promise.all([
      server.ssrLoadModule('/src/data/contactContent.js'),
      server.ssrLoadModule('/src/data/homeContent.js'),
      server.ssrLoadModule('/src/components/home/TimelineSection.jsx'),
      server.ssrLoadModule('/src/components/Footer.jsx'),
    ])
    const pdf = await readFile(path.join(root, 'public', resumeHref), 'latin1')
    assert.ok(pdf.startsWith('%PDF-'))
    assert.equal(pdf.match(/\/Type \/Page\b/g).length, 1)
    for (const markup of [renderToStaticMarkup(createElement(TimelineSection, { data: timelineData })), renderToStaticMarkup(createElement(Footer))]) {
      const link = markup.match(/<a [^>]*\.pdf"[^>]*>/)?.[0]
      assert.ok(link?.includes(`href="${resumeHref}"`))
      assert.match(link, / target="_blank"/)
      assert.doesNotMatch(link, / download/)
    }
  } finally {
    await server.close()
  }
})

test('announcement, hero, call to action, and footer use approved copy', async () => {
  const server = await createServer({ root, configFile: path.join(root, 'vite.config.js'), server: { middlewareMode: true, hmr: false, ws: false }, logLevel: 'error' })
  try {
    const [{ announcementData, ctaData, heroData }, { AnnouncementBar }, { HeroSection }, { CtaSection }, { Footer }] = await Promise.all([
      server.ssrLoadModule('/src/data/homeContent.js'),
      server.ssrLoadModule('/src/components/AnnouncementBar.jsx'),
      server.ssrLoadModule('/src/components/home/HeroSection.jsx'),
      server.ssrLoadModule('/src/components/home/CtaSection.jsx'),
      server.ssrLoadModule('/src/components/Footer.jsx'),
    ])
    assert.deepEqual({ ...announcementData }, { message: 'Open to full-time opportunities and internships.', href: '#contact', actionLabel: 'Contact' })
    const announcement = renderToStaticMarkup(createElement(AnnouncementBar, announcementData))
    assert.match(announcement, /<p>Open to full-time opportunities and internships\.<\/p>/)
    assert.match(announcement, /<a class="announcement-bar__cta" href="#contact"><span>Contact<\/span>/)
    const hero = renderToStaticMarkup(createElement(HeroSection, { data: heroData }))
    assert.match(hero, /class="hero__visual" aria-label="Portfolio introduction"/)
    const cta = renderToStaticMarkup(createElement(CtaSection, { data: ctaData }))
    assert.match(cta, /HIRING A JAVA BACKEND DEVELOPER\? .*LET&#x27;S TALK\./)
    assert.match(cta, /href="#contact"[^>]*><span>GET IN TOUCH/)
    const footer = renderToStaticMarkup(createElement(Footer))
    assert.match(footer, /<p>© 2026 Vatanak Vut\. Built with React and Vite\.<\/p>/)
    assert.doesNotMatch(announcement + hero + cta + footer, /placeholder|vcode|recreated/i)
  } finally {
    await server.close()
  }
})
