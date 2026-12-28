import { test, expect } from '@playwright/test'
import projects from '../src/data/projects.json' with { type: 'json' }

const categories = [
  ['All', projects.length],
  ['Illustrations', projects.filter((project) => project.category === 'illustrations').length],
  ['Character Illustrations', projects.filter((project) => project.category === 'character-illustrations').length],
  ["Children's Book Illustrations", projects.filter((project) => project.category === 'childrens-book-illustrations').length],
  ['Poster Designs', projects.filter((project) => project.category === 'poster-designs').length],
  ['Social Media Post Designs', projects.filter((project) => project.category === 'social-media-post-design').length],
]

const slugify = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

const routes = [
  '/',
  '/about',
  '/portfolio',
  '/services',
  '/contact',
  ...['illustrations', 'character-illustrations', 'childrens-book-illustrations', 'poster-designs', 'social-media-post-design'].map((slug) => `/services/${slug}`),
  ...projects.map(({ title }) => `/portfolio/${slugify(title)}`),
]

const assertNoHorizontalOverflow = async (page) => {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1 || document.body.scrollWidth > window.innerWidth + 1)
  expect(overflow).toBe(false)
}

test.describe('route and runtime smoke coverage', () => {
  for (const route of routes) {
    test(`loads ${route} without browser errors`, async ({ page }) => {
      const consoleErrors = []
      const consoleWarnings = []
      const pageErrors = []
      page.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(message.text()) })
      page.on('console', (message) => { if (message.type() === 'warning') consoleWarnings.push(message.text()) })
      page.on('pageerror', (error) => pageErrors.push(error.message))
      await page.goto(route, { waitUntil: 'domcontentloaded' })
      await expect(page.locator('main')).toBeVisible()
      await page.waitForTimeout(250)
      await assertNoHorizontalOverflow(page)
      expect(consoleErrors, consoleErrors.join('\n')).toEqual([])
      expect(consoleWarnings, consoleWarnings.join('\n')).toEqual([])
      expect(pageErrors, pageErrors.join('\n')).toEqual([])
    })
  }
})
test.describe('mobile navigation', () => {
  test.use({ viewport: { width: 390, height: 844 } })
  test('opens, closes by link and closes with Escape', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' })
    const menu = page.getByRole('button', { name: 'Open navigation' })
    await menu.click()
    await expect(page.locator('#mobile-navigation')).toBeVisible()
    const openMenu = page.locator('button[aria-controls="mobile-navigation"]')
    await expect(openMenu).toHaveAttribute('aria-expanded', 'true')
    await page.keyboard.press('Escape')
    await expect(page.locator('#mobile-navigation')).toHaveCount(0)
    await menu.click()
    await page.getByRole('link', { name: 'About' }).last().click()
    await expect(page).toHaveURL(/\/about$/)
  })
})

test.describe('homepage featured project layout', () => {
  for (const [name, width] of [
    ['small mobile', 320],
    ['mobile', 375],
    ['mobile wide', 390],
    ['tablet', 768],
    ['desktop', 1024],
    ['large desktop', 1440],
  ]) {
    test(`${name} keeps four featured projects responsive`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/', { waitUntil: 'domcontentloaded' })
      const section = page.locator('.home-services')
      const cards = section.locator('.home-featured-project')
      await expect(cards).toHaveCount(4)
      const layout = await section.locator('.home-featured-projects').evaluate((element) => ({
        columns: getComputedStyle(element).gridTemplateColumns.split(' ').length,
        widths: [...element.querySelectorAll('.home-featured-project')].map((card) => card.getBoundingClientRect().width),
        imageObjectFit: getComputedStyle(element.querySelector('.home-featured-project-image img')).objectFit,
        imageHeights: [...element.querySelectorAll('.home-featured-project-image')].map((image) => image.getBoundingClientRect().height),
      }))
      expect(layout.columns).toBe(width >= 1024 ? 4 : 2)
      expect(Math.max(...layout.widths) - Math.min(...layout.widths)).toBeLessThan(1)
      expect(Math.max(...layout.imageHeights) - Math.min(...layout.imageHeights)).toBeLessThan(1)
      expect(layout.imageObjectFit).toBe('contain')
      await expect(section.getByRole('link', { name: /See more/ })).toHaveAttribute('href', '/portfolio')
      await assertNoHorizontalOverflow(page)
    })
  }
})

