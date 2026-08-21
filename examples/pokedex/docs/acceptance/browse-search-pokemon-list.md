# Acceptance: Browse & Search Pokemon List

**Spec:** `docs/specs/browse-search-pokemon-list.md` (tagged `ready-for-agent`)
**Gherkin:** `docs/gherkin/browse-search-pokemon-list.feature`
**Acceptance script:** `tests/e2e/browse-search.spec.ts` — a Playwright suite mapping each Gherkin scenario to a `test()` (Scenario Outline → one test per Examples row), driving the browser through the user's outer interface with web-first assertions.

## Approach

The SUT is a web app (React/TS + React Router + Vite). Acceptance runs at the browser DOM seam via Playwright, per the test-pyramid decision and `.agents/skills/acceptance/references/playwright-acceptance.md`. Each `Given`/`When`/`Then` maps to setup/interaction/assertion inside one Playwright test; a scenario passes only when every assertion holds without raising.

Run: `npm run test:e2e` (chromium, firefox, webkit).

## Scenario-to-test mapping

| # | Gherkin scenario (tag) | E2E test | Result |
|---|---|---|---|
| 1 | First page shows 20 Pokemon sorted by dex # (@browse-first-page) | "First page shows 20 Pokemon..." | PASS |
| 2 | Navigate to the second page (@browse-next) | "Navigate to the second page" | PASS |
| 3 | Navigate back to the first page (@browse-prev) | "Navigate back to the first page" | PASS |
| 4 | Current page is reflected in the URL (@url-pagination) | "Current page is reflected in the URL" | PASS |
| 5 | Current search is reflected in the URL (@url-search) | "Current search is reflected in the URL" | PASS |
| 6 | Search by exact name "Pikachu" (@exact) | "Exact name search Pikachu" | PASS |
| 7 | Search by exact name "pikachu" (@exact) | "Exact name search pikachu" | PASS |
| 8 | Search by exact name "DITTO" (@exact) | "Exact name search DITTO" | PASS |
| 9 | Partial "pi" returns matches sorted by dex # incl. Pichu (@partial-pikachu) | "Partial search returns matching Pokemon..." | PASS |
| 10 | Search "xyzzy" → no results (@no-results) | "Search with no matches shows an empty state" | PASS |
| 11 | New search resets page to 1 (@reset-page) | "New search resets to page 1" | PASS |
| 12 | Results show name, number, sprite (@results-format) | "Search results show name, number, and sprite" | PASS |
| 13 | All Pokemon visible regardless of seen state (@all-visible) | "Search returns all Pokemon..." | PASS |
| 14 | HTML in query rendered as text (@xss) | "Search query containing HTML..." | PASS |
| 15 | Invalid page "abc" → page 1 (@invalid-page) | "Invalid page parameter abc..." | PASS |
| 16 | Invalid page "0" → page 1 (@invalid-page) | "Invalid page parameter 0..." | PASS |
| 17 | Invalid page "-5" → page 1 (@invalid-page) | "Invalid page parameter -5..." | PASS |
| 18 | Oversized page 9999 → no crash (@oversized-page) | "Oversized page parameter does not crash" | PASS |
| 19 | Sprites from trusted HTTPS CDN (@sprite-cdn) | "Sprite images only load from trusted HTTPS..." | PASS |

## Results

**57 passed, 0 failed** (19 scenarios × 3 browsers: chromium, firefox, webkit).

## Notes

- The Gherkin `@partial-pikachu` scenario originally used `"pika"` as the partial query, but `"pika"` is only a substring of "pikachu" — it does not match "pichu". Per the QA spec (E3) and the grilling resolution, the example was revised to `"pi"` which matches both Pikachu (#25) and Pichu (#172) sorted by dex number. The Gherkin and E2E test both now use `"pi"` with an explicit Pichu assertion.
