# Handoff: Pokedex — Browse & Search Pokemon List

A continuation-of-work handoff for the next agent. Pipeline stage: `/to-spec`, finishing after the stack decision. **Working directory: `examples/pokedex/`.** Repo-root conventions apply (see repo-root `AGENTS.md`); all Pokedex artifacts live under `examples/pokedex/`.

## State snapshot

- `/setup` run: backend = **local-markdown** (`docs/agents/issue-tracker.md` → `backend: local-markdown`), single-context domain layout (`docs/agents/domain.md`). No GitHub issues are raised; the Markdown discovery map is canonical. `/setup` can be re-run to switch backends.
- `/to-spec` charted: discovery map at `docs/specs/browse-search-pokemon-list-discovery.md`. The data-source Research ticket was resolved via `/research` (PokeAPI is public/no-auth; list endpoints return `name`+`url`; Fair Use requires caching).
- `/domain-modeling`: `CONTEXT.md` (glossary) + `docs/adr/0001-pokeapi-fetch-and-cache-at-seed-time.md` created.
- Spec drafted at `docs/specs/browse-search-pokemon-list.md` — **provisional**, not yet tagged `ready-for-agent`.
- Stack locked: **React/TS + React Router**, E2E seam via **Playwright**. Bundler: **Vite** (sensible default for React/TS; pick or let the implementer decide).

## Decisions already locked

- data-source: fetch-and-cache at seed time into `src/data/pokemon.json`; runtime serves local; the app makes no live API calls. (ADR-0001)
- scope: list + name-search only; detail view, catching, evolution, type-effectiveness, shinies, and auth are out of scope.
- seen/unlocked: not a mechanic this slice.

## Pending grilling (awaiting user confirmation)

Recommended answers are below. The agent should confirm these with the user (or adjust), then record the resolutions into the map's `Decisions-so-far` and clear `Frontier`.

1. **seen vs all** — Show every Pokemon, no unlock/"seen" gating; search matches unseen species and includes them in results. *Edge: unseen in results → yes.*
2. **criteria/behaviors** — Search = name only, case-insensitive, partial; results sorted by dex #. Browse = 20/page, discrete pages; a new search resets pagination to page 1. *Edge: reset page on new search → yes.*
3. **search examples** — `Pikachu`/`pikachu`→Pikachu; `pika`→all name-matches sorted by dex # (includes Pichu); `xyzzy`→"no results" empty state. *Edge: `pika` returns Pichu too, sorted by dex # → yes.*

## Artifacts (in order of use)

- `docs/specs/browse-search-pokemon-list-discovery.md` — discovery map (chart + frontier + fog).
- `docs/specs/browse-search-pokemon-list.md` — drafted spec (draft; needs the `ready-for-agent` tag after grilling).
- `docs/adr/0001-pokeapi-fetch-and-cache-at-seed-time.md`
- `docs/research/pokeapi-data-source-findings.md`
- `docs/agents/issue-tracker.md` (local-markdown), `docs/agents/domain.md` (single-context).
- `CONTEXT.md`
- `AGENTS.md` (per-feature agent block)

## Next steps (for the agent, in order)

1. **Grill** the user on the 3 pending tickets; record resolutions in `Decisions-so-far` and clear `Frontier`. The map should end with a clear, ready spec.
2. **Tag** the spec `ready-for-agent` and link it from the map's Destination (add a `## Destination` link / reference).
3. **`/threat-model`** — STRIDE for browse/search; produce security Gherkin scenarios alongside the functional ones.
4. **`/domain-modeling`** — verify `CONTEXT.md` covers the terms the Gherkin will use; add any gaps (e.g. paging params, sprite/alt-text).
5. **`/bdd`** — write `docs/qa/browse-search-pokemon-list.md` + `docs/gherkin/browse-search-pokemon-list.feature`.
6. **`/implement`** — scaffold React/TS + React Router + Vite; TDD from Gherkin (unit at code seams + Playwright E2E at the browser seam); code-review; acceptance; mutation.
7. **`/ci-cd`** — GitHub Actions: install + lint + test + build + mutation.

## Owner notes

- Do **not** mention upstream/Matt Pocock skills anywhere in Pokedex artifacts — these are our own skills, with influence noted only in the repo-root `README.md`.
- Keep all work under `examples/pokedex/`.
- Test pyramid: unit tests at code seams, Playwright E2E at the browser seam.
- Backend is `local-markdown` for now; if the team switches to GitHub, `/setup` re-run updates `docs/agents/issue-tracker.md` and the skills follow automatically.
