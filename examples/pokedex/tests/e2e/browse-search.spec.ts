import { test, expect } from '@playwright/test'

test.describe('Browse and Search Pokemon List', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.getByTestId('pokemon-list').waitFor()
  })

  test('First page shows 20 Pokemon sorted by national dex number', async ({ page }) => {
    const cards = page.getByTestId('pokemon-card')
    await expect.soft(cards).toHaveCount(20)

    // Check first is Bulbasaur (#1)
    const firstCard = cards.first()
    await expect.soft(firstCard).toContainText('bulbasaur')
    await expect.soft(firstCard).toContainText('#1')

    // Check sorting by dex number (monotonically increasing)
    const numbers = await cards.getByTestId('pokemon-number').allTextContents()
    const dexNumbers = numbers.map((n) => parseInt(n.replace('#', ''), 10))
    for (let i = 1; i < dexNumbers.length; i++) {
      expect.soft(dexNumbers[i]).toBeGreaterThan(dexNumbers[i - 1])
    }
  })

  test('Navigate to the second page', async ({ page }) => {
    await page.getByTestId('page-next').click()
    await expect(page).toHaveURL(/page=2/)
    const cards = page.getByTestId('pokemon-card')
    await expect(cards).toHaveCount(20)

    // Verify first Pokemon on page 2 is #21 (Spearow)
    const firstNumber = await cards.first().getByTestId('pokemon-number').textContent()
    expect(firstNumber?.replace('#', '')).toBe('21')
  })

  test('Navigate back to the first page', async ({ page }) => {
    await page.goto('/?page=2')
    await expect(page).toHaveURL(/page=2/)
    await page.getByTestId('page-first').click()
    await expect(page).not.toHaveURL(/page=/)
    const cards = page.getByTestId('pokemon-card')
    await expect(cards).toHaveCount(20)
    await expect(cards.first()).toContainText('bulbasaur')
    await expect(cards.first()).toContainText('#1')
  })

  test('Current page is reflected in the URL', async ({ page }) => {
    await page.getByTestId('page-next').click()
    await expect(page).toHaveURL(/page=2/)
  })

  test('Current search is reflected in the URL', async ({ page }) => {
    await page.getByTestId('search-input').fill('pikachu')
    await expect(page).toHaveURL(/q=pikachu/)
    const cards = page.getByTestId('pokemon-card')
    await expect(cards).toHaveCount(1)
    await expect(cards.first()).toContainText('pikachu')
  })

  // Scenario Outline: exact name search (case-insensitive)
  for (const [query, name, dex] of [
    ['Pikachu', 'pikachu', '25'],
    ['pikachu', 'pikachu', '25'],
    ['DITTO', 'ditto', '132'],
  ]) {
    test(`Exact name search "${query}" returns one result`, async ({ page }) => {
      await page.getByTestId('search-input').fill(query)
      const cards = page.getByTestId('pokemon-card')
      await expect(cards).toHaveCount(1)
      await expect(cards.first()).toContainText(name)
      await expect(cards.first()).toContainText(`#${dex}`)
    })
  }

  test('Partial search returns matching Pokemon sorted by dex number', async ({ page }) => {
    await page.getByTestId('search-input').fill('pi')
    const cards = page.getByTestId('pokemon-card')
    // "pi" matches multiple Pokemon (Pikachu, Pichu, Pidgey, etc.)
    const count = await cards.count()
    expect.soft(count).toBeGreaterThan(1)

    // Check sorted by dex number (monotonically increasing)
    const numbers = await cards.getByTestId('pokemon-number').allTextContents()
    const dexNumbers = numbers.map((n) => parseInt(n.replace('#', ''), 10))
    for (let i = 1; i < dexNumbers.length; i++) {
      expect.soft(dexNumbers[i]).toBeGreaterThan(dexNumbers[i - 1])
    }

    // Pikachu (#25) and Pichu (#172) are both in the results
    await expect.soft(cards.filter({ hasText: '#25' })).toContainText('pikachu')
    await expect.soft(cards.filter({ hasText: '#172' })).toContainText('pichu')
  })

  test('Search with no matches shows an empty state', async ({ page }) => {
    await page.getByTestId('search-input').fill('xyzzy')
    await expect(page.getByTestId('no-results')).toBeVisible()
    const cards = page.getByTestId('pokemon-card')
    await expect(cards).toHaveCount(0)
  })

  test('New search resets to page 1', async ({ page }) => {
    await page.goto('/?page=3')
    await expect(page).toHaveURL(/page=3/)
    await page.getByTestId('search-input').fill('pikachu')
    await expect(page).toHaveURL(/q=pikachu/)
    await expect(page).not.toHaveURL(/page=3/)
  })

  test('Search results show name, number, and sprite', async ({ page }) => {
    await page.getByTestId('search-input').fill('Pikachu')
    const card = page.getByTestId('pokemon-card').first()
    await expect.soft(card).toContainText('pikachu')
    await expect.soft(card).toContainText('#25')
    await expect.soft(card.getByTestId('pokemon-sprite')).toBeVisible()
  })

  test('Search returns all Pokemon regardless of seen state', async ({ page }) => {
    await page.getByTestId('search-input').fill('Pikachu')
    const cards = page.getByTestId('pokemon-card')
    await expect(cards).toHaveCount(1)
    await expect(cards.first()).toContainText('pikachu')
  })

  test('Search query containing HTML is rendered as text', async ({ page }) => {
    const alerts: string[] = []
    page.on('dialog', (dialog) => {
      alerts.push(dialog.message())
      dialog.dismiss()
    })

    await page.goto('/?q=%3Cscript%3Ealert(1)%3C%2Fscript%3E')
    const input = page.getByTestId('search-input')
    await expect(input).toHaveValue('<script>alert(1)</script>')
    expect(alerts).toEqual([])
  })

  // Scenario Outline: invalid page parameter
  for (const param of ['abc', '0', '-5']) {
    test(`Invalid page parameter "${param}" resets to page 1`, async ({ page }) => {
      await page.goto(`/?page=${param}`)
      // Wait for URL cleanup (invalid page param removed)
      await page.waitForFunction(
        (p) => !window.location.search.includes(`page=${p}`),
        param
      )
      await expect(page).not.toHaveURL(new RegExp(`page=${param}`))
      const cards = page.getByTestId('pokemon-card')
      await expect.soft(cards).toHaveCount(20)
      await expect.soft(cards.first()).toContainText('bulbasaur')
      await expect.soft(cards.first()).toContainText('#1')
    })
  }

  test('Oversized page parameter does not crash', async ({ page }) => {
    await page.goto('/?page=9999')
    // App should not crash — should show last available page
    const cards = page.getByTestId('pokemon-card')
    await page.waitForLoadState('networkidle')
    await expect(cards).toHaveCount(20)
    // Should show last batch (Pokemon #181-200 for 200 seeded Pokemon)
    const firstNumber = await cards.first().getByTestId('pokemon-number').textContent()
    expect(parseInt(firstNumber?.replace('#', '') ?? '0', 10)).toBe(181)
  })

  test('Sprite images only load from trusted HTTPS sources', async ({ page }) => {
    const sprites = page.getByTestId('pokemon-sprite')
    const count = await sprites.count()
    expect.soft(count).toBeGreaterThan(0)

    for (let i = 0; i < count; i++) {
      const src = await sprites.nth(i).getAttribute('src')
      expect.soft(src).toMatch(/^https:\/\/raw\.githubusercontent\.com\//)
      expect.soft(src).not.toMatch(/^data:/)
      expect.soft(src).not.toMatch(/^javascript:/)
    }
  })
})
