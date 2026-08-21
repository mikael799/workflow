# ADR-0001: PokeAPI fetch-and-cache at seed time

## Status
Accepted (resolved via `/research`).

## Context
The pokedex list view needs species data (name, dex number, types, sprite). PokeAPI is public, no auth, no hard rate limit, but its `pokemon` list endpoint returns only `name`+`url`, and its Fair Use Policy mandates local caching. Live-fetching in the app risks rate/IP bans and makes tests non-deterministic.

## Decision
Fetch-and-cache from PokeAPI at seed time into `src/data/pokemon.json`; serve the local dataset at runtime. The app makes no live API calls this slice.

## Consequences
- **Positive**: deterministic, offline-friendly app + tests; Fair-Use compliant.
- **Negative**: data is as fresh as the last seed; requires a seed/build step; sprite URLs point at an external CDN (`raw.githubusercontent.com`).
- **Deferred**: sprite/alt-text polish and regional-form (punning) disambiguation — see the discovery map's Fog.
