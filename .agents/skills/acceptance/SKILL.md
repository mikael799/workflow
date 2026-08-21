---
name: acceptance
description: Translate Gherkin scenarios into deterministic acceptance scripts that manipulate the SUT and produce hard pass/fail per scenario. Called by /implement in its acceptance step.
when_to_use: Run acceptance criteria against the SUT, execute Gherkin scenarios, validate implementation deterministically
---

Translation → Execution → Assertion. Your job is to turn Gherkin scenarios into scripts that **touch the real system** and produce hard pass/fail — not confidence scores, not prose summaries.

## When to activate

- Called by `/implement` in its acceptance step (step 6).
- User says "run the Gherkin scenarios" or "acceptance-test this."
- A `ready-for-agent` spec and Gherkin files exist in `docs/specs/` and `docs/gherkin/`.

## Process

### 1. Gather inputs

**Done when:** the feature file, QA spec, and SUT boundary/type are all read.

- Read `docs/gherkin/<feature>.feature` — all scenarios to cover.
- Read `docs/qa/<feature>.md` for acceptance criteria, edge cases, and the documented **observable outputs** (what `Then` steps can assert on).
- Read `CONTEXT.md` (if present) for ubiquitous language.
- Inspect the SUT boundary and type (library, HTTP API, web app, CLI). See `.agents/skills/tdd/references/test-pyramid.md` for how the SUT type selects the test layer.

### 2. Map scenarios to cases

**Done when:** every `Scenario` and every `Examples` row maps to a concrete case with step definitions.

Follow the protocol in `.agents/skills/bdd/references/verification-protocol.md`:

- Each `Scenario` → one test case.
- `Scenario Outline` + `Examples` table → one test case per row.
- Each `Step` → a step definition matched by Regex or Cucumber Expression.
- Capture groups in step text become arguments to the step function.

### 3. Write step definitions

**Done when:** every scenario step has a definition that calls the SUT public interface (no internals).

Step definitions **call the SUT's public interface** — never reach into internals. Each function:

- **`Given`**: set up preconditions by calling the SUT's public interface (create a todo, seed a database, set an env var).
- **`When`**: trigger the action under test.
- **`Then`**: assert against an **observable output**, comparing expected → actual. If the assertion fails, raise an error.

Pick the manipulation style that matches the SUT:

- **CLI**: step defs shell out to the entry point.
- **HTTP API**: step defs send requests and inspect responses.
- **Library**: step defs call public functions and inspect return values.
- **Web app**: tests drive the browser through the user's outer interface. For a web-app SUT, use **Playwright** to map Given/When/Then onto navigation + interaction + assertion.
  - Locators: use built-in methods (`getByRole`, `getByTestId`, `getByText`) — prefer user-facing attributes over CSS classes.
  - Assertions: use **web-first, auto-waiting assertions** (`expect(loc).toBeVisible()`), never `expect(await loc.isVisible()).toBe(true)`.
  - Isolation: start each test with `beforeEach` + `page.goto`.
  - Debugging: on CI failure, use `trace: 'on-first-retry'` + the trace viewer.
  - Sharding: split CI runs with `--shard`.

The pass/fail contract (from `.agents/skills/bdd/references/verification-protocol.md`):

- A step **passes** only if its definition runs without raising.
- A step **fails** only if it raises an error.
- An `UNDEFINED` step (no matching definition) → following steps → `SKIPPED`.

### 4. Execute

Run the full suite. Report every scenario before stopping — completeness over early exit.

### 5. Report

Per scenario:

- **PASSED** — all steps ran without error.
- **FAILED** — a step raised an error. Show the assertion message + expected vs. actual.

Summary: X scenarios passed, Y failed, Z total. No confidence scores. No prose fluff.

## Loop structure

- **TDD** writes *unit-level* tests at seams during development (the inner loop of `implement`).
- **acceptance** writes *end-to-end* tests at the SUT boundary (a hardening loop).
- **acceptance** is called by `implement` after code review. If scenarios fail, `implement` loops back to TDD with new failing tests — then re-runs acceptance.

You iterate until **all** scenarios pass deterministically, not until confidence is "high enough."

## Worked example

Feature: `docs/gherkin/admin-csv-export.feature`

```gherkin
Feature: Admin CSV export
  An admin exports the user list to a CSV file with a header row and one row per user.

  Scenario: export users with header row
    Given a user named "alice" exists
    When the admin exports users to CSV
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

### Web app (Playwright) realization

For a web SUT — the project's case (Playwright is the E2E tool) — each Gherkin `Scenario` maps to one Playwright `test` rather than a Cucumber step-definition registry. `Given` = navigation/setup, `When` = interaction, `Then` = a web-first assertion; a `Scenario Outline` + `Examples` table becomes one test per row (or a data-driven `test.for(...)`).

```gherkin
Feature: Browse pokemon list
  Scenario: First page shows 20 pokemon
    Given the trainer is on the pokedex home page
    When the trainer loads the pokemon list
    Then the trainer sees 20 pokemon cards
```

```typescript
import { test, expect } from '@playwright/test'

test('First page shows 20 pokemon', async ({ page }) => {
  await page.goto('/')                                   // Given
  const cards = page.getByTestId('pokemon-card')
  await page.getByTestId('pokemon-list').waitFor()      // When: list rendered
  await expect(cards).toHaveCount(20)                   // Then (web-first, auto-waiting)
  await expect(cards.first()).toContainText('bulbasaur')
})
```

Execution: `npx playwright test`. A scenario passes only when every web-first assertion holds without raising; it fails on the first raised error. Debug CI failures with `trace: 'on-first-retry'` (set in `playwright.config.ts`) + the trace viewer, and shard with `--shard`.
