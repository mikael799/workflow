# Taste (Continuously Learned by [CommandCode][cmd])

[cmd]: https://commandcode.ai/

# Testing
See [testing/taste.md](testing/taste.md)
# Domain Modeling
- Wants DDD (Domain-Driven Design) practices — specifically ubiquitous language management — integrated into the agent pipeline, not bolted on as an afterthought. Confidence: 0.85
- Expects DDD/domain-modeling to compose with existing discovery and BDD skills in the pipeline (skills should reference and update `CONTEXT.md` as part of their normal flow, e.g. `to-spec` consults it during discovery). Confidence: 0.80

# Security
- Wants security integrated throughout the development pipeline (shift-left) — threat modeling at design/spec phase, security Gherkin scenarios alongside functional ones, and TDD on security properties — rather than treated as a post-hoc checklist applied only at code review. Explicitly affirmed as "something important, that good engineers would employ." Confidence: 0.90

# Tooling
- Prefers React Router as the routing library for React/TypeScript web applications (stated explicitly when the stack was being set for the pokedex showcase). Confidence: 0.95
- Prefers the full `create-react-router` **framework** (with SSR, file-based routing, loaders, platform server, etc.) rather than just `react-router-dom` as a client-side library bolted onto a plain Vite project — noticed and flagged when a project uses `react-router-dom` without the framework scaffolding (missing `react-router.config.ts`, `app.server.tsx`, server entries, no SSR setup). Explicitly affirmed when the user stated "I want the framework to be used" and directed the assistant to scaffold it and integrate it. Confidence: 0.92
- When scaffolding the React Router framework, prefers using the official `create-react-router` CLI command to generate the project structure, rather than manually installing framework packages (e.g., `@react-router/dev`) and hand-configuring them in an existing project. Confidence: 0.85
- When development tooling has bugs, wants investigation of upstream GitHub issues and version history (upgrade/downgrade) to determine if the problem is a known issue with a version-based fix, before accepting local workarounds. Confidence: 0.80
- Resolves tooling-behavior conflicts at their source via product-level configuration (e.g. `.commandcode/settings.json` keys like `attribution.commit` / `permissions`) rather than through manual workarounds (such as repeated `filter-repo`/`git push --force-with-lease` history rewrites) — and actively surfaces the relevant official docs link to steer toward the native config fix instead of accepting the patch. Confidence: 0.80

# Communication
- Prefers brief, direct communication without pleasantries — approves with terse, action-oriented phrases (e.g., 'ok commit the changes') rather than elaborated acknowledgments. Confidence: 0.70

# documentation
See [documentation/taste.md](./documentation/taste.md)

# workflow
See [workflow/taste.md](./workflow/taste.md)

# structure
See [structure/taste.md](./structure/taste.md)

# quality
See [quality/taste.md](./quality/taste.md)
