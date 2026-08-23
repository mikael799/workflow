---
name: implement
description: Drive a ready-for-agent spec through implementation — TDD, code review, mutation testing, acceptance, commit, and PR in sequence.
when_to_use: Implement a ready-for-agent spec end-to-end, build from Gherkin
disable-model-invocation: true
---

## When to activate

- A `ready-for-agent` spec exists in `docs/specs/` with accompanying Gherkin files in `docs/gherkin/`.
- The user says "implement this spec" or "build the feature."
- You want the full pipeline: code + tests + review + mutation testing + verification, committed and PR'd in one go.

**Loop structure:**
- **TDD** — inner loop: red → green per Gherkin scenario.
- **Mutation testing** + **acceptance** — hardening loops: iterate until scores/passes are met.
- **implement** — outer loop orchestrator: runs the pipeline in sequence, loops back to TDD if any hardening check fails.

## Process

### 1. Read the inputs

- Read `$ARGUMENTS` to identify the feature name.
- Read `docs/specs/<feature>.md` for requirements, acceptance criteria, testing decisions.
- Read `docs/gherkin/<feature>.feature` for concrete scenarios.
- Read `CONTEXT.md` (if present) for ubiquitous language.
- Identify the seams: public interfaces at which behavior is observed. Confirm with the user before writing tests.

### 2. TDD — red → green (inner loop)

For each Gherkin scenario, in order:

1. **Red:** Write a failing test that maps to the scenario's Given/When/Then. Expected values come from the spec, not from re-deriving them in the test.
2. **Green:** Write the minimal code to pass. No speculative features.
3. Repeat until all scenarios pass green.

**Anti-patterns to avoid:** implementation-coupled (mock internals), tautological (expected = implementation), horizontal slicing (all tests then all code — work vertical slices instead).

### 3. Run checks

- Typecheck regularly during development.
- Run the single test file during development.
- Run the full test suite once at the end.

### 4. Code review

Call `/code-review`. Fix violations. If fixes change behavior, re-run the affected TDD cycles.

### 5. Mutation testing (hardening)

Run Stryker (or equivalent) at the mutation-score threshold configured in the project's Stryker config (Stryker's default is **60%**). For each surviving mutant: write a test that kills it, re-run, repeat until the threshold is met.

### 6. Acceptance (deterministic)

Call `/acceptance` to translate Gherkin scenarios into acceptance scripts that manipulate the SUT and assert outcomes. Iterate until all scenarios pass deterministically — don't trust confidence scores, assert against domain invariants.

### 7. Commit

Commit everything — spec, tests, implementation, CONTEXT.md updates, ADRs — to the current branch.

### 8. Push and open a PR

Push the branch and open a PR. If a GitHub issue tracks this feature, include `Fixes #NNN` in the PR body so it auto-closes on merge.

## Worked example

Input: spec at `docs/specs/scheduled-posts.md` + Gherkin at `docs/gherkin/scheduled-posts.feature`.

- **Seals confirmed:** `schedulePost()`, `publishDuePosts()` public API.
- **TDD loop:** Scenario "schedule post for tomorrow" → red (test asserts future publish) → green (implement scheduler). Repeat for "max 90 days" → "reject past dates" → "edit scheduled post".
- **Checks:** typecheck passes, full suite green (3 passing scenarios).
- **Code review:** `/code-review` flags an unused import — fixed.
- **Mutation:** Stryker finds surviving mutant in date validation — writes a test, mutation score rises to 85%.
- **Acceptance:** acceptance script runs all 3 scenarios against the SUT — all pass.
- **Commit:** everything to `feature/scheduled-posts` with `feat(scheduled-posts): implement future post scheduling`, then push and open PR with `fixes #842`.