test.describe('portfolio filters and artwork viewer', () => {
  test('shows the expected project count for every category', async ({ page }) => {
    await page.goto('/portfolio', { waitUntil: 'domcontentloaded' })
    for (const [label, expectedCount] of categories) {
      await page.getByRole('tab', { name: label, exact: true }).click()
      await expect(page.locator('.portfolio-carousel-card:not([aria-hidden="true"])')).toHaveCount(expectedCount)
    }
  })

  test('opens every artwork with its image and description', async ({ page }) => {
    test.setTimeout(120_000)
    await page.goto('/portfolio', { waitUntil: 'domcontentloaded' })
    await page.getByRole('button', { name: 'Pause automatic project slider' }).click()
    const cards = page.locator('.portfolio-carousel-card:not([aria-hidden="true"])')
    for (let index = 0; index < projects.length; index += 1) {
      const project = projects[index]
      await cards.nth(index).click({ force: true })
      const dialog = page.getByRole('dialog')
      await expect(dialog).toBeVisible()
      await expect(dialog.getByRole('heading', { name: project.title })).toBeVisible()
      await expect(dialog.locator('#artwork-lightbox-description')).toContainText(project.description)
      const image = dialog.locator('.artwork-lightbox-media img')
      await expect(image).toHaveJSProperty('complete', true)
      expect(await image.evaluate((element) => element.naturalWidth)).toBeGreaterThan(0)
      await expect(dialog.getByRole('button', { name: 'Close artwork preview' })).toBeVisible()
      await dialog.getByRole('button', { name: 'Close artwork preview' }).click()
      await expect(dialog).toHaveCount(0)
    }
  })

  test('supports navigation, zoom and mobile-safe artwork scrolling', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/portfolio', { waitUntil: 'domcontentloaded' })
    await page.locator('.portfolio-carousel-card:not([aria-hidden="true"])').first().click({ force: true })
    const dialog = page.getByRole('dialog')
    const media = dialog.locator('.artwork-lightbox-media')
    const image = media.locator('img')
    await expect(dialog.getByRole('button', { name: 'Previous artwork' })).toBeDisabled()
    await expect(dialog.getByRole('button', { name: 'Next artwork' })).toBeEnabled()
    const firstTitle = await dialog.locator('h2').textContent()
    await dialog.getByRole('button', { name: 'Next artwork' }).click()
    await expect(dialog.locator('h2')).not.toHaveText(firstTitle)
    await media.dblclick()
    await expect(image).toHaveAttribute('style', /scale\(2\)/)
    await media.dblclick()
    await expect(image).toHaveAttribute('style', /scale\(1\)/)
    expect(await media.evaluate((element) => getComputedStyle(element).touchAction)).toBe('pan-y')
    const content = dialog.locator('.artwork-lightbox-content')
    const scrollBefore = await content.evaluate((element) => element.scrollTop)
    const scrollAfter = await content.evaluate((element) => { element.scrollTop = Math.min(400, element.scrollHeight); return element.scrollTop })
    expect(scrollAfter).toBeGreaterThan(scrollBefore)
    await page.getByRole('button', { name: 'Close artwork preview' }).click()
  })
})

test.describe('small category card sizing', () => {
  for (const [name, width] of [
    ['small mobile', 320],
    ['mobile', 375],
    ['mobile wide', 390],
    ['tablet', 768],
    ['desktop', 1024],
    ['large desktop', 1440],
    ['ultra-wide desktop', 1920],
  ]) {
    test(`${name} keeps two-project cards at standard size`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      for (const [route, filter] of [['/portfolio', "Children's Book Illustrations"], ['/services/childrens-book-illustrations', null], ['/services/social-media-post-design', null]]) {
        await page.goto(route, { waitUntil: 'domcontentloaded' })
        if (filter) await page.getByRole('tab', { name: filter, exact: true }).click()
        const carousel = page.locator(route === '/portfolio' ? '.portfolio-carousel' : '.service-related-projects .portfolio-carousel')
        const cards = carousel.locator('.portfolio-carousel-card:not([aria-hidden="true"])')
        await expect(cards).toHaveCount(route === '/services/social-media-post-design' ? 2 : 2)
        const sizing = await carousel.locator('.portfolio-carousel-viewport').evaluate((viewport) => {
          const card = viewport.querySelector('.portfolio-carousel-card')
          const gap = Number.parseFloat(getComputedStyle(viewport.querySelector('.portfolio-carousel-track')).gap) || 0
          return { cardWidth: card.getBoundingClientRect().width, viewportWidth: viewport.getBoundingClientRect().width, gap }
        })
        const maxWidth = width >= 1024 ? 260 : width >= 768 ? 200 : 140
        expect(sizing.cardWidth).toBeLessThanOrEqual(maxWidth + 1)
        expect(sizing.cardWidth).toBeLessThan(sizing.viewportWidth / 2 - sizing.gap / 2 + 1)
        await assertNoHorizontalOverflow(page)
      }
    })
  }
})

