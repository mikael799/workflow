---
name: bdd
description: Creates QA specification documents and Gherkin feature files from HITL decisions or requirements, producing acceptance criteria, edge cases, and traceability as the single source of truth for downstream feature-breakdown, ticket (GitHub Issues) breakdown, TDD, code-review, mutation-testing, and deterministic-verification agents. Use when the user wants QA docs, Gherkin specs, acceptance criteria authored, or decisions captured as automation artifacts.
when_to_use: Write QA specs, author Gherkin feature files, capture acceptance criteria, run Example Mapping discovery, create BDD specs from requirements or HITL decisions
---

## Job
Produce two artifacts that downstream agents consume as the single source of truth:

1. **QA spec** — Markdown at `docs/qa/<feature>.md`. Captures discovery (Example Mapping: rules/examples/questions), edge cases, acceptance criteria, scope, traceability, and verification hooks.
2. **Gherkin** — `.feature` files at `docs/gherkin/`. Executable specs for TDD and verification agents.

## When to activate
- User wants QA documentation or Gherkin feature files written.
- HITL decisions need to be captured as artifacts for downstream agents.
- Requirements need acceptance criteria before TDD/ticket breakdown.

## Process

### 1. Gather context
- Read `$ARGUMENTS` as the requirement/HITL-decision source.
- If a `ready-for-agent` spec exists in `docs/specs/`, read it for acceptance criteria.
- Read `CONTEXT.md` (if present) for the project's ubiquitous language and domain terms.
- Identify the SUT boundary: what the feature reads/writes/observes.
- If input is missing or ambiguous, ask the human — do not guess discovery.

### 2. Discovery (Example Mapping)
- **Rules** (blue): acceptance criteria / constraints.
- **Examples** (green): concrete scenarios per rule.
- **Questions** (red): unknowns that block scenario writing.
- **New stories** (yellow): out-of-scope slices.
- If any Question is unresolvable, flag it and stop until a human resolves it.

### 3. Author Gherkin
- One `.feature` per feature; `Feature:` is the first keyword.
- `Background` for Given steps shared by all scenarios in the feature (≤4 lines).
- `Rule` to group scenarios for one business rule (Gherkin 6+).
- Scenario: `Given` (preconditions) → `When` (action) → `Then` (observable outcome); `And`/`But` for additions. Keep **3–5 steps**; one behaviour per scenario.
- `@tag` with external requirement/issue IDs for traceability (tags inherit to children).
- See `references/gherkin-syntax.md` for keyword rules and naming conventions.

### 4. Write the QA spec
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
- Verification agent (translates Gherkin → step definitions → SUT manipulation → deterministic pass/fail)

## Worked example
Input: "As an admin, export users to CSV."
- Discovery: Rule="CSV with header row + one row per user"; Example="3 users → header + 3 rows"; Question="header on 0 users?"
- `docs/gherkin/admin-csv-export.feature`: Feature + Background + 2 Scenarios (happy, empty)
- `docs/qa/admin-csv-export.md`: discovery table, acceptance criteria, edge cases, `@admin-csv-export` tag, verification hooks.
