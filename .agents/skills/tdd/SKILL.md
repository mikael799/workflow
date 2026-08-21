---
name: tdd
description: Drive test-first development in red-green cycles from Gherkin scenarios, writing a failing test then minimal code to pass. Called by implement as the inner work loop.
when_to_use: TDD red-green, drive implementation from Gherkin
---

Called by `/implement` to drive the red-green loop for each Gherkin scenario. Write tests that encode the spec's expected behavior, then write the minimum code to make them pass.

## When to activate

- Called by `/implement` during its TDD step.
- A Gherkin feature file exists at `docs/gherkin/` with scenarios to implement.
- You need behavior verified through tests before implementation is considered done.

## Process

### 1. Read the Gherkin scenarios

**Done when:** all scenarios are read, each Given/When/Then is identified, and the test layer is confirmed from the pyramid reference.

Read `docs/gherkin/<feature>.*.feature`. For each scenario, identify:

- **Given:** preconditions or setup
- **When:** the action that triggers behavior
- **Then:** the expected outcome (the assertion)

Read `.agents/skills/tdd/references/test-pyramid.md` to confirm which test layer (unit, integration, E2E) matches the SUT type.

### 2. Confirm seams

A **seam** is the public interface at which you observe behavior without reaching inside. Before writing any test, identify and confirm the seams with the user. Tests live at seams, never against internals.

**Done when:** every Given/When/Then step in the scenario has a confirmed seam, and no test reaches into internals.

### 3. Red → Green (inner loop)

For each scenario, in order:

1. **Red.** Write a test encoding the Given/When/Then behavior. Expected values come from the spec or a known literal — never from recomputing the same way the code does. Run the test. It must fail (missing implementation, assertion error, or compile error). If it passes immediately, you haven't proven anything — revise until it's genuinely failing.

2. **Green.** Write the minimal code to make the test pass. No speculative features. No generalizing for the next test.

3. Repeat until all scenarios pass green.

**Anti-patterns:**

- **Implementation-coupled** — mocking internal collaborators or testing private methods. The tell: the test breaks when you refactor but behavior hasn't changed.
- **Tautological** — the expected value restates the implementation (e.g. `expect(sum).toBe(items.reduce((a, b) => a + b, 0))`). It passes by construction and can never disagree with the code.
- **Horizontal slicing** — writing all tests first, then all implementation. Work **vertical slices** instead: one test → one implementation → repeat, each test a tracer bullet.

### Tips for durable tests

- **Parameterized tests for data-driven specs**: a `Scenario Outline` + `Examples` table maps to one test per row — use parameterized tests (Vitest `test.for(...)`, or `it.each` / `test.each`) rather than hand-rolled `for` loops, so each row reports as its own case.
- **When to mock**: never mock the thing under test (let it run for real); only mock slow or non-deterministic dependencies (network requests, timers, file/DB access). Prefer real, fast implementations when they're reliable — the closer tests are to real usage, the more confidence they give.
- **Isolate state**: start each test from a clean slate and avoid shared mutable module state between tests.

### 4. Defer refactoring

Refactoring belongs to `/code-review`. Leave the test suite clean as the safety net for the review stage.

## Worked example

Gherkin scenario:
```gherkin
Scenario: create todo with valid title succeeds
  Given a todo list exists
  When a todo is created with title "Buy milk"
  Then the todo list contains a todo titled "Buy milk"
```

**Red:**
```typescript
test("create todo with valid title succeeds", () => {
  const list = createTodoList();
  list.add({ title: "Buy milk" });
  expect(list.all[0].title).toBe("Buy milk"); // expected from spec
});
// Fails: createTodoList doesn't exist
```

**Green:**
```typescript
function createTodoList() {
  const items: Todo[] = [];
  return {
    all: items,
    add: (t: Todo) => { items.push(t); }
  };
}
```

Next cycle starts with the next scenario ("reject empty title") — Red (test expects rejection), Green (add validation), repeat.
