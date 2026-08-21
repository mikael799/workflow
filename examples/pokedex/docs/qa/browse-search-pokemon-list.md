# QA Spec: Browse & Search Pokemon List

**Feature:** Browse and Search Pokemon List
**Spec:** `docs/specs/browse-search-pokemon-list.md` (tagged `ready-for-agent`)
**Gherkin:** `docs/gherkin/browse-search-pokemon-list.feature`
**Threat model:** `docs/security/browse-search-pokemon-list-threat-model.md`
**Domain glossary:** `CONTEXT.md`

---

## Feature Summary

**As a** trainer
**I want** to browse all Pokemon page-by-page and search by name
**So that** I can locate a specific Pokemon quickly

The pokedex list is large (1000+ species). A trainer needs to scan it page-by-page (20 per page, sorted by national dex number) and search by name (case-insensitive, partial) to jump to a specific Pokemon. Results show name + number + sprite. A query with no matches shows a "no results" empty state. Both browse and search are sorted by national dex number. Data is served from a local cached dataset seeded from PokeAPI — no live API calls, no "seen/unlocked" gating.

---

## Scope

### In scope

- Browse all Pokemon, 20 per page, discrete pages, sorted by national dex number.
- Navigate between pages (next/previous, direct page selection).
- Search by name: case-insensitive, partial substring match.
- Search results: name + national dex number + sprite, sorted by dex number.
- "No results" empty state when search matches nothing.
- New search resets pagination to page 1.
- Page and search query reflected in the URL (`?q=<query>&page=<n>`).
- Sprite images lazy-loaded with placeholders; `alt` = Pokemon species name.
- Security: XSS prevention, page parameter validation, sprite CDN trust.

### Out of scope

- Pokemon detail view (stats, moves, type effectiveness).
- Catching, training, or trainer progression state.
- Evolution-line visualization, type-effectiveness, shiny tracking.
- Authentication or user accounts.
- Backend API (data is a local seeded dataset; no live API calls in the app this slice).
- Offline-first PWA, list virtualization.
- Responsive/mobile layout (deferred; desktop-first).
- Regional-form disambiguation (punning — see discovery map Fog).

---

## Discovery (Example Mapping)

### Rules

| # | Rule | Resolution |
|---|------|------------|
| R1 | Browse shows 20 Pokemon per page, discrete pages | Resolved (grilled) |
| R2 | All lists and results sorted by national dex number | Resolved (grilled) |
| R3 | Search = name only, case-insensitive, partial match | Resolved (grilled) |
| R4 | New search resets pagination to page 1 | Resolved (grilled) |
| R5 | No "seen/unlocked" gating; all Pokemon visible | Resolved (grilled) |
| R6 | Page and search reflected in URL for shareability | Resolved (spec) |
| R7 | Sprite URLs from local dataset point to `raw.githubusercontent.com` | Resolved (research ADR-0001) |
| R8 | Search query rendered as text only (never HTML) | Resolved (threat-model T1) |
| R9 | Page parameter must be a positive integer ≥ 1; invalid values fall back to 1 | Resolved (threat-model T2) |

### Examples

