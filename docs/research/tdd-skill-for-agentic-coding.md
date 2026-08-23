# TDD for Agentic Coding
*Research summary drawn from primary sources: Matt Pocock's `tdd` skills, Encyclopedia of Agentic Coding Patterns, Cucumber docs, Martin Fowler's bliki.*

## Scope & sources

This report answers: how should a `tdd` skill work for agentic coding? What is the red-green loop driven from Gherkin scenarios, how do step definitions bridge Gherkin to test code, how are seams identified, what anti-patterns to avoid, and how does the human/agent division of labor work?

Primary sources: Matt Pocock's `tdd` skill and `tests.md`; Encyclopedia of Agentic Coding Patterns on TDD, Red/Green TDD, and Verification Loop; Cucumber step definitions docs; Martin Fowler's "TDD in the agent loop"; TDAD paper (arXiv:2603.17973). _Note: the Encyclopedia of Agentic Coding Patterns (aipatternbook.com) provides the agentic-coding framing; core TDD principles above are grounded in Matt Pocock's and Martin Fowler's primary sources._

---

## 1. WHAT TDD IS (FOR AGENTS)

- **Claim:** TDD is "write the test before the code, and let failing tests drive every line of implementation." The act of writing a unit test is more an act of design than of verification — each test encodes a requirement in executable form.
  _Source: https://aipatternbook.com/test-driven-development ("Write the test before the code, and let failing tests drive every line of implementation")_
- **Claim:** For agentic workflows, TDD becomes a steering mechanism: "Instead of describing what you want in prose, you write a failing test that defines what you want in code. The agent gets an unambiguous target and can iterate autonomously until it reaches green."
  _Source: https://aipatternbook.com/test-driven-development (How It Plays Out, agentic workflows paragraph)_
- **Claim:** The human/agent division: "When working with an AI agent, write the tests yourself and let the agent write the implementation. Your tests encode your intent; the agent's code fulfills it."
  _Source: https://aipatternbook.com/test-driven-development (Tip: "When working with an AI agent, write the tests yourself and let the agent write the implementation")_

## 2. THE RED-GREEN-REFACTOR LOOP

- **Claim:** The Red/Green TDD loop is a strict three-step cycle: (1) **Red** — write one test describing one small behavior, run it, watch it fail (the failure confirms the test checks something); (2) **Green** — write the simplest code that makes the test pass (no elegance, performance, or generality); (3) **Refactor** — clean up duplication, unclear names, clumsy structure, running tests after each change. Repeat.
  _Source: https://aipatternbook.com/red-green-tdd ("Follow a strict three-step loop: Red… Green… Refactor… Then start the loop again")_
- **Claim:** Never skip the red step: "If you write code without a failing test, you've left the loop. If you write a test that already passes, you haven't proven anything new. The red step is what keeps you honest."
  _Source: https://aipatternbook.com/red-green-tdd ("The discipline that matters most is never skipping the red step")_
- **Claim:** In agentic coding, the red/green loop gives agents "a tight feedback cycle": the human writes a failing test (red), the agent writes code and iterates until green, then (human or agent) refactors. Each cycle is small enough to catch drift immediately.
  _Source: https://aipatternbook.com/red-green-tdd (How It Plays Out, agentic coding paragraph)_

## 3. SEAMS (WHERE TESTS GO)

- **Claim:** A seam is the public boundary at which you observe behavior without reaching inside the implementation. Tests live at seams, never against internals. "Before writing any test, write down the seams under test and confirm them with the user. No test is written at an unconfirmed seam."
  _Source: https://github.com/mattpocock/skills/blob/main/skills/engineering/tdd/SKILL.md ("Seams: where tests go")_

## 4. STEP DEFINITIONS (GHERKIN → TEST CODE)

- **Claim:** A step definition is a method with an expression (Cucumber Expression or Regular Expression) that links it to Gherkin steps. When Cucumber executes a Gherkin step, it looks for a matching step definition and passes captured parameters (e.g. `{int}`, `{string}`) as typed arguments to the method.
  _Source: https://cucumber.io/docs/cucumber/step-definitions ("A Step Definition is a method with an expression that links it to one or more Gherkin steps"; parameter type extraction)_
- **Claim:** Step definitions are the bridge from feature file to code; all step definitions are loaded before execution. For each scenario, the Given/When/Then steps map to step definition methods that set up state, trigger behavior, and assert outcomes.
  _Source: Our existing research: docs/research/qa-and-gherkin-for-agent-workflows.md §4.1 ("Step definitions are the bridge from feature file to code"; "Cucumber matches a step against the step definition's expression")_

## 5. ANTI-PATTERNS

