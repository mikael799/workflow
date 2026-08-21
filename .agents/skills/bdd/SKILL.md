---
name: bdd
description: Author Gherkin feature files and QA spec docs from requirements.
when_to_use: Create BDD specs from requirements
---

## What this produces

1. **QA spec** — `docs/qa/<feature>.md`. Discovery (rules, examples, questions), edge cases, acceptance criteria, scope, traceability, verification hooks.
2. **Gherkin** — `docs/gherkin/<feature>.feature`. Executable specs for TDD and acceptance agents.

## When to activate
- User wants BDD specs with acceptance criteria from requirements.

## Process

### 1. Gather context
**Done when:** the requirement source, any ready-for-agent spec, `CONTEXT.md`, and SUT boundary are all read.
- Read `$ARGUMENTS` as the requirement/HITL-decision source.
- If a `ready-for-agent` spec exists in `docs/specs/`, read it for acceptance criteria.
- Read `CONTEXT.md` (if present) for the project's ubiquitous language and domain terms.
- Identify the SUT boundary: what the feature reads/writes/observes.
- Confirm any missing or ambiguous input with the human before proceeding.

### 2. Discovery (Example Mapping)
**Done when:** all rules, examples, questions, and out-of-scope slices are mapped; unresolvable questions are flagged.
- **Rules** (blue): acceptance criteria / constraints.
- **Examples** (green): concrete scenarios per rule.
- **Questions** (red): unknowns that block scenario writing.
- **New stories** (yellow): out-of-scope slices.
- Flag any unresolvable Question and stop until a human resolves it.

### 3. Author Gherkin
**Done when:** one `.feature` per feature with `Feature:`, `Background` (≤4 lines), `Rule` groupings, 3–5-step scenarios, and `@tag` traceability — all style-checked against `references/gherkin-syntax.md`.
- One `.feature` per feature; `Feature:` is the first keyword.
- `Background` for Given steps shared by all scenarios in the feature (≤4 lines).
- `Rule` to group scenarios for one business rule (Gherkin 6+).
- Scenario: `Given` (preconditions) → `When` (action) → `Then` (observable outcome); `And`/`But` for additions. Keep **3–5 steps**; one `When` per scenario.
- `@tag` with external requirement/issue IDs for traceability (tags inherit to children).
- Follow the style guidance in `references/gherkin-syntax.md` (declarative steps, named actors, observable `Then`).

### 4. Write the QA spec
**Done when:** `docs/qa/<feature>.md` contains all required sections: feature summary (user story format), scope (in/out), discovery, acceptance criteria mapped to Gherkin, edge cases, preconditions/postconditions, traceability, verification hooks, and `.feature` links.
At `docs/qa/<feature>.md`:
- Feature (summary + `As an <actor> / I want <feature> / So that <benefit>`)
- Scope (in / out)
- Discovery (rules, examples, questions)
- Acceptance criteria (mapped to Gherkin scenarios)
- Edge cases (boundary / error / interesting inputs)
- Preconditions & postconditions (Given/Then mapping)
- Traceability (requirement / issue tags)
- Verification hooks (how pass/fail is decided — see `references/verification-protocol.md`)
- Links to `.feature` file(s)

### 5. Verify
**Done when:** every item in `references/qa-spec-checklist.md` passes.
Run the checklist at `references/qa-spec-checklist.md`. Every item: pass.

## Directory layout
```
docs/qa/<feature>.md
docs/gherkin/<feature>.feature
references/gherkin-syntax.md
references/qa-spec-checklist.md
references/verification-protocol.md
```

## Downstream handoff
The QA spec + `.feature` files are the single source of truth consumed by:
- Feature-breakdown agent
- Ticket (GitHub Issues) breakdown agent
- TDD agent (writes failing tests first, then implementation)
- Code-review agent
- Mutation-testing agent
- Acceptance agent (translates Gherkin → step definitions → SUT manipulation → deterministic pass/fail)

## Worked example
Input: "As an admin, export users to CSV."
- Discovery: Rule="CSV with header row + one row per user"; Example="3 users → header + 3 rows"; Question="header on 0 users?"
- `docs/gherkin/admin-csv-export.feature`: Feature + Background + 2 Scenarios (happy, empty)
- `docs/qa/admin-csv-export.md`: discovery table, acceptance criteria, edge cases, `@admin-csv-export` tag, verification hooks.