test.describe('service detail related projects', () => {
  for (const [slug, category, label, serviceLabel = label] of [
    ['illustrations', 'illustrations', 'Illustrations'],
    ['character-illustrations', 'character-illustrations', 'Character Illustrations'],
    ['childrens-book-illustrations', 'childrens-book-illustrations', "Children's Book Illustrations"],
    ['poster-designs', 'poster-designs', 'Poster Designs'],
    ['social-media-post-design', 'social-media-post-design', 'Social Media Post Designs', 'Social Media Post Design'],
  ]) {
    test(`${label} detail page shows only related projects`, async ({ page }) => {
      const expectedProjects = projects.filter((project) => project.category === category)
      await page.goto(`/services/${slug}`, { waitUntil: 'domcontentloaded' })
      const related = page.locator('.service-related-projects')
      await expect(related).toBeVisible()
      await expect(related.getByRole('heading', { name: 'Related Projects.' })).toBeVisible()
      const cards = related.locator('.portfolio-carousel-card:not([aria-hidden="true"])')
      await expect(cards).toHaveCount(expectedProjects.length)
      await expect(related.locator('.portfolio-carousel')).toHaveAttribute('aria-label', `Related ${serviceLabel} projects`)
      for (let index = 0; index < expectedProjects.length; index += 1) {
        await expect(cards.nth(index)).toHaveAttribute('href', `/portfolio/${slugify(expectedProjects[index].title)}`)
        await expect(cards.nth(index).locator('.editorial-project-meta span')).toHaveText(label)
      }
      await cards.first().click({ force: true })
      await expect(page.getByRole('dialog')).toBeVisible()
      await expect(page.getByRole('dialog').getByRole('heading', { name: expectedProjects[0].title })).toBeVisible()
      await page.getByRole('button', { name: 'Close artwork preview' }).click()
      await assertNoHorizontalOverflow(page)
    })
  }
})

test.describe('shared slider motion contracts', () => {
  for (const [name, width] of [['mobile', 375], ['mobile wide', 390], ['tablet', 768], ['desktop', 1024]]) {
    test(`${name} track visibly moves over five seconds`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/portfolio', { waitUntil: 'domcontentloaded' })
      const viewport = page.locator('.portfolio-carousel-viewport')
      await viewport.scrollIntoViewIfNeeded()
      const track = page.locator('.portfolio-carousel-track')
      const start = await track.evaluate((element) => element.getBoundingClientRect().left)
      await page.waitForTimeout(5000)
      const end = await track.evaluate((element) => element.getBoundingClientRect().left)
      expect(end - start).toBeLessThan(-240)
    })
  }

  for (const [name, width] of [['mobile', 375], ['tablet', 768], ['desktop', 1024], ['large desktop', 1440]]) {
    test(`${name} autoplay works with two-project categories`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/services/childrens-book-illustrations', { waitUntil: 'domcontentloaded' })
      const carousel = page.locator('.service-related-projects .portfolio-carousel')
      const track = carousel.locator('.portfolio-carousel-track')
      const initial = await track.getAttribute('style')
      await page.waitForTimeout(700)
      expect(await track.getAttribute('style')).not.toBe(initial)
      expect(await carousel.locator('.portfolio-carousel-card[aria-hidden="true"]').count()).toBeGreaterThan(0)
      await assertNoHorizontalOverflow(page)
    })
  }

  test('touch pointer entry does not create a sticky hover pause', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/services/childrens-book-illustrations', { waitUntil: 'domcontentloaded' })
    const carousel = page.locator('.service-related-projects .portfolio-carousel')
    const viewport = carousel.locator('.portfolio-carousel-viewport')
    const track = carousel.locator('.portfolio-carousel-track')
    await viewport.dispatchEvent('pointerenter', { pointerType: 'touch', pointerId: 1 })
    const initial = await track.getAttribute('style')
    await page.waitForTimeout(700)
    expect(await track.getAttribute('style')).not.toBe(initial)
  })

  test('starts flowing immediately, pauses on hover and resumes after leaving', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto('/services/illustrations', { waitUntil: 'domcontentloaded' })
    const carousel = page.locator('.service-related-projects .portfolio-carousel')
    const viewport = carousel.locator('.portfolio-carousel-viewport')
    const track = carousel.locator('.portfolio-carousel-track')
    await viewport.scrollIntoViewIfNeeded()
    const initial = await track.getAttribute('style')
    await page.waitForTimeout(700)
    const flowing = await track.getAttribute('style')
    expect(flowing).not.toBe(initial)
    const box = await viewport.boundingBox()
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    const paused = await track.getAttribute('style')
    await page.waitForTimeout(500)
    await expect(track).toHaveAttribute('style', paused)
    await page.mouse.move(4, 4)
    await page.waitForTimeout(700)
    expect(await track.getAttribute('style')).not.toBe(paused)
  })

  test('uses equal image display heights for every visible related card', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto('/services/poster-designs', { waitUntil: 'domcontentloaded' })
    const heights = await page.locator('.service-related-projects .portfolio-carousel-card:not([aria-hidden="true"]) .editorial-project-image').evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().height))
    expect(Math.max(...heights) - Math.min(...heights)).toBeLessThan(1)
  })
})

