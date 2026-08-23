# QA spec checklist
Use this to verify the QA spec + Gherkin are complete before handing to downstream agents.

## Gherkin
- [ ] One `Feature:` per `.feature` file; first keyword is `Feature:`.
- [ ] Feature description documents business rules or user story — not a pointless restatement of the title.
- [ ] `Background` used only for Given steps shared verbatim across **every** scenario; ≤4 lines; vivid (named actors).
- [ ] `Rule` keyword groups scenarios by business rule for larger features.
- [ ] Each Scenario has 3–5 steps; **one `When` / one `Then`** (one behaviour per scenario).
- [ ] Steps are **declarative** (describe *what*), not procedural UI clicks (*how* — "click", "type", "visit").
- [ ] No "I" pronoun; actors are named and role-based (e.g. "the trainer", "Alice").
- [ ] Concrete, realistic example data — not vague placeholders ("User 1", "some data").
- [ ] `Then` steps assert on **observable output** (UI text, URL, response) — never on DB rows or internal state.
- [ ] No duplicate step text across keywords.
- [ ] `@tag` references external requirement/issue IDs (traceability); tags inherit to children.
- [ ] `Scenario Outline` used for data-driven cases with at least one `Examples` table.
- [ ] Scenario names describe the one behaviour being illustrated.

## QA spec doc (`docs/qa/<feature>.md`)
- [ ] Feature summary + `As an <actor> / I want <feature> / So that <benefit>`.
- [ ] Scope: in / out clearly bounded.
- [ ] Discovery: rules, examples, questions captured.
- [ ] Acceptance criteria mapped to Gherkin scenarios.
- [ ] Edge cases surfaced (boundary, error, interesting inputs).
- [ ] Preconditions (`Given`) and postconditions (`Then`) explicit.
- [ ] Traceability: requirement/issue tags listed.
- [ ] Verification hooks: how pass/fail is determined.
- [ ] Links to `.feature` file(s).

## Testing approach
- [ ] SUT type identified (library, HTTP API, web app, CLI).
- [ ] Each Gherkin scenario mapped to the appropriate test layer (unit / integration / e2e): verify at the layer closest to the code surface that still tests real behavior — Library → unit, HTTP API → integration, Web/CLI app → E2E. (Full rationale: `../tdd/references/test-pyramid.md`.)

## Questions block
- [ ] No unresolved red (question) cards carried into Gherkin. Flag and stop if any.
