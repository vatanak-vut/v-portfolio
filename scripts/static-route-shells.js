import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { getPublishedProjects, projects as productionProjects } from '../src/data/projectsContent.js'
import { formatPageTitle } from '../src/utils/siteMetadata.js'

const productionUrl = 'https://vatanak-backend.vercel.app/'
const socialImageUrl = new URL('social-card.png', productionUrl).href
const socialImageAlt = 'Lowercase v beside Vatanak Vut | Backend Developer Portfolio'

/**
 * List the HTML shells a static host needs so every real route has its own file
 * and every other path falls through to `404.html` with an HTTP 404 status.
 * Only approved and published projects receive a detail shell.
 */
export function routeShellPaths(projectCollection = productionProjects) {
  const slugs = getPublishedProjects(projectCollection).map(({ slug }) => {
    // Publication validation already enforces this; keep file paths safe regardless.
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error(`Unsafe project slug: ${slug}`)
    return `projects/${slug}/index.html`
  })
  return ['404.html', 'projects/index.html', ...slugs]
}

const projectsDescription = 'Projects by Vatanak Vut, a Computer Science and Engineering student at RUPP focused on Java backend development.'

const escapeHtml = (value) => value.replace(/[&<>"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[character])

/** Replace the Home title and description in a shell; a missing tag fails the build. */
function setPageText(html, { title, description }) {
  const replaceTag = (source, pattern, value) => {
    if (!pattern.test(source)) throw new Error(`Route shell is missing ${pattern}`)
    return source.replace(pattern, (_match, open, close) => `${open}${escapeHtml(value)}${close}`)
  }
  let result = replaceTag(html, /(<title>)[^<]*(<\/title>)/, title)
  for (const name of ['og:title', 'twitter:title']) {
    result = replaceTag(result, new RegExp(`(<meta (?:name|property)="${name}" content=")[^"]*(")`), title)
  }
  if (!description) return result
  for (const name of ['description', 'og:description', 'twitter:description']) {
    result = replaceTag(result, new RegExp(`(<meta (?:name|property)="${name}" content=")[^"]*(")`), description)
  }
  return result
}

function addPageMetadata(html, canonicalUrl) {
  const tags = [
    `<link rel="canonical" href="${canonicalUrl}" />`,
    `<meta property="og:url" content="${canonicalUrl}" />`,
    `<meta property="og:image" content="${socialImageUrl}" />`,
    '<meta property="og:image:type" content="image/png" />',
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    `<meta property="og:image:alt" content="${socialImageAlt}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:image" content="${socialImageUrl}" />`,
    `<meta name="twitter:image:alt" content="${socialImageAlt}" />`,
  ]
  return html.replace(/\s*<\/head>/, `\n    ${tags.join('\n    ')}\n  </head>`)
}

/** Write route metadata and crawler files from the same set of published routes. */
export function staticRouteShells(projectCollection = productionProjects) {
  let outDir
  return {
    name: 'static-route-shells',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir)
    },
    async writeBundle() {
      const routeFiles = ['index.html', ...routeShellPaths(projectCollection)]
      const html = await readFile(path.join(outDir, 'index.html'), 'utf8')
      const sitemapEntries = []
      const pageText = new Map([
        ['404.html', { title: formatPageTitle('Page not found') }],
        ['projects/index.html', { title: formatPageTitle('Projects'), description: projectsDescription }],
        ...getPublishedProjects(projectCollection).map(({ slug, title, description }) => (
          [`projects/${slug}/index.html`, { title: formatPageTitle(title), description }]
        )),
      ])

      for (const file of routeFiles) {
        const target = path.join(outDir, file)
        const pageHtml = pageText.has(file) ? setPageText(html, pageText.get(file)) : html
        if (file === '404.html') {
          await writeFile(target, pageHtml)
          continue
        }

        const route = file === 'index.html' ? '/' : `/${path.posix.dirname(file)}`
        const url = new URL(route, productionUrl).href
        sitemapEntries.push(`  <url><loc>${url}</loc></url>`)
        await mkdir(path.dirname(target), { recursive: true })
        await writeFile(target, addPageMetadata(pageHtml, url))
      }

      const sitemap = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        ...sitemapEntries,
        '</urlset>',
        '',
      ].join('\n')
      const robots = `User-agent: *\nAllow: /\nSitemap: ${new URL('sitemap.xml', productionUrl).href}\n`
      await writeFile(path.join(outDir, 'sitemap.xml'), sitemap)
      await writeFile(path.join(outDir, 'robots.txt'), robots)
    },
  }
}
