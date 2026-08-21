# Context: Pokedex (Browse & Search Pokemon List)

Ubiquitous language for the pokedex showcase (`examples/pokedex/`). Terms defined here are stable across specs, Gherkin, code, and tests.

## Terms

- **Pokemon**: a species entry in the Pokedex. Identity = its **National Pokédex number** (not its name; names collide across regional forms). Has: national dex number, canonical name, types, sprite URL.
- **National Pokédex number** (dex #): the canonical, globally-unique integer id of a species (e.g. Pikachu = 25). Sort key for lists and results.
- **Species**: a single Pokemon form (the row entity shown per item; no per-form variants for this slice).
- **Browse**: view the Pokemon list ordered by national dex number, 20 per page (discrete pages).
- **Search**: filter the Pokemon list by name, case-insensitive, partial match. A new search resets to page 1.
- **Page**: a 20-item window over the sorted list; identified by an integer >= 1; reflected in the URL.
- **Seen / locked / unlocked**: out of scope for this slice. The list shows all Pokemon; no trainer-state gating.
- **Local dataset**: the in-app Pokemon data (id, name, types, sprite URL), seeded from PokeAPI at build/seed time. Runtime serves this, not the live API.
- **Seed time**: a build/dev step that fetches the canonical list from PokeAPI and writes `app/data/pokemon.json`.
- **Sprite**: the species' front-default image; the URL lives in the local dataset and points at `raw.githubusercontent.com`; lazy-loaded with a placeholder; `alt` = species name.

## Decisions

- Data source: fetch-and-cache at seed time, serve local (see ADR-0001).
- Scope: list + name-search only; no seen-gating, no detail view, no type/generation search, sprite/alt-text is a known behavior now.
- Stack: React/TS + React Router Framework (SSR); Playwright E2E seam.

## Install notes

- Use `npm install --include=dev` (or `npm ci --include=dev`) — this environment sets `NODE_ENV=production`, which causes npm to skip `devDependencies` by default.

## Security terms

- **Trust boundary**: a point where untrusted data crosses into trusted app logic (URL params → app filtering; seed dataset → rendering; app → sprite CDN).
- **Sprite CDN**: the `raw.githubusercontent.com` host that serves Pokemon sprites; treated as untrusted for integrity — sprite `src` values must be HTTPS and point only at this host.
- **Input validation**: the `page` query parameter must be coerced to a positive integer in `[1, maxPage]`; zero, negative, non-numeric, and oversized values fall back to a valid page. The `q` (search) query parameter is rendered as text only — never as HTML.
- **No results state**: the UI shown when a search query matches zero Pokemon; displays a friendly message and an empty list.
