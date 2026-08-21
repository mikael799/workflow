# Handoff: Ticket 2 — Criteria & Behaviors (Browse & Search)

A continuation-of-work handoff for the next agent. Pipeline stage: `/to-spec`, **grilling round 2**. Ticket 1 (seen vs all) is resolved; this doc hands off ticket 2.

**Working directory:** `examples/pokedex/`

---

## Where we are

- **Ticket 1 (seen vs all):** RESOLVED. Show all Pokemon — no unlock/"seen" gating; search matches and includes unseen species. Recorded in the discovery map (`docs/specs/browse-search-pokemon-list-discovery.md`, Decisions-so-far) and the QA spec (rule R5, scenario `@all-visible`).
- **Pipeline:** complete through `/implement` + `/ci-cd`. Spec tagged `ready-for-agent`; threat model, domain glossary (`CONTEXT.md`), ADR-0001, Gherkin feature (19 scenarios), and QA spec all done.
- **Bugs fixed** (while verifying): `vite.config.ts` now imports `defineConfig` from `'vitest/config'` (was `'vite'`, which broke `tsc -b` and `npm run build`); CI typecheck switched from `tsc --noEmit` (no-op under the project-references tsconfig) to `tsc -b --noEmit` (actually checks `src/`).
- **Mutation testing:** 100% score, 0 survivors. Killed one previously-surviving mutant with a new test (`validatePage(5.5, 10)`); the remaining 3 equivalent mutants are marked with `// Stryker disable-next-line`.
- **All green:** 23 unit tests + 19 e2e tests pass, lint clean, `npm run build` succeeds.

---

## Ticket 2: Criteria & Behaviors

### The question

What are the exact criteria and behaviors for browsing and searching the Pokemon list?

### Recommended answer

- **Search** = name only, case-insensitive, partial (substring) match. Results sorted by national dex number.
- **Browse** = 20 per page, discrete pages, page reflected in the URL (`?page=<n>`).
- **New search** resets pagination to page 1 (omits `page` from the URL; only `q` remains).
- Empty search (no `q`) shows the full browse list, paginated.

### Edge probes (1–2 to confirm)

1. Does partial `"pi"` return BOTH Pikachu (#25) and Pichu (#172), sorted by dex #? → Yes — substring match; "pi" is in both names.
2. Does a new search (changing `q`) clear the `page` param so the trainer starts at page 1? → Yes.
3. Does clearing the search box (empty `q`) restore the full browse list from page 1? → Yes.

### Current implementation state

The recommended answer is **already implemented and tested** — this ticket is verification + user confirmation, not new code:

| Component | File | What it does |
|-----------|------|-------------|
| Search matcher | `src/lib/search.ts` | `searchPokemon`: case-insensitive substring, sorts by `id`. Tested: `tests/unit/search.test.ts` (10 tests). |
| Pagination | `src/lib/pagination.ts` | `paginate` (20-per-page slicing + clamping) and `validatePage` (URL param coercion). Tested: `tests/unit/pagination.test.ts` (13 tests). |
| Route logic | `src/routes/Home.tsx` | Wires `useSearchParams` → `searchPokemon` + `paginate`; effects clean invalid `page` from URL. |
| Gherkin | `docs/gherkin/browse-search-pokemon-list.feature` | `@browse-*`, `@search`, `@partial-pikachu`, `@reset-page`, `@exact`, `@url-*` scenarios. |
| QA trace   | `docs/qa/browse-search-pokemon-list.md` | R2 (sorted by dex #), R3 (search = name, case-insensitive, partial), R4 (new search resets page) — all "Resolved (grilled)." |

### Resolution

The implementation already matches the recommended answer and the Gherkin scenarios pass (19/19 e2e). **No code changes needed for ticket 2** — confirm the recommended answer (or adjust) and record the resolution in the discovery map's Decisions-so-far (already present as "criteria/behaviors"). Ticket 2 closes on confirmation.

---

## Artifacts (in order of use)

- `docs/specs/browse-search-pokemon-list-discovery.md` — discovery map (Decisions-so-far includes ticket 1 + criteria/behaviors).
- `docs/specs/browse-search-pokemon-list.md` — ready-for-agent spec (tagged).
- `docs/qa/browse-search-pokemon-list.md` — QA spec (rules R2–R4 map to this ticket).
- `docs/gherkin/browse-search-pokemon-list.feature` — Gherkin (scenarios listed above).
- `src/lib/search.ts`, `src/lib/pagination.ts`, `src/routes/Home.tsx` — implementation.
- `tests/unit/search.test.ts`, `tests/unit/pagination.test.ts` — unit tests.
- `tests/e2e/browse-search.spec.ts` — Playwright E2E (browser seam).
- `.github/workflows/test.yml` — CI (typecheck, lint, unit, e2e, mutation).

---

## Next steps

1. Confirm ticket 2 (criteria/behaviors) — accept the recommended answer or adjust. → closes ticket 2.
2. Ticket 3: search edge examples (`pika` → Pikachu + Pichu; `xyzzy` → no-results state).
3. After all grilling tickets resolved: final acceptance run (full CI matrix).
