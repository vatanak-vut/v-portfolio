import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { resolve } from 'node:path'
import { after, before, test } from 'node:test'
import { chromium } from 'playwright'
import process from 'node:process'

const origin = 'http://127.0.0.1:4179'
let server
let browser

before(async () => {
  server = spawn(process.execPath, [resolve('node_modules/vite/bin/vite.js'), '--config', 'vite.test.config.js', '--host', '127.0.0.1', '--port', '4179', '--strictPort'], { stdio: 'ignore', shell: false })
  for (let attempt = 0; attempt < 50; attempt += 1) {
    try { await fetch(origin); break } catch { await new Promise((resolve) => setTimeout(resolve, 200)) }
  }
  browser = await chromium.launch({ channel: 'msedge', headless: true })
})

after(async () => {
  await browser?.close()
  server?.kill()
})

async function checkRoute(path, expectedHeading, viewport) {
  const page = await browser.newPage({ viewport: { width: viewport, height: 950 } })
  const errors = []
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto(`${origin}${path}`)
  if (path === '/games') await page.waitForURL(`${origin}/projects`)
  await page.getByRole('heading', { name: expectedHeading, level: 1 }).waitFor()
  const result = await page.evaluate(() => ({
    width: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
    headings: [...document.querySelectorAll('h1,h2,h3')].map((el) => `${el.tagName}:${el.innerText}`),
    links: [...document.querySelectorAll('a')].map((el) => ({ name: el.innerText.trim() || el.getAttribute('aria-label'), href: el.getAttribute('href') })),
  }))
  assert.ok(result.width <= result.client, `${path} overflows at ${viewport}px: ${result.width}px`)
  assert.ok(result.links.every((link) => link.name), `${path} contains an unnamed link`)
  assert.deepEqual(errors, [], `${path} browser console errors`)
  if (path === '/projects') {
    await page.keyboard.press('Tab')
    await assert.doesNotReject(() => page.locator(':focus').evaluate((el) => el.tagName))
  }
  await page.close()
  return result
}

for (const width of [390, 768, 1440, 2650]) {
  test(`route matrix and accessibility at ${width}px`, async () => {
    const listing = await checkRoute('/projects', 'Projects', width)
    assert.ok(listing.headings.some((heading) => heading.includes('Fixture Published Project')))
    assert.ok(!listing.headings.some((heading) => heading.includes('Fixture Unpublished Project')))
    assert.ok(!listing.headings.some((heading) => heading.includes('Fixture Unapproved Project')))
    await checkRoute('/games', 'Projects', width)
    await checkRoute('/projects/fixture-published', 'Fixture Published Project', width)
    for (const slug of ['missing', 'fixture-unpublished', 'fixture-unapproved']) await checkRoute(`/projects/${slug}`, 'Page not found', width)
    await checkRoute('/unknown-route', 'Page not found', width)
  })
}
