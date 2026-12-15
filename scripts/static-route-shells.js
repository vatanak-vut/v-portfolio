import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { getPublishedProjects, projects as productionProjects } from '../src/data/projectsContent.js'

const productionUrl = 'https://v-portfolio-xi.vercel.app/'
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

      for (const file of routeFiles) {
        const target = path.join(outDir, file)
        if (file === '404.html') {
          await writeFile(target, html)
          continue
        }

        const route = file === 'index.html' ? '/' : `/${path.posix.dirname(file)}`
        const url = new URL(route, productionUrl).href
        sitemapEntries.push(`  <url><loc>${url}</loc></url>`)
        await mkdir(path.dirname(target), { recursive: true })
        await writeFile(target, addPageMetadata(html, url))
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
