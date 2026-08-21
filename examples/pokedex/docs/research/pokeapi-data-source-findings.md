# PokeAPI as a Data Source — Research Findings

**Subject:** Public PokeAPI (https://pokeapi.co) as the data source for the pokedex "Browse & Search Pokemon List" feature.
**Date:** 2026-08 (live checks via `curl`/browser fetch of `pokeapi.co` and `pokeapi.statuspage.io`).
**Verdict (TL;DR):** PokeAPI is publicly usable with no auth and no hard rate limit, but the **list endpoint alone is insufficient** for a pokedex view — it returns only `name` and `url`; types and sprite URLs require a per-Pokemon detail fetch. It is viable as a primary source **with local caching**, though a local seed dataset is safer for offline/deterministic demos and avoids an external (GitHub-raw) image dependency.

---

## 1. Public availability / authentication

**Claim:** PokeAPI is publicly available without authentication. No API key or token is required for any resource, and only HTTP `GET` is supported (consumption-only).

**Source:** PokeAPI docs/v2 — Information section states: *"No authentication is required to access this API, and all resources are fully open and available."* and *"This is a consumption-only API — only the HTTP GET method is available on resources."*
URL: https://pokeapi.co/docs/v2

---

## 2. List endpoint data shape (the key nuance)

**Claim:** The Pokemon list endpoint `GET https://pokeapi.co/api/v2/pokemon` does **not** return the national dex number, types, or a sprite URL inline. It returns only `count`, `next`, `previous`, and a `results` array where each entry has just `name` and `url`. The national dex number is only derivable by parsing the `url`'s trailing path segment (e.g. `/pokemon/132/` → 132). **Types and sprite URLs are absent from the list and require a separate per-Pokemon fetch.**

Live response observed for `?limit=5`:
```json
{
  "count": 1351,
  "next": "https://pokeapi.co/api/v2/pokemon?offset=5&limit=5",
  "previous": null,
  "results": [
    {"name": "bulbasaur", "url": "https://pokeapi.co/api/v2/pokemon/1/"},
    {"name": "ivysaur",   "url": "https://pokeapi.co/api/v2/pokemon/2/"},
    {"name": "venusaur",  "url": "https://pokeapi.co/api/v2/pokemon/3/"},
    {"name": "charmander","url": "https://pokeapi.co/api/v2/pokemon/4/"},
    {"name": "charmeleon","url": "https://pokeapi.co/api/v2/pokemon/5/"}
  ]
}
```
The default page size is 20; `limit` (cap) and `offset` paginate. `count` currently reports 1351 total.

**Source (live API response):** `curl https://pokeapi.co/api/v2/pokemon?limit=5` (fetched 2026-08, HTTP 200).
**Source (list structure / pagination):** PokeAPI docs/v2 — "Resource Lists/Pagination" → `NamedAPIResourceList { count, next, previous, results: [NamedAPIResource] }`, where each NamedAPIResource is `{ name, url }` only.
URL: https://pokeapi.co/docs/v2

> This directly bears on the spec's "use it directly if a stable list endpoint returns name + number + sprite" gate: the list gives name + derivable number, **but not sprite**, and types also need a detail call.

---

## 3. Per-Pokemon detail endpoint data shape (what fills the gaps)

**Claim:** `GET https://pokeapi.co/api/v2/pokemon/{id or name}` returns all four fields the pokedex needs: `id` (the **national Pokédex number** — e.g. ditto `id: 132`, clefairy `id: 35`), `name`, `types` (array of `{ slot, type: { name, url } }`), and `sprites.front_default` (a sprite URL) — plus richer sprite sets including `sprites.other.official-artwork.front_default`.

Observed fields on `/api/v2/pokemon/ditto` (abbreviated):
```json
{ "id": 132, "name": "ditto",
  "types": [{ "slot": 1, "type": {"name": "normal", "url": ".../type/1/"} }],
  "sprites": {
    "front_default": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/132.png",
    "other": {
      "official-artwork": {
        "front_default": "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/132.png",
        "front_shiny":   "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/132.png"
      }
    }
  }
}
```

**Source (live API response):** `curl https://pokeapi.co/api/v2/pokemon/ditto` (HTTP 200), shown on the PokeAPI homepage as the "Try it now" example.
URL: https://pokeapi.co/docs/v2 — "Pokemon (endpoint)" → `Pokemon` type: `id: integer`, `name: string`, `types: list[PokemonType]`, `sprites: [PokemonSprites]`, where `PokemonType = { slot, type: {name,url} }` and sprites include `front_default` and `other.official-artwork.front_default`.
URL: https://pokeapi.co

> **Practical consequence:** rendering a pokedex list WITH types and sprites requires the single list call **plus** one detail call per Pokemon (an N+1 pattern). Caching the detail responses locally is effectively mandatory to avoid hammering the API and is itself required by PokeAPI's fair-use policy (see Finding 4).

---

## 4. Rate limits and terms of use

**Claim:** There is **no programmatic rate limit**. Since static hosting (November 2018) "rate limiting has been removed entirely." However, a **Fair Use Policy** is in force and is enforced by **permanent IP ban** for non-compliance.

Fair-use rules (verbatim):
- Locally cache resources whenever you request them.
- Be nice and friendly to your fellow PokéAPI developers.
- If you spot security vulnerabilities, act and report them responsibly.

Penalty: *"People not complying with the fair use policy will have their IP address permanently banned."* The API is "primarily an educational tool, and we will not tolerate denial of service attacks."

**Source:** PokeAPI docs/v2 — "Information" and "Fair Use Policy" sections.
URL: https://pokeapi.co/docs/v2
(Mirror of same text: https://pokeapi.github.io/pokeapi.co/v2/)

---

## 5. Uptime, hosting, and operational status

**Claim:** PokeAPI has no published SLA, but recent uptime is high. The official status page (`pokeapi.statuspage.io`) reports **99.85% uptime over the past 90 days** overall, with per-component figures: **API V2 = 100%**, Docs = 100%, GraphQL Beta = 99.55%. The service runs on **Cloudflare CDN/Cache** as static hosting.

**Source:** PokeAPI Status dashboard.
URL: https://pokeapi.statuspage.io (history.atom / history.rss also available)
Also surfaced via third-party monitors: statusgator.com/services/pokeapi and isdown.app/status/pokeapi.

---

## 6. Sprite hosting is a separate external dependency

**Claim:** Pokemon sprites are **not** served by `pokeapi.co` itself. Sprite URLs returned by the API point to **`raw.githubusercontent.com/PokeAPI/sprites/...`** — i.e. GitHub's raw-content CDN. This is a separate infrastructure dependency with its own availability characteristics (it is generally reliable and CDN-backed, and note it is *not* subject to the GitHub REST API's 60 req/h unauthenticated limit, since that limit applies to the API, not raw content delivery).

**Source (live API response):** the `sprites.front_default` value in the `ditto` and `clefairy` detail responses above is `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/132.png`.
URL: https://pokeapi.co/api/v2/pokemon/ditto (live fetch, HTTP 200)

---

## 7. Terms / disclaimer surface area

**Claim:** There is **no dedicated Terms-of-Service page** — `https://pokeapi.co/terms/` returns HTTP 404 ("Page Not Found"). The operative contract is the **Fair Use Policy** embedded in the docs (Finding 4). There is no stated warranty or SLA; the project is **open source**.

**Source:** `curl https://pokeapi.co/terms/` → HTTP 404 page; PokeAPI docs/v2 Fair Use Policy (the de facto terms).
URL: https://pokeapi.co/terms/ (404 observed 2026-08)
URL: https://pokeapi.co/docs/v2

---

## 8. License

**Claim:** The PokeAPI software repository (`github.com/PokeAPI/pokeapi`) is licensed under **BSD-3-Clause** (file `LICENSE.md`). (Note: the data it serves is derived from the Pokémon franchise; the API/server code license does not confer any rights to Nintendo's IP. For a demo/training pokedex this is acceptable under fair-use/educational use, but commercial reuse of assets would need separate review.)

**Source:** GitHub API — `https://api.github.com/repos/PokeAPI/pokeapi/license` returns `license.spdx_id = "BSD-3-Clause"`, `path = "LICENSE.md"` (verified live, not assumed).
URL: https://github.com/PokeAPI/pokeapi (repo License section in README)

---

## 9. Suitability assessment for the demo/training pokedex

**Claim / Recommendation:** PokeAPI is **suitable as the primary data source** for this demo pokedex, **provided** two conditions are met: (a) a **local cache** of detail responses is implemented (required by fair use and to avoid the N+1 problem), and (b) sprite loading tolerates an external (GitHub-raw) image host. A **local seed dataset is the safer choice** for deterministic/offline demos and for CI (where network access and rate-limit/IP-ban risk are undesirable), and it cleanly sidesteps the external sprite dependency. Given the spec's stated preference ("if it offers a stable list endpoint with name + number + sprite and acceptable rate limits, use it directly; otherwise a local seed dataset is the fallback"), the evidence says: the **list endpoint does NOT return sprite** and rate limits = fair-use-ban (no hard limit but strict policy), so a **hybrid is recommended** — fetch-and-cache from PokeAPI at build time (or as a one-time seed step) into a local dataset, then serve the local dataset at runtime. This satisfies the demo's data needs while honoring fair use and removing runtime network/CI fragility.

**Source (synthesized from):** Findings 2 (list shape), 3 (detail shape), 4 (fair use / no hard limit), 5 (uptime/no SLA), 6 (sprite external host), 7 (no terms page), and the project's own spec gate at `examples/pokedex/docs/specs/browse-search-pokemon-list-discovery.md` (line 22): *"if it offers a stable list endpoint with name + number + sprite and acceptable rate limits, use it directly; otherwise a local seed dataset is the fallback."*

---

### Caveat
This was a quick pass: live HTTP checks confirmed responses for the homepage, the `/api/v2/`, `/api/v2/pokemon?limit=5`, and `/api/v2/pokemon/ditto` endpoints (all HTTP 200), the docs/v2 text, the status page, the 404 on `/terms/`, and the GitHub license API. No endpoint returned "unclear" — claims above are directly evidenced, except where explicitly flagged (e.g., no SLA exists).
