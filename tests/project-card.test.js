import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

let viteServer
let ProjectCard

before(async () => {
  viteServer = await createServer({
    configFile: 'vite.config.js',
    server: { middlewareMode: true, hmr: false, ws: false },
    logLevel: 'error',
  })
  ;({ ProjectCard } = await viteServer.ssrLoadModule('/src/components/ProjectCard.jsx'))
})

after(async () => {
  await viteServer?.close()
})

// Temporary test data only; not portfolio content.
const baseProject = {
  id: 'card-fixture', slug: 'card-fixture', title: 'Card fixture', description: 'Fixture summary.',
  approved: true, published: true, features: [], technologies: [], gallery: [], links: [],
}
const render = (overrides = {}) => renderToStaticMarkup(createElement(ProjectCard, { project: { ...baseProject, ...overrides } }))
const images = (markup) => [...markup.matchAll(/<img [^>]*>/g)].map(([tag]) => tag)

test('uses the first resolvable screenshot and its alt text as the card image', () => {
  const markup = render({
    gallery: [
      { src: 'src/assets/illustrations/api-layers.svg', alt: 'Architecture diagram', category: 'architecture' },
      { src: 'src/assets/no-such-file.png', alt: 'Missing screenshot', category: 'screenshot' },
      { src: '/favicon.svg', alt: 'Fixture screenshot', category: 'screenshot' },
      { src: 'src/assets/illustrations/data-modules.svg', alt: 'Later screenshot', category: 'screenshot' },
    ],
  })
  const tags = images(markup)
  assert.equal(tags.length, 1)
  assert.match(tags[0], /src="\/favicon\.svg"/)
  assert.match(tags[0], /alt="Fixture screenshot"/)
  assert.match(markup, /class="project-card__media"/)
})

test('resolves bundled src/assets screenshots to a Vite URL instead of the raw path', () => {
  const [tag] = images(render({ gallery: [{ src: 'src/assets/illustrations/data-modules.svg', alt: 'Bundled screenshot', category: 'screenshot' }] }))
  assert.ok(tag, 'expected a card image')
  assert.doesNotMatch(tag, /src="src\/assets\//)
  assert.match(tag, /alt="Bundled screenshot"/)
})

test('omits the media block when there is no usable screenshot', () => {
  for (const gallery of [undefined, [], [{ src: 'src/assets/illustrations/api-layers.svg', alt: 'Diagram', category: 'architecture' }], [{ src: 'src/assets/no-such-file.png', alt: 'Missing', category: 'screenshot' }]]) {
    const markup = render({ gallery })
    assert.equal(images(markup).length, 0)
    assert.doesNotMatch(markup, /project-card__media/)
  }
})

test('uses an h2 title by default and the requested level when given', () => {
  assert.match(render(), /<h2 class="project-card__title">Card fixture<\/h2>/)
  const markup = renderToStaticMarkup(createElement(ProjectCard, { project: baseProject, headingLevel: 3 }))
  assert.match(markup, /<h3 class="project-card__title">Card fixture<\/h3>/)
})

test('renders developmentStatus when present and omits it otherwise', () => {
  assert.match(render({ developmentStatus: 'In progress' }), /<p class="project-card__status">In progress<\/p>/)
  assert.doesNotMatch(render(), /project-card__status/)
})

test('ignores legacy image, imageAlt, and status fields', () => {
  const markup = render({ image: '/favicon.svg', imageAlt: 'Legacy image', status: 'Legacy status' })
  assert.equal(images(markup).length, 0)
  assert.doesNotMatch(markup, /Legacy status/)
})
