# QA spec checklist
Use this to verify the QA spec + Gherkin are complete before handing to downstream agents.

## Gherkin
- [ ] One `Feature:` per `.feature` file; first keyword is `Feature:`.
- [ ] `Background` used for shared Given steps; ≤4 lines; vivid.
- [ ] Each Scenario has 3–5 steps; one behaviour per scenario.
- [ ] Steps structured Given → When → Then; `Then` targets an observable output.
- [ ] No duplicate step text across keywords.
- [ ] `@tag` references external requirement/issue IDs (traceability).
- [ ] `Scenario Outline` used for data-driven cases with at least one `Examples` table.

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

## Questions block
- [ ] No unresolved red (question) cards carried into Gherkin. Flag and stop if any.
