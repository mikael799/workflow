---
name: implement
description: Drive a ready-for-agent spec through implementation — TDD red-green per Gherkin scenario, type checking, code review, mutation testing, and deterministic verification in sequence, committing on success. Use when a spec and Gherkin files exist and the user wants the feature built end-to-end.
when_to_use: Implement a spec, build from Gherkin, TDD red-green, run mutation testing, verify implementation, commit feature work, build and test from BDD specs
disable-model-invocation: true
---

You invoked `/implement` because a `ready-for-agent` spec and Gherkin files exist and you want the feature built, tested, reviewed, and hardened — all driven from the spec.

## When to activate

- A `ready-for-agent` spec exists in `docs/specs/` with accompanying Gherkin files in `docs/gherkin/`.
- The user says "implement this spec" or "build the feature."
- You want the full pipeline: code + tests + review + mutation testing + verification, committed in one go.

## The Loop (which agent iterates)

- **TDD** is the **inner loop**: red → green per scenario. It iterates naturally — write failing test, write minimal code, repeat.
- **Mutation testing** and **verification** are **hardening loops**: each iterates until satisfactory (mutation score met, all scenarios pass), independently.
- **implement** is the **outer loop orchestrator**: it runs the pipeline in sequence and, if any hardening loop fails, can loop back to TDD with new failing tests. You don't run all five as separate agents — implement drives the inner loops in sequence.

## Process

### 1. Read the inputs

- Read `docs/specs/<feature>.md` for requirements, acceptance criteria, testing decisions.
- Read `docs/gherkin/<feature>.*.feature` for concrete scenarios.
- Read `CONTEXT.md` (if present) for ubiquitous language.
- Identify the seams: public interfaces at which behavior is observed. Confirm with the user before writing tests.

### 2. TDD — red → green (inner loop)

For each Gherkin scenario, in order:

1. **Red:** Write a failing test that maps to the scenario's Given/When/Then. Expected values come from the spec, not from re-deriving them in the test.
2. **Green:** Write the minimal code to pass. No speculative features.
3. Repeat until all scenarios pass green.

Avoid implementation-coupled tests (mock internals, break on refactor), tautological tests (expected value restates the implementation), and horizontal slicing (all tests first, then all code — work vertical slices).

### 3. Run checks

- Typecheck regularly during development.
- Run the single test file during development.
- Run the full test suite once at the end.

### 4. Code review

Call `/code-review`. Fix violations. If fixes change behavior, re-run the affected TDD cycles.

### 5. Mutation testing (hardening)

Run Stryker (or equivalent) at a `<mutation-score-threshold>`% minimum. For each surviving mutant: write a test that kills it, re-run, repeat until the threshold is met.

### 6. Verification (deterministic)

Translate the Gherkin scenarios into a verification script that manipulates the SUT and asserts outcomes. Iterate until all scenarios pass deterministically — don't trust confidence scores, assert against domain invariants.

### 7. Commit

Commit everything: spec, tests, implementation, CONTEXT.md updates, ADRs — to the current branch.

## Worked example

Input: spec at `docs/specs/scheduled-posts.md` + Gherkin at `docs/gherkin/scheduled-posts.feature`.

- **Seals confirmed:** `schedulePost()`, `publishDuePosts()` public API.
- **TDD loop:** Scenario "schedule post for tomorrow" → red (test asserts future publish) → green (implement scheduler). Repeat for "max 90 days" → "reject past dates" → "edit scheduled post".
- **Checks:** typecheck passes, full suite green (3 passing scenarios).
- **Code review:** `/code-review` flags an unused import — fixed.
- **Mutation:** Stryker finds surviving mutant in date validation — writes a test, mutation score rises to 85%.
- **Verification:** verification script runs all 3 scenarios against the SUT — all pass.
- **Commit:** everything to `feature/scheduled-posts`.
