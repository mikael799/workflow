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
- When development tooling has bugs, wants investigation of upstream GitHub issues and version history (upgrade/downgrade) to determine if the problem is a known issue with a version-based fix, before accepting local workarounds. Confidence: 0.80

# documentation
See [documentation/taste.md](./documentation/taste.md)

# workflow
See [workflow/taste.md](./workflow/taste.md)

# structure
See [structure/taste.md](./structure/taste.md)

# quality
See [quality/taste.md](./quality/taste.md)
