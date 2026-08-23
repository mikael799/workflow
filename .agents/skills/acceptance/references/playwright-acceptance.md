# Playwright realization for web-SUT acceptance

For a **web app** SUT, tests drive the browser through the user's outer interface. Map each Gherkin `Scenario` to one Playwright `test` rather than a Cucumber step-definition registry: `Given` = navigation/setup, `When` = interaction, `Then` = a web-first assertion. A `Scenario Outline` + `Examples` table becomes one test per row (or a data-driven `test.step`/`test.for(...)`). A scenario passes only when every assertion holds without raising; it fails on the first raised error.

## Style

- **Locators:** use built-in methods (`getByRole`, `getByTestId`, `getByText`) — prefer user-facing attributes over CSS classes.
- **Assertions:** use **web-first, auto-waiting assertions** (`expect(loc).toBeVisible()`), never `expect(await loc.isVisible()).toBe(true)`.
- **Isolation:** start each test with `beforeEach` + `page.goto`.
- **Debugging:** on CI failure, use `trace: 'on-first-retry'` + the trace viewer.
- **Sharding:** split CI runs with `--shard`.

## Worked realization

Feature: `docs/gherkin/browse-items.feature`

```gherkin
Feature: Browse item list
  Scenario: First page shows 20 items
    Given the user is on the home page
    When the user loads the item list
    Then the user sees 20 items
```

```typescript
import { test, expect } from '@playwright/test'

test('First page shows 20 items', async ({ page }) => {
  await page.goto('/')                                   // Given
  const cards = page.getByTestId('item-card')
  await page.getByTestId('item-list').waitFor()          // When: list rendered
  await expect(cards).toHaveCount(20)                    // Then (web-first, auto-waiting)
  await expect(cards.first()).toContainText('first-item')
})
```

Execution: `npx playwright test`. Debug CI failures with `trace: 'on-first-retry'` (set in `playwright.config.ts`) + the trace viewer, and shard with `--shard`.