| # | Example | Source |
|---|---------|--------|
| E1 | `Pikachu` → exact match, Pikachu (#25) | Grilled |
| E2 | `pikachu` → same result (case-insensitive) | Grilled |
| E3 | `pi` → multiple matches sorted by dex # (includes Pikachu #25, Pichu #172, Pidgey #16, etc.) | Grilled (updated from `pika` to `pi` to satisfy substring matching) |
| E4 | `xyzzy` → "no results" empty state | Grilled |
| E5 | Page 1 → Pokemon #1–20; Page 2 → #21–40 | Spec |
| E6 | `?page=abc` → falls back to page 1 | Threat-model T2 |
| E7 | `?page=0` / `?page=-5` → falls back to page 1 | Threat-model T2 |
| E8 | `?page=9999` → empty state, no crash | Threat-model T5 |

### Questions

- **Q: Does "pi" partial search return both Pikachu (#25) and Pichu (#172)?**
  - **Resolution (grilled):** Yes — "pi" is a substring of both "pikachu" and "pichu", so case-insensitive substring matching satisfies this. The grilling originally used "pika" as the partial example; since "pika" is not a substring of "pichu", the example was revised to "pi" (which matches both). The search matcher uses standard case-insensitive substring matching, which also matches Pidgey (#16), Pidgeotto (#17), Pidgeot (#18), Vulpix (#37), and Rapidash (#78) in the seeded dataset.

- **Q: What data format does the seed dataset use?**
  - **Resolution (ADR-0001 / research):** Each entry has `{ id, name, types, sprite }` where `id` = national dex number, `name` = lowercase species name from PokeAPI, `sprite` = `sprites.front_default` URL (points at `raw.githubusercontent.com`).

No unresolved questions remain.

---

## Acceptance Criteria (mapped to Gherkin)

| Gherkin scenario ID | Acceptance criterion |
|---------------------|---------------------|
| @browse-first-page | Page 1 shows 20 Pokemon, sorted by dex #, starting at Bulbasaur (#1) |
| @browse-next | Page 2 shows the next 20 Pokemon, sorted by dex # |
| @browse-prev | Navigating from page 2 to page 1 shows the first 20 again |
| @url-pagination | Navigating to a page updates the URL `?page=<n>` |
| @url-search | Entering a search updates the URL `?q=<query>` |
| @exact (Examples) | Exact name search is case-insensitive (Pikachu/pikachu/DITTO all match) |
| @partial-pikachu | Partial "pi" returns multiple matches sorted by dex #, including Pikachu #25 |
| @no-results | Search with no matches shows "no results" message and 0 Pokemon |
| @reset-page | New search resets page to 1 (URL no longer shows the old page) |
| @results-format | Search result items show name, dex number, and sprite |
| @all-visible | All Pokemon are searchable; no seen/unlocked gating |
| @xss | Search query with `<script>` tags is rendered as text, not executed |
| @invalid-page (Examples) | Invalid `?page=` values (abc, 0, -5) fall back to page 1 |
| @oversized-page | `?page=9999` does not crash; shows empty or last page |
| @sprite-cdn | Sprite URLs are HTTPS from `raw.githubusercontent.com` only; no data:/javascript: URLs |

---

## Edge Cases

| Category | Edge case | Gherkin scenario |
|----------|-----------|-----------------|
| Boundary | Page 1 shows exactly 20 Pokemon | @browse-first-page |
| Boundary | Last page may have < 20 items | @oversized-page tests empty state |
| Error | `?page=abc` (non-numeric) | @invalid-page |
| Error | `?page=0` (zero) | @invalid-page |
| Error | `?page=-5` (negative) | @invalid-page |
| Error | `?page=9999` (oversized) | @oversized-page |
| Input | Search query `<script>alert(1)</script>` | @xss |
| Input | Search `xyzzy` (no matches) | @no-results |
| Input | Search `DITTO` (all caps) | @exact Examples |
| Interesting | Search `pi` matches multiple Pokemon (Pikachu #25, Pichu #172, Pidgey #16, etc.) | @partial-pikachu |
| Performance | Long search query (e.g. 1000 chars) | Not in Gherkin — implementation should use bounded matching |
| Security | Sprite `src` is `data:` or `javascript:` URL | @sprite-cdn |

---

## Preconditions & Postconditions

### Preconditions (Given)

- App is loaded at `/` (home page, page 1, no search).
- Local seed dataset `src/data/pokemon.json` is present and valid (200 Pokemon from PokeAPI).
- All URLs start with the base path; React Router manages `?q=` and `?page=` params.

### Postconditions (Then — observable outputs)

- **Browse:** The DOM contains exactly 20 Pokemon card elements per page, each showing name, dex number, and sprite. The URL contains `page=<n>`.
- **Search:** The DOM contains result card elements matching the query (case-insensitive, partial). The URL contains `q=<query>`. Empty results → "no results" message, 0 cards.
- **Security:** No `<script>` execution from search input. Invalid page params redirect to page 1. Sprite `src` attributes are HTTPS from `raw.githubusercontent.com` only.

---

## Traceability

| Gherkin tag | Requirement / issue / ADR |
|-------------|--------------------------|
| @browse-* | Spec: User Story #1 (browse page-by-page) |
| @browse-*, @url-* | Spec: User Story #9 (URL state shareable) |
| @search-* | Spec: User Stories #3, #4, #5, #6, #7, #8 |
| @all-visible | Discovery map: "seen vs all" decision |
| @exact | Discovery map: grilling Q3 (search examples) |
| @reset-page | Discovery map: grilling Q2 (criteria/behaviors) |
| @security | Threat model: T1 (XSS), T2 (page param), T5 (DoS) |
| @sprite-cdn | ADR-0001 / Research Finding 6 (sprite external host) |
| @xss, @invalid-page, @oversized-page, @sprite-cdn | `docs/security/browse-search-pokemon-list-threat-model.md` |

---

## Verification Hooks (Pass/Fail Contract)

Per the [verification protocol](../.agents/skills/bdd/references/verification-protocol.md), each Scenario maps to a TestCase. Pass = all step definitions run without raising errors and all `Then` assertions hold.

**Observable outputs (Then targets):**

1. **Pokemon card count:** The number of rendered Pokemon card elements in the list (expected: 20 per page, 0 for no-results).
2. **Dex number sequence:** The displayed dex numbers are monotonic non-decreasing (verifies sorting).
3. **URL state:** `window.location.search` contains the expected `q=` and/or `page=` parameters.
4. **No results message:** A DOM element with the "no results" text is visible.
5. **Alert dialog:** `window.alert` is not called (XSS prevention). Tested via Playwright's dialog event listener — a dialog = failure.
6. **Sprite src validation:** Every `<img>` sprite element has a `src` starting with `https://raw.githubusercontent.com/`.

---

## Testing Approach

**SUT type:** Web app (React/TS, Vite + React Router).

**Test layers (per test-pyramid decision rule):**

| Gherkin scenario | Test layer | Rationale |
|-----------------|------------|-----------|
| @browse-first-page, @browse-next, @browse-prev | E2E (Playwright) | Verifies DOM rendering + sorting + pagination |
| @url-pagination, @url-search | E2E (Playwright) | Verifies URL state reflects interaction |
| @exact, @partial-pikachu | Unit (search matcher) + E2E | Fast feedback on matching logic; E2E confirms integration |
| @no-results, @empty-state | Unit + E2E | Search matcher returns empty; E2E confirms UI shows message |
| @reset-page | Unit + E2E | URL builder resets page on new search |
| @results-format | E2E (Playwright) | Verifies DOM shows name, number, sprite |
| @all-visible | E2E (Playwright) | Verifies no gating mechanism exists |
| @xss | Unit (search matcher) + E2E | Search returns text; E2E confirms no script execution |
| @invalid-page, @oversized-page | Unit (page parser) + E2E | Page parser validates input; E2E confirms graceful fallback |
| @sprite-cdn | Unit (data validation) + E2E | Dataset validation; E2E confirms DOM img src attributes |

**Prior art:**
- `.agents/skills/tdd/references/test-pyramid.md` (web app → E2E at the UI seam, unit at code seams)
- Taste: Playwright is the E2E tool for React/TS web apps; test-pyramid is framework-agnostic conceptually but Playwright is the chosen implementation.

---

## Further Notes

- The search matcher uses case-insensitive substring matching. The partial search example uses "pi" (not "pika") because "pi" is a substring of both "pikachu" and "pichu", satisfying the grilling requirement without needing a non-standard matching algorithm.
- The seed dataset (`src/data/pokemon.json`) is generated by a seed script and committed. The E2E tests run against this dataset, so the data is deterministic in CI.
- Sprite URLs are `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/<id>.png` (or the official-artwork variant). Lazy-loading with a placeholder is deferred to the implementer's discretion (plain `loading="lazy"` attribute is sufficient).
- All 15 scenarios (including 2 Scenario Outlines with 3 rows each) total 19 executable test cases (13 regular + 3 + 3 outline rows). Plus 18 unit tests for the search matcher and pagination functions.
