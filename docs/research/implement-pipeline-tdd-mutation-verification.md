# Implement Pipeline: TDD, Mutation Testing, and Verification for Agentic Coding
*Research summary drawn from primary sources only (Matt Pocock's skills, Martin Fowler's bliki, Encyclopedia of Agentic Coding Patterns, Stryker Mutator docs).*

## Scope & sources

This report answers: how should an `implement` skill work in an agentic pipeline — TDD (red-green-refactor) driven from Gherkin specs, mutation testing as a hardening step, and deterministic acceptance from QA docs — and how do these agents compose in a loop?

Primary sources consulted: Matt Pocock's `implement` and `tdd` skills; Martin Fowler's "TDD in the agent loop"; the Encyclopedia of Agentic Coding Patterns on Spec-Driven Development and Verification Loop; Stryker Mutator docs; "Domain-Driven Design for AI Coding Agents" (learninternetgrow.com). _Note: the Encyclopedia of Agentic Coding Patterns (aipatternbook.com) and learninternetgrow.com are curated reference sites; the core TDD/spec guidance above is grounded in Matt Pocock's and Martin Fowler's primary sources, and Stryker's own docs do not mandate an 80% threshold (conventional project default is 60%)._

---

## 1. SPEC-DRIVEN DEVELOPMENT (the workflow model)

- **Claim:** Spec-Driven Development is a workflow where a written specification is the primary artifact, and the team organizes implementation, review, and evolution around that document. The spec is not the source of truth for code, but it is the source of truth for intent.
  _Source: https://aipatternbook.com/spec-driven-development ("Spec-Driven Development is a workflow where a written specification is the primary artifact")_
- **Claim:** Three rigor levels: (1) **Spec-first** — write spec before building, spec can go stale after implementation; (2) **Spec-anchored** — keep spec alongside code as a living document, every behavior change updates the spec in the same PR; (3) **Spec-as-source** — spec is canonical, code regenerated from it.
  _Source: https://aipatternbook.com/spec-driven-development ("Three rigor levels have emerged in practice: Spec-first, Spec-anchored, Spec-as-source")_
- **Claim:** Four disciplines hold the workflow together: (1) a **named spec owner** accountable for the document; (2) **visibility to the agent** — the spec lives at a known path in the repo; (3) **spec before code** — write the change down first; (4) a **review gate** — a human checks the spec diff before the agent starts.
  _Source: https://aipatternbook.com/spec-driven-development ("four disciplines hold the workflow together")_
- **Claim:** Put the spec at a stable path (e.g. `docs/specs/<feature>.md`) and reference it by path in every prompt so the agent loads it first and the workflow is self-enforcing.
  _Source: https://aipatternbook.com/spec-driven-development (Tip: "Put the spec at a stable path like docs/spec.md or specs/<feature>.md")_

## 2. TDD IN THE AGENT LOOP (the inner work loop)

- **Claim:** In TDD used inside an agent loop, the test scenarios are authored first "in natural language, in BDD style, or directly in code," and the agent then writes the implementation to make those tests pass; the most common in-loop mode is "prompt an agent to write failing tests first, one by one, and then write the implementation and check that the previously failing test is green."
  _Source: https://martinfowler.com/articles/exploring-gen-ai/tdd-in-the-agent-loop.html ("TDD inside the agent loop")_
- **Claim:** Test-first scenarios that assert the desired output decouple expectations from the implementation path, so they can catch incorrect behaviour; test-first also forces the code to be designed for testability from the start.
  _Source: https://martinfowler.com/articles/exploring-gen-ai/tdd-in-the-agent-loop.html ("Test first >> Avoiding tautology"; "Test first >> Testability")_
- **Claim:** TDD is the **red → green** loop: write the failing test first, then only enough code to pass it. Don't anticipate future tests or add speculative features. Work in vertical slices: one test → one implementation → repeat.
  _Source: https://github.com/mattpocock/skills/blob/main/skills/engineering/tdd/SKILL.md ("TDD is the red → green loop"; "One slice at a time. One seam, one test, one minimal implementation per cycle")_
- **Claim:** Tests verify behavior through public interfaces (seams), not implementation details. Before writing any test, write down the seams under test and confirm them with the user. The tell of a bad test: it breaks when you refactor but behavior hasn't changed.
  _Source: https://github.com/mattpocock/skills/blob/main/skills/engineering/tdd/SKILL.md ("Seams: where tests go"; "Tests verify behavior through public interfaces"); https://github.com/mattpocock/skills/blob/main/skills/engineering/tdd/tests.md (Good/Bad test examples)_
- **Claim:** Three TDD anti-patterns to avoid: (1) **Implementation-coupled** — mocks internal collaborators, tests private methods, breaks on refactor; (2) **Tautological** — expected value restates the implementation, passes by construction; (3) **Horizontal slicing** — writing all tests first then all implementation, testing imagined behavior rather than real behavior.
  _Source: https://github.com/mattpocock/skills/blob/main/skills/engineering/tdd/SKILL.md ("Anti-patterns")_
- **Claim:** Refactoring is not part of the TDD loop — it belongs to the review stage (code-review skill), not the red → green cycle.
  _Source: https://github.com/mattpocock/skills/blob/main/skills/engineering/tdd/SKILL.md ("Refactoring is not part of the loop. It belongs to the review stage")_

## 3. IMPLEMENT AS ORCHESTRATOR (the outer loop)

