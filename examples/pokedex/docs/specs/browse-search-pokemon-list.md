## Problem Statement

As a trainer, I want to find a specific Pokemon in the Pokedex. The full list is large (1000+ species), so I need to browse it page-by-page and search by name to locate one quickly, rather than scrolling through everything.

## Solution

Browse all Pokemon (name + national dex number + sprite), paginated at 20 per page with discrete pages and the page reflected in the URL. Search by name, case-insensitive and partial — results include name + number + sprite, and a query with no matches shows a "no results" state. Both the list and search results are sorted by national dex number. Data is served from a local cached dataset seeded from PokeAPI (no live API calls in the app), so there is no "seen/unlocked" gating this slice.

## User Stories

1. As a trainer, I want to browse all Pokemon page-by-page, so I can scan the full list.
2. As a trainer, I want the list sorted by national dex number, so order is stable and predictable.
3. As a trainer, I want to search by name (case-insensitive, partial), so I can jump to a specific Pokemon.
4. As a trainer, I want search results to show name + number + sprite, so I can identify the match.
5. As a trainer, I want partial matches (e.g. "pika" → Pikachu, Pichu) returned sorted by dex number, so I can disambiguate.
6. As a trainer, I want a "no results" state when nothing matches, so I know my query found nothing.
7. As a trainer, I want search to match unseen/uncollected Pokemon too, so search behavior is predictable.
8. As a trainer, I want a new search to reset to the first page, so I see results from the start.
9. As a trainer, I want the page (and search) reflected in the URL, so I can share or bookmark a view.

## Implementation Decisions

- **Stack:** React + TypeScript + React Router, built with Vite (bundler); styling TBD (plain CSS or a minimal framework).
- **Routing (React Router):** `/` shows the list; `?q=<search>&page=<n>` encodes search + pagination in the URL.
- **Data:** a local cached dataset seeded from PokeAPI at build time (seed script → `src/data/pokemon.json` with `id`, `name`, `types`, `sprite`); the app reads the local dataset at runtime (no live API calls). Sprite URLs point at `raw.githubusercontent.com`, lazy-loaded with a placeholder; `alt` = Pokemon name.
- **Test seam:** Playwright E2E at the browser DOM (taste: Playwright for React/TS web apps; test-pyramid: web app → E2E at UI seam). Unit tests at function seams (search matcher, pagination math) and integration at data-loading for fast feedback and mutation coverage.
- **Pagination:** 20 per page, discrete, offset-based, page in URL.
- **List rendering:** render 20 per page; list virtualization not needed and deferred.
- **Security:** `/threat-model` to run in parallel (STRIDE: external data integrity, fair-use/rate, sprite CDN dependency; no auth → no authn/authz).

## Testing Decisions

- Good test: observes behavior at the seam (rendered DOM, URL state) without reaching into component internals. Expected values come from the spec, not recomputed in the test.
- Layers: E2E (Playwright) for browse/search journeys; unit at function seams (search matching, pagination) for speed and mutation coverage (Stryker).
- Prior art: `.agents/skills/tdd/references/test-pyramid.md` (web app → E2E at the UI seam).

## Out of Scope

Pokemon detail view (stats, moves, type effectiveness), catching/training state, evolution lines, type-effectiveness, shiny tracking, authentication, backend API, offline-first PWA, list virtualization, responsive/mobile layout (deferred), regional forms disambiguation.

## Tags

- `ready-for-agent`

## Further Notes

- Data-source decision (PokeAPI → local seed cache) and findings: `docs/research/pokeapi-data-source-findings.md`.
- Domain glossary in `CONTEXT.md` (created by `/domain-modeling`).
- Hand off to `/bdd` (Gherkin + QA spec) after `/threat-model`.
