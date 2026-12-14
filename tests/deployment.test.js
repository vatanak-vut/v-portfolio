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
  assert.deepEqual(files.filter((file) => file.startsWith('projects/') && file !== 'projects/index.html'), [],
    'the empty production collection must not emit project detail shells')
  assert.equal(await readFile(path.join(productionDist, '404.html'), 'utf8'), index)
  assert.equal(await readFile(path.join(productionDist, 'projects/index.html'), 'utf8'), index)
  assert.deepEqual(files.filter((file) => templateAssets.test(path.basename(file))), [])
  assert.ok(files.every((file) => !file.startsWith('assets/') || /-[\w-]{8}\.\w+$/.test(file)), 'files under /assets must be content-hashed')

  const fixtureFiles = await listFiles(fixtureDist)
  assert.ok(fixtureFiles.includes('projects/fixture-published/index.html'))
  assert.ok(!fixtureFiles.some((file) => /fixture-un(published|approved)/.test(file)))
})

test('built HTML carries favicon and approved metadata only', async () => {
  const index = await readFile(path.join(productionDist, 'index.html'), 'utf8')
  const title = 'Vatanak Vut | Backend Developer Portfolio'
  const description = 'Portfolio of Vatanak Vut, a Computer Science and Engineering student at RUPP focused on Java backend development.'
  assert.match(index, /<link rel="icon" type="image\/svg\+xml" href="\/favicon\.svg" sizes="any" \/>/)
  assert.match(index, /<meta name="theme-color" content="#f3f2ea" \/>/)
  for (const [attribute, name, value] of [
    ['name', 'description', description], ['property', 'og:type', 'website'], ['property', 'og:site_name', title],
    ['property', 'og:title', title], ['property', 'og:description', description], ['name', 'twitter:card', 'summary'],
    ['name', 'twitter:title', title], ['name', 'twitter:description', description],
  ]) assert.ok(index.includes(`<meta ${attribute}="${name}" content="${value}" />`), `${name} metadata`)
  assert.doesNotMatch(index, /rel="canonical"|og:url|og:image|apple-touch-icon/, 'domain-dependent metadata stays deferred')

  const favicon = await readFile(path.join(productionDist, 'favicon.svg'), 'utf8')
  assert.match(favicon, /viewBox="0 0 32 32"/)
  assert.doesNotMatch(favicon, /863bff|<text|<image/, 'favicon is the path-based lowercase v, not the Vite logo')
})

test('built HTML and CSS stay within the Content Security Policy', async () => {
  const files = await listFiles(productionDist)
  const index = await readFile(path.join(productionDist, 'index.html'), 'utf8')
  assert.deepEqual([...index.matchAll(/<script\b[^>]*>/g)].map(([tag]) => /\bsrc="\/assets\//.test(tag)), [true], 'one external module script')
  assert.doesNotMatch(index, /<style\b|\sstyle=|\son[a-z]+=|https?:\/\//, 'no inline styles, handlers, or external resources')
  for (const file of files.filter((name) => name.endsWith('.css'))) {
    const css = await readFile(path.join(productionDist, file), 'utf8')
    assert.doesNotMatch(css, /@import|@font-face/)
    for (const [, target] of css.matchAll(/url\(\s*["']?([^"')]+)/g)) {
      assert.ok(target.startsWith('data:') || target.startsWith('/') || target.startsWith('#') || target.startsWith('%23'), `CSS url ${target.slice(0, 40)}`)
    }
  }
})

test('announcement and hero use approved copy and labels', async () => {
  const server = await createServer({ root, configFile: path.join(root, 'vite.config.js'), server: { middlewareMode: true, hmr: false, ws: false }, logLevel: 'error' })
  try {
    const [{ announcementData, heroData }, { AnnouncementBar }, { HeroSection }] = await Promise.all([
      server.ssrLoadModule('/src/data/homeContent.js'),
      server.ssrLoadModule('/src/components/AnnouncementBar.jsx'),
      server.ssrLoadModule('/src/components/home/HeroSection.jsx'),
    ])
    assert.deepEqual({ ...announcementData }, { message: 'Open to full-time opportunities and internships.', href: '#contact', actionLabel: 'Contact' })
    const announcement = renderToStaticMarkup(createElement(AnnouncementBar, announcementData))
    assert.match(announcement, /<p>Open to full-time opportunities and internships\.<\/p>/)
    assert.match(announcement, /<a class="announcement-bar__cta" href="#contact"><span>Contact<\/span>/)
    const hero = renderToStaticMarkup(createElement(HeroSection, { data: heroData }))
    assert.match(hero, /class="hero__visual" aria-label="Portfolio introduction"/)
    assert.doesNotMatch(announcement + hero, /placeholder/i)
  } finally {
    await server.close()
  }
})
