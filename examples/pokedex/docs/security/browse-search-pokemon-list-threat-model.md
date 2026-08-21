# Threat Model: Browse & Search Pokemon List

**Feature:** Browse & Search Pokemon List (`examples/pokedex/`)
**Date:** 2026-08
**Pipeline stage:** `/to-spec` → `/threat-model` (parallel with `/domain-modeling`) → `/bdd`
**Spec reference:** `docs/specs/browse-search-pokemon-list.md`

---

## 1. Assets

| Asset | Sensitivity | Notes |
|-------|-------------|-------|
| Pokemon list data (name, dex #, types, sprite URLs) | Low | Public game data from PokeAPI (BSD-3-Clause; Nintendo IP disclaimer applies) |
| Search query (`?q=`) | Low | Untrusted user input reflected in the URL |
| Page number (`?page=`) | Low | Untrusted user input controlling pagination window |
| Sprite URLs (in local dataset) | Low | Point at `raw.githubusercontent.com` CDN; rendered in `<img>` tags |
| Client-side app availability | Low | No backend; DoS only affects the user's own session |

No authentication, no user accounts, no server-side state — the threat surface is client-side only.

---

## 2. Trust boundaries

1. **TB1 — URL query parameters → app filtering/pagination logic.** The `?q=` and `?page=` params are untrusted user input. React Router parses them into app state; the search matcher and pagination logic consume them.
2. **TB2 — Local seed dataset → app rendering.** `src/data/pokemon.json` (seeded from PokeAPI at build time) is read at runtime and rendered. The seed script does not currently validate the API response schema.
3. **TB3 — App → Sprite CDN.** The app renders `<img src>` tags pointing to `raw.githubusercontent.com/PokeAPI/sprites/...`.

---

## 3. STRIDE analysis

### TB1: URL params → app logic

| Threat | STRIDE | Description |
|--------|--------|-------------|
| XSS via search query | **Tampering** | If the `?q=` value is rendered as HTML (e.g. `dangerouslySetInnerHTML`), a crafted URL `?q=<script>…` could execute JS. React escapes text by default; this is only exploitable if the implementation misuses dangerous APIs. |
| Page parameter tampering | **Tampering** | `?page=` accepts arbitrary values (`0`, `-1`, `abc`, `999999`). Non-numeric or out-of-range values can crash the app or produce unexpected states. |
| Query in browser history / Referer | **Information Disclosure** | Search terms in the URL are stored in browser history and may leak via `Referer` headers to external resources (e.g. sprite CDN). Low impact for public data. |
| Large query / page value | **Denial of Service** | Extremely long `?q=` strings or huge `?page=` numbers waste computation. Client-side only; affects the user's own session. |

### TB2: Local dataset → rendering

| Threat | STRIDE | Description |
|--------|--------|-------------|
| Malformed dataset entry | **Tampering / DoS** | If a Pokemon entry is missing `name`, `id`, or `sprite`, the renderer could crash. The seed script does not currently schema-validate the PokeAPI response. |

### TB3: App → Sprite CDN

| Threat | STRIDE | Description |
|--------|--------|-------------|
| Sprite URL injection | **Tampering** | If sprite URLs in the dataset are not validated, `data:` or non-HTTPS URLs could be injected (e.g. through a compromised seed step), potentially loading unexpected content. |
| CDN unreliability | **Denial of Service** | If `raw.githubusercontent.com` is unavailable, sprites fail to load. Mitigated by placeholders + lazy-loading. |

### Not applicable (no auth, no backend, no privilege model)

- **Spoofing**: No user identity to impersonate.
- **Repudiation**: No audit trail needed (no sensitive actions, no auth).
- **Elevation of Privilege**: No privilege model exists.

---

## 4. DREAD scoring

| # | Threat | D | R | E | A | D | Score | Priority |
|---|--------|---|---|---|---|---|-------|----------|
| T1 | XSS via search query rendering | 2 | 3 | 1 | 3 | 2 | **36** | High — fix this cycle |
| T2 | Invalid/out-of-range page parameter | 1 | 3 | 3 | 2 | 3 | **54** | High — fix this cycle |
| T3 | Malformed dataset entry at runtime | 1 | 2 | 1 | 2 | 2 | 8 | Medium/Low — track |
| T4 | Sprite URL injection (data: / non-HTTPS) | 2 | 2 | 1 | 2 | 1 | 8 | Medium/Low — track |
| T5 | Sprite CDN unavailability | 1 | 2 | 2 | 2 | 2 | 8 | Medium/Low — track |

**T1 — XSS via search query**: Even though React escapes by default, the design must explicitly forbid `dangerouslySetInnerHTML` for search input and always render query text as a string. This becomes a TDD test case.

**T2 — Invalid page parameter**: The page parser must coerce/clamp non-numeric, zero, negative, and out-of-range values to valid bounds (1–maxPage). This is the highest DREAD risk because it's trivially reproducible and exploitable.

---

## 5. Security requirements (Gherkin scenarios)

These scenarios translate into the feature file at `docs/gherkin/browse-search-pokemon-list.feature` during `/bdd`. They are TDD test cases — the implementation must pass them.

```gherkin
@security @xss
Scenario: Search query containing HTML tags is rendered as text, not executed
  Given the trainer is on the pokedex home page
  When the trainer searches for "<script>alert(1)</script>"
  Then the trainer sees the literal text "<script>alert(1)</script>" in the search field
  And no JavaScript alert dialog appears
  And the Pokemon list is still displayed

@security @input-validation
Scenario Outline: Invalid page parameter falls back to a valid page
  Given the trainer is on the pokedex home page
  When the trainer views page "<param>"
  Then the trainer sees the first page of Pokemon
  And the URL does not contain "page=<param>"

  Examples:
    | param |
    | abc   |
    | 0     |
    | -5    |

@security @availability
Scenario: Oversized page parameter shows an empty or last-available page
  Given the trainer is on the pokedex home page
  When the trainer views page "9999"
  Then the trainer does not see a crash
  And the trainer sees either an empty state or the last available page

@security @sprite-cdn
Scenario: Sprite images only load from trusted HTTPS sources
  Given the Pokemon list is displayed
  When the trainer loads the Pokemon list
  Then every sprite image src starts with "https://raw.githubusercontent.com/"
  And no sprite image uses a "data:" or "javascript:" URL scheme
```

---

## 6. CONTEXT.md updates needed

The following security-specific terms should be added to `CONTEXT.md` (via `/domain-modeling`):

- **Trust boundary**: a point where untrusted data crosses into trusted app logic (URL params, external data sources).
- **Sprite CDN**: the `raw.githubusercontent.com` host that serves Pokemon sprites; treated as untrusted for integrity purposes.
- **Seed time**: the build-time step that fetches from PokeAPI and writes `src/data/pokemon.json`; the trust boundary for dataset integrity.
- **Input validation**: page parameter must be coerced to a positive integer within `[1, maxPage]`; search query must be rendered as text (never HTML).
