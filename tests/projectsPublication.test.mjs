import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import { getPublishedProjects } from '../src/data/projectsContent.js'

let viteServer
let GamesPage

before(async () => {
  viteServer = await createServer({
    configFile: 'vite.config.js',
    server: { middlewareMode: true },
  })
  ;({ GamesPage } = await viteServer.ssrLoadModule('/src/pages/GamesPage.jsx'))
})

after(async () => {
  await viteServer?.close()
})

function createTestProject(overrides = {}) {
  return {
    slug: 'test-fixture',
    title: 'Test fixture only',
    description: 'Temporary test data; not portfolio content.',
    technologies: [],
    image: '/test-fixture.svg',
    imageAlt: 'Test fixture image',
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

test('project missing approval field is hidden', () => {
  const { approved, ...project } = createTestProject()
  assert.equal(approved, true)
  assert.deepEqual(getPublishedProjects([project]), [])
})

test('project missing publication field is hidden', () => {
  const { published, ...project } = createTestProject()
  assert.equal(published, true)
  assert.deepEqual(getPublishedProjects([project]), [])
})

test('empty project collection remains empty', () => {
  assert.deepEqual(getPublishedProjects([]), [])
})

test('GamesPage renders the existing empty state and no project cards', () => {
  const markup = renderToStaticMarkup(createElement(GamesPage))
  assert.match(markup, /No projects are published here yet\./)
  assert.doesNotMatch(markup, /class="project-card"/)
})

test('mixed collection returns only projects with both gates set to true', () => {
  const eligible = createTestProject({ slug: 'eligible' })
  const approvedOnly = createTestProject({ slug: 'approved-only', published: false })
  const publishedOnly = createTestProject({ slug: 'published-only', approved: false })
  const missingApproval = createTestProject({ slug: 'missing-approval' })
  const missingPublication = createTestProject({ slug: 'missing-publication' })
  delete missingApproval.approved
  delete missingPublication.published

  assert.deepEqual(
    getPublishedProjects([eligible, approvedOnly, publishedOnly, missingApproval, missingPublication]),
    [eligible],
  )
})
