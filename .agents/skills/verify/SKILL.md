---
name: verify
description: Translate Gherkin scenarios into deterministic verification scripts that manipulate the system under test (SUT) and produce hard pass/fail per scenario. Use after implementation to validate acceptance criteria, or called by /implement in its verification step.
when_to_use: Verify implementation against Gherkin, run deterministic test scripts, validate SUT behavior, confirm acceptance criteria, translate Gherkin to executable tests, deterministic verification
---

Translation → Execution → Assertion. Your job is to turn Gherkin scenarios into scripts that **touch the real system** and produce hard pass/fail — not confidence scores, not prose summaries.

## When to activate

- Called by `/implement` in its verification step (step 6).
- User says "verify this against the spec" or "run the Gherkin scenarios."
- A `ready-for-agent` spec and Gherkin files exist in `docs/specs/` and `docs/gherkin/`.

## Process

### 1. Gather inputs

- Read `docs/gherkin/<feature>.feature` — all scenarios to cover.
- Read `docs/qa/<feature>.md` for acceptance criteria, edge cases, and the documented **observable outputs** (what `Then` steps can assert on).
- Read `CONTEXT.md` (if present) for ubiquitous language.
- Inspect the SUT boundary: how does an external caller interact with it? (CLI entry point, HTTP endpoint, public library API.)

### 2. Map scenarios to cases

Follow the protocol in `.agents/skills/bdd/references/verification-protocol.md`:

- Each `Scenario` → one test case.
- `Scenario Outline` + `Examples` table → one test case per row.
- Each `Step` → a step definition matched by Regex or Cucumber Expression.
- Capture groups in step text become arguments to the step function.

### 3. Write step definitions

Step definitions **manipulate the SUT** — they don't mock internals. Each function:

- **`Given`**: set up preconditions by calling the SUT's public interface (create a todo, seed a database, set an env var).
- **`When`**: trigger the action under test.
- **`Then`**: assert against an **observable output**, comparing expected → actual. If the assertion fails, raise an error (don't return false).

Pick the manipulation style that matches the SUT:

- **CLI**: step defs shell out to the entry point.
- **HTTP API**: step defs send requests and inspect responses.
- **Library**: step defs call public functions and inspect return values.

The pass/fail contract (from `.agents/skills/bdd/references/verification-protocol.md`):

- A step **passes** only if its definition runs without raising.
- A step **fails** only if it raises an error.
- An `UNDEFINED` step (no matching definition) → following steps → `SKIPPED`.

### 4. Execute

Run the full suite. Don't stop at the first failure — run all scenarios so the report is complete.

### 5. Report

Per scenario:

- **PASSED** — all steps ran without error.
- **FAILED** — a step raised an error. Show the assertion message + expected vs. actual.

Summary: X scenarios passed, Y failed, Z total. No confidence scores. No prose fluff.

## Loop structure

- **TDD** writes *unit-level* tests at seams during development (the inner loop of `implement`).
- **verify** writes *end-to-end* tests at the SUT boundary (a hardening loop).
- **verify** is called by `implement` after code review. If scenarios fail, `implement` loops back to TDD with new failing tests — then re-verifies.

You iterate until **all** scenarios pass deterministically, not until confidence is "high enough."

## Worked example

Feature: `docs/gherkin/admin-csv-export.feature`

```gherkin
Feature: Admin CSV export

  Scenario: export users with header row
    Given a user named "alice" exists
    When admin exports users to CSV
    Then the CSV has a header row "id,name,email"
    And the CSV has a row "1,alice,alice@example.com"
```

Step definitions (TypeScript — adapt to project language):

```typescript
import { Given, When, Then } from "@cucumber/cucumber";
import { execFileSync } from "child_process";
import { readFileSync } from "fs";
import { strict as assert } from "assert";

let csv: string;

Given("a user named {string} exists", (name: string) => {
  execFileSync("./cli", ["seed", "--name", name]);
});

When("admin exports users to CSV", () => {
  csv = execFileSync("./cli", ["admin", "export", "--format", "csv"], {
    encoding: "utf-8",
  });
});

Then("the CSV has a header row {string}", (expected: string) => {
  const firstLine = csv.split("\n")[0];
  assert.equal(firstLine, expected, `header row mismatch`);
});

Then("the CSV has a row {string}", (expected: string) => {
  const lines = csv.split("\n");
  assert.ok(lines.includes(expected), `expected row not found: ${expected}`);
});
```

Execution output:

```
Feature: Admin CSV export
  Scenario: export users with header row  PASSED

1 scenario (1 passed)
4 steps (4 passed)
```
