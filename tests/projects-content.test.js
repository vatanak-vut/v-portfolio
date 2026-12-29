import assert from 'node:assert/strict'
import { mkdir, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { after, before, test } from 'node:test'
import { assertValidProjects, findPublishedProject, getPublishedProjects, projects as productionProjects, validateProjects } from '../src/data/projectsContent.js'
import { validateGalleryAsset, validateProjectAssets } from '../scripts/validate-project-assets.js'

const valid = {
  id: 'fixture-valid', slug: 'fixture-valid', title: 'Fixture project', description: 'Fixture summary.',
  approved: true, published: true, overview: 'Overview.', problem: 'Problem.', solution: 'Solution.',
  features: ['Feature'], implementation: 'Implementation.', architecture: 'Architecture.',
  decisions: [{ title: 'Decision', rationale: 'Reason.' }], technologies: ['Java'],
  gallery: [{ src: 'src/assets/illustrations/api-layers.svg', alt: 'Layered API diagram', category: 'architecture' }],
  links: [{ type: 'repository', label: 'Repository', href: 'https://example.com/repo' }],
  developmentStatus: 'Complete', timeline: { start: '2025-01-01', end: '2025-02-01' },
}
const optional = { id: 'fixture-optional', slug: 'fixture-optional', title: 'Optional sections', description: 'Summary.', approved: true, published: true, features: [], technologies: [], gallery: [], links: [] }
const invalid = (project) => validateProjects([project]).length > 0

test('accepts complete records and records without optional fields', () => {
  assert.deepEqual(validateProjects([valid, optional]), [])
  assert.equal(getPublishedProjects([valid, optional]).length, 2)
})

test('reports duplicate IDs and slugs', () => {
  assert.match(validateProjects([valid, { ...valid, id: 'other' }]).join(' '), /duplicate slug/)
  assert.match(validateProjects([valid, { ...valid, slug: 'other' }]).join(' '), /duplicate id/)
  const unpublished = { ...valid, published: false }
  const unapproved = { ...valid, id: 'unapproved', approved: false }
  assert.match(validateProjects([unpublished, unapproved]).join(' '), /duplicate slug/)
})

test('accepts canonical published project slugs', () => {
  for (const slug of ['seatbook-pro', 'java-api-project', '2026-backend', 'a', '7']) {
    assert.deepEqual(validateProjects([{ ...valid, slug }]), [], slug)
  }
})

test('rejects noncanonical published project slugs', () => {
  for (const slug of [
    '.', '..', '', ' ', 'a b', 'a\n', 'A', 'java--api', '-java', 'java-', 'java/api', 'java\\api',
    '%2e', '%2e%2e', 'java%2Dapi', 'caf\u00e9', 'java_api', undefined, 7,
  ]) {
    assert.match(validateProjects([{ ...valid, slug }]).join(' '), /slug must use lowercase ASCII/, JSON.stringify(slug))
  }
})

test('validates flags and required fields for published records', () => {
  assert.ok(invalid({ ...valid, approved: 'true' }))
  assert.ok(invalid({ ...valid, published: undefined }))
  assert.ok(invalid({ ...valid, id: '', title: undefined, description: '' }))
  assert.throws(() => getPublishedProjects([{ ...valid, title: '' }]), /title must be a non-empty string/)
})

test('validates optional types, arrays, decisions, gallery metadata, and HTTPS links', () => {
  assert.ok(invalid({ ...valid, features: [''] }))
  assert.ok(invalid({ ...valid, decisions: [{ title: 'Only title' }] }))
  assert.ok(invalid({ ...valid, gallery: [{ src: 'src/assets/x.svg', alt: '', category: 'other' }] }))
  assert.ok(invalid({ ...valid, links: [{ type: 'demo', label: 'Demo', href: 'http://example.com' }] }))
})

test('accepts absolute HTTPS project links without rewriting their hrefs', () => {
  const hrefs = [
    'https://example.com',
    'https://example.com/encoded%5Csegment',
    'HTTPS://Sub-Domain.Example.com:8443/repo%20name?q=a%2Fb#readme',
    'https://example.com./repo',
    'https://localhost:8443/demo',
    'https://192.0.2.1/demo',
    'https://[2001:db8::1]:8443/demo',
    'https://b\u00fccher.example/demo',
  ]
  const pageUrl = 'https://portfolio.example/projects/fixture-valid'

  for (const href of hrefs) {
    const project = { ...valid, links: [{ type: 'repository', label: 'Repository', href }, { type: 'demo', label: 'Demo', href }] }
    const [published] = getPublishedProjects([project])
    for (const link of published.links) {
      assert.equal(link.href, href)
      assert.equal(new URL(link.href, pageUrl).href, new URL(href).href)
    }
  }
})

test('rejects project links with malformed authorities, invalid hosts, or unsupported protocols', () => {
  for (const href of [
    'https:example.com', 'https:/example.com', 'https:///example.com', 'https://', 'https://?q=example.com',
    'https://\\example.com', 'https://example.com\\@other.example/repo', 'https://example.com/repo\\name',
    'https://ex\tample.com', '/repo', 'repo', '//example.com', 'http://example.com',
    'ftp://example.com/repo', 'https://bad host.test', 'https://example..com', 'https://-bad.example',
    'https://bad-.example', 'https://bad_host.example', 'https://[2001:db8:::1]', 'https://example.com:65536',
  ]) {
    const project = { ...valid, links: [{ type: 'demo', label: 'Demo', href }] }
    assert.match(validateProjects([project]).join(' '), /absolute HTTPS URLs/, JSON.stringify(href))
  }
})

test('accepts existing source and public assets and rejects unsafe or missing files', async () => {
  assert.equal((await validateGalleryAsset('src/assets/illustrations/api-layers.svg')).valid, true)
  assert.equal((await validateGalleryAsset('/favicon.svg')).valid, true)
  for (const src of ['../README.md', 'src/assets/../../README.md', '/../../README.md', 'C:/Windows/file.png', 'https://example.com/a.png', 'src/assets/%2e%2e/README.md', 'src/assets/no-such-file.png']) {
    assert.equal((await validateGalleryAsset(src)).valid, false, src)
  }
  assert.deepEqual(await validateProjectAssets([{ ...valid, gallery: [{ src: 'src/assets/nope.svg' }] }]).then((errors) => errors.length), 1)
})

test('requires strict, calendar-valid, ordered YYYY-MM-DD timeline dates', () => {
  for (const timeline of [
    { start: '0000-01-01', end: '0001-01-01' }, { start: '0001-02-29', end: '0099-01-01' },
    { start: '1900-02-29', end: '1900-03-01' }, { start: '2024-04-31', end: '2024-05-01' },
    { start: '2024-00-01', end: '2024-12-01' }, { start: '2024-01-00', end: '2024-01-01' },
    { start: '10000-01-01', end: '10000-01-02' }, { start: '2024-01-01\n', end: '2024-01-02' },
    { start: '2025-02-29', end: '2025-03-01' }, { start: '2024-2-01', end: '2024-03-01' },
    { start: '2025-02-01T00:00:00Z', end: '2025-03-01' }, { start: '2025-03-01', end: '2025-02-01' },
  ]) assert.ok(invalid({ ...valid, timeline }))
  for (const timeline of [
    { start: '0001-01-01', end: '0099-12-31' },
    { start: '0004-02-29', end: '0096-02-29' },
    { start: '2000-02-29', end: '2024-02-29' },
    { start: '2025-01-01', end: '9999-12-31' },
  ]) assert.deepEqual(validateProjects([{ ...valid, timeline }]), [], JSON.stringify(timeline))
})

test('unpublished and unapproved records are never publicly returned', () => {
  const hidden = [{ ...valid, published: false }, { ...valid, id: 'unapproved', slug: 'unapproved', approved: false }]
  assert.deepEqual(assertValidProjects(hidden), hidden)
  assert.deepEqual(getPublishedProjects(hidden), [])
  assert.equal(findPublishedProject('fixture-valid', hidden), undefined)
})

test('production project collection passes schema and asset validation', async () => {
  assert.deepEqual(validateProjects(productionProjects), [])
  assert.deepEqual(await validateProjectAssets(productionProjects), [])
  assert.deepEqual(getPublishedProjects(productionProjects).map(({ slug }) => slug), ['room-booking-api'], 'only owner-approved projects are published')
})

// Isolated temporary repository root for filesystem edge cases; never touches real assets.
let fixtureRoot
let outsideRoot
before(async () => {
  fixtureRoot = await mkdtemp(path.join(tmpdir(), 'portfolio-assets-'))
  outsideRoot = await mkdtemp(path.join(tmpdir(), 'portfolio-outside-'))
  await mkdir(path.join(fixtureRoot, 'src/assets/Shots/dir.png'), { recursive: true })
  await mkdir(path.join(fixtureRoot, 'public/images'), { recursive: true })
  const files = ['a.svg', 'a.png', 'a.jpg', 'a.jpeg', 'a.webp', 'a.avif', 'a.gif', 'Mixed.png', 'upper.PNG', 'upper.Svg', 'legacy.bmp', 'notes.txt', 'noext']
  for (const name of files) {
    await writeFile(path.join(fixtureRoot, 'src/assets/Shots', name), 'x')
    await writeFile(path.join(fixtureRoot, 'public/images', name), 'x')
  }
  for (const name of ['Two Words.png', 'Café.png', '100%.png', 'literal%20name.png', 'literal%2Fname.png', 'literal%5Cname.png', 'literal%2Ename.png']) {
    await writeFile(path.join(fixtureRoot, 'public/images', name), 'x')
  }
  await writeFile(path.join(outsideRoot, 'secret.png'), 'x')
  // Junctions need no elevated privileges on Windows; elsewhere the type is ignored.
  await symlink(outsideRoot, path.join(fixtureRoot, 'src/assets/escape'), 'junction')
  await symlink(path.join(fixtureRoot, 'src/assets/Shots'), path.join(fixtureRoot, 'src/assets/alias'), 'junction')
})
after(async () => {
  await rm(fixtureRoot, { recursive: true, force: true })
  await rm(outsideRoot, { recursive: true, force: true })
})
const check = (src) => validateGalleryAsset(src, fixtureRoot)

test('accepts every allowed lowercase image extension in source and public paths', async () => {
  for (const ext of ['svg', 'png', 'jpg', 'jpeg', 'webp', 'avif', 'gif']) {
    assert.equal((await check(`src/assets/Shots/a.${ext}`)).valid, true, `src .${ext}`)
    assert.equal((await check(`/images/a.${ext}`)).valid, true, `public .${ext}`)
  }
  assert.equal((await check('src/assets/Shots/Mixed.png')).valid, true, 'exact mixed-case name')
  assert.equal((await check('/images/Mixed.png')).valid, true, 'exact mixed-case public name')
})

test('looks up public URLs with one Vite-style decoding pass', async () => {
  for (const [url, name] of [
    ['/images/Two Words.png', 'Two Words.png'],
    ['/images/Two%20Words.png', 'Two Words.png'],
    ['/images/Caf%C3%A9.png', 'Café.png'],
    ['/images/%61%2Epng', 'a.png'],
    ['/images/100%25.png', '100%.png'],
    ['/images/literal%2520name.png', 'literal%20name.png'],
    ['/images/literal%252Fname.png', 'literal%2Fname.png'],
    ['/images/literal%255Cname.png', 'literal%5Cname.png'],
    ['/images/literal%252Ename.png', 'literal%2Ename.png'],
  ]) {
    const result = await check(url)
    assert.equal(result.valid, true, result.error)
    assert.equal(path.basename(result.path), name, url)
  }
  assert.equal((await check('/images/literal%20name.png')).valid, false)
  assert.equal((await check('/images/%6dixed.png')).valid, false, 'check case after decoding')
  assert.match((await check('/images/%75pper.PNG')).error, /lowercase image extension/)
})

test('rejects malformed encoding, encoded traversal, and encoded separators in public URLs', async () => {
  assert.match((await check('/images/a.\npng')).error, /Invalid gallery asset path/)
  for (const url of ['/images/100%.png', '/images/100%2.png', '/images/%GG.png', '/images/%C3%28.png']) {
    assert.match((await check(url)).error, /Malformed encoding/, url)
  }
  for (const url of [
    '/images/%2e/a.png', '/images/%2E%2e/images/a.png', '/images/.%2e/images/a.png',
    '/images%2fa.png', '/images%5Ca.png', '/images/literal%2Fname.png', '/images/%00a.png',
  ]) assert.match((await check(url)).error, /Unsafe gallery asset path/, url)
})

test('rejects uppercase and unsupported extensions even when the file exists', async () => {
  for (const name of ['upper.PNG', 'upper.Svg', 'legacy.bmp', 'notes.txt', 'noext']) {
    for (const src of [`src/assets/Shots/${name}`, `/images/${name}`]) {
      const result = await check(src)
      assert.equal(result.valid, false, src)
      assert.match(result.error, /lowercase image extension/, src)
    }
  }
})

test('rejects case-mismatched source and public paths', async () => {
  for (const src of ['src/assets/shots/a.png', 'src/assets/Shots/mixed.png', 'src/assets/Shots/MIXED.png', '/Images/a.png', '/images/mixed.png']) {
    assert.equal((await check(src)).valid, false, src)
  }
  // Real repository assets, with wrong casing in a directory or file name.
  for (const src of ['src/assets/Illustrations/api-layers.svg', 'src/assets/illustrations/API-layers.svg', '/Favicon.svg']) {
    assert.equal((await validateGalleryAsset(src)).valid, false, src)
  }
  if (process.platform === 'win32') {
    assert.match((await check('src/assets/shots/a.png')).error, /does not exactly match/)
  }
})

test('rejects symlinks that escape the asset root or alias another path', async () => {
  assert.match((await check('src/assets/escape/secret.png')).error, /resolves outside allowed directory/)
  assert.match((await check('src/assets/alias/a.png')).error, /does not exactly match/)
})

test('rejects directories with image extensions and keeps path-shape checks', async () => {
  assert.match((await check('src/assets/Shots/dir.png')).error, /not a regular file/)
  for (const src of ['src/assets/Shots/../Shots/a.png', 'src/assets//Shots/a.png', 'src/assets/Shots/a.png?x=1', '//cdn.example.com/a.png', 'data:image/png;base64,AA', 'images/a.png', 'src\\assets\\Shots\\a.png']) {
    assert.equal((await check(src)).valid, false, src)
  }
})
