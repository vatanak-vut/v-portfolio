import assert from 'node:assert/strict'
import path from 'node:path'
import { after, before, test } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import { getPublishedProjects } from '../src/data/projectsContent.js'

let viteServer
let ProjectsPage

before(async () => {
  viteServer = await createServer({
    configFile: 'vite.config.js',
    plugins: [{
      name: 'empty-projects',
      enforce: 'pre',
      resolveId: (source) => (source.includes('projectsContent.js') ? path.resolve(import.meta.dirname, 'fixtures/emptyProjectsContent.js') : null),
    }],
    server: { middlewareMode: true, hmr: false, ws: false },
    logLevel: 'error',
  })
  ;({ ProjectsPage } = await viteServer.ssrLoadModule('/src/pages/ProjectsPage.jsx'))
})

after(async () => {
  await viteServer?.close()
})

function createTestProject(overrides = {}) {
  const slug = overrides.slug ?? 'test-fixture'
  return {
    id: slug,
    slug,
    title: 'Test fixture only',
    description: 'Temporary test data; not portfolio content.',
    features: [],
    technologies: [],
    gallery: [],
    links: [],
    approved: true,
    published: true,
    ...overrides,
  }
}

test('approved and published project is visible', () => {
  const project = createTestProject()
  assert.deepEqual(getPublishedProjects([project]), [project])
})

test('approved but unpublished project is hidden', () => {
  assert.deepEqual(getPublishedProjects([createTestProject({ published: false })]), [])
})

test('published but unapproved project is hidden', () => {
  assert.deepEqual(getPublishedProjects([createTestProject({ approved: false })]), [])
})

// Since Phase 7d.1, missing gate flags are invalid records and throw instead of being hidden.
test('project missing approval field is rejected', () => {
  const { approved, ...project } = createTestProject()
  assert.equal(approved, true)
  assert.throws(() => getPublishedProjects([project]), /approved must be a boolean/)
})

test('project missing publication field is rejected', () => {
  const { published, ...project } = createTestProject()
  assert.equal(published, true)
  assert.throws(() => getPublishedProjects([project]), /published must be a boolean/)
})

test('empty project collection remains empty', () => {
  assert.deepEqual(getPublishedProjects([]), [])
})

test('ProjectsPage renders the existing empty state and no project cards', () => {
  const markup = renderToStaticMarkup(createElement(ProjectsPage))
  assert.match(markup, /No projects are published here yet\./)
  assert.doesNotMatch(markup, /class="project-card"/)
})

test('mixed collection returns only projects with both gates set to true', () => {
  const eligible = createTestProject({ slug: 'eligible' })
  const approvedOnly = createTestProject({ slug: 'approved-only', published: false })
  const publishedOnly = createTestProject({ slug: 'published-only', approved: false })
  const neither = createTestProject({ slug: 'neither', approved: false, published: false })

  assert.deepEqual(
    getPublishedProjects([eligible, approvedOnly, publishedOnly, neither]),
    [eligible],
  )
})
