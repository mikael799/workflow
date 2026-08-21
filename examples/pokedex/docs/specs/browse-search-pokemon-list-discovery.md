## Destination

Specify the Browse & Search Pokemon List feature as a ready-for-agent spec.

- **Spec:** [browse-search-pokemon-list.md](./browse-search-pokemon-list.md) — tagged `ready-for-agent`.

## Notes

- First pokedex showcase feature; drives the agent skills pipeline end-to-end.
- Working directory for this feature is `examples/pokedex/`; skill-relative paths resolve under it: `CONTEXT.md`, `docs/{specs,gherkin,qa,adr,agents,research}/`, `src/`, `tests/`, `.github/`.
- Issue tracker backend: `local-markdown` (set by `/setup`); frontier tickets are tracked inline in this map, no GitHub issues. See `docs/agents/issue-tracker.md`.
- Stack locked: React/TS + React Router, tested via Playwright E2E at the browser DOM seam (taste: Playwright for React/TS web apps; test-pyramid: web app → E2E at UI seam).
- Data source (resolved): PokeAPI fetch-and-cache at seed time into a local dataset; serve local at runtime. Findings: `docs/research/pokeapi-data-source-findings.md`.
- `CONTEXT.md` will be created by `/domain-modeling` (key terms: Pokemon, National Pokédex number, browse, search, page).
- Parallel skills: `/threat-model` consults this map for security Gherkin (runs in parallel before/through `/bdd`).
- Pipeline order: `/to-spec` → (`/domain-modeling`, `/threat-model`) → `/bdd` → `/implement` → `/code-review` → `/acceptance` → `/ci-cd`.

## Decisions so far

- **Data source**: PokeAPI is public/no-auth/no hard rate limit, but its `pokemon` list endpoint returns only `name`+`url` (dex number derivable from the URL; types/sprite need a detail fetch) and Fair Use mandates local caching. → Fetch-and-cache at seed time into a local dataset; serve local at runtime.
- **seen vs all**: Show all Pokemon (no unlock/"seen" gating) for this slice; trainer seen-state is a future feature. Search matches unseen species (they appear in results).
- **criteria/behaviors**: Search = name only, case-insensitive, partial; browse = 20/page, discrete pages, new search resets to page 1; no type/region filtering. List + results sorted by national dex number.
- **search examples**: Case-insensitive partial match; no matches → "no results" empty state; partial "pika" → all matches (Pikachu, Pichu, …) sorted by dex number.
- **sprites**: Served from the seeded dataset (URLs point at `raw.githubusercontent.com`), lazy-loaded with a placeholder; alt text = Pokemon name.

- **URL-state seam**: The `?q=&page=` contract is currently managed inline by 3 components (Home, SearchBar, PaginationControls). Confirmed resolution: extract a `useBrowseUrlState()` hook owning the contract — interface `{ query, page, setSearch, setPage }`, behind-seam calls `validatePage` from `pagination.ts`, URL-only (does not filter/paginate Pokemon — those stay as pure functions in `search.ts`/`pagination.ts`). Oversized page params (e.g. `page=9999`) are left in the URL and clamped at render via `validatePage`; only truly-invalid params (NaN, 0, negative) are stripped. Does not contradict ADR-0001 (pure in-app coordination, no data-sourcing change). Implemented: see commit b6f0954.
- **data.ts runtime validation**: `data.ts` casts `pokemon.json` via `as unknown as Pokemon[]` with zero runtime validation. Confirmed resolution: add a hand-written `isPokemon` type guard validating `{ id: number, name: string, types: string[], sprite: string }` per entry; validate eagerly at module load; throw with a clear message on invalid data (reject entire dataset, not partial). No schema-library dependency needed for this small schema.

## Frontier

All frontier tickets are resolved (see Decisions so far).

## Fog

- National Pokédex entries vs. regional forms (Alolan/Galarian) cause name/identifier collisions; punned names out of scope for this slice.
- Responsive/mobile behavior and viewport-specific pagination (deferred).

## Out of scope

- Pokemon detail view (stats, moves, type effectiveness).
- Catching, training, or trainer progression state.
- Evolution-line visualization and battle/type-effectiveness.
- Shiny hunting / variant tracking.
- Authentication or user accounts.
- Backend API (data is a local seeded dataset; no live API calls in the app this slice).
- Offline-first PWA; list virtualization (not needed at 20/page).