- **Claim:** Three TDD anti-patterns to avoid: (1) **Implementation-coupled** — mocks internal collaborators, tests private methods, breaks on refactor ("the tell: the test breaks when you refactor but behavior hasn't changed"); (2) **Tautological** — expected value restates the implementation ("expected = items.reduce(...)" when the code also reduces, so it passes by construction); (3) **Horizontal slicing** — writing all tests first then all implementation. Work vertical slices instead: one test → one implementation → repeat.
  _Source: https://github.com/mattpocock/skills/blob/main/skills/engineering/tdd/SKILL.md ("Anti-patterns"); https://github.com/mattpocock/skills/blob/main/skills/engineering/tdd/tests.md (Good/Bad test examples)_
- **Claim:** Expected values in tests must come from an independent source of truth (a known-good literal, a worked example, the spec) — not from recomputing the same way the code does.
  _Source: https://github.com/mattpocock/skills/blob/main/skills/engineering/tdd/tests.md (tautological test examples)_

## 6. VERIFICATION LOOP (HOW THE LOOP ITERATES)

- **Claim:** The verification loop is change → test → inspect → iterate: the agent modifies code, runs tests/typecheck/lint, reads results, and if something fails, analyzes and corrects. A failing test gives the agent a concrete exit condition to loop against.
  _Source: https://aipatternbook.com/verification-loop ("The basic loop is: 1. Change, 2. Test, 3. Inspect, 4. Iterate"); https://aipatternbook.com/test-driven-development ("A failing test gives an agent a concrete exit condition to loop against")_
- **Claim:** Verification works at multiple granularities; run fastest checks first: unit tests (catch functional errors quickly), type checkers (structural), linters (style/common), integration tests (boundaries).
  _Source: https://aipatternbook.com/verification-loop ("Verification works at multiple granularities… fastest checks first")_
- **Claim:** Don't trust agent-generated tests as the only verification — "An agent can write code and tests that agree with each other while both being wrong. Use existing tests, human-written tests, and manual inspection as anchors."
  _Source: https://aipatternbook.com/verification-loop (Warning: "Don't trust agent-generated tests as your only verification")_

## 7. TDAD (TEST-DRIVEN AGENTIC DEVELOPMENT)

- **Claim:** TDAD agents given a graph-based test-impact map (which tests to run, which dependencies to check) reduced regressions by 70% on SWE-bench Verified. Conversely, agents given only procedural TDD instructions without specific test targets actually performed worse than a vanilla baseline.
  _Source: arXiv:2603.17973 (https://arxiv.org/abs/2603.17973)_
- **Claim:** The lesson: don't hand the agent a philosophy ("practice TDD") — hand it a failing test and the command to run it. The tdd skill must surface concrete test targets and a fast harness, not vague instructions.
  _Source: https://aipatternbook.com/test-driven-development (How It Plays Out: "telling an agent 'practice TDD' without pointing it at specific tests actually increased regressions")_

## 8. REFACTOING DISCREPANCY (NOTE)

- **Claim:** There is a design disagreement about whether refactoring is part of the TDD loop. The aipatternbook's Red/Green TDD includes Refactor as step 3 of every cycle. Matt Pocock's tdd skill separates it: "Refactoring is not part of the loop. It belongs to the review stage (see the code-review skill)."
  _Source: https://aipatternbook.com/red-green-tdd ("Refactor… Then start the loop again"); https://github.com/mattpocock/skills/blob/main/skills/engineering/tdd/SKILL.md ("Refactoring is not part of the loop. It belongs to the review stage")_
- **Decision:** For this project, follow Matt's separation — the tdd skill focuses on Red→Green only. Refactoring is handled by `/code-review` as a review-stage concern, keeping the TDD inner loop fast and focused.

---

## Canonical primary source URLs
- Matt Pocock — tdd skill: `https://github.com/mattpocock/skills/blob/main/skills/engineering/tdd/SKILL.md`
- Matt Pocock — tdd tests.md: `https://github.com/mattpocock/skills/blob/main/skills/engineering/tdd/tests.md`
- Encyclopedia — Test-Driven Development: `https://aipatternbook.com/test-driven-development`
- Encyclopedia — Red/Green TDD: `https://aipatternbook.com/red-green-tdd`
- Encyclopedia — Verification Loop: `https://aipatternbook.com/verification-loop`
- Cucumber step definitions: `https://cucumber.io/docs/cucumber/step-definitions`
- Martin Fowler — TDD in the agent loop: `https://martinfowler.com/articles/exploring-gen-ai/tdd-in-the-agent-loop.html`
- TDAD paper: `https://arxiv.org/abs/2603.17973`

---

*Generated by retrieving and reading the primary sources listed above.*
