# Taste (Continuously Learned by [CommandCode][cmd])

[cmd]: https://commandcode.ai/

# Testing
- Prefers Playwright as the end-to-end testing tool for React/TypeScript web applications. Confidence: 0.90
- Wants testing-strategy documentation to stay framework-agnostic: describe the test pyramid conceptually (unit → integration → e2e) per SUT type without hardcoding tool names, so skills adapt to any stack. Confidence: 0.90
- Skills should detect the SUT type and pick the appropriate testing approach (unit at code seams, e2e at UI/browser seam), or ask the user when the SUT type is ambiguous rather than assuming. Confidence: 0.90
- Expects the testing strategy and skill pipeline to cover the full test pyramid (unit tests at code seams plus end-to-end tests at the UI/browser seam), not just unit tests — flagged the absence of e2e as a pipeline gap when evaluating against a React app scenario. Confidence: 0.80
- Includes mutation testing as a standard QA pipeline step that runs after code review on the complete feature, not as an optional or one-off activity. Confidence: 0.85

# Domain Modeling
- Wants DDD (Domain-Driven Design) practices — specifically ubiquitous language management — integrated into the agent pipeline, not bolted on as an afterthought. Confidence: 0.85
- Expects DDD/domain-modeling to compose with existing discovery and BDD skills in the pipeline (skills should reference and update `CONTEXT.md` as part of their normal flow, e.g. `to-spec` consults it during discovery). Confidence: 0.80

# Security
- Wants security integrated throughout the development pipeline (shift-left) — threat modeling at design/spec phase, security Gherkin scenarios alongside functional ones, and TDD on security properties — rather than treated as a post-hoc checklist applied only at code review. Explicitly affirmed as "something important, that good engineers would employ." Confidence: 0.90

# Tooling
- When development tooling has bugs, wants investigation of upstream GitHub issues and version history (upgrade/downgrade) to determine if the problem is a known issue with a version-based fix, before accepting local workarounds. Confidence: 0.80

# documentation
See [documentation/taste.md](./documentation/taste.md)

# workflow
See [workflow/taste.md](./workflow/taste.md)

# structure
See [structure/taste.md](./structure/taste.md)

# quality
See [quality/taste.md](./quality/taste.md)