test.describe('contact enquiry', () => {
  test('validates required fields and generates a WhatsApp enquiry with Other', async ({ page }) => {
    await page.goto('/contact', { waitUntil: 'domcontentloaded' })
    await page.getByRole('button', { name: 'Continue to WhatsApp' }).click()
    await expect(page.getByRole('alert')).toContainText('complete your name')
    await page.getByLabel('Full Name').fill('QA Visitor')
    await page.getByLabel('Phone Number').fill('0712345678')
    await page.getByLabel('Project Details').fill('Regression test enquiry')
    await page.getByRole('checkbox', { name: 'Other' }).check()
    const popupPromise = page.waitForEvent('popup')
    await page.getByRole('button', { name: 'Continue to WhatsApp' }).click()
    const popup = await popupPromise
    expect(popup.url()).toMatch(/(?:wa\.me|api\.whatsapp\.com).*94781978553/)
    expect(decodeURIComponent(popup.url())).toContain('Other')
    await popup.close()
  })
})

test.describe('responsive layout contracts', () => {
  for (const [name, viewport] of [
    ['mobile', { width: 320, height: 844 }],
    ['tablet', { width: 768, height: 1024 }],
    ['desktop', { width: 1280, height: 900 }],
    ['large desktop', { width: 1440, height: 900 }],
  ]) {
    test(`${name} portfolio grid responds without overflow`, async ({ page }) => {
      await page.setViewportSize(viewport)
      await page.goto('/portfolio', { waitUntil: 'domcontentloaded' })
      const carousel = page.locator('.portfolio-carousel')
      const carouselViewport = page.locator('.portfolio-carousel-viewport')
      await expect(carousel).toBeVisible()
      const layout = await carouselViewport.evaluate((element) => {
        const card = element.querySelector('.portfolio-carousel-card')
        const viewportBox = element.getBoundingClientRect()
        const gap = Number.parseFloat(getComputedStyle(element.querySelector('.portfolio-carousel-track')).gap) || 0
        return { cardWidth: card.getBoundingClientRect().width, configuredVisible: Number.parseInt(getComputedStyle(element).getPropertyValue('--carousel-visible'), 10), expectedCardWidth: (viewportBox.width - gap * (Number.parseInt(getComputedStyle(element).getPropertyValue('--carousel-visible'), 10) - 1)) / Number.parseInt(getComputedStyle(element).getPropertyValue('--carousel-visible'), 10), width: document.documentElement.clientWidth }
      })
      const expectedForViewport = layout.width >= 1024 ? 5 : layout.width >= 768 ? 4 : 3
      expect(layout.configuredVisible).toBe(expectedForViewport)
      expect(Math.abs(layout.cardWidth - layout.expectedCardWidth)).toBeLessThan(2)
      await assertNoHorizontalOverflow(page)
    })
  }
})