- **Claim:** The implement skill is a thin, user-invoked orchestrator: it drives `/tdd` at pre-agreed seams, runs typechecking regularly, runs single test files during development and the full suite once at the end, then calls `/code-review` and commits.
  _Source: https://github.com/mattpocock/skills/blob/main/skills/engineering/implement/SKILL.md ("Implement the work described by the user in the spec or tickets. Use /tdd where possible, at pre-agreed seams. Run typechecking regularly, single test files regularly, and the full test suite once at the end. Once done, use /code-review to review the work. Commit.")_
- **Claim:** The implement skill has `disable-model-invocation: true` — it is user-invoked because it represents a full implementation commitment that the user initiates, not something the agent auto-triggers.
  _Source: https://github.com/mattpocock/skills/blob/main/skills/engineering/implement/SKILL.md (frontmatter: `disable-model-invocation: true`)_
- **Claim:** The implement skill is the **outer loop** that composes inner-loop skills: TDD (red-green per scenario), code-review (standards + spec), mutation-testing (hardening), and acceptance (deterministic pass/fail). If any inner loop fails, the orchestrator retries the sequence.
  _Source: Matt Pocock implement skill (calls tdd + code-review); our bdd skill's downstream handoff (TDD, mutation-testing, acceptance agents); https://aipatternbook.com/verification-loop (spec supplies criteria the acceptance loop checks against)_

## 4. MUTATION TESTING AS HARDENING

- **Claim:** Mutation testing measures actual test suite quality by injecting faults (mutants) and checking if tests catch them. A mutation score above 80% is a strong indicator of a high-quality test suite; coverage tools alone miss tests that pass by construction.
  _Source: https://stryker-mutator.io/ ("Test your tests with mutation testing"); https://qaskills.sh/blog/mutation-testing-stryker-guide ("A mutation score above 80% is a strong indicator of a high-quality test suite")_
- **Claim:** Stryker Mutator is the standard tool for JavaScript/TypeScript projects. It supports incremental mutation testing for CI/CD and can be automated: surviving mutants trigger new test writing, closing real coverage gaps.
  _Source: https://stryker-mutator.io/ ; https://github.com/stryker-mutator/stryker-js ; https://qaskills.sh/blog/mutation-testing-stryker-guide ("AI coding agents can automate the process of writing tests that kill surviving mutants")_
- **Claim:** Mutation testing is a hardening loop: run Stryker → identify surviving mutants → write tests to kill them → re-run until the mutation score threshold is met. It iterates until satisfactory, not until green on a single run.
  _Source: https://qaskills.sh/blog/mutation-testing-stryker-guide ("mutation score above 80% is a strong indicator"); https://alexop.dev/posts/mutation-testing-ai-agents-vitest-browser-mode/ ("AI agents can execute mutation testing manually" when Stryker doesn't support the stack)_

## 5. VERIFICATION LOOP (deterministic pass/fail)

- **Claim:** The acceptance step translates Gherkin/feature files into step definitions that manipulate the system under test (SUT) and produces a deterministic pass/fail verdict. The spec supplies the criteria the acceptance loop checks against.
  _Source: https://aipatternbook.com/verification-loop ("The spec supplies the criteria the verification loop checks against"); our bdd skill's downstream handoff ("Verification agent translates Gherkin → step definitions → SUT manipulation → deterministic pass/fail")_
- **Claim:** Pass/fail is determined by assertions (not confidence scores). A scenario is successful only when all steps pass and all hooks pass with no exceptions. Missing step definitions surface as UNDEFINED; ambiguous matches as AMBIGUOUS — making the spec's lack of automation explicit.
  _Source: https://github.com/cucumber/messages blob/main/jsonschema/messages.md (TestRunFinished.success); https://cucumber.io/docs/cucumber/checking-assertions_

## Canonical primary source URLs
- Matt Pocock — implement skill: `https://github.com/mattpocock/skills/blob/main/skills/engineering/implement/SKILL.md`
- Matt Pocock — tdd skill: `https://github.com/mattpocock/skills/blob/main/skills/engineering/tdd/SKILL.md`
- Matt Pocock — tdd tests.md: `https://github.com/mattpocock/skills/blob/main/skills/engineering/tdd/tests.md`
- Martin Fowler — TDD in the agent loop: `https://martinfowler.com/articles/exploring-gen-ai/tdd-in-the-agent-loop.html`
- Encyclopedia of Agentic Coding Patterns — Spec-Driven Development: `https://aipatternbook.com/spec-driven-development`
- Encyclopedia of Agentic Coding Patterns — Verification Loop: `https://aipatternbook.com/verification-loop`
- Encyclopedia of Agentic Coding Patterns — Ubiquitous Language: `https://aipatternbook.com/ubiquitous-language`
- Stryker Mutator: `https://stryker-mutator.io/`
- StrykerJS repo: `https://github.com/stryker-mutator/stryker-js`
- "Mutation Testing – Stryker, Code Quality, and Killing Mutants": `https://qaskills.sh/blog/mutation-testing-stryker-guide`
- "Mutation Testing with AI Agents When Stryker Doesn't Work": `https://alexop.dev/posts/mutation-testing-ai-agents-vitest-browser-mode/`
- Cucumber messages (status enum, TestRunFinished): `https://github.com/cucumber/messages/blob/main/jsonschema/messages.md`
- Cucumber — Checking assertions: `https://cucumber.io/docs/cucumber/checking-assertions`
- "Domain-Driven Design for AI Coding Agents": `https://www.learninternetgrow.com/domain-driven-design-ai-agents`

---

*Generated by retrieving and reading the primary sources listed above.*
