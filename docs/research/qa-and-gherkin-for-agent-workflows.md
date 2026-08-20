# QA Specifications & Gherkin for Agent Workflows
*Research summary drawn from primary/authoritative sources only (official docs, the Gherkin AST/message spec, Martin Fowler's bliki/articles). Secondary blog posts and test-tool vendor write-ups were deliberately excluded.*

## Scope & sources note

This report answers four author-specified questions: (1) what a QA specification document should contain when its consumers are downstream automation agents (TDD/verification agents), (2) Gherkin syntax and keyword/naming conventions, (3) how feature files act as executable specifications and a single source of truth, and (4) how a verification agent translates those artifacts into a deterministic pass/fail script against the system under test (SUT).

Primary sources consulted and retrieved successfully are listed in the canonical appendix. Two items named in the brief could not be located as canonical BDD primary sources — they are flagged explicitly in the *Inaccessible / unlocated sources* appendix rather than substituted with secondary write-ups.

---

## 1. WHAT a QA specification should contain to feed automation agents

The premise shared by Cucumber/BDD and Gauge is that the specification *is* the executable test, so the spec must be authored so an agent can turn each line into code that manipulates the SUT and asserts an outcome.

### 1.1 Concrete, real-world examples are the spec
- **Claim:** The specification should capture shared understanding through concrete, real-world examples that illustrate behaviour; documentation and automated tests are deliberate side-effects of the real goal, which is valuable, working software built from small examples.
  _Source: https://cucumber.io/docs/bdd/ ("What is BDD?". "We use concrete, real-world examples of the system from the users' perspective... Over time, the documented examples become an asset that enables your team to continue confidently and rapidly making changes.")_
- **Claim:** Acceptance criteria for a user story are best written in executable, business-readable language using Gherkin (Given/When/Then), because they must be both human-agreed and machine-checkable.
  _Source: https://cucumber.io/docs/terms/user-story/ ("Acceptance criteria are conditions that a (software) product must satisfy... These are best written using the Cucumber language and Gherkin syntax.")_
- **Claim:** A good user story is INVEST and frames acceptance criteria around Who/What/Why (`As an <actor> / I want <feature> / So that <benefit>`), giving the agent the behavioural intent to translate into scenarios.
  _Source: https://cucumber.io/docs/terms/user-story/ (INVEST list; story format)_

### 1.2 Capturing Discovery (rules, edge cases, open questions)
- **Claim:** Before a story is pulled into development, a discovery conversation should map **rules** (acceptance criteria/constraints), **examples** (cases that illustrate them), **questions** (unknowns/deferred assumptions), and any **new/sliced user stories** out of scope — captured as Example Mapping cards (yellow story, blue rules, green examples, red questions) so the agent receives a complete, agreed picture.
  _Source: https://cucumber.io/docs/bdd/example-mapping/ and https://cucumber.io/docs/bdd/discovery-workshop/ ("Concrete examples... are a great basis for our acceptance tests"; "rules that summarise a set of examples, or express other constraints"; "questions that cannot be answered"; Example Mapping card colours)_
- **Claim:** The discovery workshop's "Three Amigos" (product owner, developer, tester) should attend so that the tester explicitly surfaces **edge cases** before any code/test is written, preventing the agent from guessing boundary behaviour.
  _Source: https://cucumber.io/docs/bdd/discovery-workshop/ ("at a bare minimum your Three Amigos should be present: a product owner, a developer, and a tester... your tester will address any edge cases that could arise")_

### 1.3 Preconditions & postconditions (the Given/Then structure)
- **Claim:** **Preconditions** for a scenario are expressed as `Given` steps: they describe the state of the world before the behaviour being specified and are interpreted by the runner as commands that bring the SUT into a known state (equivalent to "preconditions" in use-case terms).
  _Source: https://martinfowler.com/bliki/GivenWhenThen.html ("The given part describes the state of the world before... the pre-conditions to the test"); https://cucumber.io/docs/gherkin/reference ("Given steps describe the initial context... It is typically something that happened in the past... put the system in a known state before the user starts interacting"; "If you were creating use cases, Given's would be your preconditions.")_
- **Claim:** The **central event/action** under test is a `When` step; Cucumber executes steps in the order written, so the Given→When→Then sequence encodes the setup→action→verify flow the agent must reproduce.
  _Source: https://cucumber.io/docs/gherkin/reference ("When steps are used to describe an event, or an action"); https://martinfowler.com/bliki/GivenWhenThen.html_
- **Claim:** **Postconditions/expected outcomes** are asserted in `Then` steps, and the assertion must target an **observable output** (report, UI, message) rather than deeply buried internal state such as a database row.
  _Source: https://cucumber.io/docs/gherkin/reference ("Then steps describe an expected outcome... An outcome should be on an observable output... While it might be tempting to implement Then steps to look in the database - resist that temptation!")_

### 1.4 Requirements traceability
- **Claim:** Traceability to external requirements/issues is supported via **tags**: tags may be placed on `Feature`/`Rule`/`Scenario`/`Scenario Outline`/`Examples`, are **inherited** by descendant elements, and can reference IDs in external requirement/issue-tracking/test-management tools which a custom reporting plugin turns into links — directly binding automated scenarios to requirements.
  _Source: https://cucumber.io/docs/cucumber/api/ ("Tags can refer to IDs in external systems such as requirement management tools, issue trackers or test management tools: `@BJ-x98.77 @BJ-z12.33`; "Tags are inherited by child elements. So, tags that are placed above a Feature will be inherited by Rule, Scenario..."; also https://github.com/cucumber/messages/blob/main/jsonschema/messages.md "Pickle.tags ... includes inherited tags from the Feature")_
- **Claim:** A tag **expression** (infix boolean: `@smoke and @fast`, `not @slow`, parenthesised) lets the automation run or ignore a deterministic subset of scenarios by tag.
  _Source: https://cucumber.io/docs/cucumber/api/ ("A tag expression is an infix boolean expression")_

### 1.5 Deterministic verification hooks (setup/teardown + pass/fail)
- **Claim:** Deterministic setup/teardown is provided by **hooks** (`Before`/`After` and `BeforeAll`/`AfterAll`, `BeforeStep`/`AfterStep`) that run around scenarios/suites/steps in declared order and can be scoped to a tag expression; Cucumber explicitly recommends a `Background` over a `Before` hook when the setup must be readable by non-technical people.
  _Source: https://cucumber.io/docs/cucumber/api/ ("Hooks... setup and teardown... run at various points in the Cucumber execution cycle"; "Think twice before you use Before... consider using a Background as a more explicit alternative"; "Conditional hooks... associated with a tag expression")_
- **Claim:** The outcome of every step is one of a fixed status enum `{UNKNOWN, PASSED, SKIPPED, PENDING, UNDEFINED, AMBIGUOUS, FAILED}`; a step is `PASSED` only if a matching step definition ran without raising an error, and `FAILED` if it raised an error — return values such as `null`/`false` do **not** fail a step.
  _Source: https://github.com/cucumber/messages/blob/main/jsonschema/messages.md (TestStepResultStatus enum); https://cucumber.io/docs/cucumber/api/ ("Success... doesn't raise an error"; "Failed... raises an error"; "Returning null, false or some other falsy value... will not cause a step definition to fail")_

---

## 2. GHERKIN SYNTAX & KEYWORD/NAMING RULES

### 2.1 Keywords & file structure
- **Claim:** A `.feature` file contains exactly **one** `Feature`, and the first primary keyword must always be `Feature` followed by `:` and a short description text.
  _Source: https://cucumber.io/docs/gherkin/reference ("You can only have a single Feature in a .feature file"; "The first primary keyword in a Gherkin document must always be Feature, followed by a : and a short text")_
- **Claim:** The primary Gherkin keywords are `Feature`, `Rule` (since Gherkin 6), `Example`/`Scenario`, `Given`/`When`/`Then`/`And`/`But` (with `*` as a generic alternative), `Background`, `Scenario Outline`/`Scenario Template`, and `Examples`/`Scenarios`; secondary keywords are `"""` (Doc Strings), `|` (Data Tables), `@` (Tags), `#` (Comments).
  _Source: https://cucumber.io/docs/gherkin/reference ("The primary keywords are... There are a few secondary keywords as well")_
- **Claim:** `Rule` (Gherkin 6+) represents one **business rule** and groups the scenarios that illustrate it; it is optional and may itself carry a `Background` and tags.
  _Source: https://cucumber.io/docs/gherkin/reference ("The (optional) Rule keyword... represents one business rule that should be implemented. A Rule is used to group together several scenarios that belong to this business rule"); https://github.com/cucumber/messages/blob/main/jsonschema/messages.md ("Rule ... represents one business rule that should be implemented")_
- **Claim:** `Scenario` is a **synonym** for `Example`; an example is simultaneously a specification, documentation, and a test, and the whole set of examples is an executable specification.
  _Source: https://cucumber.io/docs/gherkin/reference ("The keyword Scenario is a synonym of the keyword Example"; "an example is also a test. As a whole, your examples are an executable specification")_

### 2.2 Step semantics & the Given/When/Then contract
- **Claim:** `Given` declares context/preconditions, `When` declares the action/event, `Then` declares the expected outcome; `And`/`But` inherit from the preceding keyword and `*` is a neutral bullet — and, importantly, Cucumber matches a step to its step definition **ignoring the keyword**, so two steps with identical text but different keywords are duplicates.
  _Source: https://cucumber.io/docs/gherkin/reference ("Given... When... Then... And, But"; "Keywords are not taken into account when looking for a step definition. This means you cannot have a Given, When, Then, And or But step with the same text as another step"); https://github.com/cucumber/messages/blob/main/jsonschema/messages.md (StepKeywordType: Context=Given, Action=When, Outcome=Then, Conjunction=And/But, Unknown=*)
- **Claim:** Some Gherkin keywords are followed by a colon and some are not; adding a colon after a keyword that should not have one causes Cucumber to **ignore** the test(s) silently.
  _Source: https://cucumber.io/docs/gherkin/reference ("some keywords are followed by a colon (`:`) and some are not. If you add a colon after a keyword that should not be followed by one, your test(s) will be ignored.")_
- **Claim:** Comments start with `#` (zero or more spaces then `#`); block comments are **not** supported; indentation may be spaces or tabs, with two spaces recommended.
  _Source: https://cucumber.io/docs/gherkin/reference ("Comments are only permitted at the start of a new line... They begin with zero or more spaces, followed by a hash sign (`#`) and some text. Block comments are currently not supported by Gherkin. Either spaces or tabs may be used for indentation. The recommended indentation level is two spaces.")_

### 2.3 Background, Scenario Outline & Examples
- **Claim:** `Background` lifts `Given` steps that are repeated **identically across every scenario** in a Feature/Rule into shared context (placed before the first scenario, run before each scenario after any `Before` hooks); there is at most one `Background` per Feature/Rule, and the docs advise keeping it short (≤4 lines), vivid, and story-like.
  _Source: https://cucumber.io/docs/gherkin/reference ("Background"; "Tips for using Background: Keep your Background section short... If the Background section has scrolled off the screen, the reader no longer has a full overview")_
- **Claim:** `Scenario Outline` runs the same scenario once **per row** of its `Examples` table, substituting `<column>`-delimited parameters that bind to the Examples headers; it must contain at least one `Examples` section.
  _Source: https://cucumber.io/docs/gherkin/reference ("Scenario Outline... run the same Scenario multiple times, with different combinations of values... template with `< >`-delimited parameters")_

### 2.4 Multi-line arguments (Doc Strings & Data Tables)
- **Claim:** `Doc Strings` (`"""..."""` or backtick fences) pass a larger text and `Data Tables` (`| ... |`) pass structured rows as the last argument to a step definition; table cells escape `\n`, `|`, and `\` as `\\n`, `\\|`, `\\`.
  _Source: https://cucumber.io/docs/gherkin/reference ("Step Arguments: Doc Strings and Data Tables"; "Table Cell Escaping: `\n`, `\|`, `\\`")_

### 2.5 Naming & the "one scenario = one behaviour/rule" guidance
- **Claim:** Scenarios should be **small** — Cucumber recommends **3–5 steps per example** — because too many steps erode the example's value as specification and documentation.
  _Source: https://cucumber.io/docs/gherkin/reference ("we recommend 3-5 steps per example. Having too many steps will cause the example to lose its expressive power as a specification and documentation.")_
- **Claim:** Each scenario should illustrate **a single behaviour** of the rule it belongs to (illustrative scenarios); a Rule groups the scenarios that exemplify one business rule.
  _Source: https://cucumber.io/docs/gherkin/reference ("Rule... group together several scenarios that belong to this business rule"); https://cucumber.io/blog/bdd/introduction-to-formulation/ ("scenarios that we focus on illustrate a single behaviour; illustrative scenario")_

---

## 3. FEATURE FILES AS EXECUTABLE SPECIFICATION / SINGLE SOURCE OF TRUTH

### 3.1 The single source of truth
- **Claim:** Cucumber "reads executable specifications written in plain text and validates that the software does what those specifications say"; Gherkin "serves multiple purposes: Unambiguous executable specification, Automated testing using Cucumber, and Document how the system actually behaves," with the docs explicitly depicting Gherkin as the **single source of truth**.
  _Source: https://cucumber.io/docs/ ("What is Cucumber?"; "What is Gherkin?")_
- **Claim:** Feature files are stored as `.feature` text files and are **versioned in source control alongside the software**, so the spec lives with the code.
  _Source: https://cucumber.io/docs/ ("Gherkin documents are stored in .feature text files and are typically versioned in source control alongside the software.")_
- **Claim:** BDD produces **system documentation that is automatically checked against the system's behaviour**; over time the documented examples become an asset that lets the team change the system confidently, with "the code reflects the documentation, and the documentation reflects the team's shared understanding."
  _Source: https://cucumber.io/docs/bdd/ ("Producing system documentation that is automatically checked against the system's behaviour"; "Over time, the documented examples become an asset..."; "the code reflects the documentation, and the documentation reflects the team's shared understanding")_

### 3.2 The Gherkin AST → Pickle → TestCase pipeline (machine-readable contract)
- **Claim:** Cucumber parses a feature file into an AST, the `GherkinDocument`: a `Feature` whose `children` are `FeatureChild` nodes of type `Background`, `Rule`, or `Scenario`, each carrying `Step`s, `Tag`s, and (for `Rule`) nested `RuleChild`s; the very first keyword must be `Feature`.
  _Source: https://github.com/cucumber/messages/blob/main/jsonschema/messages.md ("GherkinDocument — The AST of a Gherkin document"; Feature/Background/Rule/Scenario/Step/Tag schema)_
- **Claim:** The **executable** form Cucumber actually runs is the `Pickle` — "a template for a `TestCase`" derived from the `GherkinDocument` (from a `Scenario`, or one row of a `Scenario Outline`'s `Examples`); each `PickleStep` is then matched to a `StepDefinition` to build the `TestCase` that drives the SUT. The AST itself is *not* used at execution time — only formatters consume it.
  _Source: https://github.com/cucumber/messages/blob/main/jsonschema/messages.md ("Pickle — represents a template for a TestCase. It is typically derived from another format, such as GherkinDocument"; "Each PickleStep of a Pickle is matched with a StepDefinition to create a TestCase"; "Cucumber implementations should not depend on GherkinDocument or any of its children for execution - use Pickle instead. The only consumers of GherkinDocument should only be formatters that produce 'rich' output.")_
- **Claim:** The `Pickle` abstraction is deliberately format-agnostic: "In the future a `Pickle` may be derived from other formats such as Markdown and Excel files," so the agent-facing contract is the Pickle/TestCase, not the literal `.feature` text.
  _Source: https://github.com/cucumber/messages/blob/main/jsonschema/messages.md ("In the future a Pickle may be derived from other formats such as Markdown or Excel files.")_
- **Claim:** The messages protocol is the machine-readable contract for results: it is encoded as **NDJSON** (a stream of `Envelope` messages), each envelope carrying exactly one payload (e.g. `gherkinDocument`, `pickle`, `testStepFinished`, `testRunFinished`), defined by a formal JSON Schema — so an agent/verification harness can consume results programmatically.
  _Source: https://github.com/cucumber/messages (README: "encoded as NDJSON... a message stream"; "The jsonschema directory contains JSON Schema definitions for each message type"); https://github.com/cucumber/messages/blob/main/jsonschema/messages.md (Envelope)_

### 3.3 Specification by Example & Given-When-Then (the BDD philosophy)
- **Claim:** **Specification by Example** (Martin Fowler) holds that concrete examples *are* the specification — they must be pass/fail checkable, they provide a double-check against the implementation (spec and code expressed differently to surface more errors), and examples trigger abstractions while keeping them grounded.
  _Source: https://martinfowler.com/bliki/SpecificationByExample.html_
- **Claim:** **Given-When-Then** is the BDD structuring of Specification by Example (introduced by Daniel Terhorst-North and Chris Matts; credit to Ivan Moore); Gherkin is Cucumber's DSL for it; it maps to the Four-Phase Test pattern: Setup/Arrange = `Given`, Exercise/Action = `When`, Verify = `Then` (+ Teardown).
  _Source: https://martinfowler.com/bliki/GivenWhenThen.html ("Given-When-Then is a style of representing tests... specifying a system's behavior using SpecificationByExample. It's an approach developed by Daniel Terhorst-North and Chris Matts as part of Behavior-Driven Development... Gherkin, which is the name of Cucumber's DSL"; "Setup (Given), Exercise (When), Verify (Then) and Teardown")_
- **Claim:** BDD was an offshoot of mockist TDD developed by Daniel Terhorst-North; the behaviour-verification style it promoted is complemented by **acceptance tests that operate across the whole system**, since unit-level examples cannot replace end-to-end confidence.
  _Source: https://martinfowler.com/articles/mocksArentStubs.html ("An important offshoot of the mockist style is that of Behavior Driven Development (BDD). BDD was originally developed by my colleague Daniel Terhorst-North..."; "you must combine it with coarser grained acceptance tests that operate across the system as a whole")_
- **Claim:** Discovery → Formulation → Automation are the three iterative BDD practices: discovery conversations produce concrete examples; formulation writes them as an executable spec readable by humans *and* computers (establishing a shared, problem-domain language that runs into the code); automation implements step definitions that hard-wire the spec to the code.
  _Source: https://cucumber.io/docs/bdd/ ("Three practices... Discovery, Formulation, Automation"; "use a medium that can be read by both humans and computers... we establish a shared language for talking about the system. This helps us to use problem-domain terminology all the way down into the code.")_

---

## 4. DETERMINISTIC VERIFICATION SCRIPTING (artifact → SUT manipulation → pass/fail)

### 4.1 From Gherkin text to code (the translation an agent performs)
- **Claim:** **Step definitions** are the bridge from feature file to code: a step definition is a method with an expression (Regular Expression or Cucumber Expression) that links it to one or more Gherkin steps; Cucumber matches a step against the step definition's expression, gathers the capture groups/variables, and passes them as arguments to the method, which then manipulates the system under test — "hard-wiring the specification to the implementation."
  _Source: https://cucumber.io/docs/ ("What are step definitions?... hard-wire the specification to the implementation"); https://cucumber.io/docs/cucumber/step-definitions ("A Step Definition is a method with an expression that links it to one or more Gherkin steps... the text following the `Given` keyword will match... the step definition"); https://cucumber.io/docs/cucumber/api/ ("Cucumber matches a step against a step definition's Regexp; Cucumber gathers any capture groups or variables; Cucumber passes them to the step definition's method and executes it")_
- **Claim:** Step expressions are **typed** via parameter types: built-in types (e.g. `{int}`, whose regexp is `\d+`) or custom `ParameterType`s transform captured strings before they reach the step-def method, which is what lets a single `Scenario Outline` step drive many inputs across all example rows.
  _Source: https://cucumber.io/docs/cucumber/step-definitions ("the built-in int parameter type's regexp is \d+ ... the captured string will be transformed before it is passed to the step definition's method"); https://github.com/cucumber/messages/blob/main/jsonschema/messages.md (ParameterType, PickleStep, Examples/astNodeIds)_
- **Claim:** All step definitions are **loaded and defined before** execution begins; once running, each step is looked up by text and executed in sequence, and because matching ignores the keyword, step text must be unambiguous or it is flagged `AMBIGUOUS`.
  _Source: https://cucumber.io/docs/cucumber/api/ ("All step definitions are loaded and defined before Cucumber starts to execute the plain text in the feature file"; "Cucumber considers the following steps duplicates... forces you to come up with a less ambiguous, more clear domain language"); https://github.com/cucumber/messages/blob/main/jsonschema/messages.md (TestStep.stepDefinitionIds — multiple = ambiguous)_

### 4.2 Pass/fail determination (the deterministic output the agent must produce)
- **Claim:** Pass/fail is decided by **assertions in `Then` steps** (and elsewhere) using your assertion library of choice (JUnit, Node `assert`, Chai, RSpec, etc.); Cucumber ships no assertion library — the step definition raises on failure, and raising an error is the only thing that marks a step `FAILED`.
  _Source: https://cucumber.io/docs/cucumber/checking-assertions ("Your Then steps should make assertions comparing expected results to actual results from your application. Cucumber does not come with an assertion library. Instead, use the assertion methods from an appropriate testing tool."); https://cucumber.io/docs/cucumber/api/ ("Failed Steps... the step definition's method is executed and raises an error")_
- **Claim:** A scenario/execution is reported **successful** only when **all steps pass and all hooks pass** with no other exceptions — otherwise it is not; this is the deterministic, machine-reportable verdict the agent emits.
  _Source: https://github.com/cucumber/messages/blob/main/jsonschema/messages.md ("TestRunFinished.success: A test run is successful if all steps are either passed or skipped, all before/after hooks passed and no other exceptions where thrown")_
- **Claim:** Missing step definitions surface as `UNDEFINED` (and every following step in that scenario as `SKIPPED`); `AMBIGUOUS` if more than one definition matches — making the spec's lack of automation **explicit and machine-reportable** before implementation exists.
  _Source: https://cucumber.io/docs/cucumber/api/ ("Undefined... Cucumber can't find a matching step definition"; "Skipped... never executed"; "Ambiguous... more than one step definition is matched"); https://github.com/cucumber/messages/blob/main/jsonschema/messages.md (TestStepResultStatus: UNDEFINED/SKIPPED/AMBIGUOUS/FAILED)_

### 4.3 BDD/TDD as the agent loop (the spec-as-input model)
- **Claim:** In TDD used inside an agent loop, the test scenarios are authored first "in natural language, in BDD style, or directly in code," and the agent then writes the implementation to make those tests pass; the most common in-loop mode is "prompt an agent to write failing tests first, one by one, and then write the implementation and check that the previously failing test is green."
  _Source: https://martinfowler.com/articles/exploring-gen-ai/tdd-in-the-agent-loop.html ("Human writes the tests: A human defines the test scenarios in some form, be it in natural language, in BDD style, or directly in code. Then AI writes the implementation to make those tests pass"; "Fully inside the agentic loop: Prompt an agent to write failing tests first, one by one, and then write the implementation and check that the previously failing test is green.")_
- **Claim:** A test-first scenario that asserts the *desired output* decouples expectations from the implementation path, so it can actually catch an incorrect behaviour; test-first also forces the code to be designed for testability from the start.
  _Source: https://martinfowler.com/articles/exploring-gen-ai/tdd-in-the-agent-loop.html ("Test first >> Avoiding tautology... Such a test can never fail when the implementation is wrong"; "Test first >> Testability: Test-first ensures the code is designed to be testable from the start")_

---

## 5. WRITING SCENARIOS THAT SCALE (the "recipe" guidance)

The brief referenced "the recipe for test cases that scale"; no canonically-titled primary source exists for that phrasing (see *Inaccessible / unlocated sources*), but the canonical primary guidance on durable, scalable scenarios is the Cucumber BDD three practices, Example Mapping, and Formulation (BRIEF).

### 5.1 Good-scenario guidance (primary)
- **Claim:** Scenarios should be **BRIEF — essential only**: every line should be essential to understanding the behaviour of the Rule being illustrated; mechanical, UI/click-level detail should collapse into intention-revealing `Given` steps so non-technical readers grasp the *intent*, not the keystrokes.
  _Source: https://cucumber.io/blog/bdd/introduction-to-formulation/ ("The 'E' in our BRIEF acronym stands for essential... Each piece of information... should be essential"; "intention revealing... 'Given Andrew is a library member' could be expanded... but that would be confusing")_
- **Claim:** Each scenario should illustrate a **single behaviour** and be automatable at the appropriate level of the test automation pyramid — prefer fast, low-level, reliable steps over many brittle end-to-end UI steps, so the suite stays trustworthy as it grows.
  _Source: https://cucumber.io/blog/bdd/introduction-to-formulation/ ("scenarios that we focus on illustrate a single behaviour; illustrative scenario"; "the automation can't be implemented lower down the pyramid"; "the test automation pyramid")_
- **Claim:** Scenarios must be **isolated** — "each scenario should be isolated from every other scenario... able to run in any order and still get the same result" — because shared/missing state between scenarios is one of the most common ways to break determinism.
  _Source: https://cucumber.io/blog/bdd/introduction-to-formulation/ ("It's really important that each scenario should be isolated from every other scenario... scenarios should be able to run in any order and still get the same result")_
- **Claim:** Once automated, scenarios become **living documentation** that is validated against the actual system on every build; the growing suite is a regression suite, so the spec never goes stale relative to the code.
  _Source: https://cucumber.io/blog/bdd/introduction-to-formulation/ ("living documentation... validated against the actual system every time it is built"; "The growing suite of automated scenarios act become a valuable regression suite")_
- **Claim:** Don't use Cucumber merely to mechanise manual scripts — using Gherkin for brittle, mechanical UI checks delivers minimal ROI; its value is as a collaboration tool producing business-readable, unambiguous specification.
  _Source: https://cucumber.io/blog/bdd/introduction-to-formulation/ ("If you're simply using Cucumber/Gherkin to turn a manual test script into an automated test script, then your ROI will be minimal"; "BDD is a collaborative approach to developing software that leverages the different perspectives of team members to fully understand the requirements... business readable terminology that will then act as an unambiguous specification")_

### 5.2 Gauge's equivalent model (Markdown specifications as the spec)
- **Claim:** Gauge writes its specifications as **Markdown** (`.spec` or `.md`) where the spec heading (`#` H1) is the feature, `##` scenarios are H2, and steps are `*` bullet items; parameters use double quotes (simple), `<name>` (dynamic, bound to spec/scenario tables for data-driven repetition), and `<file:...>`/`<table:csv>` (special, external data) — so a single spec drives many concrete runs.
  _Source: https://docs.gauge.org/writing-specifications.html ("A specification is a business test case which describes a particular feature of the application that needs testing... written in a syntax similar to Markdown"; Dynamic Parameters; Special Parameters: File and CSV)_
- **Claim:** In Gauge, **tags** label specs/scenarios and a tag applied to a spec **automatically applies to a scenario as well** (tag inheritance), and tags are used for searching/filtering — supporting the same requirements-traceability use as Cucumber tags.
  _Source: https://docs.gauge.org/writing-specifications.html ("A tag applied to a spec automatically applies to a scenario as well"; "Tags help in searching or filtering specs or scenarios")_
- **Claim:** Gauge expresses **preconditions** as *Context* steps (run before every scenario in a spec), **postconditions/teardown** as *Tear Down* steps (run after every scenario, delimited by `___`), and reusable condition logic as **Concepts** (`.cpt` files) — the Markdown equivalent of a Gherkin `Background` plus reusable step groups.
  _Source: https://docs.gauge.org/writing-specifications.html ("Contexts or Context steps... steps defined in a spec prior to a scenario... executed prior to every scenario"; "Tear Down Steps... defined in a spec after the last scenario... executed after every scenario"; "Concepts provide the ability to combine re-usable, logical groups of steps into a single unit")_
- **Claim:** Gauge's **execution hooks** (`BeforeSuite/AfterSuite, BeforeSpec/AfterSpec, BeforeScenario/AfterScenario, BeforeStep/AfterStep`) run deterministic setup/teardown code and can be **filtered by tags**, and `ContinueOnFailure` lets a step be marked recoverable so verification can proceed across a scenario — the deterministic pass/fail scripting hooks.
  _Source: https://docs.gauge.org/writing-specifications.html ("Execution hooks... run arbitrary test code at different levels during the test suite execution"; "Filtering Hooks execution based on tags... tags for which the execution hooks can run"; "Continue on Failure... allows language runners to mark steps as recoverable")_
- **Claim:** Gauge step implementations can be written in multiple languages (C#, Java, JavaScript, Python, Ruby) and share state via `DataStore` objects (`ScenarioStore`, `SpecStore`, `SuiteStore`) scoped to scenario/spec/suite — so an agent can author verification code in the project's language while the Markdown spec stays language-agnostic.
  _Source: https://docs.gauge.org/writing-specifications.html ("Step implementations... every step implementation has an equivalent code as per the language plugin"; "Data Store... three different types of DataStores based on the lifecycle"; language code snippets for each)_

---

## Inaccessible / unlocated sources
- **`docs.getgauge.com`** (the domain named in the brief) returned HTTP **504 upstream timeouts** for `/getting-started/` and `/core/concepts.html`. Gauge's canonical documentation actually lives at **`docs.gauge.org`** (confirmed by the getgauge/gauge README linking to `docs.gauge.org`), which loaded successfully and is the source cited above for Gauge.
- **Martin Fowler's `bdd.md`** — no file by that exact name/URL was retrievable at martinfowler.com. The candidate URLs `https://martinfowler.com/bdd.html`, `https://martinfowler.com/articles/bdd.html`, and `https://martinfowler.com/bliki/TestDesiderata.html` all returned HTTP **404**. The canonical Martin Fowler primary content on BDD / behaviour specification that *was* retrieved lives at: `https://martinfowler.com/bliki/GivenWhenThen.html`, `https://martinfowler.com/bliki/SpecificationByExample.html`, `https://martinfowler.com/articles/mocksArentStubs.html`, and `https://martinfowler.com/articles/exploring-gen-ai/tdd-in-the-agent-loop.html` (these are cited above).
- **“13 behavior invariants”** — not a recognised canonical BDD term. Web search for the phrase (and variants `behavior invariants BDD principles testing`, `"13 behavior invariants" BDD cucumber`) returned only neuroscience/psychology literature on "invariants of behavior" (Simon 1990; Springer/MIT Press books on constancy in neural systems). No primary BDD source located for this phrase; it is therefore not cited as an authority.
- **“the recipe for test cases that scale”** — not a canonical primary BDD source title. Web search returned only commercial test-management/vendor blogs (TestRail, Accelq, Testomat, TestSigma, TesterStories, LinkedIn posts). The functionally-equivalent canonical primary guidance on durable, scalable scenario writing is the Cucumber "Introduction to Formulation" (BRIEF) and the BDD three practices + Example Mapping, cited in §5.

---

## Canonical primary source URLs
- Cucumber — Introduction: `https://cucumber.io/docs/`
- Cucumber — Behaviour-Driven Development (Discovery/Formulation/Automation): `https://cucumber.io/docs/bdd/`
- Cucumber — Gherkin reference: `https://cucumber.io/docs/gherkin/reference`
- Cucumber — Step definitions: `https://cucumber.io/docs/cucumber/step-definitions`
- Cucumber — Cucumber reference (hooks, tags, tag expressions, step matching, step results): `https://cucumber.io/docs/cucumber/api/`
- Cucumber — Checking assertions: `https://cucumber.io/docs/cucumber/checking-assertions`
- Cucumber — User story / acceptance criteria: `https://cucumber.io/docs/terms/user-story/`
- Cucumber — Discovery workshop / Three Amigos / edge cases: `https://cucumber.io/docs/bdd/discovery-workshop/`
- Cucumber — Example Mapping: `https://cucumber.io/docs/bdd/example-mapping`
- Cucumber — Blog: Introduction to Formulation (BRIEF, living docs, one behaviour per scenario): `https://cucumber.io/blog/bdd/introduction-to-formulation`
- Cucumber messages — Gherkin AST & results protocol (JSON Schema, Pickle, tags, status enum): `https://github.com/cucumber/messages` and `https://github.com/cucumber/messages/blob/main/jsonschema/messages.md`
- Martin Fowler — Given-When-Then (BDD structuring, Specification by Example): `https://martinfowler.com/bliki/GivenWhenThen.html`
- Martin Fowler — Specification By Example: `https://martinfowler.com/bliki/SpecificationByExample.html`
- Martin Fowler — Mocks Aren't Stubs (BDD origin, behaviour verification): `https://martinfowler.com/articles/mocksArentStubs.html`
- Martin Fowler — TDD inside the agent loop (BDD-style scenarios as agent input): `https://martinfowler.com/articles/exploring-gen-ai/tdd-in-the-agent-loop.html`
- Gauge — Writing specifications (Markdown specs, scenarios, steps, params, tags, context/teardown, concepts, hooks, data stores): `https://docs.gauge.org/writing-specifications.html`

*Generated by retrieving and reading the primary sources listed above. Every claim in this report is attributable to one of these URLs.*
