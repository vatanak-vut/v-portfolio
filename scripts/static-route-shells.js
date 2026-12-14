import { copyFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import { getPublishedProjects, projects as productionProjects } from '../src/data/projectsContent.js'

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

/** Copy the built `index.html` to each route shell after Vite writes the bundle. */
export function staticRouteShells(projectCollection = productionProjects) {
  let outDir
  return {
    name: 'static-route-shells',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir)
    },
    async writeBundle() {
      const source = path.join(outDir, 'index.html')
      for (const shell of routeShellPaths(projectCollection)) {
        const target = path.join(outDir, shell)
        await mkdir(path.dirname(target), { recursive: true })
        await copyFile(source, target)
      }
    },
  }
}
