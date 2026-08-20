# Verification protocol
How a downstream verification agent translates QA/Gherkin artifacts into a deterministic pass/fail result against the SUT.

## Translation
1. Each Gherkin `Scenario` → a `TestCase`. `Scenario Outline` + `Examples` → one TestCase per row.
2. Each `Step` → matched to a **step definition** (Regex or Cucumber Expression). The step text is the contract; the keyword is ignored.
3. Step definitions manipulate the SUT; capture groups / parameters become method arguments.
4. `Then` steps make **assertions** comparing expected → actual on an observable output.

## Pass/fail contract
- A step is `PASSED` only if its step definition ran **without raising an error**. Return values like `null`/`false` do NOT fail a step.
- A step is `FAILED` only if the definition raises an error.
- Status enum: `UNKNOWN | PASSED | SKIPPED | PENDING | UNDEFINED | AMBIGUOUS | FAILED`.
  - `UNDEFINED`: no matching step definition (every following step in the scenario → `SKIPPED`).
  - `AMBIGUOUS`: more than one definition matched the step text.
- **Success**: a scenario/run is successful when **all steps pass AND all hooks pass** with no other exceptions.

## Hooks
- `Background` steps run before each scenario (after `Before` hooks). Prefer `Background` over a `Before` hook for human-readable setup.
- `BeforeAll`/`AfterAll` = suite-level setup/teardown.
- Hooks may be scoped by tag expression.

## Agent responsibilities
- The qa-spec-author must document, in the QA spec, which outputs are observable (the `Then` targets) so the verification agent can assert on them.
- Edge cases and boundary scenarios become explicit test cases the verification script must cover.
- Unresolvable questions must be flagged — do not author scenarios for unknowns.
